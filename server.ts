import express from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { INITIAL_GAMES } from './src/data/initialGames.js';
import type { GameProject } from './src/types.js';

const app = express();
const PORT = 3000;

// JSON bodies are game records (cover images may be inlined), never build files.
// Build files go through multer on /api/upload, which has its own limit.
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Directories (uses /tmp on Vercel / serverless environments to avoid read-only filesystem errors)
const isServerless = Boolean(process.env.VERCEL || process.env.NOW_REGION || process.env.AWS_LAMBDA_FUNCTION_NAME);
const DATA_DIR = isServerless ? path.join('/tmp', 'data') : path.join(process.cwd(), 'data');
const GAMES_FILE = path.join(DATA_DIR, 'games.json');
const UPLOADS_DIR = isServerless ? path.join('/tmp', 'uploads') : path.join(process.cwd(), 'uploads');
const BUILDS_DIR = path.join(UPLOADS_DIR, 'builds');

// Safely ensure directories exist
try {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  if (!fs.existsSync(BUILDS_DIR)) {
    fs.mkdirSync(BUILDS_DIR, { recursive: true });
  }
} catch (e) {
  console.warn('Directory creation skipped or running in restricted environment:', e);
}

// Helper: Read games from file storage or initialize with defaults
function getStoredGames(): GameProject[] {
  try {
    if (fs.existsSync(GAMES_FILE)) {
      const data = fs.readFileSync(GAMES_FILE, 'utf-8');
      const games = JSON.parse(data);
      if (Array.isArray(games)) {
        return games;
      }
    }
  } catch (err) {
    console.error('Error reading games.json, falling back to initial data:', err);
  }

  // Save initial games to storage
  saveStoredGames(INITIAL_GAMES);
  return INITIAL_GAMES;
}

// Helper: Save games to file storage
function saveStoredGames(games: GameProject[]) {
  try {
    fs.writeFileSync(GAMES_FILE, JSON.stringify(games, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving games.json:', err);
  }
}


// Multer Storage Configuration for File Uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const isBuild = 
      file.fieldname === 'buildFile' || 
      req.body?.isBuild === 'true' || 
      /\.(zip|rar|7z|apk|exe|app|AppImage|tar|gz)$/i.test(file.originalname);

    const targetDir = isBuild ? BUILDS_DIR : UPLOADS_DIR;
    try {
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }
    } catch (e) {
      console.warn('Could not ensure upload directory:', e);
    }
    cb(null, targetDir);
  },
  filename: (req, file, cb) => {
    const cleanName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}-${cleanName}`);
  }
});

// Only media and build archives may be uploaded. HTML, SVG, JS and similar
// files are refused so an upload can never become a page on this domain.
const ALLOWED_UPLOAD = /\.(png|jpe?g|webp|gif|avif|mp4|webm|mov|zip|rar|7z|apk|aab|exe|msi|dmg|pkg|AppImage|tar|gz|xz)$/i;

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (ALLOWED_UPLOAD.test(file.originalname)) return cb(null, true);
    cb(new Error('This file type is not allowed. Upload an image, a video or a build archive.'));
  },
  limits: { fileSize: 2000 * 1024 * 1024 } // 2GB (2000MB) max limit per file for game builds
});

// Admin auth: the password comes from the ADMIN_PASSWORD environment variable
// (set it in Vercel > Settings > Environment Variables or a local .env file).
// Without it, every admin route is disabled. Nothing secret lives in the repo.
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // admin tokens expire after 12 hours
// Signing key derived from the password: changing the password invalidates old tokens.
const TOKEN_KEY = crypto.createHash('sha256').update('mozzie-admin:' + ADMIN_PASSWORD).digest();

function safeEqual(a: string, b: string): boolean {
  // Compare hashes so the comparison time does not leak the length or content.
  const ha = crypto.createHash('sha256').update(a).digest();
  const hb = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function signToken(expiresAt: number): string {
  const payload = String(expiresAt);
  const sig = crypto.createHmac('sha256', TOKEN_KEY).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function isValidToken(token: string): boolean {
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;
  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return false;
  const expected = crypto.createHmac('sha256', TOKEN_KEY).update(payload).digest('base64url');
  return safeEqual(sig, expected);
}

// Simple in-memory brute-force brake for the login endpoint.
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
function tooManyAttempts(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt < now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 10;
}

// Middleware: only requests carrying a valid, unexpired admin token pass.
function requireAdminAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  if (!ADMIN_PASSWORD) {
    return res.status(503).json({ error: 'Admin API is disabled: ADMIN_PASSWORD is not set on the server.' });
  }
  const header = (req.headers['x-admin-key'] || req.headers.authorization?.replace('Bearer ', '') || '') as string;
  if (!header || !isValidToken(header)) {
    return res.status(401).json({ error: 'Admin sign-in required.' });
  }
  return next();
}

// Serve uploads directory publicly for browser preview and direct downloads
app.use('/uploads', express.static(UPLOADS_DIR, {
  setHeaders: (res, filePath) => {
    // Never let the browser guess a type (stops an upload being run as HTML/JS).
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'");
    // If it's a build file, set attachment download header
    if (filePath.includes('/builds/') || filePath.endsWith('.zip') || filePath.endsWith('.apk') || filePath.endsWith('.exe') || filePath.endsWith('.AppImage')) {
      const fileName = path.basename(filePath);
      res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    }
  }
}));

// API Routes

// Admin Authentication Endpoints
app.post('/api/admin/verify', (req, res) => {
  if (!ADMIN_PASSWORD) {
    return res.status(503).json({ error: 'Admin API is disabled: ADMIN_PASSWORD is not set on the server.' });
  }
  if (tooManyAttempts(req.ip || 'unknown')) {
    return res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' });
  }

  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!password) {
    return res.status(400).json({ error: 'Password is required' });
  }
  if (!safeEqual(password, ADMIN_PASSWORD)) {
    return res.status(401).json({ error: 'Incorrect admin password.' });
  }

  loginAttempts.delete(req.ip || 'unknown');
  return res.json({ success: true, token: signToken(Date.now() + TOKEN_TTL_MS) });
});

// 1. Get all game projects
app.get('/api/games', (req, res) => {
  const games = getStoredGames();
  res.json(games);
});

// 2. Get single game project by ID
app.get('/api/games/:id', (req, res) => {
  const games = getStoredGames();
  const game = games.find((g) => g.id === req.params.id);
  if (!game) {
    return res.status(404).json({ error: 'Game project not found' });
  }
  res.json(game);
});

// 3. Create a new game project (Admin Only)
app.post('/api/games', requireAdminAuth, (req, res) => {
  const games = getStoredGames();
  const newGame: GameProject = req.body;

  if (!newGame.id || !newGame.title) {
    return res.status(400).json({ error: 'Title and ID are required' });
  }

  // Check duplicate ID
  if (games.some((g) => g.id === newGame.id)) {
    newGame.id = newGame.id + '-' + Date.now();
  }

  // Set default counters
  newGame.downloadsCount = newGame.downloadsCount || 0;
  newGame.likesCount = newGame.likesCount || 0;
  newGame.reviews = newGame.reviews || [];
  newGame.devlogs = newGame.devlogs || [];
  newGame.builds = newGame.builds || [];
  newGame.screenshots = newGame.screenshots || [];
  newGame.technicalHighlights = newGame.technicalHighlights || [];

  games.unshift(newGame);
  saveStoredGames(games);

  res.status(201).json({ message: 'Game project created successfully', game: newGame });
});

// 4. Update an existing game project (Admin Only)
app.put('/api/games/:id', requireAdminAuth, (req, res) => {
  const games = getStoredGames();
  const index = games.findIndex((g) => g.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'Game project not found' });
  }

  const updatedGame: GameProject = {
    ...games[index],
    ...req.body
  };

  games[index] = updatedGame;
  saveStoredGames(games);

  res.json({ message: 'Game project updated successfully', game: updatedGame });
});

// 5. Delete a game project (Admin Only)
app.delete('/api/games/:id', requireAdminAuth, (req, res) => {
  let games = getStoredGames();
  const exists = games.some((g) => g.id === req.params.id);

  if (!exists) {
    return res.status(404).json({ error: 'Game project not found' });
  }

  games = games.filter((g) => g.id !== req.params.id);
  saveStoredGames(games);

  res.json({ message: 'Game project deleted successfully' });
});

// 6. Record build download & increment count
app.post('/api/games/:id/download/:buildId', (req, res) => {
  const games = getStoredGames();
  const game = games.find((g) => g.id === req.params.id);

  if (!game) {
    return res.status(404).json({ error: 'Game project not found' });
  }

  game.downloadsCount = (game.downloadsCount || 0) + 1;

  if (game.builds) {
    const build = game.builds.find((b) => b.id === req.params.buildId);
    if (build) {
      build.downloadCount = (build.downloadCount || 0) + 1;
    }
  }

  saveStoredGames(games);
  res.json({ success: true, downloadsCount: game.downloadsCount });
});

// 7. Like a game
app.post('/api/games/:id/like', (req, res) => {
  const games = getStoredGames();
  const game = games.find((g) => g.id === req.params.id);

  if (!game) {
    return res.status(404).json({ error: 'Game project not found' });
  }

  game.likesCount = (game.likesCount || 0) + 1;
  saveStoredGames(games);

  res.json({ success: true, likesCount: game.likesCount });
});

// 8. Add review
app.post('/api/games/:id/reviews', (req, res) => {
  const games = getStoredGames();
  const game = games.find((g) => g.id === req.params.id);

  if (!game) {
    return res.status(404).json({ error: 'Game project not found' });
  }

  const { author, rating, comment } = req.body;
  if (!author || !rating || !comment) {
    return res.status(400).json({ error: 'Author, rating, and comment are required' });
  }

  const newReview = {
    id: 'rev-' + Date.now(),
    author: String(author).trim().slice(0, 60),
    rating: Math.min(5, Math.max(1, Math.round(Number(rating) || 5))),
    date: new Date().toISOString().split('T')[0],
    comment: String(comment).trim().slice(0, 1000)
  };

  game.reviews = game.reviews || [];
  game.reviews.unshift(newReview);
  saveStoredGames(games);

  res.json({ success: true, review: newReview, reviews: game.reviews });
});

// 9. Download File Endpoint for Server Build Files
app.get('/api/download', (req, res) => {
  const fileParam = req.query.file as string;
  if (!fileParam) {
    return res.status(400).send('File parameter required');
  }

  // Sanitize path to prevent directory traversal
  const relativePath = fileParam.replace(/^(\/uploads\/|uploads\/)/, '');
  const absolutePath = path.resolve(UPLOADS_DIR, relativePath);

  // The resolved path must stay inside the uploads folder.
  if (!absolutePath.startsWith(path.resolve(UPLOADS_DIR) + path.sep)) {
    return res.status(400).send('Invalid file path');
  }

  if (!fs.existsSync(absolutePath) || !fs.statSync(absolutePath).isFile()) {
    return res.status(404).send('Build file not found on server. It may have been removed or uploaded as an external link.');
  }

  const filename = path.basename(absolutePath);
  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);
  res.download(absolutePath, filename, (err) => {
    if (err && !res.headersSent) {
      console.error('Download error:', err);
      res.status(500).send('Failed to stream file');
    }
  });
});

// 10. Upload File Endpoint (Builds, Cover Images, Screenshots, Videos) - Admin Only
app.post('/api/upload', requireAdminAuth, (req, res) => {
  upload.any()(req, res, (err: any) => {
    if (err) {
      console.error('Multer upload error:', err);
      return res.status(400).json({ 
        error: err.message || 'File upload failed. File may exceed maximum payload limits.' 
      });
    }

    const file = (req.files as Express.Multer.File[])?.[0] || (req as any).file;
    if (!file) {
      return res.status(400).json({ error: 'No file received' });
    }

    const isBuild = 
      file.fieldname === 'buildFile' || 
      req.body?.isBuild === 'true' || 
      /\.(zip|rar|7z|apk|exe|app|AppImage|tar|gz)$/i.test(file.originalname);

    const subFolder = isBuild ? 'builds' : '';
    const fileUrl = `/uploads/${subFolder ? subFolder + '/' : ''}${file.filename}`;
    const fileSizeMB = file.size >= 1024 * 1024 * 1024
      ? (file.size / (1024 * 1024 * 1024)).toFixed(2) + ' GB'
      : (file.size / (1024 * 1024)).toFixed(1) + ' MB';

    return res.json({
      success: true,
      fileUrl,
      fileName: file.originalname,
      storedName: file.filename,
      fileSize: fileSizeMB,
      mimeType: file.mimetype
    });
  });
});

// Export Express app for serverless function deployments (e.g. Vercel)
export default app;

// Vite Middleware for Development and Static Express Serving in Production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Unity Developer Portfolio Server running on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL && !process.env.NOW_REGION) {
  startServer();
}

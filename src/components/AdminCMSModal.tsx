import React, { useState } from 'react';
import { updatePassword } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { GameProject, GameBuild, PlatformType, GameStatus } from '../types';
import { 
  X, Plus, Upload, Trash2, Edit3, Save, Sparkles, Check, 
  FileArchive, Monitor, Video, Image as ImageIcon, Terminal, ShieldAlert, KeyRound, Lock 
} from 'lucide-react';

interface AdminCMSModalProps {
  games: GameProject[];
  adminToken: string;
  onClose: () => void;
  onSaveGame: (game: GameProject, isNew: boolean) => Promise<void>;
  onDeleteGame: (gameId: string) => Promise<void>;
}

export const AdminCMSModal: React.FC<AdminCMSModalProps> = ({
  games,
  adminToken,
  onClose,
  onSaveGame,
  onDeleteGame
}) => {
  const [editingGameId, setEditingGameId] = useState<string | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgressMsg, setUploadProgressMsg] = useState('');

  // Password change state
  const [showPasswordChangeModal, setShowPasswordChangeModal] = useState(false);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [passwordChangeSuccessMsg, setPasswordChangeSuccessMsg] = useState<string | null>(null);
  const [passwordChangeErrorMsg, setPasswordChangeErrorMsg] = useState<string | null>(null);
  const [changingPassword, setChangingPassword] = useState(false);

  const handleChangeAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const newPass = newPasswordInput.trim();
    if (newPass.length < 10) {
      setPasswordChangeErrorMsg('Use at least 10 characters.');
      return;
    }

    setChangingPassword(true);
    setPasswordChangeErrorMsg(null);
    setPasswordChangeSuccessMsg(null);

    try {
      if (!auth.currentUser) throw Object.assign(new Error(), { code: 'auth/requires-recent-login' });
      // Firebase Auth stores the new password; nothing is kept in the browser.
      await updatePassword(auth.currentUser, newPass);
      setPasswordChangeSuccessMsg('Password changed. Use the new one next time you sign in.');
      setNewPasswordInput('');
      setTimeout(() => {
        setShowPasswordChangeModal(false);
        setPasswordChangeSuccessMsg(null);
      }, 2500);
    } catch (err: any) {
      setPasswordChangeErrorMsg(
        err?.code === 'auth/requires-recent-login'
          ? 'For security, sign out and sign in again, then change the password.'
          : err?.code === 'auth/weak-password'
          ? 'That password is too weak. Pick a longer one.'
          : 'Could not change the password. Try again.'
      );
    } finally {
      setChangingPassword(false);
    }
  };

  // Form Fields State
  const [formData, setFormData] = useState<Partial<GameProject>>({
    id: '',
    title: '',
    tagline: '',
    description: '',
    detailedOverview: '',
    coverImage: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80',
    unityVersion: 'Unity 6 (6000.0.1f1)',
    renderPipeline: 'URP',
    genre: ['Action', '3D'],
    status: 'Released',
    releaseDate: new Date().toISOString().split('T')[0],
    featured: false,
    developerNotes: '',
    trailerUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    screenshots: [
      'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1200&q=80'
    ],
    builds: [],
    technicalHighlights: ['Custom Unity URP Shaders', 'C# Job System Integration'],
    minRequirements: {
      os: 'Windows 10 64-bit',
      processor: 'Quad-core 2.5 GHz',
      memory: '8 GB RAM',
      graphics: 'GTX 1060 or equivalent',
      storage: '1 GB space'
    },
      });

  // Build entry inline form state
  const [newBuildPlatform, setNewBuildPlatform] = useState<PlatformType>('windows');
  const [newBuildTitle, setNewBuildTitle] = useState('Windows Standalone Build');
  const [newBuildFileUrl, setNewBuildFileUrl] = useState('');
  const [newBuildFileName, setNewBuildFileName] = useState('MyGame_v1.0.0_Win64.zip');
  const [newBuildFileSize, setNewBuildFileSize] = useState('45.0 MB');
  const [newBuildVersion, setNewBuildVersion] = useState('1.0.0');

  // Load existing game into form
  const handleSelectGameToEdit = (game: GameProject) => {
    setIsCreatingNew(false);
    setEditingGameId(game.id);
    setFormData({ ...game });
  };

  // Switch to blank new game form
  const handleStartCreateNew = () => {
    setIsCreatingNew(true);
    setEditingGameId(null);
    const newId = 'game-' + Date.now();
    setFormData({
      id: newId,
      title: 'New Unity Project',
      tagline: 'Short tagline introducing the mechanics or theme.',
      description: 'Full summary of gameplay, engine optimizations, and aesthetic style.',
      detailedOverview: 'Detailed breakdown of C# script architecture, custom shaders, and asset pipelines used in Unity.',
      coverImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80',
      unityVersion: 'Unity 6 (6000.0)',
      renderPipeline: 'URP',
      genre: ['Action', '3D', 'Physics'],
      status: 'In Development',
      releaseDate: new Date().toISOString().split('T')[0],
      featured: false,
      trailerUrl: '',
      screenshots: [
        'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80'
      ],
      builds: [],
      technicalHighlights: ['Unity 6 URP Pipeline', 'C# Burst Compiler Jobs'],
    });
  };

  // Helper to read any file (like .zip, .exe, .apk) as Data URL
  const readFileAsDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string) || '');
      reader.onerror = () => resolve('');
      reader.readAsDataURL(file);
    });
  };

  // Compress image helper using HTML5 canvas to keep Base64 size lightweight (<150KB)
  const compressAndResizeImage = (file: File, maxWidth = 1280, maxHeight = 720, quality = 0.75): Promise<string> => {
    return new Promise((resolve) => {
      if (!file.type.startsWith('image/')) {
        return readFileAsDataUrl(file).then(resolve);
      }

      // Safety timeout: if image parsing hangs for 5 seconds, resolve with raw data URL
      const timeoutId = setTimeout(() => {
        readFileAsDataUrl(file).then(resolve);
      }, 5000);

      const reader = new FileReader();
      reader.onload = (e) => {
        const rawDataUrl = e.target?.result as string;
        if (!rawDataUrl) {
          clearTimeout(timeoutId);
          return resolve('');
        }

        const img = new window.Image();
        img.onload = () => {
          clearTimeout(timeoutId);
          try {
            let width = img.width;
            let height = img.height;

            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }

            const canvas = document.createElement('canvas');
            canvas.width = width || 800;
            canvas.height = height || 600;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              return resolve(rawDataUrl);
            }
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
            resolve(compressedDataUrl || rawDataUrl);
          } catch (err) {
            console.warn('Canvas image compression failed, falling back to raw data URL:', err);
            resolve(rawDataUrl);
          }
        };

        img.onerror = (err) => {
          clearTimeout(timeoutId);
          console.warn('Image load error during compression, using raw reader result:', err);
          resolve(rawDataUrl);
        };

        img.src = rawDataUrl;
      };

      reader.onerror = () => {
        clearTimeout(timeoutId);
        resolve('');
      };

      reader.readAsDataURL(file);
    });
  };

  // Helper to format file sizes up to several GBs
  const formatFileSize = (bytes: number): string => {
    if (bytes >= 1024 * 1024 * 1024) {
      return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  // Upload file handler with API + Compressed client fallback
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, targetField: 'cover' | 'screenshot' | 'build') => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;

    const formattedSize = formatFileSize(file.size);
    setUploading(true);
    setUploadProgressMsg(`Uploading ${file.name} (${formattedSize})... Please wait.`);

    let uploadedUrl: string | null = null;
    let uploadedFileName = file.name;
    let uploadedFileSize = formattedSize;

    try {
      const controller = new AbortController();
      // 30 minute timeout for large game builds up to 2GB
      const fetchTimeoutId = setTimeout(() => controller.abort(), 30 * 60 * 1000);

      const uploadFormData = new FormData();
      if (targetField === 'build' || /\.(zip|rar|7z|apk|exe|app|AppImage|tar|gz)$/i.test(file.name)) {
        uploadFormData.append('isBuild', 'true');
        uploadFormData.append('buildFile', file);
      }
      uploadFormData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'x-admin-key': adminToken
        },
        body: uploadFormData,
        signal: controller.signal
      });
      clearTimeout(fetchTimeoutId);

      const contentType = res.headers.get('content-type');
      if (res.ok && contentType && contentType.includes('application/json')) {
        const data = await res.json();
        if (data.fileUrl) {
          uploadedUrl = data.fileUrl;
          if (data.fileName) uploadedFileName = data.fileName;
          if (data.fileSize) uploadedFileSize = data.fileSize;
        }
      } else {
        console.warn('Server upload endpoint returned non-OK or non-JSON:', res.status);
      }
    } catch (err) {
      console.warn('Backend API upload unavailable or timed out, using client-side file handler:', err);
    }

    // For images, if server API failed, fallback to client-side compressed Data URL
    if (!uploadedUrl && targetField !== 'build') {
      try {
        if (file.type.startsWith('image/')) {
          uploadedUrl = await compressAndResizeImage(file);
        } else {
          uploadedUrl = await readFileAsDataUrl(file);
        }
      } catch (err) {
        console.error('Client file reading error:', err);
      }
    }

    if (!uploadedUrl) {
      if (targetField === 'build') {
        alert(`Server upload for "${file.name}" (${formattedSize}) failed or timed out.\n\nFor large build archives (>500MB - 1.5GB), please upload your file to Google Drive, Mega, or Dropbox, copy the direct share link, and paste it into the "File URL" input box below.`);
      } else {
        alert(`Could not process "${file.name}". Please select a valid file.`);
      }
      setUploading(false);
      setUploadProgressMsg('');
      inputEl.value = '';
      return;
    }

    if (targetField === 'cover') {
      setFormData((prev) => ({ ...prev, coverImage: uploadedUrl! }));
    } else if (targetField === 'screenshot') {
      setFormData((prev) => ({
        ...prev,
        screenshots: [...(prev.screenshots || []), uploadedUrl!]
      }));
    } else if (targetField === 'build') {
      const autoTitle = uploadedFileName || file.name;
      const newBuildObj: GameBuild = {
        id: 'build-' + Date.now(),
        platform: newBuildPlatform,
        title: autoTitle,
        fileName: uploadedFileName,
        fileUrl: uploadedUrl!,
        fileSize: uploadedFileSize,
        version: newBuildVersion || '1.0.0',
        releaseDate: new Date().toISOString().split('T')[0],
        downloadCount: 0
      };

      setFormData((prev) => ({
        ...prev,
        builds: [...(prev.builds || []), newBuildObj]
      }));

      setNewBuildFileUrl(uploadedUrl!);
      setNewBuildFileName(uploadedFileName);
      setNewBuildFileSize(uploadedFileSize);
      setNewBuildTitle(autoTitle);
    }

    setUploadProgressMsg(`"${file.name}" attached successfully!`);
    setTimeout(() => setUploadProgressMsg(''), 3000);
    setUploading(false);
    inputEl.value = '';
  };

  // Add Build to list
  const handleAddBuild = () => {
    if (!newBuildFileUrl) {
      alert('Please select or upload a build file URL first.');
      return;
    }
    const newBuildObj: GameBuild = {
      id: 'build-' + Date.now(),
      platform: newBuildPlatform,
      title: newBuildTitle,
      fileName: newBuildFileName,
      fileUrl: newBuildFileUrl,
      fileSize: newBuildFileSize,
      version: newBuildVersion,
      releaseDate: new Date().toISOString().split('T')[0],
      downloadCount: 0
    };

    setFormData((prev) => ({
      ...prev,
      builds: [...(prev.builds || []), newBuildObj]
    }));

    // Reset inline build inputs
    setNewBuildFileUrl('');
    setNewBuildFileName('MyGame_Build.zip');
  };

  const handleRemoveBuild = (buildId: string) => {
    setFormData((prev) => ({
      ...prev,
      builds: (prev.builds || []).filter((b) => b.id !== buildId)
    }));
  };

  const handleUpdateBuildField = (buildId: string, field: keyof GameBuild, value: any) => {
    setFormData((prev) => ({
      ...prev,
      builds: (prev.builds || []).map((b) => (b.id === buildId ? { ...b, [field]: value } : b))
    }));
  };

  // Save Game Form Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.id) return;

    try {
      setSaving(true);
      const cleaned = {
        ...formData,
        technicalHighlights: (formData.technicalHighlights || []).map((l) => l.trim()).filter(Boolean)
      };
      await onSaveGame(cleaned as GameProject, isCreatingNew);
      setSaving(false);
      onClose();
    } catch (err: any) {
      console.error('Error saving game:', err);
      alert('Failed to save project: ' + (err?.message || 'Please check your inputs and try again.'));
      setSaving(false);
    }
  };


  // Delete Game
  const handleDelete = async (gameId: string) => {
    if (confirm('Are you sure you want to delete this Unity project from your portfolio?')) {
      await onDeleteGame(gameId);
      if (editingGameId === gameId) {
        setIsCreatingNew(false);
        setEditingGameId(null);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="scrim" aria-hidden="true" />
      <div className="glass glass-strong relative w-full max-w-5xl h-[90vh] rounded-[28px] flex flex-col overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-3.5 sm:p-5 bg-white/55 border-b border-black/10 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="p-2 rounded-xl bg-accent/10 border border-accent/30 text-accent shrink-0">
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xs sm:text-sm font-extrabold text-ink truncate">Manage games</h2>
              <p className="text-[10px] sm:text-xs text-ink-2 font-light truncate hidden xs:block">Add games, builds and media</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowPasswordChangeModal(true)}
              className="px-2.5 py-1.5 rounded-xl bg-white/70 hover:bg-white text-accent-ink border border-accent/30 transition-all text-[11px] sm:text-xs flex items-center gap-1 sm:gap-1.5 cursor-pointer"
              title="Change Admin Password"
            >
              <KeyRound className="w-3.5 h-3.5 text-accent" />
              <span className="hidden xs:inline">Password</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 sm:p-2 rounded-xl hover:bg-black/5 text-ink-2 hover:text-ink transition-colors cursor-pointer"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        {/* Admin Password Change Dialog Overlay */}
        {showPasswordChangeModal && (
          <div className="absolute inset-0 z-50 bg-[rgba(20,20,35,.35)] flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white/80 border border-accent/40 rounded-2xl p-6 shadow-2xl relative space-y-4">
              <div className="flex items-center justify-between border-b border-black/10 pb-3">
                <div className="flex items-center gap-2 text-sm font-bold text-ink">
                  <KeyRound className="w-4 h-4 text-accent" />
                  <span>Change password</span>
                </div>
                <button 
                  onClick={() => setShowPasswordChangeModal(false)}
                  className="text-ink-2 hover:text-ink cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleChangeAdminPassword} className="space-y-4">
                <p className="text-xs text-ink-2 leading-relaxed">
                  Changes the password of your Firebase admin account.
                </p>

                {passwordChangeSuccessMsg && (
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[#1c7a47] text-xs">
                    {passwordChangeSuccessMsg}
                  </div>
                )}

                {passwordChangeErrorMsg && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-[#a12a2a] text-xs">
                    {passwordChangeErrorMsg}
                  </div>
                )}

                <div>
                  <label className="block text-xs text-ink-2 mb-1 font-semibold">
                    New password
                  </label>
                  <input
                    type="password"
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    placeholder="At least 10 characters"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/70 border border-black/10 text-ink text-sm focus:border-accent focus:outline-none"
                    required
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowPasswordChangeModal(false)}
                    className="px-3.5 py-2 rounded-xl bg-white/70 hover:bg-white text-ink-2 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={changingPassword || !newPasswordInput.trim()}
                    className="px-4 py-2 rounded-xl bg-ink hover:bg-[#2a2a31] text-ink text-xs font-bold cursor-pointer"
                  >
                    {changingPassword ? 'Updating...' : 'Save password'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Body */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* Left Sidebar: Game Projects Selector */}
          <div className="w-full md:w-64 max-h-48 md:max-h-none bg-white/40 border-b md:border-b-0 md:border-r border-black/10 p-3 sm:p-4 flex flex-col shrink-0 overflow-y-auto">
            <button
              onClick={handleStartCreateNew}
              className={`w-full py-2.5 px-3 rounded-xl border text-xs transition-all flex items-center justify-center gap-2 mb-3 cursor-pointer shrink-0 ${
                isCreatingNew
                  ? 'bg-ink text-ink border-accent  font-bold'
                  : 'bg-white/80 hover:bg-white text-accent border-black/10'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>Add game</span>
            </button>

            <span className="text-[10px] font-bold text-ink-2 mb-2 block shrink-0">
              Games ({games.length})
            </span>

            <div className="space-y-1.5 flex-1 overflow-y-auto">
              {games.map((g) => (
                <div
                  key={g.id}
                  onClick={() => handleSelectGameToEdit(g)}
                  className={`p-2.5 rounded-xl border text-xs transition-all cursor-pointer flex items-center justify-between group ${
                    editingGameId === g.id && !isCreatingNew
                      ? 'bg-white text-ink border-accent/50 shadow-sm'
                      : 'bg-white/40 hover:bg-white/70 text-ink-2 border-black/5'
                  }`}
                >
                  <div className="truncate mr-2">
                    <span className="font-bold block truncate text-[11px] sm:text-xs">{g.title}</span>
                    <span className="text-[9px] sm:text-[10px] text-ink-2 block">{g.unityVersion}</span>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(g.id);
                    }}
                    className="p-1 rounded text-ink-3 hover:text-rose-400 opacity-80 sm:opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shrink-0"
                    title="Delete Project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right Form Area */}
          <div className="flex-1 p-3.5 sm:p-6 overflow-y-auto">
            {editingGameId || isCreatingNew ? (
              <form onSubmit={handleSubmit} className="space-y-6">
                
                <div className="flex items-center justify-between pb-4 border-b border-black/10">
                  <h3 className="text-xs font-extrabold text-ink">
                    {isCreatingNew ? 'New game' : formData.title}
                  </h3>
                  <button
                    type="submit"
                    disabled={saving || uploading}
                    className="px-5 py-2.5 rounded-xl bg-ink hover:bg-[#2a2a31] text-ink font-bold text-xs  transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-4 h-4 text-ink" />
                    <span>{saving ? 'Saving…' : 'Save'}</span>
                  </button>
                </div>

                {uploadProgressMsg && (
                  <div className="p-3 rounded-xl bg-accent/10 border border-accent/40 text-accent-ink text-xs flex items-center gap-2">
                    <div className="w-3.5 h-3.5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                    <span>{uploadProgressMsg}</span>
                  </div>
                )}

                {/* BASIC INFO */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-semibold text-ink-2 mb-1">Game Title *</label>
                    <input
                      type="text"
                      required
                      value={formData.title || ''}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-3 py-2 bg-white/80 border border-black/10 rounded-xl text-xs text-ink focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-semibold text-ink-2 mb-1">Unity Version *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Unity 6 (6000.0) or 2022.3 LTS"
                      value={formData.unityVersion || ''}
                      onChange={(e) => setFormData({ ...formData, unityVersion: e.target.value })}
                      className="w-full px-3 py-2 bg-white/80 border border-black/10 rounded-xl text-xs text-ink focus:outline-none focus:border-accent"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-semibold text-ink-2 mb-1">Render Pipeline</label>
                    <select
                      value={formData.renderPipeline || 'URP'}
                      onChange={(e) => setFormData({ ...formData, renderPipeline: e.target.value as any })}
                      className="w-full px-3 py-2 bg-white/80 border border-black/10 rounded-xl text-xs text-ink focus:outline-none focus:border-accent"
                    >
                      <option value="URP">Universal Render Pipeline (URP)</option>
                      <option value="HDRP">High Definition Render Pipeline (HDRP)</option>
                      <option value="Built-in">Built-in Pipeline</option>
                      <option value="Custom">Custom Shaders Pipeline</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[13px] font-semibold text-ink-2 mb-1">Development Status</label>
                    <select
                      value={formData.status || 'Released'}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                      className="w-full px-3 py-2 bg-white/80 border border-black/10 rounded-xl text-xs text-ink focus:outline-none focus:border-accent"
                    >
                      <option value="Released">Released</option>
                      <option value="Playable Demo">Playable Demo</option>
                      <option value="Early Access">Early Access</option>
                      <option value="In Development">In Development</option>
                      <option value="Prototype">Prototype</option>
                    </select>
                  </div>
                </div>

                {/* TAGLINE & DESCRIPTION */}
                <div>
                  <label className="block text-[13px] font-semibold text-ink-2 mb-1">Short Tagline</label>
                  <input
                    type="text"
                    value={formData.tagline || ''}
                    onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                    className="w-full px-3 py-2 bg-white/80 border border-black/10 rounded-xl text-xs text-ink focus:outline-none focus:border-accent"
                  />
                </div>

                {/* PORTFOLIO DETAILS */}
                <div className="p-4 rounded-[22px] bg-white/55 border border-black/10 space-y-4">
                  <h4 className="text-[15px] font-bold text-ink">Portfolio details</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {([
                      ['role', 'My role', 'e.g. Lead programmer'],
                      ['team', 'Team', 'e.g. Solo, Team of 4'],
                      ['duration', 'Duration', 'e.g. 8 months'],
                    ] as const).map(([key, label, ph]) => (
                      <div key={key}>
                        <label className="block text-[13px] font-semibold text-ink-2 mb-1">{label}</label>
                        <input
                          type="text"
                          placeholder={ph}
                          value={(formData[key] as string) || ''}
                          onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                          className="w-full px-3 py-2 bg-white/80 border border-black/10 rounded-xl text-sm text-ink focus:outline-none focus:border-accent"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[13px] font-semibold text-ink-2 mb-1">Genres (comma separated)</label>
                      <input
                        type="text"
                        placeholder="Action RPG, Open World"
                        value={(formData.genre || []).join(', ')}
                        onChange={(e) => setFormData({ ...formData, genre: e.target.value.split(',').map((g) => g.trim()).filter(Boolean) })}
                        className="w-full px-3 py-2 bg-white/80 border border-black/10 rounded-xl text-sm text-ink focus:outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] font-semibold text-ink-2 mb-1">Release / start date</label>
                      <input
                        type="date"
                        value={formData.releaseDate || ''}
                        onChange={(e) => setFormData({ ...formData, releaseDate: e.target.value })}
                        className="w-full px-3 py-2 bg-white/80 border border-black/10 rounded-xl text-sm text-ink focus:outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] font-semibold text-ink-2 mb-1">Play in browser link</label>
                      <input
                        type="url"
                        placeholder="https://yourname.itch.io/game"
                        value={formData.playUrl || ''}
                        onChange={(e) => setFormData({ ...formData, playUrl: e.target.value })}
                        className="w-full px-3 py-2 bg-white/80 border border-black/10 rounded-xl text-sm text-ink focus:outline-none focus:border-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] font-semibold text-ink-2 mb-1">Source code link</label>
                      <input
                        type="url"
                        placeholder="https://github.com/you/repo"
                        value={formData.sourceUrl || ''}
                        onChange={(e) => setFormData({ ...formData, sourceUrl: e.target.value })}
                        className="w-full px-3 py-2 bg-white/80 border border-black/10 rounded-xl text-sm text-ink focus:outline-none focus:border-accent"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[13px] font-semibold text-ink-2 mb-1">What I built (one item per line)</label>
                    <textarea
                      rows={4}
                      placeholder={'Combo system with animation-cancel windows\nCustom HDRP shader for the rift effect'}
                      value={(formData.technicalHighlights || []).join('\n')}
                      onChange={(e) => setFormData({ ...formData, technicalHighlights: e.target.value.split('\n') })}
                      onBlur={(e) => setFormData({ ...formData, technicalHighlights: e.target.value.split('\n').map((l) => l.trim()).filter(Boolean) })}
                      className="w-full px-3 py-2 bg-white/80 border border-black/10 rounded-xl text-sm text-ink focus:outline-none focus:border-accent"
                    />
                  </div>
                  <label className="flex items-center gap-2.5 text-[15px] font-medium text-ink cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.featured)}
                      onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                      className="h-4 w-4 accent-[#6d4aff]"
                    />
                    Feature this game on the home page
                  </label>
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-ink-2 mb-1">About this game</label>
                  <textarea
                    rows={4}
                    value={formData.detailedOverview || ''}
                    onChange={(e) => setFormData({ ...formData, detailedOverview: e.target.value })}
                    className="w-full px-3 py-2 bg-white/80 border border-black/10 rounded-xl text-xs text-ink focus:outline-none focus:border-accent"
                  />
                </div>

                {/* MEDIA, COVER IMAGE & IN-GAME SCREENSHOTS */}
                <div className="p-4 rounded-xl bg-white/55 border border-black/10 space-y-4">
                  <h4 className="text-[10px] font-bold text-accent flex items-center gap-2">
                    <ImageIcon className="w-4 h-4" /> Cover Image & Media Assets
                  </h4>

                  <div>
                    <label className="block text-[13px] font-semibold text-ink-2 mb-1">Main Cover Image URL / Upload</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={formData.coverImage || ''}
                        onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                        className="flex-1 px-3 py-2 bg-white/80 border border-black/10 rounded-xl text-xs text-ink"
                      />
                      <label className="px-3 py-2 bg-white hover:bg-black/[0.08] text-ink rounded-xl text-xs cursor-pointer flex items-center gap-1.5 shrink-0 border border-black/10">
                        <Upload className="w-3.5 h-3.5 text-accent" />
                        <span>Upload File</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, 'cover')}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>

                  {/* IN-GAME SCREENSHOTS GALLERY */}
                  <div className="pt-2 border-t border-black/5 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="block text-[11px] font-bold text-ink-2">
                        In-Game Screenshots ({formData.screenshots?.length || 0})
                      </label>
                      <label className="px-3 py-1.5 bg-accent/10 hover:bg-accent/20 text-accent-ink border border-accent/30 rounded-xl text-xs cursor-pointer flex items-center gap-1.5 transition-colors">
                        <Upload className="w-3.5 h-3.5 text-accent" />
                        <span>Add Screenshot File</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, 'screenshot')}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* Screenshot Previews Grid */}
                    {formData.screenshots && formData.screenshots.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {formData.screenshots.map((url, idx) => (
                          <div key={idx} className="relative group rounded-xl overflow-hidden border border-black/10 bg-black/5 aspect-video">
                            <img src={url} alt={`Screenshot ${idx + 1}`} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-white/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setFormData((prev) => ({
                                    ...prev,
                                    screenshots: prev.screenshots.filter((_, i) => i !== idx)
                                  }));
                                }}
                                className="p-1.5 rounded-lg bg-rose-500/80 hover:bg-rose-600 text-ink text-xs transition-colors"
                                title="Delete Screenshot"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-white/70 text-[9px] text-ink-2">
                              #{idx + 1}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-ink-3 italic">No in-game screenshots added yet.</p>
                    )}

                    {/* Quick Image URL Adder */}
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        id="custom-screenshot-url-input"
                        placeholder="Or paste direct image URL (https://...)"
                        className="flex-1 px-3 py-1.5 bg-white/80 border border-black/10 rounded-xl text-xs text-ink"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const el = document.getElementById('custom-screenshot-url-input') as HTMLInputElement;
                          if (el && el.value.trim()) {
                            setFormData((prev) => ({
                              ...prev,
                              screenshots: [...(prev.screenshots || []), el.value.trim()]
                            }));
                            el.value = '';
                          }
                        }}
                        className="px-3 py-1.5 bg-white hover:bg-black/[0.08] text-ink border border-black/10 rounded-xl text-xs cursor-pointer"
                      >
                        Add URL
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[13px] font-semibold text-ink-2 mb-1">Gameplay Trailer YouTube Embed URL</label>
                    <input
                      type="text"
                      placeholder="e.g. https://www.youtube.com/embed/XXXXXX"
                      value={formData.trailerUrl || ''}
                      onChange={(e) => setFormData({ ...formData, trailerUrl: e.target.value })}
                      className="w-full px-3 py-2 bg-white/80 border border-black/10 rounded-xl text-xs text-ink"
                    />
                  </div>
                </div>

                {/* UPLOADABLE BUILD FILES MANAGEMENT */}
                <div className="p-4 rounded-xl bg-white/55 border border-black/10 space-y-4">
                  <h4 className="text-[10px] font-bold text-accent flex items-center gap-2">
                    <FileArchive className="w-4 h-4" /> Downloadable Game Build Manager (.zip, .apk, .exe)
                  </h4>

                  {/* Existing Builds List with Editable Version & Fields */}
                  <div className="space-y-3">
                    {formData.builds && formData.builds.length > 0 ? (
                      formData.builds.map((b) => (
                        <div key={b.id} className="p-3.5 rounded-xl bg-white/80 border border-black/10 space-y-2.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 flex-1">
                              <span className="font-bold text-accent-ink text-[10px] bg-accent/10 px-2 py-0.5 rounded border border-accent/30">
                                {b.platform}
                              </span>
                              <span className="text-ink-2 text-[10px]">
                                ({b.fileSize} • {b.fileName})
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveBuild(b.id)}
                              className="p-1 text-ink-3 hover:text-rose-400 transition-colors cursor-pointer"
                              title="Delete this build"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <div>
                              <label className="block text-[12px] font-semibold text-ink-2 mb-0.5">Build Title</label>
                              <input
                                type="text"
                                value={b.title || ''}
                                onChange={(e) => handleUpdateBuildField(b.id, 'title', e.target.value)}
                                className="w-full px-2.5 py-1.5 bg-white/80 border border-black/10 rounded-lg text-xs text-ink focus:outline-none focus:border-accent"
                                placeholder="e.g. Win64 Standalone"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] text-accent-ink font-bold mb-0.5">Build Version *</label>
                              <input
                                type="text"
                                value={b.version || ''}
                                onChange={(e) => handleUpdateBuildField(b.id, 'version', e.target.value)}
                                className="w-full px-2.5 py-1.5 bg-accent/10 border border-accent/40 rounded-lg text-xs text-accent-ink font-bold focus:outline-none focus:border-accent"
                                placeholder="e.g. 1.2.0"
                              />
                            </div>

                            <div>
                              <label className="block text-[12px] font-semibold text-ink-2 mb-0.5">Platform</label>
                              <select
                                value={b.platform}
                                onChange={(e) => handleUpdateBuildField(b.id, 'platform', e.target.value as PlatformType)}
                                className="w-full px-2.5 py-1.5 bg-white/80 border border-black/10 rounded-lg text-xs text-ink focus:outline-none focus:border-accent"
                              >
                                <option value="windows">Windows</option>
                                <option value="mac">macOS</option>
                                <option value="linux">Linux</option>
                                <option value="webgl">WebGL</option>
                                <option value="android">Android</option>
                                <option value="ios">iOS</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[12px] font-semibold text-ink-2 mb-0.5">File URL / Download Link</label>
                            <input
                              type="text"
                              value={b.fileUrl || ''}
                              onChange={(e) => handleUpdateBuildField(b.id, 'fileUrl', e.target.value)}
                              className="w-full px-2.5 py-1.5 bg-white/80 border border-black/10 rounded-lg text-[11px] text-ink-2 focus:outline-none focus:border-accent"
                              placeholder="File path or URL"
                            />
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-ink-3 italic">No build files attached to this game yet.</p>
                    )}
                  </div>

                  {/* Inline Add Build Sub-Form */}
                  <div className="p-4 rounded-xl bg-white/80 border border-black/10 space-y-3">
                    <span className="text-xs font-bold text-ink block">Add / Upload New Build File</span>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <select
                        value={newBuildPlatform}
                        onChange={(e) => setNewBuildPlatform(e.target.value as PlatformType)}
                        className="px-2.5 py-2 bg-white/80 border border-black/10 rounded-xl text-xs text-ink"
                      >
                        <option value="windows">Windows (.exe / .zip)</option>
                        <option value="mac">macOS (.app / .zip)</option>
                        <option value="linux">Linux (.AppImage)</option>
                        <option value="webgl">WebGL Browser</option>
                        <option value="android">Android (.apk)</option>
                      </select>

                      <input
                        type="text"
                        placeholder="Build Title (e.g. Win64 v1.2)"
                        value={newBuildTitle}
                        onChange={(e) => setNewBuildTitle(e.target.value)}
                        className="px-2.5 py-2 bg-white/80 border border-black/10 rounded-xl text-xs text-ink"
                      />

                      <input
                        type="text"
                        placeholder="Version (e.g. 1.2.0)"
                        value={newBuildVersion}
                        onChange={(e) => setNewBuildVersion(e.target.value)}
                        className="px-2.5 py-2 bg-white/80 border border-black/10 rounded-xl text-xs text-ink"
                      />
                    </div>

                    {/* Upload Build File Trigger */}
                    <div className="flex gap-2 items-center">
                      <input
                        type="text"
                        placeholder="File URL or upload game archive"
                        value={newBuildFileUrl}
                        onChange={(e) => setNewBuildFileUrl(e.target.value)}
                        className="flex-1 px-3 py-2 bg-white/80 border border-black/10 rounded-xl text-xs text-ink"
                      />

                      <label className="px-3 py-2 bg-ink hover:bg-[#2a2a31] text-ink rounded-xl text-xs font-extrabold cursor-pointer flex items-center gap-1 shrink-0 ">
                        <Upload className="w-3.5 h-3.5 text-ink" />
                        <span>Upload .zip/.apk</span>
                        <input
                          type="file"
                          accept=".zip,.rar,.7z,.apk,.exe,.app,.AppImage,.tar,.gz,*/*"
                          onChange={(e) => handleFileUpload(e, 'build')}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddBuild}
                      className="w-full py-2.5 rounded-xl bg-black/[0.05] hover:bg-black/[0.08] text-accent-ink border border-black/10 font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 text-accent" />
                      <span>Attach Build File to Project</span>
                    </button>
                  </div>

                </div>

              </form>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 text-ink-3">
                <Sparkles className="w-12 h-12 mb-3 text-ink-3 animate-pulse" />
                <h3 className="text-xs text-ink-2 mb-1">Pick a game on the left or add a new one</h3>
                <p className="text-xs text-ink-3 font-light max-w-md">Edit details, screenshots, trailer and build downloads.</p>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

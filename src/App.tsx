import React, { useState, useEffect, useMemo } from 'react';
import { GameProject, GameStatus } from './types';
import { INITIAL_GAMES } from './data/initialGames';
import { Header } from './components/Header';
import { HomeBento } from './components/HomeBento';
import { GameCard } from './components/GameCard';
import { GameDetailPage } from './components/GameDetailPage';
import { AdminCMSModal } from './components/AdminCMSModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AboutDevModal } from './components/AboutDevModal';
import { ContactModal } from './components/ContactModal';
import { Gamepad2 } from 'lucide-react';
import { SITE } from './siteConfig';
import {
  subscribeGames,
  saveGameToFirestore,
  deleteGameFromFirestore,
  watchAuth,
  signOutAdmin
} from './lib/firebase';

export default function App() {
  const [games, setGames] = useState<GameProject[]>(() => {
    const local = localStorage.getItem('mozzie_portfolio_games');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        console.warn('Failed to parse local games storage');
      }
    }
    return INITIAL_GAMES;
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Sync games to localStorage whenever games state changes as a fast cache fallback
  useEffect(() => {
    try {
      localStorage.setItem('mozzie_portfolio_games', JSON.stringify(games));
    } catch (e) {
      console.warn('LocalStorage quota or write error:', e);
    }
  }, [games]);

  // Realtime Firestore Subscription for global persistence across all IPs & devices
  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeGames(
      (firestoreGames) => {
        setGames(firestoreGames);
        setLoading(false);
      },
      (err) => {
        console.warn('Firestore subscription failed, using local/cached state:', err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Active Selected Game for Detail View
  const [selectedGame, setSelectedGame] = useState<GameProject | null>(null);

  // Keep selectedGame synchronized with updated games list
  useEffect(() => {
    if (selectedGame) {
      const updated = games.find((g) => g.id === selectedGame.id);
      if (updated) setSelectedGame(updated);
    }
  }, [games]);

  // Admin auth comes from Firebase Auth; the session survives reloads.
  // This flag only decides what the UI shows. Firestore rules do the real check.
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);
  // Optional token for the Express API (uploads) when that backend is deployed.
  const [adminToken, setAdminToken] = useState<string>(() => {
    return sessionStorage.getItem('mozzie_api_token') || '';
  });

  useEffect(() => {
    // Old builds kept passwords in localStorage; remove them.
    localStorage.removeItem('mozzie_admin_token');
    localStorage.removeItem('mozzie_admin_logged_in');
    return watchAuth((user) => setIsAdminLoggedIn(Boolean(user)));
  }, []);

  // Modal toggles
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  const handleSuccessAdminLogin = (apiToken: string | null) => {
    setIsAdminLoggedIn(true);
    if (apiToken) {
      setAdminToken(apiToken);
      sessionStorage.setItem('mozzie_api_token', apiToken);
    }
    setAdminLoginOpen(false);
    setAdminOpen(true);
  };

  const handleLogoutAdmin = async () => {
    await signOutAdmin().catch((err) => console.warn('Sign-out failed:', err));
    setIsAdminLoggedIn(false);
    setAdminToken('');
    sessionStorage.removeItem('mozzie_api_token');
    setAdminOpen(false);
  };

  // Status filter for the games list ('ALL' shows everything)
  const [statusFilter, setStatusFilter] = useState<'ALL' | GameStatus>('ALL');

  // Save game project to Firestore & Express API
  const handleSaveGame = async (gameToSave: GameProject, isNew: boolean) => {
    // Save directly to Firestore for global cross-device synchronization
    try {
      await saveGameToFirestore(gameToSave);
    } catch (err) {
      console.error('Firestore save error:', err);
    }

    // Local optimistic update
    setGames((prev) => {
      if (isNew) return [gameToSave, ...prev];
      return prev.map((g) => (g.id === gameToSave.id ? gameToSave : g));
    });

    if (selectedGame && selectedGame.id === gameToSave.id) {
      setSelectedGame(gameToSave);
    }

    // Try Express backend if running
    try {
      const url = isNew ? '/api/games' : `/api/games/${gameToSave.id}`;
      const method = isNew ? 'POST' : 'PUT';

      await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'x-admin-key': adminToken
        },
        body: JSON.stringify(gameToSave)
      });
    } catch (err: any) {
      console.warn('Backend save API unavailable, saved to Firestore & browser storage:', err);
    }
  };

  // Delete game in Firestore & API
  const handleDeleteGame = async (gameId: string) => {
    try {
      await deleteGameFromFirestore(gameId);
    } catch (err) {
      console.error('Firestore delete error:', err);
    }

    setGames((prev) => prev.filter((g) => g.id !== gameId));
    if (selectedGame?.id === gameId) {
      setSelectedGame(null);
    }

    try {
      await fetch(`/api/games/${gameId}`, { 
        method: 'DELETE',
        headers: {
          'x-admin-key': adminToken
        }
      });
    } catch (err: any) {
      console.warn('Backend delete API unavailable, deleted from Firestore & browser storage:', err);
    }
  };

  // Featured game for the big widget
  const featuredGame = useMemo(() => games.find((g) => g.featured) || games[0], [games]);

  // Only offer filter chips for statuses that actually exist
  const statuses = useMemo(() => {
    const order: GameStatus[] = ['Released', 'Playable Demo', 'Early Access', 'In Development', 'Prototype'];
    const present = new Set(games.map((g) => g.status));
    return order.filter((s) => present.has(s));
  }, [games]);

  // Featured first, then newest
  const visibleGames = useMemo(() => {
    return games
      .filter((g) => statusFilter === 'ALL' || g.status === statusFilter)
      .sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return new Date(b.releaseDate || 0).getTime() - new Date(a.releaseDate || 0).getTime();
      });
  }, [games, statusFilter]);

  const openAdmin = () => (isAdminLoggedIn ? setAdminOpen(true) : setAdminLoginOpen(true));
  const goHome = () => {
    setSelectedGame(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Soft color behind the glass */}
      <div className="ambient" aria-hidden="true"><i /><i /><i /></div>

      <Header
        activeTab={selectedGame ? 'detail' : 'showcase'}
        onNavigateHome={goHome}
        onOpenAbout={() => setAboutOpen(true)}
        onOpenContact={() => setContactOpen(true)}
        isAdminLoggedIn={isAdminLoggedIn}
        onOpenAdmin={openAdmin}
        onLogoutAdmin={handleLogoutAdmin}
      />

      <main className="flex-1 pb-28 sm:pb-12">
        {selectedGame ? (
          <GameDetailPage game={selectedGame} onBack={goHome} />
        ) : (
          <div className="mx-auto max-w-[1180px] px-4 sm:px-6 pt-8 sm:pt-10">
            <HomeBento
              games={games}
              featured={featuredGame}
              onSelectGame={setSelectedGame}
              onOpenContact={() => setContactOpen(true)}
              onOpenAbout={() => setAboutOpen(true)}
            />

            {/* Games */}
            <div className="mt-10 mb-4 flex flex-wrap items-center justify-between gap-3 px-1">
              <h2 className="text-[26px] font-extrabold tracking-[-0.025em]">Games</h2>
              {statuses.length > 1 && (
                <div className="glass no-scrollbar flex max-w-full overflow-x-auto rounded-full p-1" role="group" aria-label="Filter by status">
                  {(['ALL', ...statuses] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setStatusFilter(s)}
                      aria-pressed={statusFilter === s}
                      className={`whitespace-nowrap rounded-full px-4 py-1.5 text-[14px] font-medium transition-colors ${
                        statusFilter === s ? 'bg-ink text-white' : 'hover:bg-white/70'
                      }`}
                    >
                      {s === 'ALL' ? 'All' : s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {visibleGames.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-[18px]">
                {visibleGames.map((game) => (
                  <GameCard key={game.id} game={game} onSelectGame={setSelectedGame} />
                ))}
              </div>
            ) : (
              <div className="glass rounded-[28px] p-10 text-center">
                <Gamepad2 className="mx-auto mb-3 h-10 w-10 text-ink-3" />
                <h3 className="text-[19px] font-bold">{loading ? 'Loading games…' : 'No games here yet'}</h3>
                {!loading && isAdminLoggedIn && (
                  <button onClick={() => setAdminOpen(true)} className="pill pill-dark mt-4">Add a game</button>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="mx-auto w-full max-w-[1180px] px-4 sm:px-6 pb-28 sm:pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-6 text-[14px] text-ink-2">
          <span>© {new Date().getFullYear()} {SITE.name}</span>
          {!isAdminLoggedIn && (
            <button onClick={openAdmin} className="text-ink-3 hover:text-ink">Admin</button>
          )}
        </div>
      </footer>

      {adminOpen && (
        <AdminCMSModal
          games={games}
          adminToken={adminToken}
          onClose={() => setAdminOpen(false)}
          onSaveGame={handleSaveGame}
          onDeleteGame={handleDeleteGame}
        />
      )}
      {adminLoginOpen && <AdminLoginModal onClose={() => setAdminLoginOpen(false)} onSuccessLogin={handleSuccessAdminLogin} />}
      {aboutOpen && <AboutDevModal onClose={() => setAboutOpen(false)} onOpenContact={() => setContactOpen(true)} />}
      {contactOpen && <ContactModal onClose={() => setContactOpen(false)} />}
    </div>
  );
}

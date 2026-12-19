import React, { useEffect, useState } from 'react';
import { ArrowLeft, Play, Download, Code2, Check, X, ChevronLeft, ChevronRight, Globe } from 'lucide-react';
import { GameProject, GameBuild } from '../types';
import { StatusBadge } from './StatusBadge';
import { PlatformIcon, PLATFORM_NAME } from './PlatformIcon';

interface GameDetailPageProps {
  game: GameProject;
  onBack: () => void;
}

/** Only http(s) and site-relative links are rendered; anything else is dropped. */
const safeUrl = (url?: string) => {
  if (!url) return '';
  const u = url.trim();
  return /^https?:\/\//i.test(u) || u.startsWith('/') ? u : '';
};

export const GameDetailPage: React.FC<GameDetailPageProps> = ({ game, onBack }) => {
  const gallery = (game.screenshots?.length ? game.screenshots : [game.coverImage]).filter(Boolean);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ tone: 'ok' | 'warn'; text: string } | null>(null);

  // Start at the top whenever a different game opens.
  useEffect(() => window.scrollTo({ top: 0 }), [game.id]);

  // Arrow keys and Esc in the lightbox.
  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i === null ? i : (i + 1) % gallery.length));
      if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i === null ? i : (i - 1 + gallery.length) % gallery.length));
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [lightboxIndex, gallery.length]);

  const handleDownload = (build: GameBuild) => {
    const url = build.fileUrl || '';
    if (url.startsWith('blob:') || url.startsWith('data:')) {
      setNotice({ tone: 'warn', text: `The ${PLATFORM_NAME[build.platform]} build link has expired. It needs to be uploaded again.` });
      return;
    }
    if (/^https?:\/\//i.test(url)) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else if (url.startsWith('/uploads/') || url.startsWith('uploads/')) {
      const link = document.createElement('a');
      link.href = `/api/download?file=${encodeURIComponent(url)}`;
      link.download = build.fileName || `${game.title.replace(/\s+/g, '_')}_${build.platform}.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
    } else {
      setNotice({ tone: 'warn', text: 'This build has no download link yet.' });
      return;
    }
    setNotice({ tone: 'ok', text: `Downloading ${build.fileName || build.title}. Check your browser’s downloads.` });
    setTimeout(() => setNotice(null), 6000);
  };

  const year = game.releaseDate ? new Date(game.releaseDate).getFullYear() : NaN;
  const facts = [
    game.role && { k: 'Role', v: game.role },
    game.team && { k: 'Team', v: game.team },
    game.duration && { k: 'Duration', v: game.duration },
    { k: 'Engine', v: game.unityVersion, sub: game.renderPipeline },
    !Number.isNaN(year) && { k: game.status === 'Released' ? 'Released' : 'Started', v: String(year) }
  ].filter(Boolean).slice(0, 4) as { k: string; v: string; sub?: string }[];

  const playUrl = safeUrl(game.playUrl);
  const sourceUrl = safeUrl(game.sourceUrl);
  const trailerUrl = safeUrl(game.trailerUrl);
  const overview = game.detailedOverview || game.description;

  return (
    <div className="mx-auto max-w-[1180px] px-4 sm:px-6 pt-6 pb-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[30px] sm:rounded-[36px] aspect-[4/5] sm:aspect-[21/9] shadow-[0_30px_60px_-24px_rgba(60,30,120,.45)]">
        <img src={game.coverImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <button onClick={onBack} className="glass round absolute left-4 top-4" aria-label="Back to games">
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="glass glass-strong absolute left-3 right-3 bottom-3 sm:left-5 sm:right-auto sm:bottom-5 sm:w-[min(520px,calc(100%-40px))] rounded-[24px] sm:rounded-[28px] p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2 text-[13px] font-semibold text-ink-2">
            <StatusBadge status={game.status} />
            <span>{game.genre?.join(', ')}</span>
          </div>
          <h1 className="mt-2 text-[30px] sm:text-[40px] font-extrabold leading-[1.02] tracking-[-0.035em]">{game.title}</h1>
          <p className="mt-2 text-[15px] sm:text-[17px] text-ink-2">{game.tagline}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {playUrl && (
              <a href={playUrl} target="_blank" rel="noopener noreferrer" className="pill pill-dark">
                <Globe className="w-4 h-4" /> Play in browser
              </a>
            )}
            {game.builds?.length > 0 && (
              <a href="#downloads" className={`pill ${playUrl ? 'pill-light' : 'pill-dark'}`}>
                <Download className="w-4 h-4" /> Download
              </a>
            )}
            {trailerUrl && (
              <a href="#trailer" className="pill pill-light">
                <Play className="w-4 h-4 fill-current" /> Trailer
              </a>
            )}
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px] items-start">
        {/* Main column */}
        <div className="space-y-6 min-w-0">
          {/* Facts on phones sit right under the hero */}
          <FactTiles facts={facts} className="lg:hidden" />

          {overview && (
            <section className="glass rounded-[28px] p-5 sm:p-7">
              <h2 className="text-[22px] font-bold tracking-tight">About this game</h2>
              <p className="mt-2 whitespace-pre-line text-[16px] leading-[1.6] text-ink max-w-[68ch]">{overview}</p>
            </section>
          )}

          {game.technicalHighlights?.length > 0 && (
            <section className="glass rounded-[28px] p-5 sm:p-7">
              <h2 className="text-[22px] font-bold tracking-tight">What I built</h2>
              <ul className="mt-3 space-y-2">
                {game.technicalHighlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-3 rounded-2xl bg-white/70 px-4 py-3 text-[16px]">
                    <Check className="mt-0.5 w-5 h-5 shrink-0 text-accent" strokeWidth={2.6} />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {gallery.length > 0 && (
            <section aria-label="Screenshots">
              <h2 className="px-1 text-[22px] font-bold tracking-tight">Screenshots</h2>
              <div className="no-scrollbar mt-3 -mx-4 sm:mx-0 flex gap-3 overflow-x-auto px-4 sm:px-0 snap-x snap-mandatory">
                {gallery.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setLightboxIndex(i)}
                    className="snap-start shrink-0 basis-[84%] sm:basis-[62%] aspect-video overflow-hidden rounded-[22px] bg-white/60"
                    aria-label={`Open screenshot ${i + 1}`}
                  >
                    <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {trailerUrl && (
            <section id="trailer" className="glass rounded-[28px] p-3 sm:p-4 scroll-mt-24">
              <h2 className="px-2 pt-1 pb-3 text-[22px] font-bold tracking-tight">Trailer</h2>
              <div className="aspect-video overflow-hidden rounded-[20px] bg-black">
                <iframe
                  src={trailerUrl}
                  title={`${game.title} trailer`}
                  className="h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </section>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-6 lg:sticky lg:top-24">
          <FactTiles facts={facts} className="hidden lg:grid" />

          {(game.builds?.length > 0 || playUrl) && (
            <section id="downloads" className="glass rounded-[28px] p-5 scroll-mt-24">
              <h2 className="text-[20px] font-bold tracking-tight">Play it</h2>
              {notice && (
                <div
                  role="status"
                  className={`mt-3 rounded-2xl px-4 py-3 text-[14px] ${
                    notice.tone === 'ok' ? 'bg-[#e3f7ec] text-[#1c7a47]' : 'bg-[#fff2db] text-[#8a5300]'
                  }`}
                >
                  {notice.text}
                </div>
              )}
              <div className="mt-3 space-y-2">
                {playUrl && (
                  <a href={playUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-[20px] bg-white/75 p-3 hover:bg-white">
                    <span className="grid h-11 w-11 place-items-center rounded-[14px] bg-white"><Globe className="w-5 h-5" /></span>
                    <span className="flex-1 font-semibold">Play in browser</span>
                    <span className="pill pill-dark pill-sm">Play</span>
                  </a>
                )}
                {game.builds?.map((b) => (
                  <div key={b.id} className="flex items-center gap-3 rounded-[20px] bg-white/75 p-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-white">
                      <PlatformIcon platform={b.platform} className="w-5 h-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold">{PLATFORM_NAME[b.platform] ?? b.platform}</div>
                      <div className="truncate text-[13px] text-ink-2">
                        {[b.version && `v${b.version}`, b.fileSize].filter(Boolean).join(' · ')}
                      </div>
                    </div>
                    <button onClick={() => handleDownload(b)} className="pill pill-dark pill-sm">Download</button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {sourceUrl && (
            <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="glass flex items-center gap-3 rounded-[24px] p-4 hover:bg-white/80">
              <span className="grid h-11 w-11 place-items-center rounded-[14px] bg-white"><Code2 className="w-5 h-5" /></span>
              <span className="flex-1 font-semibold">Source code</span>
              <ChevronRight className="w-5 h-5 text-ink-3" />
            </a>
          )}

          {game.minRequirements && (
            <section className="glass rounded-[28px] p-5">
              <h2 className="text-[20px] font-bold tracking-tight">Minimum requirements</h2>
              <dl className="mt-3 divide-y divide-black/5 text-[15px]">
                {[
                  ['OS', game.minRequirements.os],
                  ['Processor', game.minRequirements.processor],
                  ['Memory', game.minRequirements.memory],
                  ['Graphics', game.minRequirements.graphics],
                  ['DirectX', game.minRequirements.directX],
                  ['Storage', game.minRequirements.storage]
                ].filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-2">
                    <dt className="text-ink-2">{k}</dt>
                    <dd className="text-right font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </aside>
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(10,10,20,.82)] p-4 animate-fadeIn"
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Screenshot viewer"
        >
          <img
            src={gallery[lightboxIndex]}
            alt={`Screenshot ${lightboxIndex + 1} of ${gallery.length}`}
            className="max-h-[86vh] w-auto max-w-full rounded-[22px] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button className="glass round absolute right-4 top-4" aria-label="Close" onClick={() => setLightboxIndex(null)}>
            <X className="w-5 h-5" />
          </button>
          {gallery.length > 1 && (
            <>
              <button
                className="glass round absolute left-4 top-1/2 -translate-y-1/2"
                aria-label="Previous screenshot"
                onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex - 1 + gallery.length) % gallery.length); }}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                className="glass round absolute right-4 top-1/2 -translate-y-1/2"
                aria-label="Next screenshot"
                onClick={(e) => { e.stopPropagation(); setLightboxIndex((lightboxIndex + 1) % gallery.length); }}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};

const FactTiles: React.FC<{ facts: { k: string; v: string; sub?: string }[]; className?: string }> = ({ facts, className = '' }) => (
  <div className={`grid grid-cols-2 gap-3 ${className}`}>
    {facts.map((f) => (
      <div key={f.k} className="glass rounded-[22px] p-4 min-h-[96px] flex flex-col justify-between">
        <div className="text-[13px] font-semibold text-ink-3">{f.k}</div>
        <div>
          <div className="text-[17px] font-bold leading-snug">{f.v}</div>
          {f.sub && <div className="text-[13px] font-semibold text-ink-3">{f.sub}</div>}
        </div>
      </div>
    ))}
  </div>
);

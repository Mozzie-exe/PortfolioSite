import React from 'react';
import { ArrowRight, Hammer, FileText, Layers, Monitor, Mail } from 'lucide-react';
import { GameProject, PlatformType } from '../types';
import { SITE } from '../siteConfig';
import { PlatformIcon, PLATFORM_NAME, platformsOf } from './PlatformIcon';

interface HomeBentoProps {
  games: GameProject[];
  featured?: GameProject;
  onSelectGame: (game: GameProject) => void;
  onOpenContact: () => void;
  onOpenAbout: () => void;
}

const IN_PROGRESS = ['In Development', 'Prototype', 'Early Access'];

/** Home screen: widgets that introduce the developer before the game list. */
export const HomeBento: React.FC<HomeBentoProps> = ({ games, featured, onSelectGame, onOpenContact, onOpenAbout }) => {
  const nowBuilding = games.find((g) => IN_PROGRESS.includes(g.status) && g.id !== featured?.id);
  const shippedPlatforms: PlatformType[] = platformsOf(games.flatMap((g) => g.builds || []));

  return (
    <section className="bento" aria-label="Overview">
      {/* Profile */}
      <article className="widget w-2x1 glass flex items-center gap-4 sm:gap-5">
        <div className="grid h-16 w-16 sm:h-24 sm:w-24 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent to-[#ff7aa8] text-white text-3xl sm:text-4xl font-extrabold">
          {SITE.name.charAt(0)}
        </div>
        <div className="min-w-0">
          <h1 className="text-[22px] sm:text-[28px] font-extrabold leading-tight tracking-[-0.03em]">{SITE.name}</h1>
          <p className="text-[14px] sm:text-[15px] text-ink-2 mt-1 line-clamp-2">{SITE.role}</p>
          {SITE.openToWork && (
            <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#e3f7ec] px-2.5 py-1 text-[13px] font-semibold text-[#1c7a47]">
              <i className="h-[7px] w-[7px] rounded-full bg-current" /> Open to work
            </span>
          )}
        </div>
      </article>

      {/* Featured game */}
      {featured && (
        <article
          className="widget w-2x2 !p-0 cursor-pointer group shadow-[0_30px_60px_-24px_rgba(80,40,140,.45)]"
          onClick={() => onSelectGame(featured)}
          onKeyDown={(e) => e.key === 'Enter' && onSelectGame(featured)}
          tabIndex={0}
          aria-label={`Open ${featured.title}`}
        >
          <img src={featured.coverImage} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
          <span className="glass absolute left-3.5 top-3.5 rounded-full px-3 py-1 text-[13px] font-semibold">Featured</span>
          <div className="glass glass-strong absolute left-3 right-3 bottom-3 rounded-[22px] p-4 sm:p-5">
            <h2 className="text-[22px] sm:text-[28px] font-extrabold leading-none tracking-[-0.03em]">{featured.title}</h2>
            <p className="mt-1.5 text-[14px] sm:text-[15px] text-ink-2 line-clamp-2">{featured.tagline}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="pill pill-dark pill-sm">
                View project <ArrowRight className="w-4 h-4" />
              </span>
              <span className="text-[13px] text-ink-2 hidden sm:inline">
                {[featured.role, `${featured.unityVersion} ${featured.renderPipeline}`].filter(Boolean).join(' · ')}
              </span>
            </div>
          </div>
        </article>
      )}

      {/* Now building */}
      {nowBuilding && (
        <article
          className="widget glass cursor-pointer"
          onClick={() => onSelectGame(nowBuilding)}
          onKeyDown={(e) => e.key === 'Enter' && onSelectGame(nowBuilding)}
          tabIndex={0}
        >
          <div className="widget-label"><Hammer /> Now building</div>
          <div className="mt-3 flex items-center gap-2.5">
            <img src={nowBuilding.coverImage} alt="" className="h-11 w-11 shrink-0 rounded-xl object-cover" />
            <div className="font-bold leading-tight line-clamp-2">{nowBuilding.title}</div>
          </div>
          <p className="mt-2.5 text-[14px] text-ink-2 line-clamp-2">{nowBuilding.tagline}</p>
        </article>
      )}

      {/* Résumé or About */}
      {SITE.resumeUrl ? (
        <a href={SITE.resumeUrl} target="_blank" rel="noopener noreferrer" className="widget glass flex flex-col justify-between">
          <div className="widget-label"><FileText /> Résumé</div>
          <div>
            <div className="font-bold text-[17px] leading-snug">Experience, skills and education</div>
            <span className="pill pill-soft pill-sm mt-3 text-accent-ink">Download PDF</span>
          </div>
        </a>
      ) : (
        <button onClick={onOpenAbout} className="widget glass flex flex-col justify-between text-left">
          <div className="widget-label"><FileText /> About me</div>
          <div>
            <div className="font-semibold text-[15px] leading-snug text-ink-2 line-clamp-3">{SITE.about}</div>
            <span className="mt-2 inline-block text-[15px] font-semibold text-accent-ink">Read more</span>
          </div>
        </button>
      )}

      {/* Toolkit */}
      <article className="widget glass">
        <div className="widget-label"><Layers /> Toolkit</div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {SITE.toolkit.map((t) => (
            <span key={t} className="rounded-[10px] bg-white/80 px-2.5 py-1 text-[13px] sm:text-[14px] font-medium">{t}</span>
          ))}
        </div>
      </article>

      {/* Platforms */}
      {shippedPlatforms.length > 0 && (
        <article className="widget w-2x1 glass">
          <div className="widget-label"><Monitor /> Platforms I ship to</div>
          <div className="mt-3 flex flex-wrap gap-2">
            {shippedPlatforms.map((p) => (
              <div key={p} className="w-[76px] sm:w-[96px] rounded-2xl bg-white/75 px-1 py-3 text-center text-[12px] sm:text-[13px] font-semibold text-ink-2">
                <PlatformIcon platform={p} className="mx-auto mb-1.5 h-6 w-6 text-ink" />
                {PLATFORM_NAME[p]}
              </div>
            ))}
          </div>
        </article>
      )}

      {/* Contact */}
      <button
        onClick={onOpenContact}
        className="widget flex flex-col justify-between text-left text-white bg-gradient-to-br from-accent to-[#9b5cff] shadow-[0_20px_40px_-20px_rgba(109,74,255,.7)]"
      >
        <Mail className="h-8 w-8" />
        <div>
          <div className="text-[22px] font-bold leading-tight tracking-tight">Say hello</div>
          <div className="text-[14px] text-white/85">Work, collabs or game jams</div>
        </div>
      </button>
    </section>
  );
};

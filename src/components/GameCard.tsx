import React from 'react';
import { GameProject } from '../types';
import { StatusBadge } from './StatusBadge';
import { PlatformIcon, PLATFORM_NAME, platformsOf } from './PlatformIcon';

interface GameCardProps {
  game: GameProject;
  onSelectGame: (game: GameProject) => void;
}

/** Medium widget: square art on the left, what the game is and my part in it on the right. */
export const GameCard: React.FC<GameCardProps> = ({ game, onSelectGame }) => {
  const year = game.releaseDate ? new Date(game.releaseDate).getFullYear() : null;
  const platforms = platformsOf(game.builds);

  return (
    <article
      onClick={() => onSelectGame(game)}
      onKeyDown={(e) => e.key === 'Enter' && onSelectGame(game)}
      tabIndex={0}
      aria-label={`Open ${game.title}`}
      className="glass relative grid grid-cols-[104px_1fr] sm:grid-cols-[148px_1fr] gap-3 sm:gap-4 rounded-[26px] p-3 sm:p-3.5 cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
    >
      <div className="aspect-square overflow-hidden rounded-[18px] bg-white/60">
        <img src={game.coverImage} alt="" loading="lazy" className="h-full w-full object-cover" />
      </div>

      <div className="flex min-w-0 flex-col py-1 pr-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[18px] sm:text-[20px] font-bold leading-tight tracking-[-0.02em]">{game.title}</h3>
          {year && !Number.isNaN(year) && <span className="text-[13px] font-semibold text-ink-3 shrink-0">{year}</span>}
        </div>
        <p className="mt-0.5 text-[14px] text-ink-2 line-clamp-2">{game.tagline}</p>

        <div className="mt-auto flex items-center gap-2.5 pt-2.5 min-w-0">
          <StatusBadge status={game.status} />
          <span className="truncate text-[13px] text-ink-3">
            {game.role || game.genre?.slice(0, 2).join(', ')}
          </span>
          <span className="ml-auto hidden sm:flex items-center gap-1.5 text-ink-3 shrink-0">
            {platforms.map((p) => (
              <span key={p} title={PLATFORM_NAME[p]}><PlatformIcon platform={p} /></span>
            ))}
          </span>
        </div>
      </div>
    </article>
  );
};

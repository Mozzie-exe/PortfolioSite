import React from 'react';
import { PlatformType } from '../types';

// Brand-like glyphs drawn inline (lucide has no OS logos).
const PATHS: Record<PlatformType, React.ReactNode> = {
  windows: <path fill="currentColor" d="M3 5.5 10.5 4.4v7.1H3zM11.7 4.2 21 3v8.5h-9.3zM3 12.6h7.5v7.1L3 18.5zM11.7 12.6H21V21l-9.3-1.3z" />,
  mac: <path fill="currentColor" d="M16.4 12.6c0-2.4 2-3.5 2-3.6-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.8-.9-3-.8C7 7.3 5.6 8.2 4.8 9.6c-1.6 2.8-.4 6.9 1.2 9.1.8 1.1 1.7 2.3 2.8 2.3 1.1 0 1.6-.7 3-.7s1.8.7 3 .7 2-1.1 2.7-2.2c.9-1.3 1.2-2.5 1.2-2.6 0 0-2.3-.9-2.3-3.6zM14.2 5.6c.6-.7 1-1.8.9-2.8-.9 0-2 .6-2.6 1.4-.6.6-1.1 1.7-.9 2.7 1 .1 2-.5 2.6-1.3z" />,
  linux: <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 8 4 4-4 4" /><path d="M12 17h7" /></g>,
  webgl: <g fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" /></g>,
  android: <path fill="currentColor" d="M6 10h12v7a1 1 0 0 1-1 1h-1v2.5a1.5 1.5 0 0 1-3 0V18h-2v2.5a1.5 1.5 0 0 1-3 0V18H7a1 1 0 0 1-1-1zM3.5 10A1.5 1.5 0 0 1 5 11.5v4a1.5 1.5 0 0 1-3 0v-4A1.5 1.5 0 0 1 3.5 10zm17 0a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-3 0v-4a1.5 1.5 0 0 1 1.5-1.5zM6.1 9a6 6 0 0 1 3-4.5L8.2 3a.4.4 0 0 1 .7-.4l.9 1.5a6 6 0 0 1 4.4 0l.9-1.5a.4.4 0 0 1 .7.4l-.9 1.5A6 6 0 0 1 17.9 9z" />,
  ios: <g fill="none" stroke="currentColor" strokeWidth="2"><rect x="6" y="2.5" width="12" height="19" rx="3" /><path d="M10.5 18.5h3" strokeLinecap="round" /></g>
};

export const PLATFORM_NAME: Record<PlatformType, string> = {
  windows: 'Windows',
  mac: 'macOS',
  linux: 'Linux',
  webgl: 'Browser',
  android: 'Android',
  ios: 'iOS'
};

export const PlatformIcon: React.FC<{ platform: PlatformType; className?: string }> = ({ platform, className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    {PATHS[platform] ?? PATHS.windows}
  </svg>
);

/** Unique platforms a game ships on, in a stable order. */
export const platformsOf = (builds: { platform: PlatformType }[] = []): PlatformType[] => {
  const order: PlatformType[] = ['windows', 'mac', 'linux', 'android', 'ios', 'webgl'];
  const set = new Set(builds.map((b) => b.platform));
  return order.filter((p) => set.has(p));
};

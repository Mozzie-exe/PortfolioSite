import React from 'react';
import { Gamepad2, User, Mail, ShieldCheck, LogOut } from 'lucide-react';
import { SITE } from '../siteConfig';

interface HeaderProps {
  activeTab: 'showcase' | 'detail';
  onNavigateHome: () => void;
  onOpenAbout: () => void;
  onOpenContact: () => void;
  isAdminLoggedIn: boolean;
  onOpenAdmin: () => void;
  onLogoutAdmin: () => void;
}

/**
 * Desktop: a floating glass capsule at the top.
 * Phone: the same three destinations move to a floating tab bar at the bottom,
 * where thumbs reach them (iOS pattern).
 */
export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onNavigateHome,
  onOpenAbout,
  onOpenContact,
  isAdminLoggedIn,
  onOpenAdmin,
  onLogoutAdmin
}) => {
  const navBtn = 'px-4 py-2 rounded-full text-[15px] font-medium transition-colors hover:bg-white/70';

  return (
    <>
      {/* Top capsule */}
      <header className="sticky top-4 z-40 flex justify-center px-4">
        <nav className="glass flex items-center gap-1 rounded-full p-1.5" aria-label="Main">
          <button onClick={onNavigateHome} className="flex items-center gap-2.5 rounded-full pl-1.5 pr-3 py-1 font-bold">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-accent to-[#ff7aa8] text-white text-sm font-extrabold">
              {SITE.brand.charAt(0)}
            </span>
            <span>{SITE.brand}</span>
          </button>

          <div className="hidden sm:flex items-center gap-1">
            <button
              onClick={onNavigateHome}
              aria-current={activeTab === 'showcase' ? 'page' : undefined}
              className={`${navBtn} ${activeTab === 'showcase' ? 'bg-white shadow-sm font-semibold' : ''}`}
            >
              Games
            </button>
            <button onClick={onOpenAbout} className={navBtn}>About</button>
            <button onClick={onOpenContact} className="pill pill-dark !py-2 !px-4">Contact</button>
          </div>

          {isAdminLoggedIn && (
            <div className="flex items-center gap-1 pl-1">
              <button onClick={onOpenAdmin} className="pill pill-soft !py-2 !px-3.5 text-accent-ink" title="Open the content manager">
                <ShieldCheck className="w-4 h-4" />
                <span>CMS</span>
              </button>
              <button onClick={onLogoutAdmin} className="round !w-9 !h-9 hover:bg-white/70" title="Sign out" aria-label="Sign out">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </nav>
      </header>

      {/* Bottom tab bar (phones) */}
      <nav
        className="sm:hidden fixed left-4 right-4 bottom-[max(16px,env(safe-area-inset-bottom))] z-40 glass flex rounded-full p-1.5"
        aria-label="Tabs"
      >
        {[
          { label: 'Games', icon: Gamepad2, onClick: onNavigateHome, on: activeTab === 'showcase' },
          { label: 'About', icon: User, onClick: onOpenAbout, on: false },
          { label: 'Contact', icon: Mail, onClick: onOpenContact, on: false }
        ].map(({ label, icon: Icon, onClick, on }) => (
          <button
            key={label}
            onClick={onClick}
            className={`flex-1 flex flex-col items-center gap-0.5 rounded-full py-1.5 text-[11px] font-semibold ${
              on ? 'bg-white text-accent-ink shadow-sm' : 'text-ink-2'
            }`}
          >
            <Icon className="w-[22px] h-[22px]" strokeWidth={2.2} />
            {label}
          </button>
        ))}
      </nav>
    </>
  );
};

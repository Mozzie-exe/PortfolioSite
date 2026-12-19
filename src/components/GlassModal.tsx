import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

interface GlassModalProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string; // Tailwind max-w-* class
  icon?: React.ReactNode;
}

/**
 * Shared dialog: dimmed backdrop, glass sheet, Esc and backdrop click close it,
 * and focus moves into the sheet so keyboard users land in the right place.
 * On phones it docks to the bottom like an iOS sheet.
 */
export const GlassModal: React.FC<GlassModalProps> = ({ title, subtitle, onClose, children, maxWidth = 'max-w-md', icon }) => {
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    sheetRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
      <div className="scrim" onClick={onClose} aria-hidden="true" />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`relative glass glass-strong animate-sheet w-full ${maxWidth} max-h-[92vh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] outline-none`}
      >
        <div className="sm:hidden mx-auto mt-2 h-[5px] w-9 rounded-full bg-black/15" aria-hidden="true" />
        <div className="flex items-start gap-3 px-6 pt-5 pb-2">
          {icon && <div className="mt-0.5 shrink-0">{icon}</div>}
          <div className="min-w-0 flex-1">
            <h2 className="text-[22px] font-bold tracking-tight leading-tight">{title}</h2>
            {subtitle && <p className="text-[15px] text-ink-2 mt-0.5">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="round pill-soft !w-9 !h-9 shrink-0" aria-label="Close">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 pb-6 pt-2">{children}</div>
      </div>
    </div>
  );
};

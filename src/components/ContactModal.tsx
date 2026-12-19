import React, { useState } from 'react';
import { Mail, Copy, Check, MapPin } from 'lucide-react';
import { GlassModal } from './GlassModal';
import { SITE } from '../siteConfig';

interface ContactModalProps {
  onClose: () => void;
}

export const ContactModal: React.FC<ContactModalProps> = ({ onClose }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard can be blocked (e.g. insecure context); the address stays selectable.
    }
  };

  return (
    <GlassModal title="Say hello" subtitle="Open to gameplay roles, contract work and game jams." onClose={onClose}>
      <div className="rounded-[22px] bg-white/75 p-4">
        <div className="text-[13px] font-semibold text-ink-3">Email</div>
        <div className="mt-0.5 select-all break-all text-[17px] font-semibold">{SITE.email}</div>
        <div className="mt-3 flex items-center gap-1.5 text-[14px] text-ink-2">
          <MapPin className="w-4 h-4" /> {SITE.location}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <a href={`mailto:${SITE.email}`} className="pill pill-dark">
          <Mail className="w-4 h-4" /> Send email
        </a>
        <button onClick={handleCopy} className="pill pill-light" aria-live="polite">
          {copied ? <><Check className="w-4 h-4 text-[#1c7a47]" /> Copied</> : <><Copy className="w-4 h-4" /> Copy address</>}
        </button>
      </div>

      {(SITE.githubUrl || SITE.linkedinUrl) && (
        <div className="mt-3 flex gap-2">
          {SITE.githubUrl && <a href={SITE.githubUrl} target="_blank" rel="noopener noreferrer" className="pill pill-soft pill-sm">GitHub</a>}
          {SITE.linkedinUrl && <a href={SITE.linkedinUrl} target="_blank" rel="noopener noreferrer" className="pill pill-soft pill-sm">LinkedIn</a>}
        </div>
      )}
    </GlassModal>
  );
};

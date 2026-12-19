import React from 'react';
import { MapPin, Mail } from 'lucide-react';
import { GlassModal } from './GlassModal';
import { SITE } from '../siteConfig';

interface AboutDevModalProps {
  onClose: () => void;
  onOpenContact: () => void;
}

const SKILLS = [
  { title: 'Unity 6 and 2022 LTS', desc: 'URP, HDRP, custom render features' },
  { title: 'C# gameplay systems', desc: 'Jobs, Burst, clean architecture' },
  { title: 'Graphics and shaders', desc: 'HLSL, Shader Graph, lighting' },
  { title: 'Physics', desc: 'PhysX, custom character controllers' },
  { title: 'Audio', desc: 'FMOD, spatial sound' },
  { title: '3D pipeline', desc: 'Blender, Substance Painter, baking' }
];

export const AboutDevModal: React.FC<AboutDevModalProps> = ({ onClose, onOpenContact }) => (
  <GlassModal
    title={SITE.name}
    subtitle={SITE.role}
    onClose={onClose}
    maxWidth="max-w-2xl"
    icon={
      <span className="grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-accent to-[#ff7aa8] text-2xl font-extrabold text-white">
        {SITE.name.charAt(0)}
      </span>
    }
  >
    <p className="text-[16px] leading-[1.6] max-w-[62ch]">{SITE.about}</p>

    <h3 className="mt-6 text-[17px] font-bold">Skills</h3>
    <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
      {SKILLS.map((s) => (
        <div key={s.title} className="rounded-2xl bg-white/75 px-4 py-3">
          <div className="font-semibold text-[15px]">{s.title}</div>
          <div className="text-[14px] text-ink-2">{s.desc}</div>
        </div>
      ))}
    </div>

    <div className="mt-6 flex flex-wrap items-center gap-3">
      <button onClick={() => { onClose(); onOpenContact(); }} className="pill pill-dark">
        <Mail className="w-4 h-4" /> Get in touch
      </button>
      {SITE.resumeUrl && (
        <a href={SITE.resumeUrl} target="_blank" rel="noopener noreferrer" className="pill pill-light">Résumé</a>
      )}
      <span className="inline-flex items-center gap-1.5 text-[14px] text-ink-2">
        <MapPin className="w-4 h-4" /> {SITE.location}
      </span>
    </div>
  </GlassModal>
);

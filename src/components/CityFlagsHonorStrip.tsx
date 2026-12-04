import React from 'react';
import { Award, Medal, ShieldCheck } from 'lucide-react';

interface CityFlagsHonorStripProps {
  variant?: 'menu' | 'hero';
}

const MacapaFlagIcon: React.FC = () => (
  <svg
    viewBox="0 0 28 20"
    className="w-6 h-4 rounded-[2px] border border-white/25 shrink-0"
    aria-hidden="true"
  >
    <rect x="0" y="0" width="28" height="4" fill="#0038A8" />
    <rect x="0" y="4" width="28" height="4" fill="#009B3A" />
    <rect x="0" y="8" width="28" height="4" fill="#FEDD00" />
    <rect x="0" y="12" width="28" height="4" fill="#FFFFFF" />
    <rect x="0" y="16" width="28" height="4" fill="#111827" />
    {/* Silhueta estilizada da Fortaleza de São José de Macapá */}
    <path
      d="M11 6h6v2l1.5 2-1.5 2v2h-6v-2L9.5 10 11 8V6z"
      fill="#E2E8F0"
      stroke="#1E293B"
      strokeWidth="0.6"
    />
    <circle cx="14" cy="10" r="1.2" fill="#0038A8" />
  </svg>
);

const BelemFlagIcon: React.FC = () => (
  <svg
    viewBox="0 0 28 20"
    className="w-6 h-4 rounded-[2px] border border-white/25 shrink-0"
    aria-hidden="true"
  >
    <rect x="0" y="0" width="28" height="20" fill="#0038A8" />
    {/* Brasão de Belém estilizado */}
    <path
      d="M10.5 5.5h7v5.2c0 2.5-1.6 4.1-3.5 4.8-1.9-.7-3.5-2.3-3.5-4.8V5.5z"
      fill="#FFFFFF"
      stroke="#FEDD00"
      strokeWidth="0.9"
    />
    <rect x="11.5" y="4" width="5" height="1.5" fill="#FEDD00" />
    <circle cx="14" cy="8.5" r="1.4" fill="#DC2626" />
    <path d="M11.5 11.5h5v1.5h-5z" fill="#009B3A" />
    <path d="M9.5 15.8c3 .9 6 .9 9 0" stroke="#FEDD00" strokeWidth="1" fill="none" />
  </svg>
);

const BrasiliaFlagIcon: React.FC = () => (
  <svg
    viewBox="0 0 28 20"
    className="w-6 h-4 rounded-[2px] border border-white/25 shrink-0"
    aria-hidden="true"
  >
    <rect x="0" y="0" width="28" height="20" fill="#FFFFFF" />
    <rect x="9.5" y="5.5" width="9" height="9" fill="#009B3A" />
    {/* Cruz de Brasília em amarelo */}
    <path
      d="M14 6.2l1.2 1.8h-.7v1.5h1.5v-.7l1.8 1.2-1.8 1.2v-.7h-1.5V12h.7L14 13.8 12.8 12h.7v-1.5H12v.7L10.2 10l1.8-1.2v.7h1.5V8h-.7L14 6.2z"
      fill="#FEDD00"
    />
  </svg>
);

const GoianiaFlagIcon: React.FC = () => (
  <svg
    viewBox="0 0 28 20"
    className="w-6 h-4 rounded-[2px] border border-white/25 shrink-0"
    aria-hidden="true"
  >
    <rect x="0" y="0" width="28" height="20" fill="#FFFFFF" />
    {/* Brasão de Goiânia estilizado */}
    <rect x="11.5" y="3.8" width="5" height="1.6" fill="#D4A359" />
    <path
      d="M10.5 5.6h7v5.2c0 2.4-1.6 3.9-3.5 4.6-1.9-.7-3.5-2.2-3.5-4.6V5.6z"
      fill="#0284C7"
      stroke="#1E293B"
      strokeWidth="0.6"
    />
    <path d="M11 10.6h6v2.8c-.9.9-2 1.4-3 1.7-1-.3-2.1-.8-3-1.7v-2.8z" fill="#009B3A" />
    <circle cx="14" cy="8.2" r="1.3" fill="#FEDD00" />
    <path d="M9.5 16h9" stroke="#DC2626" strokeWidth="1" />
  </svg>
);

const CITIES = [
  { name: 'Macapá', Flag: MacapaFlagIcon },
  { name: 'Belém', Flag: BelemFlagIcon },
  { name: 'Brasília', Flag: BrasiliaFlagIcon },
  { name: 'Goiânia', Flag: GoianiaFlagIcon },
];

export const CityFlagsHonorStrip: React.FC<CityFlagsHonorStripProps> = ({
  variant = 'menu',
}) => {
  return (
    <div
      aria-label="Atuação executiva com honrarias em Macapá, Belém, Brasília e Goiânia"
      className={variant === 'menu' ? 'pt-1.5 space-y-1.5' : 'pt-1.5 space-y-1.5'}
    >
      <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#E5B869]">
        <Award className="w-3.5 h-3.5 shrink-0 text-[#F59E0B]" aria-hidden="true" />
        <Medal className="w-3.5 h-3.5 shrink-0 text-[#E5B869]" aria-hidden="true" />
        <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#E5B869]" aria-hidden="true" />
        <span className="tracking-wide">Atuante Executivo · Símbolos de Honra</span>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {CITIES.map(({ name, Flag }) => (
          <div key={name} className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
            <Flag />
            <span className="text-[11px] font-medium text-slate-200">{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

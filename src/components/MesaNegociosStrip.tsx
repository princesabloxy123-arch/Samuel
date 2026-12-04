import React from 'react';
import {
  Bell,
  Briefcase,
  Building2,
  Coins,
  FileSignature,
  Gem,
  MapPin,
  ShieldCheck,
  Trees,
} from 'lucide-react';

interface MesaNegociosStripProps {
  onOpenMesaNegocios: () => void;
  className?: string;
}

const BUSINESS_ITEMS: Array<{
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
}> = [
  {
    label: 'Mesa de Contratos',
    icon: FileSignature,
    iconColor: 'text-[#F5D08A]',
  },
  {
    label: 'Negócios Empresariais',
    icon: Briefcase,
    iconColor: 'text-[#E5B869]',
  },
  {
    label: 'Ramo Ouro',
    icon: Coins,
    iconColor: 'text-[#F59E0B]',
  },
  {
    label: 'Prata',
    icon: Gem,
    iconColor: 'text-slate-200',
  },
  {
    label: 'Bronze',
    icon: ShieldCheck,
    iconColor: 'text-[#D97706]',
  },
  {
    label: 'Área Rural',
    icon: Trees,
    iconColor: 'text-emerald-300',
  },
  {
    label: 'Lotes Metropolitanos',
    icon: MapPin,
    iconColor: 'text-[#E5B869]',
  },
];

export const MesaNegociosStrip: React.FC<MesaNegociosStripProps> = ({
  onOpenMesaNegocios,
  className = '',
}) => {
  return (
    <button
      type="button"
      onClick={onOpenMesaNegocios}
      aria-label="Mesa de Contratos e Negócios Empresariais: Ramo Ouro, Prata, Bronze, Área Rural e Lotes Metropolitanos"
      className={`w-full text-left p-2 rounded-lg bg-[#161B28]/90 hover:bg-[#1D2436] border border-[#E5B869]/40 ribbon-light-sweep transition-colors ${className}`}
    >
      <div className="slow-light-notify flex items-center justify-between gap-2 pb-1 mb-1 border-b border-white/10">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#F5D08A]">
          <Bell className="w-3 h-3 shrink-0" aria-hidden="true" />
          <Briefcase className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>Mesa de Contratos &amp; Negócios Empresariais</span>
        </span>
        <Building2 className="w-3 h-3 text-[#E5B869] shrink-0" aria-hidden="true" />
      </div>

      <div className="slow-light-notify flex flex-wrap items-center gap-x-2.5 gap-y-1">
        {BUSINESS_ITEMS.map(({ label, icon: Icon, iconColor }, index) => (
          <span
            key={label}
            className="inline-flex items-center gap-1 text-[10px] font-medium text-slate-100 whitespace-nowrap shrink-0"
          >
            <Icon className={`w-3 h-3 ${iconColor} shrink-0`} aria-hidden="true" />
            <span>{label}</span>
            {index < BUSINESS_ITEMS.length - 1 && (
              <span aria-hidden="true" className="text-slate-500 pl-1">
                ·
              </span>
            )}
          </span>
        ))}
      </div>
    </button>
  );
};

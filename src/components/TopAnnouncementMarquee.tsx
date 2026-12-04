import React from 'react';
import {
  ArrowRight,
  Award,
  Baby,
  BookOpen,
  Coins,
  FileSignature,
  Gavel,
  Gem,
  Globe,
  Landmark,
  MessageCircle,
  Scale,
  ScrollText,
  ShieldCheck,
} from 'lucide-react';

export type DoctorMenuTab =
  | 'inicio'
  | 'painel-controle'
  | 'commodities-privado'
  | 'equipe'
  | 'consignados'
  | 'orientacao-legal';

interface TopAnnouncementMarqueeProps {
  onSelectTopic: (target: DoctorMenuTab) => void;
  onClickHonorBanner: () => void;
}

const ANNOUNCEMENT_ITEMS: Array<{
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  target: DoctorMenuTab;
}> = [
  {
    label: 'Ouro (Au) · Compra Direta com Lastro',
    icon: Coins,
    color: 'text-[#F59E0B]',
    target: 'commodities-privado',
  },
  {
    label: 'Prata (Ag) · Mesa Privada',
    icon: Gem,
    color: 'text-slate-300',
    target: 'commodities-privado',
  },
  {
    label: 'Bronze · Aquisição Comercial',
    icon: ShieldCheck,
    color: 'text-[#D97706]',
    target: 'commodities-privado',
  },
  {
    label: 'Bonde & Títulos · Custódia Segura',
    icon: ScrollText,
    color: 'text-[#E5B869]',
    target: 'commodities-privado',
  },
  {
    label: 'Contrato de Negociação & Escrow',
    icon: FileSignature,
    color: 'text-[#E5B869]',
    target: 'commodities-privado',
  },
  {
    label: 'Consignados & Bancos · Revisão RMC/RCC',
    icon: Landmark,
    color: 'text-slate-200',
    target: 'consignados',
  },
  {
    label: 'Gravidez & Estabilidade Gestante (ADCT/INSS)',
    icon: Baby,
    color: 'text-[#F59E0B]',
    target: 'inicio',
  },
  {
    label: 'Honorários & Assinatura OAB Transparentes',
    icon: Scale,
    color: 'text-[#E5B869]',
    target: 'inicio',
  },
  {
    label: 'Documentos & Prerrogativas na Lei',
    icon: BookOpen,
    color: 'text-slate-200',
    target: 'inicio',
  },
  {
    label: 'Processos em Operação · Painel CNJ',
    icon: Gavel,
    color: 'text-[#E5B869]',
    target: 'painel-controle',
  },
  {
    label: 'Atendimento Direto no WhatsApp',
    icon: MessageCircle,
    color: 'text-emerald-400',
    target: 'inicio',
  },
];

export const TopAnnouncementMarquee: React.FC<TopAnnouncementMarqueeProps> = ({
  onSelectTopic,
  onClickHonorBanner,
}) => {
  return (
    <div className="bg-[#080B12] border-b border-[#D4A359]/30 flex flex-col sm:flex-row sm:items-stretch">
      <div className="flex-1 min-w-0 overflow-hidden marquee-wrapper">
        <div className="animate-marquee py-1.5 flex items-center">
          {[0, 1].map((dupIndex) => (
            <div
              key={dupIndex}
              aria-hidden={dupIndex === 1}
              className="flex items-center gap-7 px-4 shrink-0"
            >
              {ANNOUNCEMENT_ITEMS.map((symbol, idx) => {
                const SymIcon = symbol.icon;
                return (
                  <button
                    key={`${dupIndex}-${idx}`}
                    type="button"
                    tabIndex={dupIndex === 1 ? -1 : 0}
                    onClick={() => onSelectTopic(symbol.target)}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-slate-200 hover:text-[#E5B869] transition-colors whitespace-nowrap shrink-0"
                  >
                    <SymIcon className={`w-4 h-4 ${symbol.color} shrink-0`} />
                    <span>{symbol.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Faixa clicável no canto superior direito que direciona para o canto direito */}
      <button
        type="button"
        onClick={onClickHonorBanner}
        className="ribbon-light-sweep bg-gradient-to-r from-[#2D1219] via-[#511D25] to-[#24190C] hover:brightness-110 transition-all border-t sm:border-t-0 sm:border-l border-[#E5B869]/60 px-3.5 py-1.5 flex items-center justify-center sm:justify-end gap-1.5 text-left shrink-0 cursor-pointer"
        title="Ir para o canto direito · Menu do Doutor & Negociação de Contrato"
      >
        <Award className="w-3.5 h-3.5 text-[#F5D08A] shrink-0" aria-hidden="true" />
        <span className="text-[10px] sm:text-[11px] font-semibold tracking-wide text-[#FFF7E6] whitespace-nowrap truncate max-w-[270px] md:max-w-none">
          Honra de Negociação Interna e Externa · Nacional e Internacional
        </span>
        <Globe className="w-3.5 h-3.5 text-[#F5D08A] shrink-0" aria-hidden="true" />
        <ArrowRight className="w-3.5 h-3.5 text-[#F5D08A] shrink-0" aria-hidden="true" />
      </button>
    </div>
  );
};

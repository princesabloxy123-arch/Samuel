import React from 'react';
import {
  Baby,
  BookOpen,
  Coins,
  FileSignature,
  Gavel,
  Gem,
  Landmark,
  MessageCircle,
  Newspaper,
  Scale,
  ScrollText,
  ShieldCheck,
} from 'lucide-react';
import { DoctorMenuTab } from './TopAnnouncementMarquee';

interface BetweenTabsMarqueeProps {
  onSelectTopic: (target: DoctorMenuTab) => void;
}

const COMPACT_NEWS_AND_ICONS: Array<{
  tag: string;
  headline: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  target: DoctorMenuTab;
}> = [
  {
    tag: 'Ouro (Au)',
    headline: 'Notícia: Mesa privada recebe lotes com lastro e laudo imediato',
    icon: Coins,
    color: 'text-[#F59E0B]',
    target: 'commodities-privado',
  },
  {
    tag: 'Consignados',
    headline: 'Notícia: Justiça reafirma devolução em dobro em cartão RMC/RCC (Art. 42 CDC)',
    icon: Landmark,
    color: 'text-slate-200',
    target: 'consignados',
  },
  {
    tag: 'Prata (Ag)',
    headline: 'Cotação e conferência presencial de barras e granalha certificada',
    icon: Gem,
    color: 'text-slate-300',
    target: 'commodities-privado',
  },
  {
    tag: 'Gestante',
    headline: 'Notícia: TST Súmula 244 mantém estabilidade da grávida mesmo em experiência',
    icon: Baby,
    color: 'text-[#F59E0B]',
    target: 'inicio',
  },
  {
    tag: 'Contrato',
    headline: 'Abertura de contrato de negociação mercantil com cláusula Escrow',
    icon: FileSignature,
    color: 'text-[#E5B869]',
    target: 'commodities-privado',
  },
  {
    tag: 'Bronze',
    headline: 'Aquisição comercial documentada de lotes industriais',
    icon: ShieldCheck,
    color: 'text-[#D97706]',
    target: 'commodities-privado',
  },
  {
    tag: 'Honorários',
    headline: 'Notícia: Lei 8.906/94 garante contrato escrito e transparência na assinatura',
    icon: Scale,
    color: 'text-[#E5B869]',
    target: 'inicio',
  },
  {
    tag: 'Bonde & Títulos',
    headline: 'Auditoria jurídica de lastro e custódia segura para investidores',
    icon: ScrollText,
    color: 'text-[#E5B869]',
    target: 'commodities-privado',
  },
  {
    tag: 'Documentos',
    headline: 'Procuração Ad Judicia, ofícios e requisições HISCON pelo advogado',
    icon: BookOpen,
    color: 'text-slate-200',
    target: 'inicio',
  },
  {
    tag: 'Processos CNJ',
    headline: 'Notícia: Acompanhamento executivo de ações ativas no painel abaixo',
    icon: Gavel,
    color: 'text-[#E5B869]',
    target: 'painel-controle',
  },
  {
    tag: 'Atendimento',
    headline: 'Plantão jurídico e commodities direto no WhatsApp do Dr. Samuel',
    icon: MessageCircle,
    color: 'text-emerald-400',
    target: 'inicio',
  },
];

export const BetweenTabsMarquee: React.FC<BetweenTabsMarqueeProps> = ({
  onSelectTopic,
}) => {
  return (
    <div
      aria-label="Boletim rolante de ícones e notícias entre as abas"
      className="bg-[#0F1420] border-b border-[#D4A359]/30 overflow-hidden marquee-wrapper"
    >
      <div className="animate-marquee-news py-1 flex items-center">
        {[0, 1].map((dupIndex) => (
          <div
            key={dupIndex}
            aria-hidden={dupIndex === 1}
            className="flex items-center gap-5 px-3 shrink-0"
          >
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#E5B869] whitespace-nowrap shrink-0">
              <Newspaper className="w-3 h-3 shrink-0" />
              <span>Boletim & Ícones</span>
            </span>

            {COMPACT_NEWS_AND_ICONS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={`${dupIndex}-${idx}`}
                  type="button"
                  tabIndex={dupIndex === 1 ? -1 : 0}
                  onClick={() => onSelectTopic(item.target)}
                  className="inline-flex items-center gap-1.5 text-[10px] leading-none text-slate-200 hover:text-[#E5B869] transition-colors whitespace-nowrap shrink-0"
                >
                  <Icon className={`w-3 h-3 ${item.color} shrink-0`} />
                  <span className="font-semibold text-[#E5B869]">{item.tag}:</span>
                  <span>{item.headline}</span>
                  <span aria-hidden="true" className="text-slate-500 pl-2">
                    ·
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

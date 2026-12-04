import React, { useState } from 'react';
import {
  Baby,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Coins,
  FileSignature,
  Gavel,
  Gem,
  Landmark,
  Megaphone,
  MessageCircle,
  Scale,
  ScrollText,
  ShieldCheck,
} from 'lucide-react';
import { DoctorMenuTab } from './TopAnnouncementMarquee';

interface FloatingAnnouncementsLeftProps {
  onSelectTopic: (target: DoctorMenuTab) => void;
}

const LEFT_ANNOUNCEMENTS: Array<{
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  target: DoctorMenuTab;
}> = [
  {
    title: 'Ouro (Au)',
    desc: 'Compra direta com lastro e laudo',
    icon: Coins,
    color: 'text-[#F59E0B]',
    target: 'commodities-privado',
  },
  {
    title: 'Prata (Ag)',
    desc: 'Negociação privada de lotes',
    icon: Gem,
    color: 'text-slate-300',
    target: 'commodities-privado',
  },
  {
    title: 'Bronze',
    desc: 'Aquisição comercial documentada',
    icon: ShieldCheck,
    color: 'text-[#D97706]',
    target: 'commodities-privado',
  },
  {
    title: 'Bonde & Títulos',
    desc: 'Auditoria e custódia segura',
    icon: ScrollText,
    color: 'text-[#E5B869]',
    target: 'commodities-privado',
  },
  {
    title: 'Contrato de Negociação',
    desc: 'Minutas mercantis e Escrow',
    icon: FileSignature,
    color: 'text-[#E5B869]',
    target: 'commodities-privado',
  },
  {
    title: 'Consignados & Bancos',
    desc: 'Revisão RMC, RCC e fraudes',
    icon: Landmark,
    color: 'text-slate-200',
    target: 'consignados',
  },
  {
    title: 'Gravidez & Gestante',
    desc: 'Estabilidade ADCT e INSS',
    icon: Baby,
    color: 'text-[#F59E0B]',
    target: 'inicio',
  },
  {
    title: 'Honorários & Documentos',
    desc: 'Assinatura OAB e Procuração',
    icon: BookOpen,
    color: 'text-slate-200',
    target: 'inicio',
  },
  {
    title: 'Processos em Operação',
    desc: 'Painel judicial CNJ ativo',
    icon: Gavel,
    color: 'text-[#E5B869]',
    target: 'painel-controle',
  },
  {
    title: 'WhatsApp Direto',
    desc: 'Fale com Dr. Samuel agora',
    icon: MessageCircle,
    color: 'text-emerald-400',
    target: 'inicio',
  },
];

export const FloatingAnnouncementsLeft: React.FC<FloatingAnnouncementsLeftProps> = ({
  onSelectTopic,
}) => {
  const [minimized, setMinimized] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(false);

  return (
    <>
      {/* Versão Flutuante Desktop/Tablet (visível à esquerda) */}
      <aside
        aria-label="Anúncios flutuantes do lado esquerdo"
        className="hidden sm:flex fixed bottom-3 left-3 z-40 flex-col w-60 md:w-64 bg-[#0B0F17]/95 text-white border border-[#D4A359]/40 rounded-xl shadow-xl overflow-hidden"
      >
        <div className="px-3 py-2 border-b border-white/15 flex items-center justify-between gap-2 bg-[#121620]">
          <div className="flex items-center gap-2 min-w-0">
            <Scale className="w-3.5 h-3.5 text-[#E5B869] shrink-0" />
            <span className="text-[11px] font-semibold text-[#E5B869] truncate">
              Anúncios · Mesa Jurídica
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMinimized((prev) => !prev)}
            aria-label={minimized ? 'Expandir anúncios' : 'Minimizar anúncios'}
            className="p-1 text-slate-300 hover:text-white"
          >
            {minimized ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {!minimized && (
          <div className="h-36 overflow-hidden vertical-marquee-wrapper px-2.5 py-1.5">
            <div className="animate-vertical-marquee">
              {[0, 1].map((dupIdx) => (
                <div
                  key={dupIdx}
                  aria-hidden={dupIdx === 1}
                  className="space-y-1.5 pb-1.5"
                >
                  {LEFT_ANNOUNCEMENTS.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={`${dupIdx}-${idx}`}
                        type="button"
                        tabIndex={dupIdx === 1 ? -1 : 0}
                        onClick={() => onSelectTopic(item.target)}
                        className="w-full flex items-start gap-2 p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-colors"
                      >
                        <Icon className={`w-3.5 h-3.5 ${item.color} mt-0.5 shrink-0`} />
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-white truncate">
                            {item.title}
                          </p>
                          <p className="text-[10px] text-slate-300 truncate">{item.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>

      {/* Gatilho compacto no mobile para manter teto de 15% */}
      <div className="sm:hidden fixed bottom-3 left-3 z-40 flex flex-col items-start gap-2">
        {mobileExpanded && (
          <div className="w-64 bg-[#0B0F17]/95 text-white border border-[#D4A359]/40 rounded-xl shadow-xl overflow-hidden">
            <div className="px-3 py-2 border-b border-white/15 flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#E5B869]">
                Anúncios · Mesa Jurídica
              </span>
              <button
                type="button"
                onClick={() => setMobileExpanded(false)}
                className="text-slate-300 hover:text-white"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="h-32 overflow-hidden vertical-marquee-wrapper px-2.5 py-1.5">
              <div className="animate-vertical-marquee space-y-1.5">
                {LEFT_ANNOUNCEMENTS.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setMobileExpanded(false);
                        onSelectTopic(item.target);
                      }}
                      className="w-full flex items-start gap-2 p-1.5 rounded-lg bg-white/5 border border-white/10 text-left"
                    >
                      <Icon className={`w-3.5 h-3.5 ${item.color} mt-0.5 shrink-0`} />
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-white truncate">
                          {item.title}
                        </p>
                        <p className="text-[10px] text-slate-300 truncate">{item.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={() => setMobileExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] font-semibold bg-[#0B0F17] text-[#E5B869] border border-[#D4A359]/40 rounded-lg shadow-md"
        >
          <Megaphone className="w-3.5 h-3.5" />
          <span>Anúncios</span>
        </button>
      </div>
    </>
  );
};

import React, { useState } from 'react';
import {
  Baby,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Coins,
  DollarSign,
  FileSignature,
  Gavel,
  Gem,
  Landmark,
  MessageCircle,
  PhoneCall,
  ScrollText,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { DoctorMenuTab } from './TopAnnouncementMarquee';
import {
  buildWhatsAppUrl,
  formatCurrencyBrl,
  OfficeSettings,
  OFFICIAL_DOCTOR_WHATSAPP_DISPLAY,
} from '../types/domain';
import { useMarketQuotes } from '../hooks/useMarketQuotes';

interface FloatingAnnouncementsLeftProps {
  settings: OfficeSettings;
  onSelectTopic: (target: DoctorMenuTab) => void;
  onOpenNegotiation: () => void;
}

export const FloatingAnnouncementsLeft: React.FC<FloatingAnnouncementsLeftProps> = ({
  settings,
  onSelectTopic,
  onOpenNegotiation,
}) => {
  const [minimized, setMinimized] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const quotes = useMarketQuotes();

  const zapQuoteMessage = `Olá Dr. Samuel Mascarenha! Vi a cotação ao vivo na plataforma:\n• Ouro Brasil 24k (Au): ${formatCurrencyBrl(
    quotes.goldGramBrl
  )}/g (Contrato 1 kg: ${formatCurrencyBrl(
    quotes.goldContractKgBrl
  )})\n• Ouro EUA (USA): US$ ${quotes.goldOzUsd.toFixed(2)}/oz (US$ ${quotes.goldGramUsd.toFixed(
    2
  )}/g)\n• Dólar (USD): R$ ${quotes.usdBrl.toFixed(2)}\n• Prata (Ag): ${formatCurrencyBrl(
    quotes.silverGramBrl
  )}/g | Bronze: ${formatCurrencyBrl(
    quotes.bronzeKgBrl
  )}/kg\nQuero abrir negociação ou atendimento jurídico.`;

  const whatsappDirectHref = buildWhatsAppUrl(settings.whatsappNumber, zapQuoteMessage);

  const notificationsList: Array<{
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
    onClick: () => void;
  }> = [
    {
      title: `Ouro Brasil (BR) · ${formatCurrencyBrl(quotes.goldGramBrl)}/g`,
      desc: `Contrato 1kg: ${formatCurrencyBrl(quotes.goldContractKgBrl)} · Compra direta`,
      icon: Coins,
      color: 'text-[#F59E0B]',
      onClick: onOpenNegotiation,
    },
    {
      title: `Ouro EUA (USA) · US$ ${quotes.goldOzUsd.toFixed(2)}/oz`,
      desc: `Grama USA: US$ ${quotes.goldGramUsd.toFixed(2)}/g · Spot NY/LBMA`,
      icon: Coins,
      color: 'text-[#F5D08A]',
      onClick: onOpenNegotiation,
    },
    {
      title: `Contrato Venda Ouro · ${formatCurrencyBrl(quotes.goldContractKgBrl)}/kg`,
      desc: 'Mesa Escrow nacional & internacional · Abrir contrato',
      icon: FileSignature,
      color: 'text-[#E5B869]',
      onClick: onOpenNegotiation,
    },
    {
      title: `Dólar (USD/BRL) · R$ ${quotes.usdBrl.toFixed(2)}`,
      desc: `Variação ${quotes.usdChangePct >= 0 ? '+' : ''}${quotes.usdChangePct.toFixed(
        2
      )}% · Câmbio comercial`,
      icon: DollarSign,
      color: 'text-emerald-400',
      onClick: onOpenNegotiation,
    },
    {
      title: `Prata (Ag) · ${formatCurrencyBrl(quotes.silverGramBrl)}/g`,
      desc: 'Negociação privada de barras e granalha',
      icon: Gem,
      color: 'text-slate-300',
      onClick: () => onSelectTopic('commodities-privado'),
    },
    {
      title: `Bronze · ${formatCurrencyBrl(quotes.bronzeKgBrl)}/kg`,
      desc: 'Aquisição comercial documentada de lotes',
      icon: ShieldCheck,
      color: 'text-[#D97706]',
      onClick: () => onSelectTopic('commodities-privado'),
    },
    {
      title: 'Bonde & Títulos · US$ 1,00M ref.',
      desc: 'Auditoria jurídica e custódia segura',
      icon: ScrollText,
      color: 'text-[#E5B869]',
      onClick: () => onSelectTopic('commodities-privado'),
    },
    {
      title: `Zap Dr. Samuel · ${OFFICIAL_DOCTOR_WHATSAPP_DISPLAY}`,
      desc: 'Clique para falar direto com a negociação',
      icon: MessageCircle,
      color: 'text-emerald-400',
      onClick: () => {
        const a = document.createElement('a');
        a.href = whatsappDirectHref;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      },
    },
    {
      title: 'Consignados & Bancos',
      desc: 'Revisão RMC, RCC e devolução Art. 42 CDC',
      icon: Landmark,
      color: 'text-slate-200',
      onClick: () => onSelectTopic('consignados'),
    },
    {
      title: 'Gravidez & Gestante',
      desc: 'Estabilidade ADCT e Súmula 244 TST',
      icon: Baby,
      color: 'text-[#F59E0B]',
      onClick: () => onSelectTopic('inicio'),
    },
    {
      title: 'Honorários & Documentos',
      desc: 'Assinatura OAB e Procuração Ad Judicia',
      icon: BookOpen,
      color: 'text-slate-200',
      onClick: () => onSelectTopic('inicio'),
    },
    {
      title: 'Processos em Operação',
      desc: 'Painel judicial CNJ atualizado',
      icon: Gavel,
      color: 'text-[#E5B869]',
      onClick: () => onSelectTopic('painel-controle'),
    },
  ];

  return (
    <>
      {/* Flutuante Desktop/Tablet (Cotações Ouro BR/USA, Dólar, Commodities, Contrato & WhatsApp movendo de baixo para cima) */}
      <aside
        aria-label="Notificações flutuantes de cotações do ouro no Brasil e USA, dólar, commodities e WhatsApp do doutor"
        className="hidden sm:flex fixed bottom-3 left-3 z-40 flex-col w-72 md:w-80 bg-[#0B0F17]/95 text-white border border-[#E5B869]/55 rounded-xl shadow-2xl overflow-hidden"
      >
        <div className="px-3 py-2 border-b border-white/15 flex items-center justify-between gap-2 bg-[#121620]">
          <div className="flex items-center gap-1.5 min-w-0">
            <TrendingUp className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" />
            <span className="text-[11px] font-semibold text-[#E5B869] truncate">
              Cotações · Ouro BR/USA & Dólar
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[9px] font-mono text-emerald-300">{quotes.updatedLabel}</span>
            <button
              type="button"
              onClick={() => setMinimized((prev) => !prev)}
              aria-label={minimized ? 'Expandir cotações' : 'Minimizar cotações'}
              className="p-0.5 text-slate-300 hover:text-white"
            >
              {minimized ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Notificação permanente do Telefone WhatsApp do Dr. Samuel */}
        <a
          href={whatsappDirectHref}
          target="_blank"
          rel="noopener noreferrer"
          className="slow-light-notify ribbon-light-sweep px-3 py-1.5 bg-[#123824] hover:bg-[#15803D] border-b border-emerald-400/35 flex items-center justify-between gap-2 transition-colors"
        >
          <span className="inline-flex items-center gap-1.5 min-w-0">
            <PhoneCall className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            <span className="text-[10px] font-semibold text-white truncate">
              Zap Dr. Samuel: {OFFICIAL_DOCTOR_WHATSAPP_DISPLAY}
            </span>
          </span>
          <span className="text-[9px] font-semibold text-emerald-200 whitespace-nowrap shrink-0">
            Chamar →
          </span>
        </a>

        {!minimized && (
          <div className="p-2.5 space-y-2">
            {/* Grade Ouro Brasil, Ouro EUA, Dólar e Contrato */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={onOpenNegotiation}
                className="slow-light-notify text-left p-2 rounded-lg bg-[#1A140C] hover:bg-[#241B0F] border border-[#E5B869]/40 transition-colors"
              >
                <div className="flex items-center justify-between gap-1 text-[10px] text-[#E5B869] font-semibold">
                  <span>Ouro Brasil (24k)</span>
                  <Coins className="w-3 h-3 shrink-0" />
                </div>
                <p className="text-xs font-mono font-bold tabular-nums text-white mt-0.5">
                  {formatCurrencyBrl(quotes.goldGramBrl)}/g
                </p>
                <p className="text-[9px] font-mono text-slate-300">
                  EUA: US$ {quotes.goldOzUsd.toFixed(0)}/oz
                </p>
              </button>

              <button
                type="button"
                onClick={onOpenNegotiation}
                className="text-left p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 transition-colors"
              >
                <div className="flex items-center justify-between gap-1 text-[10px] text-emerald-300 font-semibold">
                  <span>Dólar (USD)</span>
                  <DollarSign className="w-3 h-3 shrink-0" />
                </div>
                <p className="text-xs font-mono font-bold tabular-nums text-white mt-0.5">
                  R$ {quotes.usdBrl.toFixed(2)}
                </p>
                <p className="text-[9px] font-mono text-slate-300">
                  EUA Au: US$ {quotes.goldGramUsd.toFixed(2)}/g
                </p>
              </button>

              <button
                type="button"
                onClick={onOpenNegotiation}
                className="col-span-2 slow-light-notify text-left px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-[#2D1219] via-[#411820] to-[#24190C] border border-[#E5B869]/55 flex items-center justify-between gap-2 hover:brightness-110 transition-all"
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-[#F5D08A] truncate">
                    Contrato Venda Ouro (1 kg · 999)
                  </p>
                  <p className="text-xs font-mono font-bold tabular-nums text-white">
                    {formatCurrencyBrl(quotes.goldContractKgBrl)} · US${' '}
                    {(quotes.goldContractKgUsd / 1000).toFixed(1)}k
                  </p>
                </div>
                <span className="text-[9px] font-semibold text-[#0B0F17] bg-[#E5B869] px-2 py-0.5 rounded shrink-0">
                  Negociar
                </span>
              </button>

              <div className="col-span-2 px-2 py-1.5 rounded-lg bg-white/5 border border-white/10 flex items-center justify-between gap-2 text-[10px]">
                <span className="text-slate-200 font-mono tabular-nums">
                  <strong className="text-slate-300">Prata:</strong>{' '}
                  {formatCurrencyBrl(quotes.silverGramBrl)}/g
                </span>
                <span className="text-slate-200 font-mono tabular-nums">
                  <strong className="text-[#D97706]">Bronze:</strong>{' '}
                  {formatCurrencyBrl(quotes.bronzeKgBrl)}/kg
                </span>
              </div>
            </div>

            {/* Notificações movendo continuamente de baixo para cima */}
            <div className="h-24 overflow-hidden vertical-marquee-wrapper pt-1 border-t border-white/10">
              <div className="animate-vertical-marquee">
                {[0, 1].map((dupIdx) => (
                  <div
                    key={dupIdx}
                    aria-hidden={dupIdx === 1}
                    className="space-y-1.5 pb-1.5"
                  >
                    {notificationsList.map((item, idx) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={`${dupIdx}-${idx}`}
                          type="button"
                          tabIndex={dupIdx === 1 ? -1 : 0}
                          onClick={item.onClick}
                          className="w-full flex items-start gap-2 p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-left transition-colors"
                        >
                          <Icon className={`w-3.5 h-3.5 ${item.color} mt-0.5 shrink-0`} />
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold text-white truncate">
                              {item.title}
                            </p>
                            <p className="text-[9px] text-slate-300 truncate">{item.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Versão Flutuante Compacta Mobile (posicionada acima da barra do rodapé p/ não colidir) */}
      <div className="sm:hidden fixed top-[62px] left-3 z-30 flex flex-col items-start gap-1.5">
        {mobileExpanded && (
          <div className="w-72 bg-[#0B0F17]/95 text-white border border-[#E5B869]/55 rounded-xl shadow-2xl overflow-hidden">
            <div className="px-3 py-2 border-b border-white/15 flex items-center justify-between bg-[#121620]">
              <span className="text-[11px] font-semibold text-[#E5B869]">
                Ouro BR/USA, Dólar & Contrato
              </span>
              <button
                type="button"
                onClick={() => setMobileExpanded(false)}
                className="text-slate-300 hover:text-white"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
            </div>

            <a
              href={whatsappDirectHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-[#15803D] text-white text-[10px] font-semibold flex items-center justify-between gap-2"
            >
              <span>Zap Dr. Samuel: {OFFICIAL_DOCTOR_WHATSAPP_DISPLAY}</span>
              <span>Abrir →</span>
            </a>

            <div className="p-2.5 grid grid-cols-2 gap-1.5 text-[10px]">
              <div className="p-1.5 rounded bg-white/5 border border-white/10">
                <p className="text-[#E5B869] font-semibold">Ouro BR (24k)</p>
                <p className="font-mono font-bold text-white">
                  {formatCurrencyBrl(quotes.goldGramBrl)}/g
                </p>
              </div>
              <div className="p-1.5 rounded bg-white/5 border border-white/10">
                <p className="text-emerald-300 font-semibold">Ouro USA / USD</p>
                <p className="font-mono font-bold text-white">
                  US$ {quotes.goldOzUsd.toFixed(0)} · R$ {quotes.usdBrl.toFixed(2)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileExpanded(false);
                  onOpenNegotiation();
                }}
                className="col-span-2 p-1.5 rounded bg-[#2D1219] border border-[#E5B869]/45 text-left flex items-center justify-between"
              >
                <div>
                  <p className="text-[#F5D08A] font-semibold">Contrato Venda Ouro (1 kg)</p>
                  <p className="font-mono font-bold text-white">
                    {formatCurrencyBrl(quotes.goldContractKgBrl)}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#E5B869] text-[#0B0F17] font-semibold">
                  Abrir
                </span>
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMobileExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] font-semibold bg-[#0B0F17]/95 text-[#E5B869] border border-[#E5B869]/50 rounded-lg shadow-md"
        >
          <Coins className="w-3.5 h-3.5" />
          <span>
            Au BR {formatCurrencyBrl(quotes.goldGramBrl)} · USA ${quotes.goldOzUsd.toFixed(0)}
          </span>
        </button>
      </div>
    </>
  );
};

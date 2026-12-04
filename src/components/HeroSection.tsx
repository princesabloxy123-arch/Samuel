import React, { useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  MessageCircle,
  Scale,
  ArrowRight,
  Landmark,
  Briefcase,
  Gem,
  FileBarChart2,
  Users,
  Calendar,
  ArrowDown,
  FileSignature,
  Baby,
  Award,
  Globe,
  UserPlus,
} from 'lucide-react';
import { DoctorMenuTab } from './TopAnnouncementMarquee';
import { CityFlagsHonorStrip } from './CityFlagsHonorStrip';
import { MesaNegociosStrip } from './MesaNegociosStrip';
import {
  buildWhatsAppUrl,
  ClientReport,
  CommodityOffer,
  formatCurrencyBrl,
  LawyerMember,
  LegalProcess,
  OfficeSettings,
  UserProfile,
} from '../types/domain';
import {
  INITIAL_OPERATING_PROCESSES,
  PRACTICE_AREAS,
  analyzeLegalContext,
} from '../data/legalKnowledge';

interface HeroSectionProps {
  settings: OfficeSettings;
  activeProfile: UserProfile | null;
  processes: LegalProcess[];
  lawyers: LawyerMember[];
  commodityOffers: CommodityOffer[];
  reports: ClientReport[];
  activeMenuTab: DoctorMenuTab;
  onSelectMenuTab: (tab: DoctorMenuTab) => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenScheduler: () => void;
  onOpenNegotiationDock: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  settings,
  activeProfile,
  processes,
  lawyers,
  commodityOffers,
  reports,
  activeMenuTab,
  onSelectMenuTab,
  onNavigateSection,
  onOpenScheduler,
  onOpenNegotiationDock,
}) => {
  const [bgPhotoError, setBgPhotoError] = useState(false);
  const [portraitError, setPortraitError] = useState(false);
  const [quickContext, setQuickContext] = useState('');
  const [quickConsignadoParcela, setQuickConsignadoParcela] = useState('450');
  const [quickConsignadoMeses, setQuickConsignadoMeses] = useState('24');
  const sideViewportRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const directZapUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Olá Dr. Samuel Mascarenha, gostaria de atendimento jurídico / consignado / commodities.'
  );

  const doctorMenuLinks: Array<{
    id: DoctorMenuTab;
    label: string;
    sub: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'inicio',
      label: 'Visão Geral do Escritório',
      sub: 'Apresentação & WhatsApp direto',
      icon: Scale,
    },
    {
      id: 'painel-controle',
      label: 'Processos em Operação',
      sub: 'Acompanhamento e painel CNJ',
      icon: Briefcase,
    },
    {
      id: 'commodities-privado',
      label: 'Commodities & Relatórios',
      sub: 'Ouro, Prata, Bronze e Bonde',
      icon: Gem,
    },
    {
      id: 'equipe',
      label: 'Advogados Parceiros',
      sub: 'Banner e cadastro OAB',
      icon: Users,
    },
    {
      id: 'consignados',
      label: 'Consignados · Justiça & Bancos',
      sub: 'Simulador rápido RMC/RCC',
      icon: Landmark,
    },
    {
      id: 'orientacao-legal',
      label: 'Orientação de Lei & Processo',
      sub: 'Consulta rápida por situação',
      icon: FileBarChart2,
    },
  ];

  const handleSelectMenuTab = (tabId: DoctorMenuTab) => {
    onSelectMenuTab(tabId);
    if (sideViewportRef.current) {
      sideViewportRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const displayProcesses =
    processes.length > 0 ? processes : INITIAL_OPERATING_PROCESSES;
  const activeLawyers = lawyers.filter(
    (l) => l.status === 'active' && l.name !== 'Dr. Samuel Mascarenha'
  );
  const quickRecommendation =
    quickContext.trim().length >= 8
      ? analyzeLegalContext('Outro', quickContext)
      : null;

  const consignadoTotal =
    (Math.max(0, Number(quickConsignadoParcela) || 0) *
      Math.max(0, Math.min(120, Number(quickConsignadoMeses) || 0)));

  return (
    <section
      id="inicio"
      className="relative overflow-hidden border-b border-[#D4A359]/30 bg-[#0B0F17] text-white"
    >
      {!bgPhotoError && (
        <div className="absolute inset-0 pointer-events-none">
          <img
            src="/assets/aistudio/Screenshot_20261204-175739_Instagram_2ff0640c.jpg"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setBgPhotoError(true)}
            className="w-full h-full object-cover object-top opacity-25"
          />
        </div>
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#0B0F17]/95 via-[#1C1016]/85 to-[#0B0F17]/95 pointer-events-none"
      />

      {/* Faixa imediatamente abaixo do TopBar (sob o nome Dr. Samuel Mascarenha): Bandeiras de honra e Mesa de Contratos/Negócios */}
      <div className="relative border-b border-[#D4A359]/30 bg-[#0D111B]/95">
        <div className="max-w-7xl mx-auto px-6 py-2 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
          <div className="shrink-0">
            <CityFlagsHonorStrip variant="hero" />
          </div>
          <div className="lg:max-w-[680px] w-full">
            <MesaNegociosStrip
              onOpenMesaNegocios={() => handleSelectMenuTab('commodities-privado')}
            />
          </div>
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-6 py-4 lg:py-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Lado Esquerdo: Informações dinâmicas na mesma aba com rolagem suave de cima para baixo */}
          <div className="lg:col-span-8 flex flex-col bg-[#111520]/85 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden">
            <div className="px-5 py-2.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#0B0F17]/70">
              <div className="flex items-center gap-2 text-xs text-[#E5B869] font-medium">
                <span>{settings.oabNumber}</span>
                <span aria-hidden="true">·</span>
                <span>{settings.cityState}</span>
              </div>

              {activeMenuTab !== 'inicio' && (
                <button
                  type="button"
                  onClick={() => onNavigateSection(activeMenuTab)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#E5B869] transition-colors"
                >
                  <span>Abrir seção completa abaixo</span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div
              ref={sideViewportRef}
              className="p-4 sm:p-5 max-h-[255px] overflow-y-auto scroll-smooth"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeMenuTab}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-6"
                >
                  {activeMenuTab === 'inicio' && (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                      <div className="md:col-span-7 space-y-4">
                        <div className="space-y-2.5">
                          <h1 className="text-2xl sm:text-3xl lg:text-[2.15rem] font-display font-bold leading-[1.1] tracking-tight text-white text-balance">
                            {settings.bannerHeadline}
                          </h1>
                          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                            Atuação direta do advogado{' '}
                            <strong className="font-semibold text-white">
                              Dr. Samuel Mascarenha
                            </strong>{' '}
                            em consignados, direito trabalhista e gestante, orientação de leis e
                            mesa privada de compra de ouro, prata, bronze e bondes.
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          <a
                            href={directZapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0"
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span>Falar no WhatsApp</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleSelectMenuTab('orientacao-legal')}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-white/10 border border-[#D4A359]/40 rounded-lg hover:bg-white/15 transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>Consultar Lei</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#E5B869]" />
                          </button>
                        </div>

                        <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-2.5">
                          {PRACTICE_AREAS.slice(0, 4).map((area) => (
                            <button
                              key={area.id}
                              type="button"
                              onClick={() =>
                                handleSelectMenuTab(
                                  area.area === 'Consignados' ? 'consignados' : 'orientacao-legal'
                                )
                              }
                              className="text-left p-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                            >
                              <p className="text-[11px] font-mono text-[#E5B869]">
                                {area.number}. {area.area}
                              </p>
                              <p className="text-xs font-semibold text-white mt-0.5 truncate">
                                {area.title}
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Canto da primeira aba: Informações jurídicas se movendo de cima para baixo dentro da barra com rolagem */}
                      <aside
                        aria-label="Informativo jurídico de gravidez, honorários e documentos legais"
                        className="md:col-span-5 bg-[#0B0F17]/90 border border-[#D4A359]/40 rounded-lg p-3.5 flex flex-col"
                      >
                        <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-white/15">
                          <span className="text-[11px] font-semibold text-[#E5B869]">
                            Guia Rápido na Lei
                          </span>
                          <span className="text-[10px] text-slate-400">Passe o mouse p/ pausar</span>
                        </div>

                        <div className="max-h-[195px] overflow-y-auto legal-scroll vertical-marquee-wrapper pr-2">
                          <div className="animate-vertical-marquee">
                            {[0, 1].map((dupIdx) => (
                              <div
                                key={dupIdx}
                                aria-hidden={dupIdx === 1}
                                className="space-y-3 text-xs leading-relaxed text-slate-200 pb-4"
                              >
                                <div>
                                  <p className="font-semibold text-white flex items-center gap-1.5">
                                    <Baby className="w-3.5 h-3.5 text-[#E5B869] shrink-0" />
                                    <span>1. Direitos na Gravidez (Gestante)</span>
                                  </p>
                                  <p className="text-[11px] text-slate-300 mt-1">
                                    <strong>Estabilidade:</strong> Art. 10, II, &ldquo;b&rdquo; do
                                    ADCT e Súmula 244 do TST garantem proteção contra demissão sem
                                    justa causa da confirmação da gravidez até 5 meses após o parto,
                                    inclusive em contrato de experiência. A gestante tem
                                    licença-maternidade de 120 dias (CLT Art. 392), dispensa para 6
                                    consultas pré-natal e salário-maternidade pelo INSS (Lei
                                    8.213/91, Art. 71).
                                  </p>
                                </div>

                                <div className="pt-2 border-t border-white/10">
                                  <p className="font-semibold text-white flex items-center gap-1.5">
                                    <Scale className="w-3.5 h-3.5 text-[#E5B869] shrink-0" />
                                    <span>2. Honorários para Assinatura</span>
                                  </p>
                                  <p className="text-[11px] text-slate-300 mt-1">
                                    Conforme a Lei nº 8.906/1994 (Arts. 22 a 26) e Código de Ética
                                    da OAB, os honorários contratuais são formalizados por escrito
                                    antes da ação (valor fixo, parcelado ou êxito ao final em
                                    consignados e indenizatórias), com entrega de via assinada ao
                                    cliente. Há ainda os honorários sucumbenciais (Art. 85 CPC),
                                    pagos pela parte perdedora.
                                  </p>
                                </div>

                                <div className="pt-2 border-t border-white/10">
                                  <p className="font-semibold text-white flex items-center gap-1.5">
                                    <FileSignature className="w-3.5 h-3.5 text-[#E5B869] shrink-0" />
                                    <span>3. Documentos Exercidos na Lei</span>
                                  </p>
                                  <ul className="text-[11px] text-slate-300 mt-1 space-y-1 list-disc list-inside">
                                    <li>
                                      <strong>Procuração Ad Judicia (Art. 105 CPC):</strong>{' '}
                                      autoriza o advogado a peticionar, recorrer e firmar acordos.
                                    </li>
                                    <li>
                                      <strong>Declaração de Hipossuficiência (Art. 98 CPC):</strong>{' '}
                                      solicita gratuidade das custas judiciais.
                                    </li>
                                    <li>
                                      <strong>Ofícios e Requisições (Art. 7º Lei 8.906/94):</strong>{' '}
                                      obtenção de extratos HISCON, contratos bancários e
                                      prontuários.
                                    </li>
                                    <li>
                                      <strong>Visto em Contratos (Art. 1º, §2º):</strong> validade
                                      jurídica em contratos empresariais e de commodities.
                                    </li>
                                  </ul>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </aside>
                    </div>
                  )}

                  {activeMenuTab === 'painel-controle' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
                        <div>
                          <p className="text-xs font-semibold text-[#E5B869]">
                            Painel de Controle
                          </p>
                          <h2 className="text-2xl font-display font-bold text-white">
                            Processos em Operação ({displayProcesses.length})
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigateSection('painel-controle')}
                          className="px-3.5 py-2 text-xs font-semibold bg-[#E5B869] text-[#0B0F17] rounded-lg hover:bg-[#D4A359] whitespace-nowrap"
                        >
                          Gerenciar no Painel
                        </button>
                      </div>

                      <div className="space-y-2.5">
                        {displayProcesses.slice(0, 6).map((proc) => (
                          <div
                            key={proc.id}
                            className="p-3.5 rounded-lg bg-white/5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-mono text-[#E5B869]">
                                {proc.processNumber} · {proc.court}
                              </p>
                              <p className="text-sm font-semibold text-white truncate">
                                {proc.title}
                              </p>
                            </div>
                            <div className="text-left sm:text-right shrink-0">
                              <p className="text-xs font-semibold text-emerald-300">
                                {proc.status}
                              </p>
                              <p className="text-xs font-mono tabular-nums text-slate-300">
                                {formatCurrencyBrl(proc.estimatedValue)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeMenuTab === 'commodities-privado' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                        <div>
                          <p className="text-xs font-semibold text-[#E5B869]">
                            Mesa Privada · Cadastro Direto e Negociação
                          </p>
                          <h2 className="text-2xl font-display font-bold text-white">
                            Compra de Commodities & Relatórios Exclusivos
                          </h2>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onNavigateSection('commodities-privado')}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#E5B869] text-[#0B0F17] rounded-lg hover:bg-[#D4A359] whitespace-nowrap"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>
                              {activeProfile ? 'Abrir Mesa Privada' : 'Fazer Cadastro e Negociar'}
                            </span>
                          </button>
                          <a
                            href={buildWhatsAppUrl(
                              settings.whatsappNumber,
                              `Olá Dr. Samuel Mascarenha! Quero abrir uma negociação de commodities (Ouro, Prata, Bronze ou Bonde).${
                                activeProfile ? `\n• Cadastro: ${activeProfile.name}` : ''
                              }`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#15803D] text-white rounded-lg hover:bg-[#166534] whitespace-nowrap"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>WhatsApp Direto</span>
                          </a>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {['Ouro (Au)', 'Prata (Ag)', 'Bronze', 'Bonde / Títulos'].map((metal) => (
                          <button
                            key={metal}
                            type="button"
                            onClick={onOpenNegotiationDock}
                            className="text-left p-3.5 rounded-lg bg-white/5 hover:bg-white/10 border border-[#D4A359]/30 transition-colors"
                          >
                            <p className="text-sm font-semibold text-white">{metal}</p>
                            <p className="text-xs text-slate-300 mt-1">
                              Abrir negociação direta
                            </p>
                          </button>
                        ))}
                      </div>

                      {activeProfile ? (
                        <div className="p-4 rounded-lg bg-white/5 border border-white/10 text-xs space-y-1.5">
                          <p className="font-semibold text-[#E5B869]">
                            Cadastro Ativo: {activeProfile.name}
                          </p>
                          <p className="text-slate-200">
                            Propostas de Commodities enviadas:{' '}
                            <strong className="font-mono">{commodityOffers.length}</strong> ·
                            Relatórios exclusivos publicados:{' '}
                            <strong className="font-mono">{reports.length}</strong>
                          </p>
                        </div>
                      ) : (
                        <div className="p-4 rounded-lg bg-white/5 border border-white/10 text-xs text-slate-200 leading-relaxed">
                          Faça seu cadastro rápido abaixo (sem necessidade de conta Google) para
                          negociar lotes de Ouro, Prata, Bronze ou Bonde e falar diretamente no
                          WhatsApp do Dr. Samuel Mascarenha (+55 96 9100-6945).
                        </div>
                      )}
                    </div>
                  )}

                  {activeMenuTab === 'equipe' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
                        <div>
                          <p className="text-xs font-semibold text-[#E5B869]">
                            Banner & Rede OAB
                          </p>
                          <h2 className="text-2xl font-display font-bold text-white">
                            Corpo Jurídico e Advogados Parceiros
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigateSection('equipe')}
                          className="px-3.5 py-2 text-xs font-semibold bg-[#E5B869] text-[#0B0F17] rounded-lg hover:bg-[#D4A359] whitespace-nowrap"
                        >
                          Cadastrar Advogado
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-lg bg-white/10 border border-[#D4A359]/40 flex items-center gap-3">
                          <img
                            src="/assets/aistudio/Screenshot_20261204-175739_Instagram_2ff0640c.jpg"
                            alt="Dr. Samuel Mascarenha"
                            referrerPolicy="no-referrer"
                            className="w-12 h-12 rounded-lg object-cover border border-[#D4A359]/60 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#E5B869]">Titular</p>
                            <p className="text-sm font-bold text-white truncate">
                              Dr. Samuel Mascarenha
                            </p>
                            <p className="text-xs text-slate-300 truncate">
                              Consignados & Commodities
                            </p>
                          </div>
                        </div>

                        {activeLawyers.slice(0, 3).map((law) => (
                          <div
                            key={law.id}
                            className="p-3.5 rounded-lg bg-white/5 border border-white/10"
                          >
                            <p className="text-xs font-mono text-[#E5B869]">{law.oab}</p>
                            <p className="text-sm font-bold text-white truncate">{law.name}</p>
                            <p className="text-xs text-slate-300 truncate">
                              {law.specialty} · {law.city}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {activeMenuTab === 'consignados' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
                        <div className="flex items-center gap-2">
                          <Scale className="w-5 h-5 text-[#E5B869]" />
                          <Landmark className="w-5 h-5 text-[#E5B869]" />
                          <h2 className="text-2xl font-display font-bold text-white">
                            Consignados · Justiça & Bancos
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigateSection('consignados')}
                          className="px-3.5 py-2 text-xs font-semibold bg-[#E5B869] text-[#0B0F17] rounded-lg hover:bg-[#D4A359] whitespace-nowrap"
                        >
                          Simulador Completo
                        </button>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                        Defesa contra cartão consignado RMC/RCC, descontos não autorizados no INSS
                        ou folha de servidor e juros abusivos (Lei 10.820/2003 e Art. 42 do CDC).
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">
                            Desconto mensal (R$)
                          </label>
                          <input
                            type="number"
                            value={quickConsignadoParcela}
                            onChange={(e) => setQuickConsignadoParcela(e.target.value)}
                            className="w-full px-3 py-2 text-xs font-mono bg-[#0B0F17] border border-white/20 rounded-lg text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">
                            Meses pagos
                          </label>
                          <input
                            type="number"
                            value={quickConsignadoMeses}
                            onChange={(e) => setQuickConsignadoMeses(e.target.value)}
                            className="w-full px-3 py-2 text-xs font-mono bg-[#0B0F17] border border-white/20 rounded-lg text-white"
                          />
                        </div>
                        <div className="p-2.5 rounded-lg bg-white/5 border border-[#D4A359]/30">
                          <p className="text-[11px] text-[#E5B869]">
                            Potencial em dobro (CDC)
                          </p>
                          <p className="text-base font-mono font-bold tabular-nums text-white mt-0.5">
                            {formatCurrencyBrl(consignadoTotal * 2)}
                          </p>
                        </div>
                      </div>

                      <a
                        href={buildWhatsAppUrl(
                          settings.whatsappNumber,
                          `Olá Dr. Samuel Mascarenha! Quero revisar meu consignado (parcela de R$ ${quickConsignadoParcela} por ${quickConsignadoMeses} meses).`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534]"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Enviar Consignado no WhatsApp</span>
                      </a>
                    </div>
                  )}

                  {activeMenuTab === 'orientacao-legal' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                        <div>
                          <p className="text-xs font-semibold text-[#E5B869]">
                            Pesquisa & Indicação de Lei
                          </p>
                          <h2 className="text-2xl font-display font-bold text-white">
                            Explique sua situação aqui ao lado
                          </h2>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onNavigateSection('orientacao-legal')}
                            className="px-3.5 py-2 text-xs font-semibold bg-[#E5B869] text-[#0B0F17] rounded-lg hover:bg-[#D4A359] whitespace-nowrap"
                          >
                            Registrar Pedido Completo
                          </button>
                          <a
                            href={buildWhatsAppUrl(
                              settings.whatsappNumber,
                              quickRecommendation
                                ? `Olá Dr. Samuel Mascarenha! Consultei minha situação na plataforma:\n• Área: ${quickRecommendation.area}\n• Situação: ${quickContext.slice(
                                    0,
                                    350
                                  )}\n• Lei indicada: ${
                                    quickRecommendation.indicatedLaws
                                  }\n• Processo: ${quickRecommendation.indicatedProcess}`
                                : `Olá Dr. Samuel Mascarenha! Quero explicar minha situação jurídica: ${
                                    quickContext.trim() || 'Preciso de orientação jurídica.'
                                  }`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#15803D] text-white rounded-lg hover:bg-[#166534] whitespace-nowrap"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Enviar p/ WhatsApp</span>
                          </a>
                        </div>
                      </div>

                      <textarea
                        rows={3}
                        value={quickContext}
                        onChange={(e) => setQuickContext(e.target.value)}
                        placeholder="Digite aqui sua situação (ex.: desconto de cartão RMC no INSS, demissão sem FGTS, cobrança indevida, venda de ouro)..."
                        className="w-full px-3.5 py-2.5 text-xs bg-[#0B0F17] border border-white/20 rounded-lg text-white placeholder:text-slate-400"
                      />

                      {quickRecommendation ? (
                        <div className="p-4 rounded-lg bg-white/5 border border-[#D4A359]/35 space-y-2 text-xs">
                          <p className="font-semibold text-[#E5B869]">
                            Área: {quickRecommendation.area}
                          </p>
                          <p className="text-slate-100">
                            <strong>Leis:</strong> {quickRecommendation.indicatedLaws}
                          </p>
                          <p className="text-slate-100">
                            <strong>Processo indicado:</strong>{' '}
                            {quickRecommendation.indicatedProcess}
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-300">
                          Ao digitar acima, indicamos na hora a lei aplicável e você já pode enviar
                          direto para o WhatsApp do Dr. Samuel (+55 96 9100-6945).
                        </p>
                      )}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Lado Direito: Menu do Doutor compacto com faixa de honra iluminada no topo e foto visível */}
          <div className="lg:col-span-4 flex flex-col justify-between bg-[#0B0F17]/90 border border-[#D4A359]/45 rounded-xl overflow-hidden">
            <div className="ribbon-light-sweep bg-gradient-to-r from-[#2D1219] via-[#511D25] to-[#24190C] border-b border-[#E5B869]/55 px-3 py-1.5 flex items-center justify-center gap-1.5 text-center">
              <Award className="w-3.5 h-3.5 text-[#F5D08A] shrink-0" aria-hidden="true" />
              <span className="text-[10px] sm:text-[11px] font-semibold tracking-wide text-[#FFF7E6] truncate">
                Honra de Negociação Interna e Externa · Nacional e Internacional
              </span>
              <Globe className="w-3.5 h-3.5 text-[#F5D08A] shrink-0" aria-hidden="true" />
            </div>

            <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between space-y-2">
            <div className="pb-2.5 border-b border-white/15">
              <div className="flex items-center gap-3">
                <div className="relative shrink-0">
                  {!portraitError ? (
                    <img
                      src="/assets/aistudio/Screenshot_20261204-175739_Instagram_2ff0640c.jpg"
                      alt="Dr. Samuel Mascarenha — Advogado"
                      referrerPolicy="no-referrer"
                      onError={() => setPortraitError(true)}
                      className="w-14 h-14 rounded-xl object-cover object-top border-2 border-[#E5B869]/75"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-[#1F141A] border border-[#D4A359]/50 text-[#E5B869] flex items-center justify-center">
                      <Scale className="w-6 h-6" />
                    </div>
                  )}
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 -right-1 w-6 h-6 rounded-md bg-[#0B0F17] border border-[#E5B869] text-[#E5B869] flex items-center justify-center"
                  >
                    <Scale className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#E5B869]">Menu do Doutor</p>
                  <h2 className="text-lg font-display font-bold leading-tight truncate name-light-sweep">
                    Dr. Samuel Mascarenha
                  </h2>
                  <p className="text-[11px] text-slate-300 truncate">
                    Advogado · Consignados & Commodities
                  </p>
                </div>
              </div>
              <CityFlagsHonorStrip variant="menu" />
              <MesaNegociosStrip
                className="mt-2"
                onOpenMesaNegocios={() => handleSelectMenuTab('commodities-privado')}
              />
            </div>

            <nav aria-label="Menu do doutor" className="space-y-1 flex-1">
              {doctorMenuLinks.map((item) => {
                const Icon = item.icon;
                const isActive = activeMenuTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectMenuTab(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 text-left rounded-lg border transition-colors ${
                      isActive
                        ? 'bg-[#9A3412]/80 border-[#E5B869] text-white'
                        : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon className="w-3.5 h-3.5 text-[#E5B869] shrink-0" />
                      <span className="text-xs font-semibold text-white truncate">
                        {item.label}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-[#E5B869] shrink-0" />
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={onOpenScheduler}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#0B0F17] bg-[#E5B869] hover:bg-[#D4A359] rounded-lg transition-colors"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Agendamento · WhatsApp</span>
            </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

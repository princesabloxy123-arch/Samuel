import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  MessageCircle,
  X,
  Calendar,
  Send,
  FileSignature,
  Coins,
  Gem,
  ShieldCheck,
  ScrollText,
  Scale,
  Landmark,
  UserPlus,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  Award,
  Globe,
  PhoneCall,
} from 'lucide-react';
import {
  Appointment,
  AppointmentPeriod,
  AppointmentTopic,
  buildWhatsAppUrl,
  ClientType,
  CommodityAssetType,
  CommodityOffer,
  FIELD_LIMITS,
  formatCurrencyBrl,
  OfficeSettings,
  OFFICIAL_DOCTOR_WHATSAPP_DISPLAY,
  openWhatsAppDirect,
  UserProfile,
} from '../types/domain';
import { useMarketQuotes } from '../hooks/useMarketQuotes';
import {
  createSafeId,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

interface WhatsAppSchedulerProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  openNegotiationSignal?: number;
  user: User | null;
  userProfile: UserProfile | null;
  activeProfile: UserProfile | null;
  settings: OfficeSettings;
  onSaveLocalRegistration: (profile: UserProfile) => void;
  onAddLocalOffer: (offer: CommodityOffer) => void;
  onAddLocalAppointment: (appointment: Appointment) => void;
  onAppointmentSaved: () => void;
  onOfferSaved: () => void;
  onProfileSaved: () => void;
  onOpenTraderRegistration: () => void;
}

const TOPICS: AppointmentTopic[] = [
  'Empréstimo Consignado',
  'Advocacia Jurídica',
  'Venda de Commodities',
  'Outro',
];

const PERIODS: AppointmentPeriod[] = ['Manhã', 'Tarde', 'Noite'];

const BASE_ICON_STRIP: Array<{
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}> = [
  {
    title: 'Ouro (Au)',
    desc: 'Compra direta com lastro',
    icon: Coins,
    color: 'text-[#F59E0B]',
  },
  {
    title: 'Prata (Ag)',
    desc: 'Avaliação e fechamento',
    icon: Gem,
    color: 'text-slate-300',
  },
  {
    title: 'Bronze',
    desc: 'Lotes industriais e certificados',
    icon: ShieldCheck,
    color: 'text-[#D97706]',
  },
  {
    title: 'Bonde & Títulos',
    desc: 'Auditoria e custódia jurídica',
    icon: ScrollText,
    color: 'text-[#E5B869]',
  },
  {
    title: 'Contrato de Negociação',
    desc: 'Cláusula Escrow e garantia',
    icon: FileSignature,
    color: 'text-[#E5B869]',
  },
  {
    title: 'Justiça & Bancos',
    desc: 'Consignados e defesa OAB',
    icon: Landmark,
    color: 'text-slate-200',
  },
  {
    title: 'Assessoria Legal',
    desc: 'Validação documental completa',
    icon: Scale,
    color: 'text-[#F59E0B]',
  },
];

type FloatingMode = 'negociacao' | 'cadastro' | 'agendamento';

export const WhatsAppScheduler: React.FC<WhatsAppSchedulerProps> = ({
  isOpen,
  onToggle,
  openNegotiationSignal = 0,
  user,
  userProfile,
  activeProfile,
  settings,
  onSaveLocalRegistration,
  onAddLocalOffer,
  onAddLocalAppointment,
  onAppointmentSaved,
  onOfferSaved,
  onProfileSaved,
  onOpenTraderRegistration,
}) => {
  const [floatingMode, setFloatingMode] = useState<FloatingMode>('negociacao');
  const [dockExpanded, setDockExpanded] = useState<boolean>(true);
  const [goldPhotoError, setGoldPhotoError] = useState(false);
  const quotes = useMarketQuotes();

  // Agendamento state
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [clientName, setClientName] = useState(activeProfile?.name || user?.displayName || '');
  const [topic, setTopic] = useState<AppointmentTopic>('Empréstimo Consignado');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredPeriod, setPreferredPeriod] = useState<AppointmentPeriod>('Tarde');
  const [summary, setSummary] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [completedUrl, setCompletedUrl] = useState('');

  // Abertura de negociação de contrato state
  const [negAsset, setNegAsset] = useState<CommodityAssetType>('Ouro');
  const [negSeller, setNegSeller] = useState(activeProfile?.name || user?.displayName || '');
  const [negPhone, setNegPhone] = useState(activeProfile?.phone || '');
  const [negQty, setNegQty] = useState('');
  const [negGrade, setNegGrade] = useState('');
  const [negPrice, setNegPrice] = useState('');
  const [negDoc, setNegDoc] = useState('');
  const [negSaving, setNegSaving] = useState(false);
  const [negDone, setNegDone] = useState(false);

  // Cadastro aos negócios / negociantes state (dentro do flutuante)
  const [traderName, setTraderName] = useState('');
  const [traderPhone, setTraderPhone] = useState('');
  const [traderDoc, setTraderDoc] = useState('');
  const [traderCity, setTraderCity] = useState('');
  const [traderType, setTraderType] = useState<ClientType>('vendedor_commodities');
  const [traderInterest, setTraderInterest] = useState('');
  const [traderSaving, setTraderSaving] = useState(false);
  const [traderDone, setTraderDone] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFloatingMode('agendamento');
      setDockExpanded(true);
    }
  }, [isOpen]);

  useEffect(() => {
    if (openNegotiationSignal > 0) {
      setFloatingMode('negociacao');
      setDockExpanded(true);
      onToggle(false);
    }
  }, [openNegotiationSignal, onToggle]);

  useEffect(() => {
    const profileSource = activeProfile || userProfile;
    if (profileSource) {
      setClientName((prev) => prev || profileSource.name || '');
      setTraderName((prev) => prev || profileSource.name || '');
      setTraderPhone((prev) => prev || profileSource.phone || '');
      setTraderDoc((prev) => prev || profileSource.cpfOrCnpj || '');
      setTraderCity((prev) => prev || profileSource.cityState || '');
      setTraderType(profileSource.clientType || 'vendedor_commodities');
      setNegSeller((prev) => prev || profileSource.name || '');
      setNegPhone((prev) => prev || profileSource.phone || '');
    } else if (user) {
      setTraderName((prev) => prev || user.displayName || '');
      setNegSeller((prev) => prev || user.displayName || '');
    }
  }, [activeProfile, userProfile, user]);

  const panelVisible = dockExpanded || isOpen;

  const openMode = (mode: FloatingMode) => {
    setFloatingMode(mode);
    setDockExpanded(true);
    if (mode === 'agendamento') {
      onToggle(true);
    } else {
      onToggle(false);
    }
  };

  const closeAll = () => {
    onToggle(false);
    setDockExpanded(false);
  };

  const handleFinishScheduling = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = (
      clientName.trim() ||
      activeProfile?.name ||
      user?.displayName ||
      'Cliente'
    ).slice(0, FIELD_LIMITS.NAME_MAX);
    const cleanDate = (preferredDate.trim() || 'Próximo dia útil').slice(0, 40);
    const cleanSummary = (summary.trim() || 'Solicitação de consulta jurídica').slice(0, 1000);

    setSubmitting(true);
    const aptId = createSafeId('apt');
    const localApt: Appointment = {
      id: aptId,
      ownerId: user?.uid || activeProfile?.uid || 'local-client',
      clientName: cleanName,
      topic,
      preferredDate: cleanDate,
      preferredPeriod,
      summary: cleanSummary,
      status: 'Agendado via WhatsApp',
    };
    onAddLocalAppointment(localApt);

    if (user) {
      const path = 'appointments';
      try {
        await setDoc(doc(collection(db, path), aptId), {
          ownerId: user.uid,
          clientName: cleanName,
          topic,
          preferredDate: cleanDate,
          preferredPeriod,
          summary: cleanSummary,
          status: 'Agendado via WhatsApp',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        onAppointmentSaved();
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `${path}/${aptId}`);
      }
    }

    const msg = `Olá Dr. Samuel Mascarenha! Agendamento pela plataforma:\n• Nome: ${cleanName}\n• Assunto: ${topic}\n• Data preferida: ${cleanDate} (${preferredPeriod})\n• Resumo do pedido: ${cleanSummary}`;
    const url = openWhatsAppDirect(settings.whatsappNumber, msg);
    setCompletedUrl(url);
    setStep(4);
    setSubmitting(false);
  };

  const handleOpenContractNegotiation = async (e: React.FormEvent) => {
    e.preventDefault();
    setNegDone(false);

    const cleanSeller = (
      negSeller.trim() ||
      traderName.trim() ||
      activeProfile?.name ||
      user?.displayName ||
      'Negociante'
    ).slice(0, FIELD_LIMITS.NAME_MAX);
    const cleanPhone = (negPhone.trim() || traderPhone.trim() || activeProfile?.phone || '').slice(
      0,
      FIELD_LIMITS.PHONE_MAX
    );
    const cleanQty = (negQty.trim() || 'A definir').slice(0, FIELD_LIMITS.QUANTITY_MAX);
    const cleanGrade = (negGrade.trim() || 'Padrão comercial').slice(0, FIELD_LIMITS.GRADE_MAX);
    const cleanOrigin = (negDoc.trim() || 'Documentação a apresentar').slice(
      0,
      FIELD_LIMITS.DOC_ORIGIN_MAX
    );
    const price = Math.max(0, Number(negPrice) || 0);

    setNegSaving(true);
    const offerId = createSafeId('cmd');
    const localOffer: CommodityOffer = {
      id: offerId,
      ownerId: user?.uid || activeProfile?.uid || 'local-trader',
      sellerName: cleanSeller,
      ...(cleanPhone ? { sellerPhone: cleanPhone } : {}),
      assetType: negAsset,
      quantityLabel: cleanQty,
      purityOrGrade: cleanGrade,
      askingPriceBrl: price,
      originDocumentation: cleanOrigin,
      notes: 'Abertura iniciada pelo flutuante de negociação de contrato.',
      status: 'Proposta Enviada',
    };
    onAddLocalOffer(localOffer);

    if (user) {
      const path = 'commodity_offers';
      try {
        await setDoc(doc(collection(db, path), offerId), {
          ownerId: user.uid,
          sellerName: cleanSeller,
          ...(cleanPhone ? { sellerPhone: cleanPhone } : {}),
          assetType: negAsset,
          quantityLabel: cleanQty,
          purityOrGrade: cleanGrade,
          askingPriceBrl: price,
          originDocumentation: cleanOrigin,
          notes: 'Abertura iniciada pelo flutuante de negociação de contrato.',
          status: 'Proposta Enviada',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        onOfferSaved();
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `${path}/${offerId}`);
      }
    }

    const zapText = `Olá Dr. Samuel Mascarenha! Quero abrir negociação de contrato:\n• Ativo: ${negAsset}\n• Negociante: ${cleanSeller}${
      cleanPhone ? `\n• Telefone: ${cleanPhone}` : ''
    }\n• Quantidade: ${cleanQty}\n• Pureza/Série: ${cleanGrade}\n• Valor pretendido: ${
      price > 0 ? formatCurrencyBrl(price) : 'A combinar'
    }\n• Lastro / Documentação: ${cleanOrigin}`;
    openWhatsAppDirect(settings.whatsappNumber, zapText);

    setNegSaving(false);
    setNegDone(true);
  };

  const handleSaveTraderRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setTraderDone(false);

    const cleanName = (traderName.trim() || activeProfile?.name || 'Negociante').slice(
      0,
      FIELD_LIMITS.NAME_MAX
    );
    const cleanPhone = traderPhone.trim().slice(0, FIELD_LIMITS.PHONE_MAX);
    const cleanDoc = traderDoc.trim().slice(0, FIELD_LIMITS.CPF_CNPJ_MAX);
    const cleanCity = traderCity.trim().slice(0, FIELD_LIMITS.CITY_MAX);

    setTraderSaving(true);
    const profilePayload: UserProfile = {
      uid: user?.uid || activeProfile?.uid || createSafeId('cad'),
      name: cleanName,
      email: user?.email || activeProfile?.email || '',
      phone: cleanPhone,
      cpfOrCnpj: cleanDoc,
      clientType: traderType,
      role: activeProfile?.role || 'client',
      cityState: cleanCity,
    };
    onSaveLocalRegistration(profilePayload);

    if (user) {
      const path = 'users';
      try {
        const ref = doc(db, path, user.uid);
        if (!userProfile) {
          await setDoc(ref, {
            uid: user.uid,
            name: cleanName,
            email: (user.email || '').slice(0, FIELD_LIMITS.EMAIL_MAX),
            phone: cleanPhone,
            cpfOrCnpj: cleanDoc,
            clientType: traderType,
            role: 'client',
            cityState: cleanCity,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(
            ref,
            {
              uid: userProfile.uid,
              name: cleanName,
              email: userProfile.email,
              phone: cleanPhone,
              cpfOrCnpj: cleanDoc,
              clientType: traderType,
              role: userProfile.role,
              cityState: cleanCity,
              createdAt: userProfile.createdAt,
              updatedAt: serverTimestamp(),
            },
            { merge: false }
          );
        }
        onProfileSaved();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `${path}/${user.uid}`);
      }
    }

    setNegSeller(cleanName);
    if (cleanPhone) setNegPhone(cleanPhone);

    const zapMsg = `Olá Dr. Samuel Mascarenha! Cadastro realizado para contato e negociação:\n• Nome/Empresa: ${cleanName}\n• Perfil: ${traderType}\n• CPF/CNPJ: ${
      cleanDoc || 'A informar'
    }\n• Cidade/UF: ${cleanCity || 'A informar'}\n• WhatsApp: ${
      cleanPhone || 'A informar'
    }\n• O que deseja negociar: ${traderInterest || 'Ouro, Prata, Bronze, Bonde ou Contrato'}`;
    openWhatsAppDirect(settings.whatsappNumber, zapMsg);

    setTraderSaving(false);
    setTraderDone(true);
  };

  const negotiationZapUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Olá Dr. Samuel Mascarenha! Quero abrir negociação de contrato:\n• Ativo: ${negAsset}\n• Negociante: ${
      negSeller || traderName || activeProfile?.name || 'A informar'
    }${negPhone ? `\n• Telefone: ${negPhone}` : ''}\n• Quantidade: ${
      negQty || 'A informar'
    }\n• Pureza/Série: ${negGrade || 'A informar'}\n• Valor pretendido: ${
      negPrice ? formatCurrencyBrl(Number(negPrice)) : 'A combinar'
    }\n• Lastro: ${negDoc || 'A informar'}`
  );

  const traderZapUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Olá Dr. Samuel Mascarenha! Cadastro para contato e negociação:\n• Nome/Empresa: ${
      traderName || activeProfile?.name || 'A informar'
    }\n• Perfil: ${traderType}\n• CPF/CNPJ: ${traderDoc || 'A informar'}\n• Cidade/UF: ${
      traderCity || 'A informar'
    }\n• WhatsApp: ${traderPhone || 'A informar'}\n• Interesse de negócio: ${
      traderInterest || 'Ouro, Prata, Bronze, Bonde ou Contrato'
    }`
  );

  const resetChat = () => {
    setStep(1);
    setCompletedUrl('');
    setSummary('');
  };

  return (
    <div className="fixed bottom-3 right-3 z-50 flex flex-col items-end gap-2">
      {panelVisible && (
        <div
          role="dialog"
          aria-label="Flutuante de abertura de contrato e cadastro de negociantes"
          className="w-[calc(100vw-1.5rem)] sm:w-[375px] bg-white border border-[#D4A359]/60 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[455px]"
        >
          {/* Faixa superior iluminada com honra de negociação interna e externa nacional e internacional */}
          <div className="ribbon-light-sweep bg-gradient-to-r from-[#2D1219] via-[#511D25] to-[#24190C] border-b border-[#E5B869]/55 px-3 py-1.5 flex items-center justify-center gap-1.5 shrink-0">
            <Award className="w-3.5 h-3.5 text-[#F5D08A] shrink-0" aria-hidden="true" />
            <span className="text-[10px] font-semibold tracking-wide text-[#FFF7E6] truncate">
              Honra de Negociação Interna e Externa · Nacional e Internacional
            </span>
            <Globe className="w-3.5 h-3.5 text-[#F5D08A] shrink-0" aria-hidden="true" />
          </div>

          {/* Barra superior do flutuante com alternância direta entre Contrato, Cadastro e Agendamento */}
          <div className="bg-[#0B0F17] text-white px-3 py-2 flex items-center justify-between gap-1.5 border-b border-[#D4A359]/30 shrink-0">
            <div className="flex items-center gap-1 overflow-x-auto">
              <button
                type="button"
                onClick={() => openMode('negociacao')}
                className={`px-2 py-1 text-[10px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                  floatingMode === 'negociacao'
                    ? 'bg-[#E5B869] text-[#0B0F17]'
                    : 'bg-white/10 text-slate-200 hover:bg-white/15'
                }`}
              >
                Abrir Contrato
              </button>
              <button
                type="button"
                onClick={() => openMode('cadastro')}
                className={`px-2 py-1 text-[10px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                  floatingMode === 'cadastro'
                    ? 'bg-[#E5B869] text-[#0B0F17]'
                    : 'bg-white/10 text-slate-200 hover:bg-white/15'
                }`}
              >
                Cadastro Negócios
              </button>
              <button
                type="button"
                onClick={() => openMode('agendamento')}
                className={`px-2 py-1 text-[10px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 ${
                  floatingMode === 'agendamento'
                    ? 'bg-[#E5B869] text-[#0B0F17]'
                    : 'bg-white/10 text-slate-200 hover:bg-white/15'
                }`}
              >
                Agendar
              </button>
            </div>
            <button
              type="button"
              onClick={closeAll}
              aria-label="Minimizar painel flutuante"
              className="p-1 text-slate-300 hover:text-white shrink-0"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* Foto + Ícone do Ouro com notificação ao vivo da cotação no Brasil e nos EUA + Zap do Doutor */}
          <div className="bg-[#121620] text-white px-3 py-2 border-b border-[#E5B869]/40 shrink-0 space-y-1.5">
            <div className="flex items-center gap-2.5">
              <div className="relative shrink-0">
                {!goldPhotoError ? (
                  <img
                    src="/src/assets/images/commodities_precious_metals_1796419238847.jpg"
                    alt="Ouro 24k — Cotação Brasil e EUA"
                    referrerPolicy="no-referrer"
                    onError={() => setGoldPhotoError(true)}
                    className="w-12 h-12 rounded-lg object-cover border-2 border-[#E5B869]"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-lg bg-[#24190C] border-2 border-[#E5B869] flex items-center justify-center text-[#F5D08A]">
                    <Coins className="w-6 h-6" />
                  </div>
                )}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#B45309] border border-[#FFF7E6] text-white flex items-center justify-center"
                >
                  <Coins className="w-3 h-3" />
                </span>
              </div>

              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-semibold text-[#F5D08A] truncate">
                    Ouro (Au) · Cotação Brasil & EUA
                  </span>
                  <a
                    href={buildWhatsAppUrl(
                      settings.whatsappNumber,
                      `Olá Dr. Samuel Mascarenha! Vi a cotação do Ouro Brasil (${formatCurrencyBrl(
                        quotes.goldGramBrl
                      )}/g) e EUA (US$ ${quotes.goldOzUsd.toFixed(
                        2
                      )}/oz) e quero abrir contrato e negociação.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[9px] font-semibold text-emerald-300 hover:underline whitespace-nowrap shrink-0"
                  >
                    <PhoneCall className="w-2.5 h-2.5" />
                    <span>{OFFICIAL_DOCTOR_WHATSAPP_DISPLAY}</span>
                  </a>
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono tabular-nums">
                  <div className="px-2 py-1 rounded bg-white/5 border border-[#E5B869]/30">
                    <span className="block text-[9px] font-sans text-slate-300">Brasil (24k)</span>
                    <span className="font-bold text-white">
                      {formatCurrencyBrl(quotes.goldGramBrl)}/g
                    </span>
                  </div>
                  <div className="px-2 py-1 rounded bg-white/5 border border-emerald-400/30">
                    <span className="block text-[9px] font-sans text-slate-300">EUA (Spot USA)</span>
                    <span className="font-bold text-emerald-300">
                      US$ {quotes.goldOzUsd.toFixed(0)}/oz
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Faixa notificando de baixo para cima dentro do flutuante */}
            <div className="h-5 overflow-hidden vertical-marquee-wrapper rounded bg-[#080B12] border border-white/10 px-2">
              <div className="animate-vertical-marquee-fast">
                {[0, 1].map((dupIdx) => (
                  <div key={dupIdx} aria-hidden={dupIdx === 1} className="space-y-1 pb-1">
                    <p className="h-4 leading-4 text-[9px] text-[#F5D08A] font-mono truncate">
                      BR Contrato Ouro 1kg: {formatCurrencyBrl(quotes.goldContractKgBrl)} · USD R${' '}
                      {quotes.usdBrl.toFixed(2)}
                    </p>
                    <p className="h-4 leading-4 text-[9px] text-emerald-300 font-mono truncate">
                      USA Ouro: US$ {quotes.goldOzUsd.toFixed(2)}/oz · US${' '}
                      {quotes.goldGramUsd.toFixed(2)}/g
                    </p>
                    <p className="h-4 leading-4 text-[9px] text-slate-200 font-mono truncate">
                      Prata {formatCurrencyBrl(quotes.silverGramBrl)}/g · Bronze{' '}
                      {formatCurrencyBrl(quotes.bronzeKgBrl)}/kg
                    </p>
                    <p className="h-4 leading-4 text-[9px] text-emerald-300 font-semibold truncate">
                      Zap Direto Dr. Samuel: {OFFICIAL_DOCTOR_WHATSAPP_DISPLAY} · Contrato & Negócios
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="p-3 overflow-y-auto space-y-2.5 text-xs flex-1">
            {floatingMode === 'negociacao' && (
              <form onSubmit={handleOpenContractNegotiation} className="space-y-2.5">
                <div className="bg-[#F8F8F6] border border-slate-200 rounded-lg p-2 text-[11px] text-slate-700 leading-snug">
                  <strong className="text-[#0F172A]">Abertura de Negociação de Contrato:</strong>{' '}
                  escolha o ativo e abra sua proposta de negócios direto com Dr. Samuel Mascarenha.
                </div>

                <div className="grid grid-cols-4 gap-1">
                  {(['Ouro', 'Prata', 'Bronze', 'Bonde'] as CommodityAssetType[]).map((a) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => setNegAsset(a)}
                      className={`py-1.5 text-[11px] rounded-md border font-semibold transition-colors ${
                        negAsset === a
                          ? 'bg-[#9A3412] text-white border-[#9A3412]'
                          : 'bg-[#F8F8F6] text-slate-700 border-slate-200'
                      }`}
                    >
                      {a}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Nome / Empresa"
                    value={negSeller}
                    onChange={(e) => setNegSeller(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-[#F8F8F6] border border-slate-300 rounded-md"
                  />
                  <input
                    type="tel"
                    placeholder="WhatsApp (DDD)"
                    value={negPhone}
                    onChange={(e) => setNegPhone(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-[#F8F8F6] border border-slate-300 rounded-md"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Qtd / Peso (ex.: 2 kg)"
                    value={negQty}
                    onChange={(e) => setNegQty(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-[#F8F8F6] border border-slate-300 rounded-md"
                  />
                  <input
                    type="number"
                    min="0"
                    placeholder="Valor R$"
                    value={negPrice}
                    onChange={(e) => setNegPrice(e.target.value)}
                    className="px-2.5 py-1.5 text-xs font-mono bg-[#F8F8F6] border border-slate-300 rounded-md"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Pureza / Série"
                    value={negGrade}
                    onChange={(e) => setNegGrade(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-[#F8F8F6] border border-slate-300 rounded-md"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Lastro / Nota Fiscal"
                    value={negDoc}
                    onChange={(e) => setNegDoc(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-[#F8F8F6] border border-slate-300 rounded-md"
                  />
                </div>

                {negDone && (
                  <div className="p-2 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-1.5 text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      Negociação registrada e encaminhada para o WhatsApp (+55 96 9100-6945).
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    disabled={negSaving}
                    className="flex-1 py-2 text-[11px] bg-[#0F172A] text-white font-semibold rounded-md hover:bg-slate-800 disabled:opacity-50"
                  >
                    {negSaving ? 'Abrindo...' : 'Abrir Negociação e Zap'}
                  </button>
                  <a
                    href={negotiationZapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-2 text-[11px] bg-[#15803D] text-white font-semibold rounded-md hover:bg-[#166534]"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </form>
            )}

            {floatingMode === 'cadastro' && (
              <form onSubmit={handleSaveTraderRegistration} className="space-y-2.5">
                <div className="bg-[#F8F8F6] border border-slate-200 rounded-lg p-2 text-[11px] text-slate-700 leading-snug">
                  <strong className="text-[#0F172A]">Cadastro dos Negociantes e Clientes:</strong>{' '}
                  preencha seus dados para liberar a negociação e chamar o Dr. Samuel direto no
                  WhatsApp (+55 96 9100-6945).
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Nome / Razão Social"
                    value={traderName}
                    onChange={(e) => setTraderName(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-[#F8F8F6] border border-slate-300 rounded-md"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="WhatsApp (96) 9100-6945"
                    value={traderPhone}
                    onChange={(e) => setTraderPhone(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-[#F8F8F6] border border-slate-300 rounded-md"
                  />
                  <input
                    type="text"
                    required
                    placeholder="CPF ou CNPJ"
                    value={traderDoc}
                    onChange={(e) => setTraderDoc(e.target.value)}
                    className="px-2.5 py-1.5 text-xs font-mono bg-[#F8F8F6] border border-slate-300 rounded-md"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Cidade / UF"
                    value={traderCity}
                    onChange={(e) => setTraderCity(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-[#F8F8F6] border border-slate-300 rounded-md"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={traderType}
                    onChange={(e) => setTraderType(e.target.value as ClientType)}
                    className="px-2 py-1.5 text-[11px] bg-[#F8F8F6] border border-slate-300 rounded-md"
                  >
                    <option value="vendedor_commodities">Negociante de Commodities</option>
                    <option value="cliente">Cliente / Consignado</option>
                    <option value="advogado_parceiro">Parceiro Jurídico</option>
                  </select>
                  <input
                    type="text"
                    placeholder="O que deseja negociar?"
                    value={traderInterest}
                    onChange={(e) => setTraderInterest(e.target.value)}
                    className="px-2.5 py-1.5 text-xs bg-[#F8F8F6] border border-slate-300 rounded-md"
                  />
                </div>

                {traderDone && (
                  <div className="p-2 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center justify-between gap-2 text-[11px]">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Cadastro salvo e enviado p/ WhatsApp!</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => openMode('negociacao')}
                      className="inline-flex items-center gap-1 font-semibold text-[#0F172A] underline"
                    >
                      <span>Abrir Contrato</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="submit"
                    disabled={traderSaving}
                    className="flex-1 py-2 px-2.5 text-[11px] bg-[#9A3412] text-white font-semibold rounded-md hover:bg-[#7C2D12] disabled:opacity-50 whitespace-nowrap"
                  >
                    {traderSaving ? 'Salvando...' : 'Cadastrar e Ir p/ Zap'}
                  </button>
                  <a
                    href={traderZapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-2 text-[11px] bg-[#15803D] text-white font-semibold rounded-md hover:bg-[#166534] whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </form>
            )}

            {floatingMode === 'agendamento' && (
              <>
                <div className="bg-[#F8F8F6] border border-slate-200 rounded-lg p-2.5 text-[11px] text-slate-700 leading-relaxed">
                  Atendimento automático do escritório do <strong>Dr. Samuel Mascarenha</strong>.
                  Preencha em 3 passos e envie sua consulta diretamente para o WhatsApp.
                </div>

                {step === 1 && (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="1. Qual é o seu nome completo?"
                      className="w-full px-3 py-2 text-xs bg-[#F8F8F6] border border-slate-300 rounded-lg"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      {TOPICS.map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTopic(t)}
                          className={`px-2 py-1.5 text-[11px] rounded-lg border text-left font-medium ${
                            topic === t
                              ? 'bg-[#0F172A] text-white border-[#0F172A]'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="w-full py-2 bg-[#0F172A] text-white font-semibold rounded-lg"
                    >
                      Continuar
                    </button>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-2.5">
                    <input
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F8F8F6] border border-slate-300 rounded-lg font-mono"
                    />
                    <div className="grid grid-cols-3 gap-1.5">
                      {PERIODS.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPreferredPeriod(p)}
                          className={`py-1.5 rounded-lg border font-medium ${
                            preferredPeriod === p
                              ? 'bg-[#0F172A] text-white border-[#0F172A]'
                              : 'bg-white text-slate-700 border-slate-200'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="px-3 py-2 border border-slate-300 rounded-lg font-semibold text-slate-700"
                      >
                        Voltar
                      </button>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="flex-1 py-2 bg-[#0F172A] text-white font-semibold rounded-lg"
                      >
                        Avançar
                      </button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <form onSubmit={handleFinishScheduling} className="space-y-2.5">
                    <textarea
                      rows={2}
                      required
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      placeholder="Resuma brevemente sua situação..."
                      className="w-full px-3 py-2 text-xs bg-[#F8F8F6] border border-slate-300 rounded-lg"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="px-3 py-2 border border-slate-300 rounded-lg font-semibold text-slate-700"
                      >
                        Voltar
                      </button>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 bg-[#15803D] text-white font-semibold rounded-lg"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{submitting ? 'Gerando...' : 'Confirmar'}</span>
                      </button>
                    </div>
                  </form>
                )}

                {step === 4 && (
                  <div className="space-y-2">
                    <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
                      Agendamento preparado. Clique abaixo para enviar no WhatsApp.
                    </div>
                    <a
                      href={completedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 py-2 bg-[#15803D] text-white font-semibold rounded-lg"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Abrir WhatsApp Agora</span>
                    </a>
                    <button
                      type="button"
                      onClick={resetChat}
                      className="w-full py-1 text-slate-600 font-medium"
                    >
                      Novo agendamento
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Menu na base do flutuante para cadastro dos negociantes + ícones rolantes com descrição */}
          <div className="border-t border-slate-200 bg-[#0B0F17] text-white shrink-0">
            <div className="px-3 py-2 flex items-center justify-between gap-2 border-b border-white/10">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-[#E5B869] truncate">
                  Menu · Cadastro dos Negociantes
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openMode('cadastro')}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-semibold bg-[#9A3412] hover:bg-[#7C2D12] border border-[#D4A359]/50 text-white rounded whitespace-nowrap"
                >
                  <UserPlus className="w-3 h-3" />
                  <span>Cadastrar Negociante</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeAll();
                    onOpenTraderRegistration();
                  }}
                  className="px-2 py-1 text-[10px] font-semibold bg-white/10 hover:bg-white/15 text-slate-200 rounded whitespace-nowrap"
                >
                  Mesa Privada
                </button>
              </div>
            </div>

            <div className="overflow-hidden marquee-wrapper py-1.5 bg-[#080B12]">
              <div className="animate-marquee flex items-center">
                {[0, 1].map((dup) => (
                  <div
                    key={dup}
                    aria-hidden={dup === 1}
                    className="flex items-center gap-5 px-3 shrink-0"
                  >
                    {BASE_ICON_STRIP.map((sym, idx) => {
                      const SIcon = sym.icon;
                      return (
                        <button
                          key={`${dup}-${idx}`}
                          type="button"
                          tabIndex={dup === 1 ? -1 : 0}
                          onClick={() => openMode('negociacao')}
                          className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 hover:text-[#E5B869]"
                        >
                          <SIcon className={`w-3.5 h-3.5 ${sym.color} shrink-0`} />
                          <span className="text-[10px] font-semibold text-white">
                            {sym.title}:
                          </span>
                          <span className="text-[10px] text-slate-300">{sym.desc}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <a
          href={buildWhatsAppUrl(
            settings.whatsappNumber,
            'Olá Dr. Samuel Mascarenha! Gostaria de falar diretamente sobre meu caso.'
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-2.5 py-2 text-[11px] font-semibold text-white bg-[#15803D] rounded-lg shadow-md hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={() =>
            panelVisible && floatingMode === 'negociacao' ? closeAll() : openMode('negociacao')
          }
          className="inline-flex items-center gap-1.5 px-2.5 py-2 text-[11px] font-semibold text-[#0B0F17] bg-[#E5B869] rounded-lg shadow-md hover:bg-[#D4A359] transition-colors whitespace-nowrap shrink-0"
        >
          <FileSignature className="w-3.5 h-3.5" />
          <span>Negociar Contrato</span>
        </button>

        <button
          type="button"
          onClick={() =>
            panelVisible && floatingMode === 'cadastro' ? closeAll() : openMode('cadastro')
          }
          className="inline-flex items-center gap-1.5 px-2.5 py-2 text-[11px] font-semibold text-white bg-[#9A3412] rounded-lg shadow-md hover:bg-[#7C2D12] transition-colors whitespace-nowrap shrink-0"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Cadastro Negócios</span>
        </button>

        <button
          type="button"
          onClick={() =>
            panelVisible && floatingMode === 'agendamento' ? closeAll() : openMode('agendamento')
          }
          className="inline-flex items-center gap-1.5 px-2.5 py-2 text-[11px] font-semibold text-white bg-[#0F172A] rounded-lg shadow-md hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          {panelVisible ? (
            <X className="w-3.5 h-3.5 text-[#F59E0B]" />
          ) : (
            <Calendar className="w-3.5 h-3.5 text-[#F59E0B]" />
          )}
          <span>Agendar</span>
        </button>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  Lock,
  Gem,
  FileBarChart2,
  UserCheck,
  MessageCircle,
  Download,
  CheckCircle2,
  LogOut,
  FileText,
} from 'lucide-react';
import {
  Appointment,
  buildWhatsAppUrl,
  CaseInquiry,
  ClientReport,
  ClientType,
  CommodityAssetType,
  CommodityOffer,
  FIELD_LIMITS,
  formatCurrencyBrl,
  LegalProcess,
  OfficeSettings,
  UserProfile,
} from '../types/domain';
import {
  createSafeId,
  db,
  handleFirestoreError,
  OperationType,
  signOutUser,
} from '../lib/firebase';

interface PrivatePortalSectionProps {
  user: User | null;
  authReady: boolean;
  userProfile: UserProfile | null;
  inquiries: CaseInquiry[];
  commodityOffers: CommodityOffer[];
  reports: ClientReport[];
  clientProcesses: LegalProcess[];
  appointments: Appointment[];
  settings: OfficeSettings;
  onLoginClick: () => void;
  onDataUpdated: () => void;
}

type PortalTab = 'commodities' | 'relatorios' | 'cadastro' | 'consultas';

export const PrivatePortalSection: React.FC<PrivatePortalSectionProps> = ({
  user,
  authReady,
  userProfile,
  inquiries,
  commodityOffers,
  reports,
  clientProcesses,
  appointments,
  settings,
  onLoginClick,
  onDataUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<PortalTab>('commodities');
  const [commodityImgError, setCommodityImgError] = useState(false);

  // Profile form state
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileDoc, setProfileDoc] = useState('');
  const [profileCity, setProfileCity] = useState('');
  const [profileType, setProfileType] = useState<ClientType>('cliente');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState('');

  // Commodity Offer form state
  const [assetType, setAssetType] = useState<CommodityAssetType>('Ouro');
  const [sellerName, setSellerName] = useState('');
  const [sellerPhone, setSellerPhone] = useState('');
  const [quantityLabel, setQuantityLabel] = useState('');
  const [purityOrGrade, setPurityOrGrade] = useState('');
  const [askingPriceBrl, setAskingPriceBrl] = useState('');
  const [originDocumentation, setOriginDocumentation] = useState('');
  const [notes, setNotes] = useState('');
  const [savingOffer, setSavingOffer] = useState(false);
  const [offerFeedback, setOfferFeedback] = useState('');
  const [offerError, setOfferError] = useState('');

  useEffect(() => {
    if (userProfile) {
      setProfileName(userProfile.name || '');
      setProfilePhone(userProfile.phone || '');
      setProfileDoc(userProfile.cpfOrCnpj || '');
      setProfileCity(userProfile.cityState || '');
      setProfileType(userProfile.clientType || 'cliente');
      setSellerName((prev) => prev || userProfile.name || '');
      setSellerPhone((prev) => prev || userProfile.phone || '');
    } else if (user) {
      setProfileName(user.displayName || '');
      setSellerName((prev) => prev || user.displayName || '');
    }
  }, [userProfile, user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setProfileFeedback('');
    setSavingProfile(true);

    const path = 'users';
    const cleanName = (profileName.trim() || user.displayName || 'Cliente').slice(
      0,
      FIELD_LIMITS.NAME_MAX
    );

    try {
      const ref = doc(db, path, user.uid);
      if (!userProfile) {
        await setDoc(ref, {
          uid: user.uid,
          name: cleanName,
          email: (user.email || '').slice(0, FIELD_LIMITS.EMAIL_MAX),
          phone: profilePhone.trim().slice(0, FIELD_LIMITS.PHONE_MAX),
          cpfOrCnpj: profileDoc.trim().slice(0, FIELD_LIMITS.CPF_CNPJ_MAX),
          clientType: profileType,
          role: 'client',
          cityState: profileCity.trim().slice(0, FIELD_LIMITS.CITY_MAX),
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
            phone: profilePhone.trim().slice(0, FIELD_LIMITS.PHONE_MAX),
            cpfOrCnpj: profileDoc.trim().slice(0, FIELD_LIMITS.CPF_CNPJ_MAX),
            clientType: profileType,
            role: userProfile.role,
            cityState: profileCity.trim().slice(0, FIELD_LIMITS.CITY_MAX),
            createdAt: userProfile.createdAt,
            updatedAt: serverTimestamp(),
          },
          { merge: false }
        );
      }
      setProfileFeedback('Cadastro pessoal atualizado e protegido na sua conta.');
      onDataUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `${path}/${user.uid}`);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSubmitCommodityOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setOfferError('');
    setOfferFeedback('');

    const cleanSeller = (sellerName.trim() || user.displayName || 'Vendedor').slice(
      0,
      FIELD_LIMITS.NAME_MAX
    );
    const cleanQty = quantityLabel.trim().slice(0, FIELD_LIMITS.QUANTITY_MAX);
    const cleanGrade = purityOrGrade.trim().slice(0, FIELD_LIMITS.GRADE_MAX);
    const cleanOrigin = originDocumentation.trim().slice(0, FIELD_LIMITS.DOC_ORIGIN_MAX);
    const cleanPhone = sellerPhone.trim().slice(0, FIELD_LIMITS.PHONE_MAX);
    const cleanNotes = notes.trim().slice(0, FIELD_LIMITS.NOTES_MAX);
    const price = Math.max(0, Number(askingPriceBrl) || 0);

    if (cleanQty.length < 1 || cleanGrade.length < 1 || cleanOrigin.length < 1) {
      setOfferError('Informe quantidade/massa, teor/pureza e procedência documental.');
      return;
    }

    setSavingOffer(true);
    const offerId = createSafeId('cmd');
    const path = 'commodity_offers';

    try {
      await setDoc(doc(collection(db, path), offerId), {
        ownerId: user.uid,
        sellerName: cleanSeller,
        ...(cleanPhone ? { sellerPhone: cleanPhone } : {}),
        assetType,
        quantityLabel: cleanQty,
        purityOrGrade: cleanGrade,
        askingPriceBrl: price,
        originDocumentation: cleanOrigin,
        ...(cleanNotes ? { notes: cleanNotes } : {}),
        status: 'Proposta Enviada',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setQuantityLabel('');
      setPurityOrGrade('');
      setAskingPriceBrl('');
      setOriginDocumentation('');
      setNotes('');
      setOfferFeedback(
        'Proposta de venda registrada na Mesa Privada. Você pode acompanhar a avaliação aqui ou abrir negociação direta pelo WhatsApp.'
      );
      onDataUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `${path}/${offerId}`);
    } finally {
      setSavingOffer(false);
    }
  };

  const exportDetailedReportCsv = () => {
    const rows = [
      ['Tipo', 'Título / Ativo', 'Categoria / Status', 'Valor (BRL)', 'Base / Observação'],
      ...reports.map((r) => [
        'Relatório Oficial',
        r.title,
        r.category,
        String(r.recoveredOrAssetValueBrl),
        r.legalBasis,
      ]),
      ...commodityOffers.map((c) => [
        'Commodity',
        `${c.assetType} (${c.quantityLabel})`,
        c.status,
        String(c.counterOfferBrl ?? c.askingPriceBrl),
        c.originDocumentation,
      ]),
      ...clientProcesses.map((p) => [
        'Processo',
        `${p.processNumber} - ${p.title}`,
        p.status,
        String(p.estimatedValue),
        p.court,
      ]),
      ...inquiries.map((i) => [
        'Pesquisa Jurídica',
        i.area,
        i.status,
        '0',
        i.indicatedProcess,
      ]),
    ];

    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio-exclusivo-samuel-mascarenha.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const totalReportValue = reports.reduce((acc, r) => acc + (r.recoveredOrAssetValueBrl || 0), 0);
  const totalCommodityAsked = commodityOffers.reduce((acc, o) => acc + (o.askingPriceBrl || 0), 0);
  const totalProcessValue = clientProcesses.reduce((acc, p) => acc + (p.estimatedValue || 0), 0);

  return (
    <section
      id="commodities-privado"
      className="py-8 lg:py-10 bg-[#F8F8F6] border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-wide text-[#B45309] mb-1">
              Área Privada para Clientes Cadastrados
            </p>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#0F172A] text-balance">
              Mesa Privada de Commodities & Relatórios Exclusivos
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Espaço reservado exclusivamente para clientes autenticados: negocie venda de{' '}
              <strong className="text-[#0F172A]">Ouro, Prata, Bronze e Bonde</strong> diretamente
              com o Dr. Samuel Mascarenha, atualize seu cadastro e acesse relatórios detalhados.
            </p>
          </div>

          {user && (
            <div className="flex items-center gap-3 shrink-0">
              <div className="text-right">
                <p className="text-xs font-semibold text-[#0F172A]">
                  {userProfile?.name || user.displayName || 'Cliente Autenticado'}
                </p>
                <p className="text-xs text-slate-500">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={() => signOutUser()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sair</span>
              </button>
            </div>
          )}
        </div>

        {!authReady ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
            Verificando sessão segura...
          </div>
        ) : !user ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="lg:col-span-5 bg-[#0F172A] relative min-h-[280px]">
              {!commodityImgError ? (
                <img
                  src="/src/assets/images/commodities_precious_metals_1796419238847.jpg"
                  alt="Ouro, Prata e Bronze na mesa privada de commodities"
                  referrerPolicy="no-referrer"
                  onError={() => setCommodityImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#F59E0B]">
                  <Gem className="w-12 h-12" />
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-6 text-white">
                <p className="text-xs font-semibold text-[#F59E0B]">
                  Acesso Restrito · Compliance & Lastro
                </p>
                <p className="text-sm font-medium mt-1">
                  Ouro · Prata · Bronze · Bondes & Títulos
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#B45309]">
                  <Lock className="w-4 h-4" />
                  <span>Autenticação Obrigatória</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-display font-bold text-[#0F172A]">
                  Faça login ou cadastre-se para negociar commodities e acessar seus relatórios
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Por sigilo profissional e segurança documental (KYC), a aba de{' '}
                  <strong>negociação de compra e venda de commodities</strong> (Ouro, Prata, Bronze
                  e Bonde) e os <strong>relatórios financeiros/jurídicos detalhados</strong> ficam
                  visíveis apenas após o login na sua conta.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs text-slate-700">
                  <div className="p-3.5 rounded-lg bg-[#F8F8F6] border border-slate-200">
                    <p className="font-semibold text-[#0F172A] mb-1">
                      Mesa de Compra de Commodities
                    </p>
                    <p className="text-slate-600">
                      Envie lotes de ouro, prata, bronze ou bondes com lastro para negociação
                      direta com Dr. Samuel Mascarenha.
                    </p>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#F8F8F6] border border-slate-200">
                    <p className="font-semibold text-[#0F172A] mb-1">
                      Relatórios Detalhados Exclusivos
                    </p>
                    <p className="text-slate-600">
                      Acompanhe pareceres, cálculos de restituição em consignados e histórico
                      completo dos seus atendimentos.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onLoginClick}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-slate-800 transition-colors"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Entrar / Cadastrar com Google</span>
                </button>
                <a
                  href={buildWhatsAppUrl(
                    settings.whatsappNumber,
                    'Olá Dr. Samuel Mascarenha, gostaria de informações sobre venda de commodities / acesso à área do cliente.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#15803D] hover:underline underline-offset-4"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Dúvidas no cadastro? Falar no WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="border-b border-slate-200 px-6 py-4 bg-[#F8F8F6] flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveTab('commodities')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'commodities'
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Gem className="w-3.5 h-3.5" />
                <span>Negociação de Commodities</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('relatorios')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'relatorios'
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <FileBarChart2 className="w-3.5 h-3.5" />
                <span>Relatórios Exclusivos</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('consultas')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'consultas'
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Minhas Pesquisas & Processos</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('cadastro')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'cadastro'
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Meu Cadastro Pessoal</span>
              </button>
            </div>

            {activeTab === 'commodities' && (
              <div className="p-6 sm:p-8 space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <form
                    onSubmit={handleSubmitCommodityOffer}
                    className="lg:col-span-6 space-y-5"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#B45309] mb-1">
                        Mesa Privada de Aquisição
                      </p>
                      <h3 className="text-2xl font-display font-bold text-[#0F172A]">
                        Enviar Proposta de Venda de Commodity
                      </h3>
                      <p className="text-xs text-slate-600 mt-1">
                        Compra direta de Ouro, Prata, Bronze e Bondes com análise jurídica de
                        procedência.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-2">
                        Ativo / Commodity para Venda
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {(['Ouro', 'Prata', 'Bronze', 'Bonde'] as CommodityAssetType[]).map(
                          (item) => (
                            <button
                              key={item}
                              type="button"
                              onClick={() => setAssetType(item)}
                              className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                                assetType === item
                                  ? 'bg-[#B45309] text-white border-[#B45309]'
                                  : 'bg-[#F8F8F6] text-slate-700 border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              {item}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Nome do Vendedor / Empresa
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={FIELD_LIMITS.NAME_MAX}
                          value={sellerName}
                          onChange={(e) => setSellerName(e.target.value)}
                          className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Telefone / WhatsApp
                        </label>
                        <input
                          type="tel"
                          maxLength={FIELD_LIMITS.PHONE_MAX}
                          value={sellerPhone}
                          onChange={(e) => setSellerPhone(e.target.value)}
                          placeholder="(11) 99999-9999"
                          className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Quantidade / Peso
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={FIELD_LIMITS.QUANTITY_MAX}
                          value={quantityLabel}
                          onChange={(e) => setQuantityLabel(e.target.value)}
                          placeholder="Ex.: 2 kg / 5 lotes"
                          className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Pureza / Série
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={FIELD_LIMITS.GRADE_MAX}
                          value={purityOrGrade}
                          onChange={(e) => setPurityOrGrade(e.target.value)}
                          placeholder="Ex.: 24k (999) / Série A"
                          className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-slate-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Valor Pretendido (R$)
                        </label>
                        <input
                          type="number"
                          required
                          min="0"
                          max="1000000000"
                          value={askingPriceBrl}
                          onChange={(e) => setAskingPriceBrl(e.target.value)}
                          placeholder="Ex.: 350000"
                          className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8F8F6] border border-slate-300 rounded-lg"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Documentação de Origem / Lastro
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={FIELD_LIMITS.DOC_ORIGIN_MAX}
                        value={originDocumentation}
                        onChange={(e) => setOriginDocumentation(e.target.value)}
                        placeholder="Ex.: NF-e, Guia Mineral ANM, Laudo de Ensaio, Registro de Custódia"
                        className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Condições de Entrega / Observações da Negociação
                      </label>
                      <textarea
                        rows={3}
                        maxLength={FIELD_LIMITS.NOTES_MAX}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Localização do lote, disponibilidade para conferência e forma de liquidação desejada..."
                        className="w-full px-3 py-2 text-sm bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      />
                    </div>

                    {offerError && (
                      <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3 rounded-lg">
                        {offerError}
                      </p>
                    )}
                    {offerFeedback && (
                      <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 p-3 rounded-lg">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>{offerFeedback}</span>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="submit"
                        disabled={savingOffer}
                        className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-slate-800 disabled:opacity-50"
                      >
                        {savingOffer ? 'Enviando Proposta...' : 'Enviar Proposta Privada'}
                      </button>

                      <a
                        href={buildWhatsAppUrl(
                          settings.whatsappNumber,
                          `Olá Dr. Samuel Mascarenha! Quero negociar venda de commodity (${assetType}):\n• Quantidade: ${
                            quantityLabel || 'A informar'
                          }\n• Pureza/Série: ${purityOrGrade || 'A informar'}\n• Valor pretendido: ${
                            askingPriceBrl ? formatCurrencyBrl(Number(askingPriceBrl)) : 'A combinar'
                          }`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534]"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Negociar no WhatsApp</span>
                      </a>
                    </div>
                  </form>

                  <div className="lg:col-span-6 space-y-5">
                    <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3] bg-[#0F172A]">
                      {!commodityImgError ? (
                        <img
                          src="/src/assets/images/commodities_precious_metals_1796419238847.jpg"
                          alt="Barras de Ouro, Prata e Bronze para aquisição"
                          referrerPolicy="no-referrer"
                          onError={() => setCommodityImgError(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#F59E0B]">
                          <Gem className="w-12 h-12" />
                        </div>
                      )}
                    </div>

                    <div className="border-t border-slate-200 pt-4">
                      <h4 className="text-base font-display font-bold text-[#0F172A] mb-3">
                        Minhas Negociações Registradas ({commodityOffers.length})
                      </h4>

                      {commodityOffers.length === 0 ? (
                        <p className="text-xs text-slate-500 py-4 bg-[#F8F8F6] border border-slate-200 rounded-lg px-4">
                          Você ainda não enviou propostas de venda de commodities. Use o formulário
                          ao lado para iniciar uma negociação privada.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {commodityOffers.map((offer) => (
                            <div
                              key={offer.id}
                              className="p-4 rounded-xl bg-[#F8F8F6] border border-slate-200 space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-semibold text-[#0F172A]">
                                  {offer.assetType} · {offer.quantityLabel} ({offer.purityOrGrade})
                                </span>
                                <span className="text-xs font-semibold text-[#B45309]">
                                  {offer.status}
                                </span>
                              </div>
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                                <span>Lastro: {offer.originDocumentation}</span>
                                <span className="font-mono font-semibold tabular-nums text-[#0F172A]">
                                  Pedido: {formatCurrencyBrl(offer.askingPriceBrl)}
                                </span>
                              </div>
                              {(offer.counterOfferBrl !== undefined || offer.deskResponse) && (
                                <div className="pt-2 border-t border-slate-200 text-xs text-slate-700 space-y-1">
                                  {offer.counterOfferBrl !== undefined && (
                                    <p className="font-semibold text-[#0F172A] font-mono tabular-nums">
                                      Contraproposta da Mesa: {formatCurrencyBrl(offer.counterOfferBrl)}
                                    </p>
                                  )}
                                  {offer.deskResponse && <p>{offer.deskResponse}</p>}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'relatorios' && (
              <div className="p-6 sm:p-8 space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
                  <div>
                    <p className="text-xs font-semibold text-[#B45309]">
                      Relatórios Exclusivos · Cliente Autenticado
                    </p>
                    <h3 className="text-2xl font-display font-bold text-[#0F172A]">
                      Dossiê Detalhado de Operações, Processos e Valores
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={exportDetailedReportCsv}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#0F172A] bg-[#F8F8F6] border border-slate-300 rounded-lg hover:bg-slate-100 whitespace-nowrap shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    <span>Exportar Relatório CSV</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-5 rounded-xl bg-[#F8F8F6] border border-slate-200">
                    <p className="text-xs text-slate-500">Relatórios Emitidos</p>
                    <p className="mt-1 text-2xl font-mono font-bold tabular-nums text-[#0F172A]">
                      {reports.length}
                    </p>
                  </div>
                  <div className="p-5 rounded-xl bg-[#F8F8F6] border border-slate-200">
                    <p className="text-xs text-slate-500">Valor em Relatórios Oficiais</p>
                    <p className="mt-1 text-2xl font-mono font-bold tabular-nums text-[#0F172A]">
                      {formatCurrencyBrl(totalReportValue)}
                    </p>
                  </div>
                  <div className="p-5 rounded-xl bg-[#F8F8F6] border border-slate-200">
                    <p className="text-xs text-slate-500">Propostas de Commodities</p>
                    <p className="mt-1 text-2xl font-mono font-bold tabular-nums text-[#0F172A]">
                      {formatCurrencyBrl(totalCommodityAsked)}
                    </p>
                  </div>
                  <div className="p-5 rounded-xl bg-[#F8F8F6] border border-slate-200">
                    <p className="text-xs text-slate-500">Processos Vinculados</p>
                    <p className="mt-1 text-2xl font-mono font-bold tabular-nums text-[#0F172A]">
                      {formatCurrencyBrl(totalProcessValue)}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-lg font-display font-bold text-[#0F172A]">
                    Pareceres e Relatórios Técnicos Exclusivos
                  </h4>

                  {reports.length === 0 ? (
                    <div className="p-6 rounded-xl bg-[#F8F8F6] border border-slate-200 text-sm text-slate-600 space-y-2">
                      <p className="font-semibold text-[#0F172A]">
                        Nenhum parecer oficial publicado ainda para sua conta.
                      </p>
                      <p className="text-xs text-slate-500">
                        Assim que o Dr. Samuel Mascarenha concluir a análise do seu extrato
                        consignado, processo ou lote de commodity, o relatório detalhado aparecerá
                        aqui automaticamente. Seu código de identificação do cliente (UID) é{' '}
                        <span className="font-mono text-[#0F172A]">{user.uid}</span>.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {reports.map((rep) => (
                        <div
                          key={rep.id}
                          className="p-6 rounded-xl bg-[#F8F8F6] border border-slate-200 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-3 text-xs">
                            <span className="font-semibold text-[#B45309]">{rep.category}</span>
                            <span className="font-mono font-bold tabular-nums text-[#0F172A]">
                              {formatCurrencyBrl(rep.recoveredOrAssetValueBrl)}
                            </span>
                          </div>
                          <h5 className="text-lg font-display font-bold text-[#0F172A]">
                            {rep.title}
                          </h5>
                          <p className="text-sm text-slate-600 leading-relaxed">{rep.summary}</p>
                          <div className="pt-3 border-t border-slate-200 text-xs space-y-1">
                            <p className="text-slate-700">
                              <strong className="text-[#0F172A]">Fundamento Legal:</strong>{' '}
                              {rep.legalBasis}
                            </p>
                            <p className="text-slate-700">
                              <strong className="text-[#0F172A]">Recomendação:</strong>{' '}
                              {rep.recommendation}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-200">
                  <h4 className="text-lg font-display font-bold text-[#0F172A]">
                    Resumo Consolidado de Atividades na Plataforma
                  </h4>
                  <div className="overflow-x-auto border border-slate-200 rounded-xl">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F8F8F6] border-b border-slate-200 text-slate-600">
                        <tr>
                          <th className="py-3 px-4 font-semibold">Registro</th>
                          <th className="py-3 px-4 font-semibold">Descrição / Lei</th>
                          <th className="py-3 px-4 font-semibold">Situação</th>
                          <th className="py-3 px-4 font-semibold text-right">Valor Estimado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {inquiries.map((inq) => (
                          <tr key={inq.id} className="hover:bg-slate-50">
                            <td className="py-3 px-4 font-semibold text-[#0F172A]">
                              Pesquisa · {inq.area}
                            </td>
                            <td className="py-3 px-4 text-slate-600 max-w-md truncate">
                              {inq.indicatedProcess}
                            </td>
                            <td className="py-3 px-4 text-[#B45309] font-medium">{inq.status}</td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-500">
                              —
                            </td>
                          </tr>
                        ))}
                        {commodityOffers.map((cmd) => (
                          <tr key={cmd.id} className="hover:bg-slate-50">
                            <td className="py-3 px-4 font-semibold text-[#0F172A]">
                              Commodity · {cmd.assetType}
                            </td>
                            <td className="py-3 px-4 text-slate-600">
                              {cmd.quantityLabel} ({cmd.purityOrGrade})
                            </td>
                            <td className="py-3 px-4 text-[#B45309] font-medium">{cmd.status}</td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#0F172A]">
                              {formatCurrencyBrl(cmd.counterOfferBrl ?? cmd.askingPriceBrl)}
                            </td>
                          </tr>
                        ))}
                        {clientProcesses.map((proc) => (
                          <tr key={proc.id} className="hover:bg-slate-50">
                            <td className="py-3 px-4 font-semibold text-[#0F172A] font-mono">
                              {proc.processNumber}
                            </td>
                            <td className="py-3 px-4 text-slate-600">{proc.title}</td>
                            <td className="py-3 px-4 text-[#0F172A] font-medium">{proc.status}</td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-[#0F172A]">
                              {formatCurrencyBrl(proc.estimatedValue)}
                            </td>
                          </tr>
                        ))}
                        {inquiries.length === 0 &&
                          commodityOffers.length === 0 &&
                          clientProcesses.length === 0 && (
                            <tr>
                              <td colSpan={4} className="py-6 px-4 text-center text-slate-500">
                                Seus registros de consultas, commodities e processos vinculados
                                aparecerão consolidados nesta tabela.
                              </td>
                            </tr>
                          )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'consultas' && (
              <div className="p-6 sm:p-8 space-y-8">
                <div>
                  <h3 className="text-2xl font-display font-bold text-[#0F172A]">
                    Minhas Pesquisas Jurídicas, Agendamentos e Processos
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Histórico privado das situações que você explicou e orientações do escritório.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-[#0F172A]">
                      Pesquisas e Contextos Enviados ({inquiries.length})
                    </h4>
                    {inquiries.length === 0 ? (
                      <p className="text-xs text-slate-500 p-4 rounded-lg bg-[#F8F8F6] border border-slate-200">
                        Nenhuma pesquisa jurídica salva ainda. Use a ferramenta de Orientação Legal
                        acima para registrar sua situação.
                      </p>
                    ) : (
                      inquiries.map((inq) => (
                        <div
                          key={inq.id}
                          className="p-4 rounded-xl bg-[#F8F8F6] border border-slate-200 space-y-2"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#0F172A]">{inq.area}</span>
                            <span className="font-medium text-[#B45309]">{inq.status}</span>
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed">
                            {inq.situationContext}
                          </p>
                          <p className="text-xs text-slate-600 pt-2 border-t border-slate-200">
                            <strong>Lei:</strong> {inq.indicatedLaws}
                          </p>
                          <p className="text-xs text-slate-600">
                            <strong>Processo:</strong> {inq.indicatedProcess}
                          </p>
                          {inq.lawyerNotes && (
                            <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg mt-2">
                              <strong>Parecer Dr. Samuel:</strong> {inq.lawyerNotes}
                            </p>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-[#0F172A]">
                      Agendamentos Realizados ({appointments.length})
                    </h4>
                    {appointments.length === 0 ? (
                      <p className="text-xs text-slate-500 p-4 rounded-lg bg-[#F8F8F6] border border-slate-200">
                        Você ainda não registrou agendamentos pelo chat automatizado.
                      </p>
                    ) : (
                      appointments.map((apt) => (
                        <div
                          key={apt.id}
                          className="p-4 rounded-xl bg-[#F8F8F6] border border-slate-200 space-y-1.5 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-[#0F172A]">{apt.topic}</span>
                            <span className="text-[#B45309] font-medium">{apt.status}</span>
                          </div>
                          <p className="text-slate-600">
                            Data preferida: <span className="font-mono">{apt.preferredDate}</span> ·{' '}
                            {apt.preferredPeriod}
                          </p>
                          <p className="text-slate-600">{apt.summary}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'cadastro' && (
              <form onSubmit={handleSaveProfile} className="p-6 sm:p-8 max-w-3xl space-y-5">
                <div>
                  <h3 className="text-2xl font-display font-bold text-[#0F172A]">
                    Cadastro Pessoal do Cliente
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Seus dados são protegidos com isolamento estrito na sua conta ({user.uid}).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Nome Completo
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={FIELD_LIMITS.NAME_MAX}
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      WhatsApp / Telefone
                    </label>
                    <input
                      type="tel"
                      maxLength={FIELD_LIMITS.PHONE_MAX}
                      value={profilePhone}
                      onChange={(e) => setProfilePhone(e.target.value)}
                      placeholder="(11) 99999-9999"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      CPF ou CNPJ
                    </label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.CPF_CNPJ_MAX}
                      value={profileDoc}
                      onChange={(e) => setProfileDoc(e.target.value)}
                      placeholder="000.000.000-00"
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#F8F8F6] border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Cidade / Estado
                    </label>
                    <input
                      type="text"
                      maxLength={FIELD_LIMITS.CITY_MAX}
                      value={profileCity}
                      onChange={(e) => setProfileCity(e.target.value)}
                      placeholder="Ex.: Salvador · BA"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Perfil Principal na Plataforma
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { value: 'cliente', label: 'Cliente Jurídico / Consignado' },
                      { value: 'vendedor_commodities', label: 'Vendedor de Commodities' },
                      { value: 'advogado_parceiro', label: 'Advogado Parceiro' },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setProfileType(opt.value as ClientType)}
                        className={`px-3.5 py-2 text-xs font-semibold rounded-lg border ${
                          profileType === opt.value
                            ? 'bg-[#0F172A] text-white border-[#0F172A]'
                            : 'bg-[#F8F8F6] text-slate-700 border-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {profileFeedback && (
                  <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 p-3 rounded-lg">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{profileFeedback}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-slate-800 disabled:opacity-50"
                >
                  {savingProfile ? 'Salvando...' : 'Salvar Cadastro Pessoal'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

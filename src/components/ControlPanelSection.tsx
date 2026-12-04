import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  Briefcase,
  CheckCircle2,
  Plus,
  Settings,
  Trash2,
  Users,
  FileBarChart2,
  Gem,
} from 'lucide-react';
import {
  CaseInquiry,
  CommodityOffer,
  CommodityOfferStatus,
  FIELD_LIMITS,
  formatCurrencyBrl,
  InquiryStatus,
  LawyerMember,
  LegalProcess,
  OfficeSettings,
  ProcessArea,
  ProcessStatus,
  ReportCategory,
} from '../types/domain';
import {
  createSafeId,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { INITIAL_OPERATING_PROCESSES } from '../data/legalKnowledge';

interface ControlPanelSectionProps {
  user: User | null;
  isAdmin: boolean;
  processes: LegalProcess[];
  lawyers: LawyerMember[];
  adminInquiries: CaseInquiry[];
  adminOffers: CommodityOffer[];
  settings: OfficeSettings;
  onDataUpdated: () => void;
}

const PROCESS_AREAS: Array<'Todos' | ProcessArea> = [
  'Todos',
  'Consignados',
  'Consumidor',
  'Trabalhista',
  'Civil',
  'Previdenciário',
  'Commodities',
];

const PROCESS_STATUSES: ProcessStatus[] = [
  'Em Análise',
  'Em Operação',
  'Audiência Marcada',
  'Sentença Favorável',
  'Concluído',
];

type AdminTab = 'processos' | 'advogados' | 'commodities' | 'relatorios' | 'config';

export const ControlPanelSection: React.FC<ControlPanelSectionProps> = ({
  user,
  isAdmin,
  processes,
  lawyers,
  adminInquiries,
  adminOffers,
  settings,
  onDataUpdated,
}) => {
  const [areaFilter, setAreaFilter] = useState<'Todos' | ProcessArea>('Todos');
  const [adminTab, setAdminTab] = useState<AdminTab>('processos');
  const [adminFeedback, setAdminFeedback] = useState('');

  // New process form
  const [procNum, setProcNum] = useState('');
  const [procTitle, setProcTitle] = useState('');
  const [procArea, setProcArea] = useState<ProcessArea>('Consignados');
  const [procCourt, setProcCourt] = useState('');
  const [procLawyer, setProcLawyer] = useState('Dr. Samuel Mascarenha');
  const [procClient, setProcClient] = useState('');
  const [procClientUid, setProcClientUid] = useState('');
  const [procStatus, setProcStatus] = useState<ProcessStatus>('Em Operação');
  const [procValue, setProcValue] = useState('');
  const [procVisibility, setProcVisibility] = useState<'public_summary' | 'private_client'>(
    'public_summary'
  );
  const [savingProc, setSavingProc] = useState(false);

  // Office settings form
  const [whatsappInput, setWhatsappInput] = useState(settings.whatsappNumber);
  const [officeNameInput, setOfficeNameInput] = useState(settings.officeName);
  const [oabInput, setOabInput] = useState(settings.oabNumber);
  const [cityInput, setCityInput] = useState(settings.cityState);
  const [headlineInput, setHeadlineInput] = useState(settings.bannerHeadline);
  const [savingSettings, setSavingSettings] = useState(false);

  // Publish report form
  const [repClientUid, setRepClientUid] = useState('');
  const [repTitle, setRepTitle] = useState('');
  const [repCategory, setRepCategory] = useState<ReportCategory>('Consignado');
  const [repSummary, setRepSummary] = useState('');
  const [repValue, setRepValue] = useState('');
  const [repLegalBasis, setRepLegalBasis] = useState('');
  const [repRec, setRepRec] = useState('');
  const [savingReport, setSavingReport] = useState(false);

  // Inline response states
  const [inquiryNotesMap, setInquiryNotesMap] = useState<Record<string, string>>({});
  const [offerCounterMap, setOfferCounterMap] = useState<Record<string, string>>({});
  const [offerResponseMap, setOfferResponseMap] = useState<Record<string, string>>({});

  useEffect(() => {
    setWhatsappInput(settings.whatsappNumber);
    setOfficeNameInput(settings.officeName);
    setOabInput(settings.oabNumber);
    setCityInput(settings.cityState);
    setHeadlineInput(settings.bannerHeadline);
  }, [settings]);

  const displayProcesses =
    processes.length > 0
      ? processes
      : INITIAL_OPERATING_PROCESSES.map((p) => ({
          ...p,
          visibility: 'public_summary' as const,
          createdBy: 'seed',
        }));

  const filteredProcesses =
    areaFilter === 'Todos'
      ? displayProcesses
      : displayProcesses.filter((p) => p.area === areaFilter);

  const handleCreateProcess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setSavingProc(true);
    setAdminFeedback('');
    const processId = createSafeId('proc');
    const path = 'legal_processes';

    try {
      await setDoc(doc(collection(db, path), processId), {
        processNumber: procNum.trim().slice(0, FIELD_LIMITS.PROCESS_NUM_MAX),
        title: procTitle.trim().slice(0, FIELD_LIMITS.TITLE_MAX),
        area: procArea,
        court: procCourt.trim().slice(0, FIELD_LIMITS.COURT_MAX),
        responsibleLawyer: procLawyer.trim().slice(0, FIELD_LIMITS.NAME_MAX),
        clientName: procClient.trim().slice(0, FIELD_LIMITS.NAME_MAX),
        ...(procClientUid.trim() ? { clientUid: procClientUid.trim() } : {}),
        status: procStatus,
        estimatedValue: Math.max(0, Number(procValue) || 0),
        visibility: procVisibility,
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setProcNum('');
      setProcTitle('');
      setProcCourt('');
      setProcClient('');
      setProcClientUid('');
      setProcValue('');
      setAdminFeedback('Processo adicionado ao painel de operações.');
      onDataUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `${path}/${processId}`);
    } finally {
      setSavingProc(false);
    }
  };

  const handleUpdateProcessStatus = async (processId: string, newStatus: ProcessStatus) => {
    if (!isAdmin || processId.startsWith('ref-')) return;
    const path = `legal_processes/${processId}`;
    try {
      await updateDoc(doc(db, 'legal_processes', processId), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
      setAdminFeedback('Status processual atualizado.');
      onDataUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleDeleteProcess = async (processId: string) => {
    if (!isAdmin || processId.startsWith('ref-')) return;
    const path = `legal_processes/${processId}`;
    try {
      await deleteDoc(doc(db, 'legal_processes', processId));
      setAdminFeedback('Processo removido do painel.');
      onDataUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const handleLawyerStatus = async (lawyerId: string, status: 'active' | 'pending') => {
    if (!isAdmin) return;
    const path = `lawyers/${lawyerId}`;
    try {
      await updateDoc(doc(db, 'lawyers', lawyerId), {
        status,
        updatedAt: serverTimestamp(),
      });
      setAdminFeedback('Cadastro do advogado atualizado.');
      onDataUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleDeleteLawyer = async (lawyerId: string) => {
    if (!isAdmin) return;
    const path = `lawyers/${lawyerId}`;
    try {
      await deleteDoc(doc(db, 'lawyers', lawyerId));
      setAdminFeedback('Advogado removido.');
      onDataUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const handleSaveOfficeSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    const cleanZap = whatsappInput.replace(/\D/g, '').slice(0, 20);
    if (!FIELD_LIMITS.WHATSAPP_REGEX.test(cleanZap)) {
      setAdminFeedback('Informe o WhatsApp apenas com dígitos (ex.: 5511999999999).');
      return;
    }
    setSavingSettings(true);
    const path = 'office_settings/public';
    try {
      await setDoc(doc(db, 'office_settings', 'public'), {
        whatsappNumber: cleanZap,
        officeName: officeNameInput.trim().slice(0, FIELD_LIMITS.NAME_MAX),
        oabNumber: oabInput.trim().slice(0, FIELD_LIMITS.OAB_MAX),
        cityState: cityInput.trim().slice(0, FIELD_LIMITS.CITY_MAX),
        bannerHeadline: headlineInput.trim().slice(0, 200),
        updatedAt: serverTimestamp(),
      });
      setAdminFeedback('Configurações do escritório e WhatsApp atualizadas.');
      onDataUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleUpdateOffer = async (offer: CommodityOffer, newStatus: CommodityOfferStatus) => {
    if (!isAdmin) return;
    const path = `commodity_offers/${offer.id}`;
    const counterVal = offerCounterMap[offer.id]
      ? Math.max(0, Number(offerCounterMap[offer.id]) || 0)
      : offer.counterOfferBrl;
    const respText = (offerResponseMap[offer.id] ?? offer.deskResponse ?? '').trim();

    try {
      await updateDoc(doc(db, 'commodity_offers', offer.id), {
        status: newStatus,
        ...(counterVal !== undefined ? { counterOfferBrl: counterVal } : {}),
        ...(respText ? { deskResponse: respText.slice(0, FIELD_LIMITS.DESK_RESPONSE_MAX) } : {}),
        updatedAt: serverTimestamp(),
      });
      setAdminFeedback('Negociação de commodity atualizada.');
      onDataUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handleUpdateInquiry = async (inquiry: CaseInquiry, status: InquiryStatus) => {
    if (!isAdmin) return;
    const path = `case_inquiries/${inquiry.id}`;
    const notesVal = (inquiryNotesMap[inquiry.id] ?? inquiry.lawyerNotes ?? '').trim();
    try {
      await updateDoc(doc(db, 'case_inquiries', inquiry.id), {
        status,
        ...(notesVal ? { lawyerNotes: notesVal.slice(0, FIELD_LIMITS.NOTES_MAX) } : {}),
        updatedAt: serverTimestamp(),
      });
      setAdminFeedback('Parecer da pesquisa jurídica atualizado.');
      onDataUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const handlePublishReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setSavingReport(true);
    const reportId = createSafeId('rep');
    const path = 'client_reports';
    try {
      await setDoc(doc(collection(db, path), reportId), {
        clientUid: repClientUid.trim(),
        title: repTitle.trim().slice(0, FIELD_LIMITS.TITLE_MAX),
        category: repCategory,
        summary: repSummary.trim().slice(0, FIELD_LIMITS.REPORT_SUMMARY_MAX),
        recoveredOrAssetValueBrl: Math.max(0, Number(repValue) || 0),
        legalBasis: repLegalBasis.trim().slice(0, FIELD_LIMITS.PROCESS_REC_MAX),
        recommendation: repRec.trim().slice(0, FIELD_LIMITS.REPORT_REC_MAX),
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setRepClientUid('');
      setRepTitle('');
      setRepSummary('');
      setRepValue('');
      setRepLegalBasis('');
      setRepRec('');
      setAdminFeedback('Relatório detalhado publicado para o cliente.');
      onDataUpdated();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `${path}/${reportId}`);
    } finally {
      setSavingReport(false);
    }
  };

  return (
    <section id="painel-controle" className="py-5 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold tracking-wide text-[#B45309]">
              Painel de Controle · Processos em Operação
            </p>
            <h2 className="text-xl sm:text-2xl font-display font-bold text-[#0F172A] text-balance">
              Processos ativos no escritório e gestão executiva
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1 bg-[#F8F8F6] p-1 rounded-lg border border-slate-200">
            {PROCESS_AREAS.map((areaItem) => (
              <button
                key={areaItem}
                type="button"
                onClick={() => setAreaFilter(areaItem)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  areaFilter === areaItem
                    ? 'bg-white text-[#0F172A] border border-slate-200'
                    : 'text-slate-600 hover:text-[#0F172A]'
                }`}
              >
                {areaItem}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8F8F6] border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2 px-3 font-semibold">Processo CNJ</th>
                <th className="py-2 px-3 font-semibold">Ação / Demanda</th>
                <th className="py-2 px-3 font-semibold">Área</th>
                <th className="py-2 px-3 font-semibold">Vara / Tribunal</th>
                <th className="py-2 px-3 font-semibold">Responsável</th>
                <th className="py-2 px-3 font-semibold">Andamento</th>
                <th className="py-2 px-3 font-semibold text-right">Valor da Causa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {filteredProcesses.map((proc) => (
                <tr key={proc.id} className="hover:bg-slate-50">
                  <td className="py-2 px-3 font-mono text-xs text-[#0F172A] whitespace-nowrap">
                    {proc.processNumber}
                  </td>
                  <td className="py-2 px-3 font-medium text-[#0F172A] min-w-[200px]">
                    {proc.title}
                  </td>
                  <td className="py-2 px-3 text-slate-600 whitespace-nowrap">{proc.area}</td>
                  <td className="py-2 px-3 text-slate-600 whitespace-nowrap">{proc.court}</td>
                  <td className="py-2 px-3 text-slate-600 whitespace-nowrap">
                    {proc.responsibleLawyer}
                  </td>
                  <td className="py-2 px-3 font-semibold text-[#B45309] whitespace-nowrap">
                    {proc.status}
                  </td>
                  <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-[#0F172A] whitespace-nowrap">
                    {formatCurrencyBrl(proc.estimatedValue)}
                  </td>
                </tr>
              ))}
              {filteredProcesses.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 px-4 text-center text-slate-500 text-xs">
                    Nenhum processo listado para esta área no momento.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {isAdmin && (
          <div className="mt-10 bg-[#F8F8F6] border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-[#0F172A] text-white px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#F59E0B]">
                  Administração · Dr. Samuel Mascarenha
                </p>
                <h3 className="text-xl font-display font-bold">
                  Painel de Controle Executivo
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'processos', label: 'Processos', icon: Briefcase },
                  { id: 'advogados', label: 'Advogados', icon: Users },
                  { id: 'commodities', label: 'Commodities', icon: Gem },
                  { id: 'relatorios', label: 'Relatórios & Consultas', icon: FileBarChart2 },
                  { id: 'config', label: 'WhatsApp & Banner', icon: Settings },
                ].map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAdminTab(tab.id as AdminTab)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                        adminTab === tab.id
                          ? 'bg-[#B45309] text-white'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {adminFeedback && (
              <div className="mx-6 mt-5 flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{adminFeedback}</span>
              </div>
            )}

            <div className="p-6 space-y-6">
              {adminTab === 'processos' && (
                <div className="space-y-6">
                  <form
                    onSubmit={handleCreateProcess}
                    className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                  >
                    <h4 className="text-base font-display font-bold text-[#0F172A] flex items-center gap-2">
                      <Plus className="w-4 h-4 text-[#B45309]" />
                      <span>Cadastrar Novo Processo em Operação</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="Número CNJ"
                        value={procNum}
                        onChange={(e) => setProcNum(e.target.value)}
                        className="px-3 py-2 text-xs font-mono bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Título da ação"
                        value={procTitle}
                        onChange={(e) => setProcTitle(e.target.value)}
                        className="px-3 py-2 text-xs bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      />
                      <select
                        value={procArea}
                        onChange={(e) => setProcArea(e.target.value as ProcessArea)}
                        className="px-3 py-2 text-xs bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      >
                        {PROCESS_AREAS.filter((a) => a !== 'Todos').map((a) => (
                          <option key={a} value={a}>
                            {a}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        required
                        placeholder="Vara / Tribunal"
                        value={procCourt}
                        onChange={(e) => setProcCourt(e.target.value)}
                        className="px-3 py-2 text-xs bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Advogado responsável"
                        value={procLawyer}
                        onChange={(e) => setProcLawyer(e.target.value)}
                        className="px-3 py-2 text-xs bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Nome/Iniciais do cliente"
                        value={procClient}
                        onChange={(e) => setProcClient(e.target.value)}
                        className="px-3 py-2 text-xs bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      />
                      <input
                        type="number"
                        required
                        min="0"
                        placeholder="Valor da causa (R$)"
                        value={procValue}
                        onChange={(e) => setProcValue(e.target.value)}
                        className="px-3 py-2 text-xs font-mono bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      />
                      <select
                        value={procStatus}
                        onChange={(e) => setProcStatus(e.target.value as ProcessStatus)}
                        className="px-3 py-2 text-xs bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      >
                        {PROCESS_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <select
                        value={procVisibility}
                        onChange={(e) =>
                          setProcVisibility(
                            e.target.value as 'public_summary' | 'private_client'
                          )
                        }
                        className="px-3 py-2 text-xs bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      >
                        <option value="public_summary">Exibir resumo no painel público</option>
                        <option value="private_client">Privado do cliente</option>
                      </select>
                      <input
                        type="text"
                        placeholder="UID do cliente (opcional)"
                        value={procClientUid}
                        onChange={(e) => setProcClientUid(e.target.value)}
                        className="px-3 py-2 text-xs font-mono bg-[#F8F8F6] border border-slate-300 rounded-lg lg:col-span-2"
                      />
                      <button
                        type="submit"
                        disabled={savingProc}
                        className="px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-slate-800"
                      >
                        {savingProc ? 'Salvando...' : 'Adicionar Processo'}
                      </button>
                    </div>
                  </form>

                  {processes.length > 0 && (
                    <div className="space-y-2">
                      {processes.map((proc) => (
                        <div
                          key={proc.id}
                          className="bg-white border border-slate-200 rounded-lg p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                        >
                          <div>
                            <span className="font-mono font-semibold text-[#0F172A]">
                              {proc.processNumber}
                            </span>{' '}
                            · <span>{proc.title}</span> ({proc.clientName})
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              value={proc.status}
                              onChange={(e) =>
                                handleUpdateProcessStatus(proc.id, e.target.value as ProcessStatus)
                              }
                              className="px-2 py-1 text-xs border border-slate-300 rounded bg-[#F8F8F6]"
                            >
                              {PROCESS_STATUSES.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => handleDeleteProcess(proc.id)}
                              aria-label="Excluir processo"
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {adminTab === 'advogados' && (
                <div className="space-y-3">
                  <h4 className="text-base font-display font-bold text-[#0F172A]">
                    Gestão de Advogados Cadastrados ({lawyers.length})
                  </h4>
                  {lawyers.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Nenhum advogado parceiro cadastrado além do titular.
                    </p>
                  ) : (
                    lawyers.map((law) => (
                      <div
                        key={law.id}
                        className="bg-white border border-slate-200 rounded-lg p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#0F172A]">
                            {law.name} · <span className="font-mono">{law.oab}</span>
                          </p>
                          <p className="text-slate-600">
                            {law.specialty} · {law.city}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleLawyerStatus(
                                law.id,
                                law.status === 'active' ? 'pending' : 'active'
                              )
                            }
                            className={`px-3 py-1.5 rounded font-semibold ${
                              law.status === 'active'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {law.status === 'active' ? 'Ativo no Banner' : 'Aprovar no Banner'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteLawyer(law.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {adminTab === 'commodities' && (
                <div className="space-y-4">
                  <h4 className="text-base font-display font-bold text-[#0F172A]">
                    Propostas de Compra e Venda de Commodities ({adminOffers.length})
                  </h4>
                  {adminOffers.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Nenhuma proposta enviada pelos vendedores logados até o momento.
                    </p>
                  ) : (
                    adminOffers.map((offer) => (
                      <div
                        key={offer.id}
                        className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-[#0F172A]">
                            {offer.assetType} · {offer.quantityLabel} ({offer.purityOrGrade}) —
                            Vendedor: {offer.sellerName} ({offer.sellerPhone || 'sem telefone'})
                          </span>
                          <span className="font-mono font-bold text-[#B45309]">
                            Pedido: {formatCurrencyBrl(offer.askingPriceBrl)} · {offer.status}
                          </span>
                        </div>
                        <p className="text-slate-600">
                          Lastro: {offer.originDocumentation} | UID: <span className="font-mono">{offer.ownerId}</span>
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input
                            type="number"
                            placeholder="Contraproposta R$"
                            value={offerCounterMap[offer.id] ?? offer.counterOfferBrl ?? ''}
                            onChange={(e) =>
                              setOfferCounterMap((prev) => ({
                                ...prev,
                                [offer.id]: e.target.value,
                              }))
                            }
                            className="px-3 py-1.5 border border-slate-300 rounded bg-[#F8F8F6] font-mono"
                          />
                          <input
                            type="text"
                            placeholder="Resposta da mesa"
                            value={offerResponseMap[offer.id] ?? offer.deskResponse ?? ''}
                            onChange={(e) =>
                              setOfferResponseMap((prev) => ({
                                ...prev,
                                [offer.id]: e.target.value,
                              }))
                            }
                            className="px-3 py-1.5 border border-slate-300 rounded bg-[#F8F8F6] sm:col-span-2"
                          />
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {(
                            [
                              'Em Auditoria',
                              'Em Negociação',
                              'Aprovada',
                              'Concluída',
                              'Recusada',
                            ] as CommodityOfferStatus[]
                          ).map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => handleUpdateOffer(offer, st)}
                              className="px-3 py-1 rounded border border-slate-300 bg-[#F8F8F6] hover:bg-[#0F172A] hover:text-white font-semibold"
                            >
                              Marcar {st}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {adminTab === 'relatorios' && (
                <div className="space-y-6">
                  <form
                    onSubmit={handlePublishReport}
                    className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
                  >
                    <h4 className="text-base font-display font-bold text-[#0F172A]">
                      Publicar Relatório Detalhado Exclusivo para Cliente Logado
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="UID do Cliente"
                        value={repClientUid}
                        onChange={(e) => setRepClientUid(e.target.value)}
                        className="px-3 py-2 text-xs font-mono bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Título do Relatório"
                        value={repTitle}
                        onChange={(e) => setRepTitle(e.target.value)}
                        className="px-3 py-2 text-xs bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      />
                      <select
                        value={repCategory}
                        onChange={(e) => setRepCategory(e.target.value as ReportCategory)}
                        className="px-3 py-2 text-xs bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      >
                        <option value="Consignado">Consignado</option>
                        <option value="Commodities">Commodities</option>
                        <option value="Processual">Processual</option>
                        <option value="Financeiro">Financeiro</option>
                      </select>
                      <input
                        type="number"
                        required
                        min="0"
                        placeholder="Valor Apurado / Ativo (R$)"
                        value={repValue}
                        onChange={(e) => setRepValue(e.target.value)}
                        className="px-3 py-2 text-xs font-mono bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Fundamento Legal / Lei"
                        value={repLegalBasis}
                        onChange={(e) => setRepLegalBasis(e.target.value)}
                        className="px-3 py-2 text-xs bg-[#F8F8F6] border border-slate-300 rounded-lg sm:col-span-2"
                      />
                    </div>
                    <textarea
                      rows={2}
                      required
                      placeholder="Resumo técnico detalhado..."
                      value={repSummary}
                      onChange={(e) => setRepSummary(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F8F8F6] border border-slate-300 rounded-lg"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Recomendação final do advogado"
                      value={repRec}
                      onChange={(e) => setRepRec(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-[#F8F8F6] border border-slate-300 rounded-lg"
                    />
                    <button
                      type="submit"
                      disabled={savingReport}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#0F172A] rounded-lg"
                    >
                      {savingReport ? 'Publicando...' : 'Publicar Relatório para Cliente'}
                    </button>
                  </form>

                  <div className="space-y-3">
                    <h4 className="text-base font-display font-bold text-[#0F172A]">
                      Pesquisas e Contextos Enviados pelos Clientes ({adminInquiries.length})
                    </h4>
                    {adminInquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-[#0F172A]">
                            {inq.clientName} ({inq.clientPhone || 'sem telefone'}) · {inq.area}
                          </span>
                          <span className="font-mono text-slate-500">UID: {inq.ownerId}</span>
                        </div>
                        <p className="text-slate-700">{inq.situationContext}</p>
                        <div className="flex flex-wrap gap-2 items-center pt-2">
                          <input
                            type="text"
                            placeholder="Parecer / orientação do advogado..."
                            value={inquiryNotesMap[inq.id] ?? inq.lawyerNotes ?? ''}
                            onChange={(e) =>
                              setInquiryNotesMap((prev) => ({
                                ...prev,
                                [inq.id]: e.target.value,
                              }))
                            }
                            className="flex-1 min-w-[220px] px-3 py-1.5 border border-slate-300 rounded bg-[#F8F8F6]"
                          />
                          {(['Em Análise', 'Respondido', 'Encerrado'] as InquiryStatus[]).map(
                            (st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => handleUpdateInquiry(inq, st)}
                                className="px-3 py-1.5 rounded border border-slate-300 bg-[#F8F8F6] hover:bg-[#0F172A] hover:text-white font-semibold"
                              >
                                {st}
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {adminTab === 'config' && (
                <form
                  onSubmit={handleSaveOfficeSettings}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 max-w-2xl"
                >
                  <h4 className="text-base font-display font-bold text-[#0F172A]">
                    Configurar WhatsApp Direto e Banner do Escritório
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Número do WhatsApp (com DDI 55 + DDD)
                      </label>
                      <input
                        type="text"
                        required
                        value={whatsappInput}
                        onChange={(e) => setWhatsappInput(e.target.value)}
                        placeholder="5511999999999"
                        className="w-full px-3 py-2 font-mono bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Registro OAB / Subtítulo
                      </label>
                      <input
                        type="text"
                        required
                        value={oabInput}
                        onChange={(e) => setOabInput(e.target.value)}
                        className="w-full px-3 py-2 bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Nome do Escritório
                      </label>
                      <input
                        type="text"
                        required
                        value={officeNameInput}
                        onChange={(e) => setOfficeNameInput(e.target.value)}
                        className="w-full px-3 py-2 bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Cidade / Abrangência
                      </label>
                      <input
                        type="text"
                        required
                        value={cityInput}
                        onChange={(e) => setCityInput(e.target.value)}
                        className="w-full px-3 py-2 bg-[#F8F8F6] border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                  <div className="text-xs">
                    <label className="block font-semibold text-slate-700 mb-1">
                      Título Principal do Banner
                    </label>
                    <input
                      type="text"
                      required
                      value={headlineInput}
                      onChange={(e) => setHeadlineInput(e.target.value)}
                      className="w-full px-3 py-2 bg-[#F8F8F6] border border-slate-300 rounded-lg"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="px-5 py-2 text-xs font-semibold text-white bg-[#0F172A] rounded-lg"
                  >
                    {savingSettings ? 'Salvando...' : 'Salvar Configurações'}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export type ClientType = 'cliente' | 'vendedor_commodities' | 'advogado_parceiro';
export type UserRole = 'client' | 'admin';

export type LegalArea =
  | 'Consignados'
  | 'Consumidor'
  | 'Trabalhista'
  | 'Civil'
  | 'Previdenciário'
  | 'Commodities'
  | 'Outro';

export type ProcessArea =
  | 'Consignados'
  | 'Consumidor'
  | 'Trabalhista'
  | 'Civil'
  | 'Previdenciário'
  | 'Commodities';

export type ProcessStatus =
  | 'Em Análise'
  | 'Em Operação'
  | 'Audiência Marcada'
  | 'Sentença Favorável'
  | 'Concluído';

export type CommodityAssetType = 'Ouro' | 'Prata' | 'Bronze' | 'Bonde';

export type CommodityOfferStatus =
  | 'Proposta Enviada'
  | 'Em Auditoria'
  | 'Em Negociação'
  | 'Aprovada'
  | 'Recusada'
  | 'Concluída';

export type InquiryStatus = 'Registrado' | 'Em Análise' | 'Respondido' | 'Encerrado';

export type ReportCategory = 'Consignado' | 'Commodities' | 'Processual' | 'Financeiro';

export type AppointmentTopic =
  | 'Empréstimo Consignado'
  | 'Advocacia Jurídica'
  | 'Venda de Commodities'
  | 'Outro';

export type AppointmentPeriod = 'Manhã' | 'Tarde' | 'Noite';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone?: string;
  cpfOrCnpj?: string;
  clientType: ClientType;
  role: UserRole;
  cityState?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface OfficeSettings {
  whatsappNumber: string;
  officeName: string;
  oabNumber: string;
  cityState: string;
  bannerHeadline: string;
  updatedAt?: unknown;
}

export interface LawyerMember {
  id: string;
  name: string;
  oab: string;
  specialty: string;
  city: string;
  status: 'active' | 'pending';
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LegalProcess {
  id: string;
  processNumber: string;
  title: string;
  area: ProcessArea;
  court: string;
  responsibleLawyer: string;
  clientName: string;
  clientUid?: string;
  status: ProcessStatus;
  estimatedValue: number;
  visibility: 'public_summary' | 'private_client';
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CaseInquiry {
  id: string;
  ownerId: string;
  clientName: string;
  clientPhone?: string;
  area: LegalArea;
  situationContext: string;
  indicatedLaws: string;
  indicatedProcess: string;
  status: InquiryStatus;
  lawyerNotes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CommodityOffer {
  id: string;
  ownerId: string;
  sellerName: string;
  sellerPhone?: string;
  assetType: CommodityAssetType;
  quantityLabel: string;
  purityOrGrade: string;
  askingPriceBrl: number;
  originDocumentation: string;
  notes?: string;
  status: CommodityOfferStatus;
  counterOfferBrl?: number;
  deskResponse?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ClientReport {
  id: string;
  clientUid: string;
  title: string;
  category: ReportCategory;
  summary: string;
  recoveredOrAssetValueBrl: number;
  legalBasis: string;
  recommendation: string;
  createdBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Appointment {
  id: string;
  ownerId: string;
  clientName: string;
  topic: AppointmentTopic;
  preferredDate: string;
  preferredPeriod: AppointmentPeriod;
  summary: string;
  status: 'Agendado via WhatsApp' | 'Confirmado' | 'Concluído';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export const FIELD_LIMITS = {
  NAME_MAX: 120,
  EMAIL_MAX: 150,
  PHONE_MAX: 40,
  CPF_CNPJ_MAX: 30,
  CITY_MAX: 100,
  OAB_MAX: 40,
  SPECIALTY_MAX: 120,
  PROCESS_NUM_MAX: 60,
  TITLE_MAX: 160,
  COURT_MAX: 120,
  CONTEXT_MIN: 10,
  CONTEXT_MAX: 3000,
  LAWS_MAX: 1000,
  PROCESS_REC_MAX: 500,
  NOTES_MAX: 2000,
  QUANTITY_MAX: 100,
  GRADE_MAX: 100,
  DOC_ORIGIN_MAX: 500,
  DESK_RESPONSE_MAX: 1000,
  REPORT_SUMMARY_MAX: 3000,
  REPORT_REC_MAX: 1000,
  WHATSAPP_REGEX: /^[0-9]{8,20}$/,
  ID_REGEX: /^[a-zA-Z0-9_-]{1,128}$/,
} as const;

export const OFFICIAL_DOCTOR_WHATSAPP = '559691006945';
export const OFFICIAL_DOCTOR_WHATSAPP_DISPLAY = '+55 (96) 9100-6945';

export const DEFAULT_OFFICE_SETTINGS: OfficeSettings = {
  whatsappNumber: OFFICIAL_DOCTOR_WHATSAPP,
  officeName: 'Samuel Mascarenha Advocacia & Commodities',
  oabNumber: 'OAB/BR — Advocacia Especializada',
  cityState: 'Atendimento Nacional · Brasil',
  bannerHeadline: 'Defesa Bancária em Consignados, Advocacia Estratégica e Mesa Privada de Commodities',
};

export function formatCurrencyBrl(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number.isFinite(value) ? value : 0);
}

export function normalizeDoctorWhatsApp(phoneDigits?: string): string {
  const digits = (phoneDigits || '').replace(/\D/g, '');
  if (!digits || digits === '5511999999999') {
    return OFFICIAL_DOCTOR_WHATSAPP;
  }
  return digits;
}

export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const sanitized = normalizeDoctorWhatsApp(phoneDigits);
  return `https://wa.me/${sanitized}?text=${encodeURIComponent(message)}`;
}

export function openWhatsAppDirect(phoneDigits: string, message: string): string {
  const url = buildWhatsAppUrl(phoneDigits, message);
  if (typeof document !== 'undefined') {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
  return url;
}


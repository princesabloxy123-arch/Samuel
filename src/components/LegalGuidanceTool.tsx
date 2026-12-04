import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  Search,
  Scale,
  BookOpen,
  MessageCircle,
  CheckCircle2,
  Send,
} from 'lucide-react';
import { analyzeLegalContext, LegalGuidanceRecommendation } from '../data/legalKnowledge';
import {
  buildWhatsAppUrl,
  CaseInquiry,
  FIELD_LIMITS,
  LegalArea,
  OfficeSettings,
  openWhatsAppDirect,
  UserProfile,
} from '../types/domain';
import {
  createSafeId,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

interface LegalGuidanceToolProps {
  user: User | null;
  activeProfile: UserProfile | null;
  selectedAreaExternal: LegalArea | null;
  settings: OfficeSettings;
  onAddLocalInquiry: (inquiry: CaseInquiry) => void;
  onInquirySaved: () => void;
}

const AREAS: LegalArea[] = [
  'Consignados',
  'Consumidor',
  'Trabalhista',
  'Civil',
  'Previdenciário',
  'Commodities',
  'Outro',
];

export const LegalGuidanceTool: React.FC<LegalGuidanceToolProps> = ({
  user,
  activeProfile,
  selectedAreaExternal,
  settings,
  onAddLocalInquiry,
  onInquirySaved,
}) => {
  const [area, setArea] = useState<LegalArea>('Consignados');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [situationContext, setSituationContext] = useState('');
  const [recommendation, setRecommendation] = useState<LegalGuidanceRecommendation | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [savedZapUrl, setSavedZapUrl] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (selectedAreaExternal) {
      setArea(selectedAreaExternal);
    }
  }, [selectedAreaExternal]);

  useEffect(() => {
    if (activeProfile?.name && !clientName) {
      setClientName(activeProfile.name);
    } else if (user?.displayName && !clientName) {
      setClientName(user.displayName);
    }
    if (activeProfile?.phone && !clientPhone) {
      setClientPhone(activeProfile.phone);
    }
  }, [activeProfile, user, clientName, clientPhone]);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSavedSuccess(false);

    if (situationContext.trim().length < FIELD_LIMITS.CONTEXT_MIN) {
      setFormError(
        `Descreva sua situação com pelo menos ${FIELD_LIMITS.CONTEXT_MIN} caracteres para que a ferramenta indique a lei e o processo adequados.`
      );
      return;
    }

    const result = analyzeLegalContext(area, situationContext);
    setRecommendation(result);
    setArea(result.area);
  };

  const handleSaveInquiry = async () => {
    setFormError('');
    setSavedSuccess(false);

    const cleanName = (clientName || activeProfile?.name || user?.displayName || 'Cliente')
      .trim()
      .slice(0, FIELD_LIMITS.NAME_MAX);
    const cleanPhone = (clientPhone || activeProfile?.phone || '')
      .trim()
      .slice(0, FIELD_LIMITS.PHONE_MAX);
    const cleanContext = situationContext.trim().slice(0, FIELD_LIMITS.CONTEXT_MAX);

    if (cleanName.length < 2) {
      setFormError('Informe seu nome completo para registrar e enviar seu pedido.');
      return;
    }
    if (cleanContext.length < FIELD_LIMITS.CONTEXT_MIN) {
      setFormError('Escreva sua fala e o contexto da situação antes de enviar.');
      return;
    }

    const currentRec = recommendation || analyzeLegalContext(area, cleanContext);
    setRecommendation(currentRec);
    setSaving(true);

    const inquiryId = createSafeId('inq');
    const localRecord: CaseInquiry = {
      id: inquiryId,
      ownerId: user?.uid || activeProfile?.uid || 'local-client',
      clientName: cleanName,
      ...(cleanPhone ? { clientPhone: cleanPhone } : {}),
      area: currentRec.area,
      situationContext: cleanContext,
      indicatedLaws: currentRec.indicatedLaws.slice(0, FIELD_LIMITS.LAWS_MAX),
      indicatedProcess: currentRec.indicatedProcess.slice(0, FIELD_LIMITS.PROCESS_REC_MAX),
      status: 'Registrado',
    };

    onAddLocalInquiry(localRecord);

    if (user) {
      const path = 'case_inquiries';
      try {
        await setDoc(doc(collection(db, path), inquiryId), {
          ownerId: user.uid,
          clientName: cleanName,
          ...(cleanPhone ? { clientPhone: cleanPhone } : {}),
          area: currentRec.area,
          situationContext: cleanContext,
          indicatedLaws: currentRec.indicatedLaws.slice(0, FIELD_LIMITS.LAWS_MAX),
          indicatedProcess: currentRec.indicatedProcess.slice(0, FIELD_LIMITS.PROCESS_REC_MAX),
          status: 'Registrado',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        onInquirySaved();
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `${path}/${inquiryId}`);
      }
    }

    const msg = `Olá Dr. Samuel Mascarenha! Solicitação enviada pelo site:\n• Nome: ${cleanName}${
      cleanPhone ? `\n• WhatsApp: ${cleanPhone}` : ''
    }\n• Área identificada: ${currentRec.area}\n• Situação: ${cleanContext.slice(
      0,
      380
    )}\n• Lei indicada: ${currentRec.indicatedLaws}\n• Processo sugerido: ${
      currentRec.indicatedProcess
    }`;

    const directUrl = openWhatsAppDirect(settings.whatsappNumber, msg);
    setSavedZapUrl(directUrl);
    setSavedSuccess(true);
    setSaving(false);
  };

  const zapMessage = recommendation
    ? `Olá Dr. Samuel Mascarenha! Solicitação enviada pelo site:\n• Nome: ${
        clientName || activeProfile?.name || 'Visitante'
      }${clientPhone ? `\n• WhatsApp: ${clientPhone}` : ''}\n• Área identificada: ${
        recommendation.area
      }\n• Situação: ${situationContext.slice(0, 380)}\n• Lei indicada: ${
        recommendation.indicatedLaws
      }\n• Processo sugerido: ${recommendation.indicatedProcess}`
    : `Olá Dr. Samuel Mascarenha! Gostaria de explicar minha situação jurídica (${area}): ${situationContext.slice(
        0,
        380
      )}`;

  return (
    <section id="orientacao-legal" className="py-16 bg-[#F8F8F6] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-3xl mb-10">
          <p className="text-xs font-semibold tracking-wide text-[#B45309] mb-2">
            Pesquisa e Orientação Processual
          </p>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#0F172A] text-balance">
            Deixe sua fala, explique sua situação e descubra qual lei e processo buscar
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Descreva os fatos com suas próprias palavras. Nossa ferramenta indica a legislação
            brasileira aplicável, o tipo de ação recomendada e salva seu histórico na sua conta para
            atendimento direto com o Dr. Samuel Mascarenha.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleAnalyze}
            className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Área ou Assunto Principal
              </label>
              <div className="flex flex-wrap gap-2">
                {AREAS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setArea(item)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      area === item
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-[#F8F8F6] text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="inq-name"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Seu Nome Completo
                </label>
                <input
                  id="inq-name"
                  type="text"
                  maxLength={FIELD_LIMITS.NAME_MAX}
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ex.: Maria Aparecida Silva"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F172A]"
                />
              </div>
              <div>
                <label
                  htmlFor="inq-phone"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  WhatsApp para Retorno
                </label>
                <input
                  id="inq-phone"
                  type="tel"
                  maxLength={FIELD_LIMITS.PHONE_MAX}
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="(96) 9100-6945"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F172A]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="inq-context"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Sua Pesquisa / Fala / Contexto da Situação
              </label>
              <textarea
                id="inq-context"
                rows={5}
                maxLength={FIELD_LIMITS.CONTEXT_MAX}
                value={situationContext}
                onChange={(e) => setSituationContext(e.target.value)}
                placeholder="Explique o que aconteceu: ex. 'Estão descontando R$ 420 por mês de um cartão consignado RMC no meu INSS que nunca solicitei', ou 'Tenho lote de ouro com documentação para negociar'..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8F8F6] border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F172A]"
              />
              <p className="mt-1 text-xs text-slate-500 text-right tabular-nums">
                {situationContext.length}/{FIELD_LIMITS.CONTEXT_MAX}
              </p>
            </div>

            {formError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                {formError}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
              >
                <Search className="w-4 h-4" />
                <span>Indicar Lei e Processo</span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={handleSaveInquiry}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>{saving ? 'Enviando...' : 'Registrar e Enviar no WhatsApp'}</span>
              </button>
            </div>

            {savedSuccess && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Seu pedido foi registrado e encaminhado com os dados completos para o WhatsApp
                    do Dr. Samuel (+55 96 9100-6945).
                  </span>
                </div>
                <a
                  href={savedZapUrl || buildWhatsAppUrl(settings.whatsappNumber, zapMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534]"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Abrir WhatsApp (+55 96 9100-6945)</span>
                </a>
              </div>
            )}
          </form>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
            {recommendation ? (
              <div className="space-y-6">
                <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                  <div>
                    <p className="text-xs font-semibold text-[#B45309]">
                      Enquadramento Jurídico Sugerido · {recommendation.area}
                    </p>
                    <h3 className="text-2xl font-display font-bold text-[#0F172A] mt-1">
                      Indicação de Lei e Ação Processual
                    </h3>
                  </div>
                  <Scale className="w-6 h-6 text-[#0F172A] shrink-0" />
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">
                      Leis e Súmulas Aplicáveis
                    </p>
                    <p className="text-sm text-[#0F172A] font-medium leading-relaxed">
                      {recommendation.indicatedLaws}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-xs font-semibold text-slate-500 mb-1">
                      Processo / Medida Jurídica Indicada
                    </p>
                    <p className="text-sm font-semibold text-[#0F172A] leading-relaxed">
                      {recommendation.indicatedProcess}
                    </p>
                    <p className="mt-1 text-xs text-[#B45309] font-medium">
                      Prioridade: {recommendation.urgencyLevel}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <p className="text-xs font-semibold text-slate-500 mb-2">
                      Próximos Passos Recomendados
                    </p>
                    <ol className="space-y-2 text-sm text-slate-700 list-decimal list-inside">
                      {recommendation.strategicSteps.map((step) => (
                        <li key={step} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-slate-500">
                    Atendimento direto com Dr. Samuel Mascarenha
                  </span>
                  <a
                    href={buildWhatsAppUrl(settings.whatsappNumber, zapMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Encaminhar Caso pelo WhatsApp</span>
                  </a>
                </div>
              </div>
            ) : (
              <div className="py-10 space-y-4">
                <div className="w-11 h-11 rounded-lg bg-[#F8F8F6] border border-slate-200 flex items-center justify-center text-[#0F172A]">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="text-2xl font-display font-bold text-[#0F172A]">
                  Receba a indicação exata da lei e do processo
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Ao preencher sua fala ou contexto no formulário ao lado e clicar em{' '}
                  <strong className="text-[#0F172A]">Indicar Lei e Processo</strong>, exibiremos
                  aqui:
                </p>
                <ul className="space-y-2 text-sm text-slate-700 list-disc list-inside">
                  <li>Os artigos da Lei Federal, CDC, CLT, Código Civil ou Súmulas do STJ aplicáveis.</li>
                  <li>O nome exato da ação judicial ou instrumento contratual adequado ao seu caso.</li>
                  <li>Os documentos necessários para protocolar ou negociar com segurança.</li>
                </ul>
                <div className="pt-4 border-t border-slate-200">
                  <a
                    href={buildWhatsAppUrl(
                      settings.whatsappNumber,
                      'Olá Dr. Samuel Mascarenha, quero explicar minha situação diretamente pelo WhatsApp.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#15803D] hover:underline underline-offset-4"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Prefere falar por áudio ou texto? Abrir WhatsApp direto</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

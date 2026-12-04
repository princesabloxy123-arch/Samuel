import React, { useMemo, useState } from 'react';
import {
  Scale,
  Landmark,
  Gavel,
  ShieldCheck,
  Banknote,
  MessageCircle,
  Calculator,
} from 'lucide-react';
import { buildWhatsAppUrl, formatCurrencyBrl, OfficeSettings } from '../types/domain';

interface ConsignadosSectionProps {
  settings: OfficeSettings;
}

export const ConsignadosSection: React.FC<ConsignadosSectionProps> = ({ settings }) => {
  const [imgError, setImgError] = useState(false);
  const [monthlyDeduction, setMonthlyDeduction] = useState<string>('480');
  const [monthsPaid, setMonthsPaid] = useState<string>('24');
  const [issueType, setIssueType] = useState<'rmc' | 'fraude' | 'juros'>('rmc');

  const simulation = useMemo(() => {
    const monthly = Math.max(0, Number(monthlyDeduction) || 0);
    const months = Math.max(0, Math.min(120, Number(monthsPaid) || 0));
    const totalPaid = monthly * months;
    const doubleRestitution = issueType === 'juros' ? totalPaid * 0.45 : totalPaid * 2;
    return {
      totalPaid,
      estimatedRecovery: doubleRestitution,
    };
  }, [monthlyDeduction, monthsPaid, issueType]);

  const issueLabel =
    issueType === 'rmc'
      ? 'Cartão Consignado RMC / RCC não solicitado'
      : issueType === 'fraude'
      ? 'Desconto de empréstimo não contratado / fraude'
      : 'Revisão de juros abusivos em consignado';

  const zapUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Olá Dr. Samuel Mascarenha! Realizei a simulação na área de Empréstimos Consignados:\n• Situação: ${issueLabel}\n• Desconto mensal: ${formatCurrencyBrl(
      Number(monthlyDeduction) || 0
    )}\n• Meses pagos: ${monthsPaid}\n• Total já descontado: ${formatCurrencyBrl(
      simulation.totalPaid
    )}\nGostaria de análise jurídica gratuita do meu extrato HISCON.`
  );

  return (
    <section id="consignados" className="py-16 bg-[#0F172A] text-white border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-xs font-medium text-[#F59E0B]">
                <Scale className="w-4 h-4" />
                <span>Símbolos da Justiça e Defesa Bancária</span>
                <span aria-hidden="true">·</span>
                <Landmark className="w-4 h-4" />
                <span>Empréstimos Consignados</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-display font-bold text-white text-balance">
                Proteção judicial contra abusos bancários e empréstimos consignados
              </h2>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Aposentados, pensionistas do INSS, servidores públicos e militares frequentemente
                têm a margem comprometida por reservas de cartão consignado (RMC/RCC), seguros
                embutidos ou contratos sem assinatura válida. Atuamos diretamente contra os bancos
                para suspender descontos e buscar a restituição em dobro.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="border border-slate-700/80 bg-slate-900/60 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-[#F59E0B] mb-2">
                    <Gavel className="w-4 h-4" />
                    <span className="text-xs font-semibold">Tutela de Urgência</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Pedido liminar ao juiz (Art. 300 CPC) para interromper descontos indevidos no
                    benefício ou contracheque antes mesmo da sentença final.
                  </p>
                </div>

                <div className="border border-slate-700/80 bg-slate-900/60 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-[#F59E0B] mb-2">
                    <Landmark className="w-4 h-4" />
                    <span className="text-xs font-semibold">Responsabilidade Bancária</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Aplicação da Súmula 479 do STJ e do Art. 42 do Código de Defesa do Consumidor
                    para devolução em dobro e indenização moral contra o banco.
                  </p>
                </div>

                <div className="border border-slate-700/80 bg-slate-900/60 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-[#F59E0B] mb-2">
                    <Banknote className="w-4 h-4" />
                    <span className="text-xs font-semibold">Cancelamento RMC / RCC</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Conversão de cartão consignado disfarçado em empréstimo pessoal com taxa média de
                    mercado, extinguindo a dívida infinita.
                  </p>
                </div>

                <div className="border border-slate-700/80 bg-slate-900/60 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-[#F59E0B] mb-2">
                    <ShieldCheck className="w-4 h-4" />
                    <span className="text-xs font-semibold">Auditoria de Margem</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Conferência minuciosa do HISCON (INSS) e contracheques para identificar taxas
                    acima do teto legal e venda casada.
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl overflow-hidden border border-slate-800 aspect-[4/3] bg-slate-900">
              {!imgError ? (
                <img
                  src="/src/assets/images/consignado_justice_bank_1796419238102.jpg"
                  alt="Balança da Justiça e colunas bancárias representando defesa em consignados"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center gap-6 bg-slate-900 text-[#F59E0B]">
                  <Scale className="w-12 h-12" />
                  <Landmark className="w-12 h-12" />
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between bg-white text-[#0F172A] rounded-xl border border-slate-200 p-6 sm:p-8">
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <p className="text-xs font-semibold text-[#B45309]">
                    Simulador Preliminar Bancário
                  </p>
                  <h3 className="text-2xl font-display font-bold text-[#0F172A]">
                    Estimativa de Restituição em Consignado
                  </h3>
                </div>
                <Calculator className="w-6 h-6 text-[#0F172A] shrink-0" />
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Tipo de problema no empréstimo / banco
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setIssueType('rmc')}
                      className={`px-3 py-2.5 text-xs font-semibold rounded-lg border text-left transition-colors ${
                        issueType === 'rmc'
                          ? 'bg-[#0F172A] text-white border-[#0F172A]'
                          : 'bg-[#F8F8F6] text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      Cartão RMC / RCC
                    </button>
                    <button
                      type="button"
                      onClick={() => setIssueType('fraude')}
                      className={`px-3 py-2.5 text-xs font-semibold rounded-lg border text-left transition-colors ${
                        issueType === 'fraude'
                          ? 'bg-[#0F172A] text-white border-[#0F172A]'
                          : 'bg-[#F8F8F6] text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      Desconto / Fraude
                    </button>
                    <button
                      type="button"
                      onClick={() => setIssueType('juros')}
                      className={`px-3 py-2.5 text-xs font-semibold rounded-lg border text-left transition-colors ${
                        issueType === 'juros'
                          ? 'bg-[#0F172A] text-white border-[#0F172A]'
                          : 'bg-[#F8F8F6] text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      Juros Abusivos
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="consignado-parcela"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Valor descontado por mês (R$)
                    </label>
                    <input
                      id="consignado-parcela"
                      type="number"
                      min="0"
                      max="100000"
                      value={monthlyDeduction}
                      onChange={(e) => setMonthlyDeduction(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#F8F8F6] border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="consignado-meses"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Quantidade de parcelas pagas
                    </label>
                    <input
                      id="consignado-meses"
                      type="number"
                      min="1"
                      max="120"
                      value={monthsPaid}
                      onChange={(e) => setMonthsPaid(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#F8F8F6] border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F172A]"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-[#F8F8F6] border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-xs font-medium text-slate-600">
                    Total descontado no período
                  </span>
                  <span className="text-lg font-mono font-semibold tabular-nums text-[#0F172A]">
                    {formatCurrencyBrl(simulation.totalPaid)}
                  </span>
                </div>
                <div className="pt-3 border-t border-slate-200 flex items-baseline justify-between gap-4">
                  <span className="text-xs font-semibold text-[#B45309]">
                    Potencial de restituição estimada (Art. 42 CDC)
                  </span>
                  <span className="text-2xl font-mono font-bold tabular-nums text-[#0F172A]">
                    {formatCurrencyBrl(simulation.estimatedRecovery)}
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  *Estimativa orientativa sujeita à auditoria do contrato, extrato HISCON e prova
                  documental. A indenização por danos morais é arbitrada pelo juízo.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Scale className="w-4 h-4 text-[#0F172A]" />
                <span>Envie seu cálculo para análise direta</span>
              </div>
              <a
                href={zapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#15803D] rounded-lg hover:bg-[#166534] transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Enviar Consignado no WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

import { LegalArea, ProcessArea, ProcessStatus } from '../types/domain';

export interface PracticeAreaGuide {
  id: string;
  number: string;
  area: ProcessArea;
  title: string;
  summary: string;
  detailedExplanation: string;
  keyLaws: string[];
  typicalActions: string[];
  requiredDocuments: string[];
}

export const PRACTICE_AREAS: PracticeAreaGuide[] = [
  {
    id: 'consignados',
    number: '01',
    area: 'Consignados',
    title: 'Direito Bancário e Empréstimos Consignados',
    summary:
      'Revisão de juros abusivos, cancelamento de cartão consignado RMC/RCC e ressarcimento por descontos não autorizados em benefícios INSS ou folha de servidor.',
    detailedExplanation:
      'Muitos aposentados, pensionistas e servidores públicos sofrem descontos perpétuos de Reserva de Margem Consignável (RMC) ou recebem empréstimos sem contratação válida. A atuação jurídica busca suspender os descontos liminarmente, converter dívidas abusivas e exigir a devolução em dobro dos valores cobrados indevidamente.',
    keyLaws: [
      'Lei nº 10.820/2003 (Empréstimo Consignado)',
      'Código de Defesa do Consumidor — Lei nº 8.078/1990 (Arts. 39 e 42)',
      'Súmula 539 e Súmula 479 do STJ (Responsabilidade Bancária)',
      'Instrução Normativa INSS PRES/INSS nº 138/2022',
    ],
    typicalActions: [
      'Ação Declaratória de Inexistência de Débito c/c Repetição de Indébito e Danos Morais',
      'Ação Revisional de Contrato Bancário com Pedido de Tutela de Urgência (Art. 300 CPC)',
      'Ação de Obrigação de Fazer para Cancelamento de Cartão RMC/RCC',
    ],
    requiredDocuments: [
      'Extrato de Empréstimos Consignados (HISCON / Meu INSS) ou Contracheques',
      'Cópia do contrato bancário (se houver) e extratos da conta bancária',
      'Documento oficial com foto e comprovante de residência atualizado',
    ],
  },
  {
    id: 'consumidor',
    number: '02',
    area: 'Consumidor',
    title: 'Direito do Consumidor e Fraudes Financeiras',
    summary:
      'Defesa contra negativações indevidas, golpes bancários (Pix/boleto), cobranças abusivas e descumprimento contratual por instituições e fornecedores.',
    detailedExplanation:
      'A proteção consumerista garante inversão do ônus da prova quando o cidadão é hipossuficiente diante de grandes bancos, seguradoras ou concessionárias. Atuamos na exclusão imediata de apontamentos em SPC/Serasa e reparação integral por falhas na segurança bancária.',
    keyLaws: [
      'Código de Defesa do Consumidor — Lei nº 8.078/1990 (Arts. 6º, VIII, 14 e 42)',
      'Súmula 385 e Súmula 479 do STJ',
      'Marco Civil da Internet — Lei nº 12.965/2014 (Fraudes Digitais)',
    ],
    typicalActions: [
      'Ação Indenizatória por Negativação Indevida com Liminar de Baixa',
      'Ação de Restituição de Valores por Falha de Segurança Bancária',
      'Ação de Rescisão Contratual c/c Devolução de Quantias Pagas',
    ],
    requiredDocuments: [
      'Comprovantes de pagamento, faturas, boletos e protocolos de atendimento',
      'Prints de conversas, e-mails e boletim de ocorrência (em caso de fraude)',
      'Consulta de restrição cadastral (SPC/Serasa)',
    ],
  },
  {
    id: 'trabalhista',
    number: '03',
    area: 'Trabalhista',
    title: 'Direito Trabalhista e Rescisões',
    summary:
      'Cobrança de verbas rescisórias, reconhecimento de vínculo empregatício, horas extras, adicional de insalubridade/periculosidade e FGTS.',
    detailedExplanation:
      'Asseguramos o recebimento integral dos direitos trabalhistas suprimidos durante ou após o término do contrato de trabalho, realizando cálculos detalhados das diferenças salariais, reflexos em férias, 13º salário e multas dos artigos 467 e 477 da CLT.',
    keyLaws: [
      'Consolidação das Leis do Trabalho — Decreto-Lei nº 5.452/1943 (Arts. 467, 477 e 483)',
      'Constituição Federal — Art. 7º (Direitos dos Trabalhadores)',
      'Lei nº 8.036/1990 (FGTS e Multa de 40%)',
    ],
    typicalActions: [
      'Reclamação Trabalhista com Pedido de Rescisão Indireta ou Verbas Rescisórias',
      'Ação de Reconhecimento de Vínculo Empregatício e Anotação em CTPS',
      'Cobrança de Diferenças de Horas Extras e Adicionais Legais',
    ],
    requiredDocuments: [
      'Carteira de Trabalho (física ou digital) e Termo de Rescisão (TRCT)',
      'Extrato analítico do FGTS, holerites e comprovantes de jornada',
      'Mensagens ou escalas que comprovem subordinação e horários',
    ],
  },
  {
    id: 'civil',
    number: '04',
    area: 'Civil',
    title: 'Direito Civil, Contratos e Patrimônio',
    summary:
      'Elaboração e revisão de contratos complexos, cobrança de títulos executivos, responsabilidade civil, posse, propriedade e obrigações patrimoniais.',
    detailedExplanation:
      'Soluções jurídicas preventivas e contenciosas para proteção patrimonial, execução de garantias contratuais, cumprimento de obrigações de fazer e indenizações por perdas e danos materiais ou morais.',
    keyLaws: [
      'Código Civil Brasileiro — Lei nº 10.406/2002 (Arts. 186, 421, 475 e 927)',
      'Código de Processo Civil — Lei nº 13.105/2015 (Execução de Títulos)',
      'Lei do Inquilinato — Lei nº 8.245/1991',
    ],
    typicalActions: [
      'Ação de Execução de Título Extrajudicial ou Ação Monitória',
      'Ação de Obrigação de Fazer c/c Perdas e Danos',
      'Ação de Dissolução ou Revisão Contratual por Onerosidade Excessiva',
    ],
    requiredDocuments: [
      'Instrumento contratual assinado, notas promissórias ou confissões de dívida',
      'Notificações extrajudiciais e comprovantes de transferência financeira',
      'Matrícula atualizada ou documentos comprobatórios da posse/propriedade',
    ],
  },
  {
    id: 'previdenciario',
    number: '05',
    area: 'Previdenciário',
    title: 'Direito Previdenciário e Benefícios INSS',
    summary:
      'Concessão e revisão de aposentadorias, auxílio-doença (incapacidade temporária), BPC/LOAS e pensão por morte contra indeferimentos do INSS.',
    detailedExplanation:
      'Quando o INSS indefere um benefício legítimo ou calcula a renda mensal inicial abaixo do devido, ingressamos com pedido judicial para reconhecer períodos rurais, especiais ou incapacidades comprovadas por perícia médica judicial.',
    keyLaws: [
      'Lei de Benefícios da Previdência — Lei nº 8.213/1991',
      'Lei Orgânica da Assistência Social (LOAS) — Lei nº 8.742/1993',
      'Emenda Constitucional nº 103/2019 (Reforma da Previdência)',
    ],
    typicalActions: [
      'Ação Previdenciária de Concessão ou Restabelecimento de Benefício por Incapacidade',
      'Ação de Concessão de Benefício Assistencial (BPC/LOAS)',
      'Ação Revisional de Aposentadoria com Reconhecimento de Tempo Especial',
    ],
    requiredDocuments: [
      'CNIS completo, Carta de Indeferimento do INSS e Processo Administrativo',
      'Laudos médicos atualizados com CID, exames e receituários',
      'PPP (Perfil Profissiográfico Previdenciário) ou documentação rural',
    ],
  },
  {
    id: 'commodities',
    number: '06',
    area: 'Commodities',
    title: 'Direito Comercial e Estruturação de Commodities',
    summary:
      'Assessoria jurídica, compliance documental, custódia e compra direta de metais preciosos (Ouro, Prata, Bronze) e títulos/bondes com lastro verificado.',
    detailedExplanation:
      'Nossa mesa jurídica e comercial atua na compra direta e intermediação segura de lotes de ouro, prata, bronze e bondes/títulos, exigindo rigorosa procedência documental (NF-e, guia mineral, laudo de pureza/ensaio e verificação KYC/AML) antes da liquidação financeira.',
    keyLaws: [
      'Código Civil — Compra e Venda Mercantil e Títulos de Crédito (Arts. 481 e 887)',
      'Lei nº 12.844/2013 e Resolução CMN/BCB (Comercialização e Lastro de Ouro)',
      'Lei nº 9.613/1998 (Compliance e Prevenção à Lavagem de Capitais)',
    ],
    typicalActions: [
      'Contrato Particular de Compra e Venda de Commodities com Cláusula Escrow',
      'Auditoria Jurídica de Lastro, Guia Mineral e Autenticidade de Títulos (Due Diligence)',
      'Ação de Cobrança ou Execução de Garantias em Operações de Commodities',
    ],
    requiredDocuments: [
      'Nota Fiscal, Declaração de Origem Lícita ou Guia de Utilização Mineral',
      'Certificado de Ensaio / Laudo de Pureza e Massa (ou Registro do Bonde)',
      'Documentação cadastral completa do vendedor (cadastro obrigatório na plataforma)',
    ],
  },
];

export interface LegalGuidanceRecommendation {
  area: LegalArea;
  indicatedLaws: string;
  indicatedProcess: string;
  strategicSteps: string[];
  urgencyLevel: string;
}

export function analyzeLegalContext(
  selectedArea: LegalArea,
  situationText: string
): LegalGuidanceRecommendation {
  const lower = situationText.toLowerCase();

  if (
    lower.includes('grávida') ||
    lower.includes('gravida') ||
    lower.includes('gravidez') ||
    lower.includes('gestante') ||
    lower.includes('maternidade') ||
    lower.includes('parto')
  ) {
    return {
      area: selectedArea === 'Previdenciário' ? 'Previdenciário' : 'Trabalhista',
      indicatedLaws:
        'Art. 10, II, "b" do ADCT (Constituição Federal — Estabilidade da Gestante até 5 meses após o parto); Súmula 244 do TST; Art. 392 da CLT; Lei nº 8.213/1991, Art. 71 (Salário-Maternidade INSS).',
      indicatedProcess:
        'Reclamação Trabalhista com Pedido de Reintegração / Indenização Substitutiva da Estabilidade Gestante (ou Requerimento/Ação de Salário-Maternidade no INSS)',
      strategicSteps: [
        'Guardar exame positivo (Beta HCG/ultrassonografia) que comprove a concepção durante o contrato ou aviso prévio.',
        'Não assinar acordo sem conferência jurídica; a estabilidade vale mesmo em contrato de experiência.',
        'Caso seja autônoma, MEI ou desempregada em período de graça, requerer salário-maternidade pelo Meu INSS.',
      ],
      urgencyLevel: 'Prioritária — Proteção constitucional à gestante e ao nascituro',
    };
  }

  let detectedArea: LegalArea = selectedArea;
  if (selectedArea === 'Outro' || !selectedArea) {
    if (
      lower.includes('consignado') ||
      lower.includes('rmc') ||
      lower.includes('rcc') ||
      lower.includes('inss') ||
      lower.includes('empréstimo') ||
      lower.includes('emprestimo') ||
      lower.includes('banco') ||
      lower.includes('parcela') ||
      lower.includes('juros')
    ) {
      detectedArea = 'Consignados';
    } else if (
      lower.includes('ouro') ||
      lower.includes('prata') ||
      lower.includes('bronze') ||
      lower.includes('bonde') ||
      lower.includes('commodity') ||
      lower.includes('minério') ||
      lower.includes('título')
    ) {
      detectedArea = 'Commodities';
    } else if (
      lower.includes('trabalho') ||
      lower.includes('patrão') ||
      lower.includes('demitido') ||
      lower.includes('rescisão') ||
      lower.includes('fgts') ||
      lower.includes('clt') ||
      lower.includes('salário')
    ) {
      detectedArea = 'Trabalhista';
    } else if (
      lower.includes('aposentadoria') ||
      lower.includes('bpc') ||
      lower.includes('loas') ||
      lower.includes('auxílio') ||
      lower.includes('perícia')
    ) {
      detectedArea = 'Previdenciário';
    } else if (
      lower.includes('serasa') ||
      lower.includes('spc') ||
      lower.includes('pix') ||
      lower.includes('golpe') ||
      lower.includes('cobrança') ||
      lower.includes('negativação')
    ) {
      detectedArea = 'Consumidor';
    } else {
      detectedArea = 'Civil';
    }
  }

  switch (detectedArea) {
    case 'Consignados': {
      const hasRmc = lower.includes('rmc') || lower.includes('cartão') || lower.includes('rcc');
      const hasFraud =
        lower.includes('não fiz') ||
        lower.includes('nao fiz') ||
        lower.includes('fraude') ||
        lower.includes('sem autorização') ||
        lower.includes('sem autorizacao');
      return {
        area: 'Consignados',
        indicatedLaws:
          'Lei nº 10.820/2003; Código de Defesa do Consumidor (Arts. 39, III e 42, parágrafo único — devolução em dobro); Súmula 479 e Súmula 539 do STJ; Art. 300 do CPC (Tutela de Urgência).',
        indicatedProcess: hasRmc
          ? 'Ação Declaratória de Nulidade de Cartão de Crédito Consignado (RMC/RCC) c/c Conversão de Dívida, Repetição de Indébito em Dobro e Danos Morais'
          : hasFraud
          ? 'Ação Declaratória de Inexistência de Débito por Fraude Bancária c/c Tutela de Urgência para Suspensão de Descontos, Repetição de Indébito e Danos Morais'
          : 'Ação Revisional de Empréstimo Consignado c/c Limitação de Margem Consignável e Repetição de Indébito',
        strategicSteps: [
          'Emitir o extrato HISCON no Meu INSS ou últimos 3 contracheques com os descontos detalhados.',
          'Protocolar pedido de tutela de urgência para cessar os descontos abusivos antes do julgamento final.',
          'Apurar o valor total já descontado para cálculo de restituição simples ou em dobro (Art. 42 CDC).',
        ],
        urgencyLevel: 'Alta — Suspensão liminar dos descontos em folha/benefício',
      };
    }
    case 'Commodities':
      return {
        area: 'Commodities',
        indicatedLaws:
          'Código Civil (Arts. 481 e 887 — Compra e Venda Mercantil e Títulos); Lei nº 12.844/2013 (Lastro Mineral); Lei nº 9.613/1998 (Compliance e Origem Lícita).',
        indicatedProcess:
          'Instrumento Particular de Compra e Venda de Commodities com Verificação de Lastro, Laudo de Pureza e Cláusula Escrow / Liquidação Protegida',
        strategicSteps: [
          'Realizar cadastro completo e acessar a aba privada de Negociação de Commodities nesta plataforma.',
          'Anexar especificações de massa, teor/pureza (Ouro, Prata, Bronze ou Bonde) e documentação de origem.',
          'Agendar conferência jurídica e laudo presencial ou custódia bancária com Dr. Samuel Mascarenha.',
        ],
        urgencyLevel: 'Mesa Privada — Análise documental e proposta comercial imediata',
      };
    case 'Trabalhista':
      return {
        area: 'Trabalhista',
        indicatedLaws:
          'CLT — Decreto-Lei nº 5.452/1943 (Arts. 467, 477 e 483); Constituição Federal (Art. 7º); Lei nº 8.036/1990 (FGTS).',
        indicatedProcess:
          'Reclamação Trabalhista (Rito Sumaríssimo ou Ordinário) para Cobrança de Verbas Rescisórias, FGTS e Indenizações',
        strategicSteps: [
          'Reunir CTPS digital, extrato do FGTS, holerites e comprovantes de jornada/mensagens.',
          'Observar o prazo prescricional de 2 anos após a saída da empresa para ingressar com a ação.',
          'Elaborar planilha de liquidação prévia dos pedidos antes da audiência inicial.',
        ],
        urgencyLevel: 'Atenção ao prazo prescricional bienal',
      };
    case 'Previdenciário':
      return {
        area: 'Previdenciário',
        indicatedLaws:
          'Lei nº 8.213/1991 (Benefícios Previdenciários); Lei nº 8.742/1993 (BPC/LOAS); EC nº 103/2019.',
        indicatedProcess:
          'Ação Previdenciária de Concessão, Restabelecimento ou Revisão de Benefício contra o INSS (Justiça Federal / JEF)',
        strategicSteps: [
          'Baixar a cópia integral do Processo Administrativo e a Carta de Indeferimento no Meu INSS.',
          'Atualizar laudos médicos com CID, histórico clínico e declaração de incapacidade.',
          'Requerer perícia judicial imparcial ou reconhecimento de tempo especial/rural.',
        ],
        urgencyLevel: 'Prioritária — Caráter alimentar do benefício',
      };
    case 'Consumidor':
      return {
        area: 'Consumidor',
        indicatedLaws:
          'Código de Defesa do Consumidor — Lei nº 8.078/1990 (Arts. 6º, VIII, 14, 42 e 43); Súmula 385 e Súmula 479 do STJ.',
        indicatedProcess:
          'Ação Indenizatória c/c Obrigação de Fazer (Exclusão de Negativação / Restituição de Fraude) nos Juizados Especiais ou Vara Cível',
        strategicSteps: [
          'Registrar boletim de ocorrência e protocolo de contestação formal junto ao banco ou empresa.',
          'Guardar prints da negativação indevida ou comprovantes de transferência contestada.',
          'Ingressar com pedido liminar para remoção imediata de restrição no SPC/Serasa.',
        ],
        urgencyLevel: 'Alta — Remoção liminar de restrição ou bloqueio de fraude',
      };
    default:
      return {
        area: 'Civil',
        indicatedLaws:
          'Código Civil — Lei nº 10.406/2002 (Arts. 186, 389, 421 e 927); Código de Processo Civil — Lei nº 13.105/2015.',
        indicatedProcess:
          'Ação Cível de Cumprimento de Obrigação, Cobrança / Execução de Título ou Indenização por Perdas e Danos',
        strategicSteps: [
          'Organizar o contrato assinado, comprovantes de pagamento e trocas de notificação.',
          'Enviar notificação extrajudicial constituindo o devedor em mora, quando cabível.',
          'Distribuir a ação cível competente com pedido de garantia ou bloqueio patrimonial.',
        ],
        urgencyLevel: 'Avaliação contratual e probatória',
      };
  }
}

export const INITIAL_DEMO_LAWYERS = [
  {
    id: 'seed-samuel-mascarenha',
    name: 'Dr. Samuel Mascarenha',
    oab: 'Advogado Titular',
    specialty: 'Consignados, Bancário & Commodities',
    city: 'Atendimento Nacional',
    status: 'active' as const,
  },
];

export const INITIAL_OPERATING_PROCESSES: Array<{
  id: string;
  processNumber: string;
  title: string;
  area: ProcessArea;
  court: string;
  responsibleLawyer: string;
  clientName: string;
  status: ProcessStatus;
  estimatedValue: number;
}> = [
  {
    id: 'ref-proc-1',
    processNumber: '1048291-22.2026.8.26.0100',
    title: 'Nulidade de Cartão Consignado (RMC) c/c Repetição em Dobro',
    area: 'Consignados',
    court: 'TJSP · 14ª Vara Cível',
    responsibleLawyer: 'Dr. Samuel Mascarenha',
    clientName: 'M. A. S. (Aposentado INSS)',
    status: 'Em Operação',
    estimatedValue: 38400,
  },
  {
    id: 'ref-proc-2',
    processNumber: '0819204-11.2026.8.19.0001',
    title: 'Suspensão Liminar de Descontos Indevidos e Fraude Bancária',
    area: 'Consignados',
    court: 'TJRJ · 3º Juizado Especial Cível',
    responsibleLawyer: 'Dr. Samuel Mascarenha',
    clientName: 'J. R. P. (Servidor Público)',
    status: 'Sentença Favorável',
    estimatedValue: 26750,
  },
  {
    id: 'ref-proc-3',
    processNumber: '5019283-40.2026.4.03.6100',
    title: 'Concessão de Benefício Previdenciário com Tutela Antecipada',
    area: 'Previdenciário',
    court: 'TRF-3 · Juizado Especial Federal',
    responsibleLawyer: 'Dr. Samuel Mascarenha',
    clientName: 'R. C. L.',
    status: 'Audiência Marcada',
    estimatedValue: 54200,
  },
  {
    id: 'ref-proc-4',
    processNumber: '1009381-87.2026.8.26.0002',
    title: 'Cumprimento de Contrato e Custódia Documental de Commodities',
    area: 'Commodities',
    court: 'TJSP · Vara Empresarial',
    responsibleLawyer: 'Dr. Samuel Mascarenha',
    clientName: 'Grupo Mineral S.A.',
    status: 'Em Operação',
    estimatedValue: 420000,
  },
];

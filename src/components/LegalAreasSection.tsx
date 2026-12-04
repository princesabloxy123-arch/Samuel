import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';
import { PRACTICE_AREAS, PracticeAreaGuide } from '../data/legalKnowledge';
import { LegalArea } from '../types/domain';

interface LegalAreasSectionProps {
  onSelectAreaForGuidance: (area: LegalArea) => void;
}

export const LegalAreasSection: React.FC<LegalAreasSectionProps> = ({
  onSelectAreaForGuidance,
}) => {
  const [expandedId, setExpandedId] = useState<string>('consignados');

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? '' : id));
  };

  return (
    <section id="areas-juridicas" className="py-16 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-semibold tracking-wide text-[#B45309] mb-2">
            Áreas de Atuação Explicativas
          </p>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#0F172A] text-balance">
            Orientação jurídica clara por ramo do Direito brasileiro
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Explore cada área abaixo para compreender quais leis protegem o seu direito, quais
            ações judiciais são aplicáveis e quais documentos reunir antes de falar conosco.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PRACTICE_AREAS.map((item: PracticeAreaGuide) => {
            const isExpanded = expandedId === item.id;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between bg-[#F8F8F6] border border-slate-200 rounded-xl p-6 transition-colors hover:border-slate-300"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <span className="text-xs font-mono font-semibold text-[#B45309]">
                      {item.number}. {item.area}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleExpand(item.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-[#0F172A]"
                    >
                      <span>{isExpanded ? 'Recolher' : 'Explicar leis'}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  <h3 className="text-xl font-display font-bold text-[#0F172A] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.summary}</p>

                  {isExpanded && (
                    <div className="mt-5 pt-4 border-t border-slate-200 space-y-4 text-xs text-slate-700">
                      <p className="leading-relaxed text-slate-600">{item.detailedExplanation}</p>

                      <div>
                        <p className="font-semibold text-[#0F172A] mb-1">Legislação Aplicável</p>
                        <ul className="space-y-1 list-disc list-inside text-slate-600">
                          {item.keyLaws.map((law) => (
                            <li key={law}>{law}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="font-semibold text-[#0F172A] mb-1">Ações e Processos</p>
                        <ul className="space-y-1 list-disc list-inside text-slate-600">
                          {item.typicalActions.map((act) => (
                            <li key={act}>{act}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="font-semibold text-[#0F172A] mb-1">Documentos Recomendados</p>
                        <ul className="space-y-1 list-disc list-inside text-slate-600">
                          {item.requiredDocuments.map((docItem) => (
                            <li key={docItem}>{docItem}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => onSelectAreaForGuidance(item.area)}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F172A] hover:text-[#B45309] transition-colors"
                  >
                    <span>Consultar lei e processo para esta área</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

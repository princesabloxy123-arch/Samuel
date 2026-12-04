import React from 'react';
import { MessageCircle, Scale } from 'lucide-react';
import { buildWhatsAppUrl, OfficeSettings } from '../types/domain';

interface FooterProps {
  settings: OfficeSettings;
}

export const Footer: React.FC<FooterProps> = ({ settings }) => {
  return (
    <footer className="bg-[#0F172A] text-slate-300 py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 pb-8 border-b border-slate-800">
          <div className="space-y-2 max-w-md">
            <div className="flex items-center gap-2 text-white">
              <Scale className="w-5 h-5 text-[#F59E0B]" />
              <span className="text-xl font-display font-bold">{settings.officeName}</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {settings.oabNumber} · {settings.cityState}. Atendimento jurídico em empréstimos
              consignados, demandas cíveis, trabalhistas, previdenciárias e mesa privada de
              commodities.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs font-medium">
            <a href="#areas-juridicas" className="hover:text-white transition-colors">
              Áreas Jurídicas
            </a>
            <a href="#consignados" className="hover:text-white transition-colors">
              Consignados
            </a>
            <a href="#orientacao-legal" className="hover:text-white transition-colors">
              Orientação Legal
            </a>
            <a href="#commodities-privado" className="hover:text-white transition-colors">
              Commodities
            </a>
            <a
              href={buildWhatsAppUrl(
                settings.whatsappNumber,
                'Olá Dr. Samuel Mascarenha, entrei em contato pelo site.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-semibold"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp · +55 (96) 9100-6945</span>
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Dr. Samuel Mascarenha. Todos os direitos reservados.</p>
          <p>Sigilo profissional garantido nos termos do Estatuto da Advocacia (Lei nº 8.906/1994).</p>
        </div>
      </div>
    </footer>
  );
};

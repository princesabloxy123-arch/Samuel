import React, { useState } from 'react';
import { Menu, Scale, X } from 'lucide-react';
import { UserProfile } from '../types/domain';
import { CityFlagsHonorStrip } from './CityFlagsHonorStrip';
import { MesaNegociosStrip } from './MesaNegociosStrip';

interface TopBarProps {
  activeProfile: UserProfile | null;
  onNavigateCadastro: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenMesaNegocios: () => void;
}

const NAV_ITEMS = [
  { id: 'painel-controle', label: 'Painel' },
  { id: 'commodities-privado', label: 'Commodities' },
  { id: 'equipe', label: 'Advogados' },
  { id: 'consignados', label: 'Consignados' },
  { id: 'orientacao-legal', label: 'Orientação' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeProfile,
  onNavigateCadastro,
  onNavigateSection,
  onOpenMesaNegocios,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    onNavigateSection(id);
  };

  const firstName = activeProfile?.name?.split(' ')[0];

  return (
    <header className="sticky top-0 z-40 bg-[#0B0F17]/95 backdrop-blur border-b border-[#D4A359]/25 text-white">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between gap-8">
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('inicio');
          }}
          className="flex items-center gap-2.5 text-xl sm:text-2xl font-display font-bold tracking-tight whitespace-nowrap shrink-0"
        >
          {!avatarError ? (
            <img
              src="/assets/aistudio/Screenshot_20261204-175739_Instagram_2ff0640c.jpg"
              alt="Dr. Samuel Mascarenha"
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="w-9 h-9 rounded-lg object-cover object-top border border-[#E5B869]/75 shrink-0"
            />
          ) : (
            <span className="w-9 h-9 rounded-lg bg-[#1F141A] border border-[#D4A359]/50 text-[#E5B869] flex items-center justify-center shrink-0">
              <Scale className="w-4 h-4" />
            </span>
          )}
          <Scale className="w-5 h-5 text-[#E5B869] shrink-0" aria-hidden="true" />
          <span className="name-light-sweep">Dr. Samuel Mascarenha</span>
        </a>

        <nav
          aria-label="Navegação principal"
          className="hidden lg:flex items-center gap-7 ml-auto text-[15px] font-medium text-slate-200"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.id);
              }}
              className="hover:text-[#E5B869] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNavigateCadastro}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2 text-sm font-semibold text-white bg-[#9A3412] hover:bg-[#7C2D12] border border-[#D4A359]/40 rounded-lg transition-colors whitespace-nowrap shrink-0 max-w-[240px] truncate"
          >
            {firstName ? `Menu do Doutor · ${firstName}` : 'Cadastro & Negociação'}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-white/20 text-white hover:bg-white/10 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Cópia direta no topo logo abaixo do nome Dr. Samuel Mascarenha */}
      <div className="hidden sm:block border-t border-white/10 bg-[#090D15]/95">
        <div className="max-w-7xl mx-auto px-6 py-1.5 flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div className="shrink-0">
            <CityFlagsHonorStrip variant="hero" />
          </div>
          <div className="md:max-w-[660px] w-full">
            <MesaNegociosStrip onOpenMesaNegocios={onOpenMesaNegocios} />
          </div>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#111622] px-6 py-5 space-y-3">
          <div className="flex flex-col space-y-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className="py-2.5 text-base font-medium text-slate-200 hover:text-[#E5B869] border-b border-white/10 last:border-b-0"
              >
                {item.label}
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigateCadastro();
            }}
            className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#9A3412] border border-[#D4A359]/40 rounded-lg"
          >
            {firstName ? `Cadastro Ativo · ${firstName}` : 'Fazer Cadastro & Negociar'}
          </button>
        </div>
      )}
    </header>
  );
};

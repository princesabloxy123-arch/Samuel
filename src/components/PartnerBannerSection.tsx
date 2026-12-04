import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { UserPlus, Scale, CheckCircle2, Lock } from 'lucide-react';
import { FIELD_LIMITS, LawyerMember } from '../types/domain';
import {
  createSafeId,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

interface PartnerBannerSectionProps {
  user: User | null;
  isAdmin: boolean;
  lawyers: LawyerMember[];
  onRequestLogin: () => void;
  onLawyerRegistered: () => void;
}

export const PartnerBannerSection: React.FC<PartnerBannerSectionProps> = ({
  user,
  isAdmin,
  lawyers,
  onRequestLogin,
  onLawyerRegistered,
}) => {
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [name, setName] = useState('');
  const [oab, setOab] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [city, setCity] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const activeLawyers = lawyers.filter((l) => l.status === 'active');

  const handleRegisterLawyer = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setFeedback('');

    if (!user) {
      onRequestLogin();
      return;
    }

    const cleanName = name.trim().slice(0, FIELD_LIMITS.NAME_MAX);
    const cleanOab = oab.trim().slice(0, FIELD_LIMITS.OAB_MAX);
    const cleanSpecialty = specialty.trim().slice(0, FIELD_LIMITS.SPECIALTY_MAX);
    const cleanCity = city.trim().slice(0, FIELD_LIMITS.CITY_MAX);

    if (cleanName.length < 2 || cleanOab.length < 3 || cleanSpecialty.length < 2 || cleanCity.length < 2) {
      setErrorMsg('Preencha nome completo, número da OAB, especialidade e cidade/UF.');
      return;
    }

    setSaving(true);
    const lawyerId = createSafeId('law');
    const path = 'lawyers';
    try {
      await setDoc(doc(collection(db, path), lawyerId), {
        name: cleanName,
        oab: cleanOab,
        specialty: cleanSpecialty,
        city: cleanCity,
        status: isAdmin ? 'active' : 'pending',
        createdBy: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setName('');
      setOab('');
      setSpecialty('');
      setCity('');
      setFeedback(
        isAdmin
          ? 'Advogado cadastrado e publicado diretamente no banner e painel.'
          : 'Cadastro enviado para aprovação no Painel de Controle do Dr. Samuel Mascarenha.'
      );
      onLawyerRegistered();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `${path}/${lawyerId}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section id="equipe" className="py-16 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-[#B45309] mb-2">
              Banner do Corpo Jurídico
            </p>
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-[#0F172A] text-balance">
              Advocacia titular e rede de advogados parceiros
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Profissionais habilitados na OAB atuando em parceria estratégica em todo o país.
              Advogados podem solicitar inclusão no banner e no painel de controle.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!user) {
                onRequestLogin();
              } else {
                setShowRegisterForm((prev) => !prev);
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0F172A] bg-[#F8F8F6] border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            {user ? <UserPlus className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            <span>
              {showRegisterForm ? 'Fechar Cadastro de Advogado' : 'Cadastrar Advogado no Banner'}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-[#0F172A] text-white rounded-xl p-6 flex items-center gap-4 border border-slate-800">
            <img
              src="/assets/aistudio/Screenshot_20261204-175739_Instagram_2ff0640c.jpg"
              alt="Dr. Samuel Mascarenha"
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-lg object-cover border border-slate-700 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#F59E0B]">Advogado Titular</p>
              <h3 className="text-lg font-display font-bold text-white truncate">
                Dr. Samuel Mascarenha
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Bancário, Consignados & Commodities
              </p>
              <p className="text-xs text-slate-400 mt-1">Atendimento Nacional</p>
            </div>
          </div>

          {activeLawyers
            .filter((l) => l.name !== 'Dr. Samuel Mascarenha')
            .map((lawyer) => (
              <div
                key={lawyer.id}
                className="bg-[#F8F8F6] border border-slate-200 rounded-xl p-6 flex items-start gap-4"
              >
                <div className="w-12 h-12 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#0F172A] shrink-0">
                  <Scale className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-mono text-[#B45309]">{lawyer.oab}</p>
                  <h3 className="text-lg font-display font-bold text-[#0F172A] truncate">
                    {lawyer.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">{lawyer.specialty}</p>
                  <p className="text-xs text-slate-500 mt-1">{lawyer.city}</p>
                </div>
              </div>
            ))}
        </div>

        {showRegisterForm && user && (
          <form
            onSubmit={handleRegisterLawyer}
            className="mt-8 bg-[#F8F8F6] border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4"
          >
            <div className="border-b border-slate-200 pb-3">
              <h3 className="text-xl font-display font-bold text-[#0F172A]">
                Cadastro de Advogado Parceiro no Banner & Painel
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Informe seus dados profissionais da OAB para integrar a rede jurídica.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nome do Advogado(a)
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.NAME_MAX}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr(a). Nome Completo"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Registro OAB / UF
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.OAB_MAX}
                  value={oab}
                  onChange={(e) => setOab(e.target.value)}
                  placeholder="OAB/SP 000.000"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Especialidade
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.SPECIALTY_MAX}
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="Consignados / Trabalhista"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cidade / Estado
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.CITY_MAX}
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="São Paulo · SP"
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-2.5 rounded-lg">
                {errorMsg}
              </p>
            )}
            {feedback && (
              <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{feedback}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#0F172A] rounded-lg hover:bg-slate-800 disabled:opacity-50"
              >
                {saving ? 'Enviando...' : 'Salvar Cadastro de Advogado'}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};

import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from './lib/firebase';
import {
  Appointment,
  CaseInquiry,
  ClientReport,
  CommodityOffer,
  DEFAULT_OFFICE_SETTINGS,
  LawyerMember,
  LegalArea,
  LegalProcess,
  normalizeDoctorWhatsApp,
  OfficeSettings,
  UserProfile,
} from './types/domain';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DoctorMenuTab, TopAnnouncementMarquee } from './components/TopAnnouncementMarquee';
import { TopBar } from './components/TopBar';
import { HeroSection } from './components/HeroSection';
import { BetweenTabsMarquee } from './components/BetweenTabsMarquee';
import { LegalAreasSection } from './components/LegalAreasSection';
import { ConsignadosSection } from './components/ConsignadosSection';
import { LegalGuidanceTool } from './components/LegalGuidanceTool';
import { PartnerBannerSection } from './components/PartnerBannerSection';
import { PrivatePortalSection } from './components/PrivatePortalSection';
import { ControlPanelSection } from './components/ControlPanelSection';
import { FloatingAnnouncementsLeft } from './components/FloatingAnnouncementsLeft';
import { WhatsAppScheduler } from './components/WhatsAppScheduler';
import { Footer } from './components/Footer';

const STORAGE_KEYS = {
  PROFILE: 'sm_registered_profile_v1',
  OFFERS: 'sm_local_offers_v1',
  INQUIRIES: 'sm_local_inquiries_v1',
  APPOINTMENTS: 'sm_local_appointments_v1',
  LAWYERS: 'sm_local_lawyers_v1',
} as const;

function readStorageJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorageJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function mergeById<T extends { id: string }>(primary: T[], secondary: T[]): T[] {
  const seen = new Set<string>();
  const result: T[] = [];
  for (const item of [...primary, ...secondary]) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      result.push(item);
    }
  }
  return result;
}

export function PlatformContent() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [settings, setSettings] = useState<OfficeSettings>(DEFAULT_OFFICE_SETTINGS);
  const [lawyers, setLawyers] = useState<LawyerMember[]>([]);
  const [publicProcesses, setPublicProcesses] = useState<LegalProcess[]>([]);

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [registeredProfile, setRegisteredProfile] = useState<UserProfile | null>(() =>
    readStorageJson<UserProfile | null>(STORAGE_KEYS.PROFILE, null)
  );
  const [localOffers, setLocalOffers] = useState<CommodityOffer[]>(() =>
    readStorageJson<CommodityOffer[]>(STORAGE_KEYS.OFFERS, [])
  );
  const [localInquiries, setLocalInquiries] = useState<CaseInquiry[]>(() =>
    readStorageJson<CaseInquiry[]>(STORAGE_KEYS.INQUIRIES, [])
  );
  const [localAppointments, setLocalAppointments] = useState<Appointment[]>(() =>
    readStorageJson<Appointment[]>(STORAGE_KEYS.APPOINTMENTS, [])
  );
  const [localLawyers, setLocalLawyers] = useState<LawyerMember[]>(() =>
    readStorageJson<LawyerMember[]>(STORAGE_KEYS.LAWYERS, [])
  );

  const [inquiries, setInquiries] = useState<CaseInquiry[]>([]);
  const [commodityOffers, setCommodityOffers] = useState<CommodityOffer[]>([]);
  const [reports, setReports] = useState<ClientReport[]>([]);
  const [clientProcesses, setClientProcesses] = useState<LegalProcess[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  const [adminInquiries, setAdminInquiries] = useState<CaseInquiry[]>([]);
  const [adminOffers, setAdminOffers] = useState<CommodityOffer[]>([]);

  const [selectedAreaForGuidance, setSelectedAreaForGuidance] = useState<LegalArea | null>(null);
  const [activeMenuTab, setActiveMenuTab] = useState<DoctorMenuTab>('inicio');
  const [schedulerOpen, setSchedulerOpen] = useState(false);
  const [openNegotiationSignal, setOpenNegotiationSignal] = useState(0);
  const [refreshTick, setRefreshTick] = useState(0);

  const triggerRefresh = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  const navigateToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSaveLocalRegistration = useCallback((profile: UserProfile) => {
    setRegisteredProfile(profile);
    writeStorageJson(STORAGE_KEYS.PROFILE, profile);
  }, []);

  const handleClearLocalRegistration = useCallback(() => {
    setRegisteredProfile(null);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(STORAGE_KEYS.PROFILE);
      } catch {
        // Ignore storage error
      }
    }
  }, []);

  const handleAddLocalOffer = useCallback((offer: CommodityOffer) => {
    setLocalOffers((prev) => {
      const next = [offer, ...prev.filter((o) => o.id !== offer.id)].slice(0, 30);
      writeStorageJson(STORAGE_KEYS.OFFERS, next);
      return next;
    });
  }, []);

  const handleAddLocalInquiry = useCallback((inq: CaseInquiry) => {
    setLocalInquiries((prev) => {
      const next = [inq, ...prev.filter((i) => i.id !== inq.id)].slice(0, 30);
      writeStorageJson(STORAGE_KEYS.INQUIRIES, next);
      return next;
    });
  }, []);

  const handleAddLocalAppointment = useCallback((apt: Appointment) => {
    setLocalAppointments((prev) => {
      const next = [apt, ...prev.filter((a) => a.id !== apt.id)].slice(0, 20);
      writeStorageJson(STORAGE_KEYS.APPOINTMENTS, next);
      return next;
    });
  }, []);

  const handleAddLocalLawyer = useCallback((lawyer: LawyerMember) => {
    setLocalLawyers((prev) => {
      const next = [lawyer, ...prev.filter((l) => l.id !== lawyer.id)].slice(0, 20);
      writeStorageJson(STORAGE_KEYS.LAWYERS, next);
      return next;
    });
  }, []);

  const activeProfile = registeredProfile || userProfile;

  const mergedOffers = useMemo(
    () => mergeById(localOffers, commodityOffers),
    [localOffers, commodityOffers]
  );
  const mergedInquiries = useMemo(
    () => mergeById(localInquiries, inquiries),
    [localInquiries, inquiries]
  );
  const mergedAppointments = useMemo(
    () => mergeById(localAppointments, appointments),
    [localAppointments, appointments]
  );
  const mergedLawyers = useMemo(
    () => mergeById(lawyers, localLawyers),
    [lawyers, localLawyers]
  );

  const handleNavigateCadastroOrPanel = useCallback(() => {
    navigateToSection(isAdmin ? 'painel-controle' : 'commodities-privado');
  }, [isAdmin, navigateToSection]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Load public settings, active partner lawyers, and public process summaries
  useEffect(() => {
    let active = true;
    async function loadPublicData() {
      try {
        const settingsSnap = await getDoc(doc(db, 'office_settings', 'public'));
        if (active && settingsSnap.exists()) {
          const loaded = settingsSnap.data() as OfficeSettings;
          setSettings({
            ...loaded,
            whatsappNumber: normalizeDoctorWhatsApp(loaded.whatsappNumber),
          });
        }
      } catch {
        // Default settings remain active if document has not yet been created
      }

      try {
        const lawyersQuery = query(
          collection(db, 'lawyers'),
          where('status', '==', 'active'),
          limit(24)
        );
        const lawyersSnap = await getDocs(lawyersQuery);
        if (active) {
          setLawyers(
            lawyersSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LawyerMember, 'id'>) }))
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'lawyers');
      }

      try {
        const procsQuery = query(
          collection(db, 'legal_processes'),
          where('visibility', '==', 'public_summary'),
          limit(50)
        );
        const procsSnap = await getDocs(procsQuery);
        if (active) {
          setPublicProcesses(
            procsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LegalProcess, 'id'>) }))
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'legal_processes');
      }
    }
    loadPublicData();
    return () => {
      active = false;
    };
  }, [refreshTick]);

  // Load private authenticated user data & admin controls
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setIsAdmin(false);
      setUserProfile(null);
      setInquiries([]);
      setCommodityOffers([]);
      setReports([]);
      setClientProcesses([]);
      setAppointments([]);
      setAdminInquiries([]);
      setAdminOffers([]);
      return;
    }

    let active = true;
    async function loadPrivateData() {
      if (!user) return;

      // Determine admin status
      let adminFlag = Boolean(user.emailVerified && user.email === ADMIN_EMAIL);
      if (!adminFlag && user.emailVerified) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', user.uid));
          if (adminDoc.exists()) {
            adminFlag = true;
          }
        } catch {
          // Not admin
        }
      }
      if (active) setIsAdmin(adminFlag);

      // Load or bootstrap user profile
      try {
        const profileRef = doc(db, 'users', user.uid);
        const profileSnap = await getDoc(profileRef);
        if (profileSnap.exists()) {
          if (active) setUserProfile(profileSnap.data() as UserProfile);
        } else if (user.emailVerified) {
          const newProfile = {
            uid: user.uid,
            name: (user.displayName || 'Cliente').slice(0, 120),
            email: (user.email || '').slice(0, 150),
            clientType: 'cliente' as const,
            role: 'client' as const,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(profileRef, newProfile);
          const createdSnap = await getDoc(profileRef);
          if (active && createdSnap.exists()) {
            setUserProfile(createdSnap.data() as UserProfile);
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${user.uid}`);
      }

      // Load user's own inquiries
      try {
        const inqSnap = await getDocs(
          query(
            collection(db, 'case_inquiries'),
            where('ownerId', '==', user.uid),
            limit(30)
          )
        );
        if (active) {
          setInquiries(
            inqSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CaseInquiry, 'id'>) }))
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'case_inquiries');
      }

      // Load user's own commodity offers
      try {
        const offerSnap = await getDocs(
          query(
            collection(db, 'commodity_offers'),
            where('ownerId', '==', user.uid),
            limit(30)
          )
        );
        if (active) {
          setCommodityOffers(
            offerSnap.docs.map((d) => ({
              id: d.id,
              ...(d.data() as Omit<CommodityOffer, 'id'>),
            }))
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'commodity_offers');
      }

      // Load user's exclusive reports
      try {
        const repSnap = await getDocs(
          query(
            collection(db, 'client_reports'),
            where('clientUid', '==', user.uid),
            limit(30)
          )
        );
        if (active) {
          setReports(
            repSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ClientReport, 'id'>) }))
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'client_reports');
      }

      // Load processes linked to this client UID
      try {
        const procSnap = await getDocs(
          query(
            collection(db, 'legal_processes'),
            where('clientUid', '==', user.uid),
            limit(30)
          )
        );
        if (active) {
          setClientProcesses(
            procSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<LegalProcess, 'id'>) }))
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'legal_processes');
      }

      // Load user's appointments
      try {
        const aptSnap = await getDocs(
          query(
            collection(db, 'appointments'),
            where('ownerId', '==', user.uid),
            limit(20)
          )
        );
        if (active) {
          setAppointments(
            aptSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Appointment, 'id'>) }))
          );
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'appointments');
      }

      // Admin full views
      if (adminFlag) {
        try {
          const allLawyersSnap = await getDocs(query(collection(db, 'lawyers'), limit(50)));
          if (active) {
            setLawyers(
              allLawyersSnap.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<LawyerMember, 'id'>),
              }))
            );
          }

          const allProcsSnap = await getDocs(query(collection(db, 'legal_processes'), limit(50)));
          if (active) {
            setPublicProcesses(
              allProcsSnap.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<LegalProcess, 'id'>),
              }))
            );
          }

          const allInqSnap = await getDocs(query(collection(db, 'case_inquiries'), limit(50)));
          if (active) {
            setAdminInquiries(
              allInqSnap.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<CaseInquiry, 'id'>),
              }))
            );
          }

          const allOffersSnap = await getDocs(query(collection(db, 'commodity_offers'), limit(50)));
          if (active) {
            setAdminOffers(
              allOffersSnap.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<CommodityOffer, 'id'>),
              }))
            );
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.LIST, 'admin_overview');
        }
      }
    }

    loadPrivateData();
    return () => {
      active = false;
    };
  }, [authReady, user, refreshTick]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F8F6] text-[#111827]">
      <TopAnnouncementMarquee
        onSelectTopic={(target) => {
          setActiveMenuTab(target);
          navigateToSection('inicio');
        }}
        onClickHonorBanner={() => {
          setActiveMenuTab('commodities-privado');
          navigateToSection('inicio');
          setOpenNegotiationSignal((n) => n + 1);
        }}
      />
      <TopBar
        activeProfile={activeProfile}
        onNavigateCadastro={handleNavigateCadastroOrPanel}
        onNavigateSection={navigateToSection}
        onOpenMesaNegocios={() => {
          setActiveMenuTab('commodities-privado');
          navigateToSection('inicio');
          setOpenNegotiationSignal((n) => n + 1);
        }}
      />

      <main className="flex-1">
        <HeroSection
          settings={settings}
          activeProfile={activeProfile}
          processes={publicProcesses}
          lawyers={mergedLawyers}
          commodityOffers={mergedOffers}
          reports={reports}
          activeMenuTab={activeMenuTab}
          onSelectMenuTab={setActiveMenuTab}
          onNavigateSection={navigateToSection}
          onOpenScheduler={() => setSchedulerOpen(true)}
          onOpenNegotiationDock={() => setOpenNegotiationSignal((n) => n + 1)}
        />

        <BetweenTabsMarquee
          onSelectTopic={(target) => {
            setActiveMenuTab(target);
            navigateToSection('inicio');
          }}
        />

        <ControlPanelSection
          user={user}
          isAdmin={isAdmin}
          processes={publicProcesses}
          lawyers={mergedLawyers}
          adminInquiries={adminInquiries}
          adminOffers={adminOffers}
          settings={settings}
          onDataUpdated={triggerRefresh}
        />

        <PrivatePortalSection
          user={user}
          userProfile={userProfile}
          activeProfile={activeProfile}
          inquiries={mergedInquiries}
          commodityOffers={mergedOffers}
          reports={reports}
          clientProcesses={clientProcesses}
          appointments={mergedAppointments}
          settings={settings}
          onSaveLocalRegistration={handleSaveLocalRegistration}
          onClearLocalRegistration={handleClearLocalRegistration}
          onAddLocalOffer={handleAddLocalOffer}
          onDataUpdated={triggerRefresh}
        />

        <PartnerBannerSection
          user={user}
          isAdmin={isAdmin}
          lawyers={mergedLawyers}
          settings={settings}
          onAddLocalLawyer={handleAddLocalLawyer}
          onLawyerRegistered={triggerRefresh}
        />

        <ConsignadosSection settings={settings} />

        <LegalGuidanceTool
          user={user}
          activeProfile={activeProfile}
          selectedAreaExternal={selectedAreaForGuidance}
          settings={settings}
          onAddLocalInquiry={handleAddLocalInquiry}
          onInquirySaved={triggerRefresh}
        />

        <LegalAreasSection
          onSelectAreaForGuidance={(area) => {
            setSelectedAreaForGuidance(area);
            navigateToSection('orientacao-legal');
          }}
        />
      </main>

      <Footer settings={settings} />

      <FloatingAnnouncementsLeft
        settings={settings}
        onSelectTopic={(target) => {
          setActiveMenuTab(target);
          navigateToSection('inicio');
        }}
        onOpenNegotiation={() => setOpenNegotiationSignal((n) => n + 1)}
      />

      <WhatsAppScheduler
        isOpen={schedulerOpen}
        onToggle={setSchedulerOpen}
        openNegotiationSignal={openNegotiationSignal}
        user={user}
        userProfile={userProfile}
        activeProfile={activeProfile}
        settings={settings}
        onSaveLocalRegistration={handleSaveLocalRegistration}
        onAddLocalOffer={handleAddLocalOffer}
        onAddLocalAppointment={handleAddLocalAppointment}
        onAppointmentSaved={triggerRefresh}
        onOfferSaved={triggerRefresh}
        onProfileSaved={triggerRefresh}
        onOpenTraderRegistration={() => navigateToSection('commodities-privado')}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PlatformContent />
    </ErrorBoundary>
  );
}

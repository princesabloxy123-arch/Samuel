import { useCallback, useEffect, useState } from 'react';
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
  signInWithGoogle,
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

export function PlatformContent() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [settings, setSettings] = useState<OfficeSettings>(DEFAULT_OFFICE_SETTINGS);
  const [lawyers, setLawyers] = useState<LawyerMember[]>([]);
  const [publicProcesses, setPublicProcesses] = useState<LegalProcess[]>([]);

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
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

  const handleAuthAction = useCallback(async () => {
    if (user) {
      navigateToSection(isAdmin ? 'painel-controle' : 'commodities-privado');
      return;
    }
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Login cancelado ou falhou:', err);
    }
  }, [user, isAdmin, navigateToSection]);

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
          setSettings(settingsSnap.data() as OfficeSettings);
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
        user={user}
        onAuthClick={handleAuthAction}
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
          user={user}
          processes={publicProcesses}
          lawyers={lawyers}
          commodityOffers={commodityOffers}
          reports={reports}
          activeMenuTab={activeMenuTab}
          onSelectMenuTab={setActiveMenuTab}
          onNavigateSection={navigateToSection}
          onOpenScheduler={() => setSchedulerOpen(true)}
          onAuthClick={handleAuthAction}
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
          lawyers={lawyers}
          adminInquiries={adminInquiries}
          adminOffers={adminOffers}
          settings={settings}
          onDataUpdated={triggerRefresh}
        />

        <PrivatePortalSection
          user={user}
          authReady={authReady}
          userProfile={userProfile}
          inquiries={inquiries}
          commodityOffers={commodityOffers}
          reports={reports}
          clientProcesses={clientProcesses}
          appointments={appointments}
          settings={settings}
          onLoginClick={handleAuthAction}
          onDataUpdated={triggerRefresh}
        />

        <PartnerBannerSection
          user={user}
          isAdmin={isAdmin}
          lawyers={lawyers}
          onRequestLogin={handleAuthAction}
          onLawyerRegistered={triggerRefresh}
        />

        <ConsignadosSection settings={settings} />

        <LegalGuidanceTool
          user={user}
          selectedAreaExternal={selectedAreaForGuidance}
          settings={settings}
          onRequestLogin={handleAuthAction}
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
        onSelectTopic={(target) => {
          setActiveMenuTab(target);
          navigateToSection('inicio');
        }}
      />

      <WhatsAppScheduler
        isOpen={schedulerOpen}
        onToggle={setSchedulerOpen}
        openNegotiationSignal={openNegotiationSignal}
        user={user}
        userProfile={userProfile}
        settings={settings}
        onAppointmentSaved={triggerRefresh}
        onOfferSaved={triggerRefresh}
        onProfileSaved={triggerRefresh}
        onOpenTraderRegistration={() => navigateToSection('commodities-privado')}
        onAuthClick={handleAuthAction}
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

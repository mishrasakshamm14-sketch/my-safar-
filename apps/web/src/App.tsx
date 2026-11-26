import React, { useState, useEffect, useCallback } from 'react';
import { Navigation } from './components/Navigation';
import { HomeView } from './components/HomeView';
import { PlanView } from './components/PlanView';
import { ExploreView } from './components/ExploreView';
import { AssistView } from './components/AssistView';
import { DoctorView } from './components/DoctorView';
import { GuardianView } from './components/GuardianView';
import { CommunityView } from './components/CommunityView';
import { GarageView } from './components/GarageView';
import { WalletView } from './components/WalletView';
import { PassportView } from './components/PassportView';
import { AdminView } from './components/AdminView';
import { AccountSecurityModal } from './components/AccountSecurityModal';
import { AuthLandingPage } from './components/AuthLandingPage';
import { LegalPolicyModal } from './components/LegalPolicyModal';
import { SafarLogo } from './components/SafarLogo';
import { Language, Destination } from './types';
import { i18n } from './lib/i18n';
import { api, setUnauthorizedHandler } from './lib/api';

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [lang, setLang] = useState<Language>('en');
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [isAccountModalOpen, setIsAccountModalOpen] = useState<boolean>(false);
  const [legalTab, setLegalTab] = useState<'privacy' | 'terms' | 'safety' | null>(null);
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [authChecking, setAuthChecking] = useState<boolean>(true);

  // Pre-fill states for inter-module navigation
  const [planOrigin, setPlanOrigin] = useState<string>('Amravati');
  const [planDest, setPlanDest] = useState<string>('Chikhaldara');
  const [planVehicle, setPlanVehicle] = useState<string>('Royal Enfield Himalayan 450');

  const handleLogout = useCallback(() => {
    localStorage.removeItem('safar_token');
    localStorage.removeItem('safar_user');
    setCurrentUser(null);
    setIsAccountModalOpen(false);
    setCurrentTab('home');
  }, []);

  // Verify encrypted session token against backend before unlocking the app
  useEffect(() => {
    setUnauthorizedHandler(handleLogout);

    const verifySession = async () => {
      const token = localStorage.getItem('safar_token');
      if (!token) {
        setAuthChecking(false);
        return;
      }
      try {
        const verifiedUser = await api.getMe();
        setCurrentUser(verifiedUser);
      } catch {
        localStorage.removeItem('safar_token');
        localStorage.removeItem('safar_user');
        setCurrentUser(null);
      } finally {
        setAuthChecking(false);
      }
    };

    verifySession();
  }, [handleLogout]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handlePlanTrip = (origin: string, dest: string, vehicle: string) => {
    setPlanOrigin(origin);
    setPlanDest(dest);
    setPlanVehicle(vehicle);
    setCurrentTab('plan');
  };

  const handleSelectDestination = (dest: Destination) => {
    setPlanOrigin('Amravati');
    setPlanDest(dest.name.split(' ')[0]);
    setCurrentTab('plan');
  };

  // Show clean branded loader while verifying session token
  if (authChecking) {
    return (
      <div className="min-h-screen bg-forest-950 text-ivory-100 flex flex-col items-center justify-center p-6 space-y-4">
        <SafarLogo size="lg" />
        <div className="text-center space-y-1">
          <p className="font-display font-extrabold text-2xl tracking-tight text-ivory-50">
            SAFAR <span className="font-devanagari text-terracotta-400">सफ़र</span>
          </p>
          <p className="text-xs text-sandstone-400 font-mono">
            Verifying encrypted session...
          </p>
        </div>
      </div>
    );
  }

  // FIRST-LAND LOGIN GATE: Users must sign in or create an account before accessing features
  if (!currentUser) {
    return (
      <AuthLandingPage
        onAuthenticated={(verifiedUser) => {
          setCurrentUser(verifiedUser);
          setCurrentTab('home');
        }}
      />
    );
  }

  const t = i18n[lang];
  const isAdmin = currentUser?.role === 'admin';

  return (
    <div className="min-h-screen bg-ivory-100 flex flex-col font-sans selection:bg-terracotta-500 selection:text-white">
      {/* Global Navigation Header */}
      <Navigation
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        lang={lang}
        setLang={setLang}
        isOnline={isOnline}
        onEmergencyClick={() => setCurrentTab('guardian')}
        onAccountClick={() => setIsAccountModalOpen(true)}
        userName={
          currentUser?.full_name
            ? currentUser.full_name.split(' ')[0]
            : currentUser?.email
            ? currentUser.email.split('@')[0]
            : undefined
        }
        isAdmin={isAdmin}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {currentTab === 'home' && (
          <HomeView
            onPlanTrip={handlePlanTrip}
            onExploreMood={() => setCurrentTab('explore')}
            onOpenDoctor={() => setCurrentTab('doctor')}
            onOpenGuardian={() => setCurrentTab('guardian')}
            onOpenSurpriseMe={() => setCurrentTab('explore')}
            lang={lang}
          />
        )}

        {currentTab === 'plan' && (
          <PlanView
            initialOrigin={planOrigin}
            initialDest={planDest}
            initialVehicle={planVehicle}
            lang={lang}
          />
        )}

        {currentTab === 'explore' && (
          <ExploreView
            onSelectDestination={handleSelectDestination}
            lang={lang}
          />
        )}

        {currentTab === 'assist' && <AssistView lang={lang} />}

        {currentTab === 'doctor' && (
          <DoctorView
            lang={lang}
            onCallMechanic={() => setCurrentTab('assist')}
          />
        )}

        {currentTab === 'guardian' && <GuardianView lang={lang} />}

        {currentTab === 'community' && <CommunityView lang={lang} />}

        {currentTab === 'garage' && <GarageView lang={lang} />}

        {currentTab === 'wallet' && <WalletView lang={lang} />}

        {currentTab === 'passport' && <PassportView lang={lang} />}

        {currentTab === 'admin' && isAdmin && <AdminView lang={lang} />}
      </main>

      {/* Editorial Footer */}
      <footer className="bg-forest-950 text-sandstone-300 border-t border-forest-800 py-12 px-4 sm:px-6 lg:px-8 mt-16 pb-24 lg:pb-12 text-xs">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center space-x-3 group">
              <SafarLogo size="md" />
              <div>
                <div className="flex items-baseline space-x-1.5 leading-none">
                  <span className="font-display font-extrabold text-2xl text-ivory-50 tracking-tight">
                    SAFAR
                  </span>
                  <span className="font-devanagari text-terracotta-400 text-lg font-bold">
                    सफ़र
                  </span>
                </div>
                <span className="font-editorial italic text-[11px] text-sandstone-400 block mt-0.5">
                  The Journey Is Yours
                </span>
              </div>
            </div>
            <p className="font-editorial italic text-sandstone-300 text-sm">
              "{t.tagline} {t.supporting}"
            </p>
            <p className="text-sandstone-400 text-[11px] leading-relaxed">
              Plan. Explore. Connect. Solve. Protect. Remember.
            </p>
          </div>

          <div className="space-y-2">
            <span className="font-bold uppercase tracking-wider text-ivory-100 block">Ecosystem</span>
            <ul className="space-y-1.5 text-sandstone-400">
              <li><button onClick={() => setCurrentTab('plan')} className="hover:text-white">Safar Plan & Fuel Calculator</button></li>
              <li><button onClick={() => setCurrentTab('assist')} className="hover:text-white">Safar Assist Highway Corridor</button></li>
              <li><button onClick={() => setCurrentTab('doctor')} className="hover:text-white">Safar Doctor (Offline Diagnostics)</button></li>
              <li><button onClick={() => setCurrentTab('guardian')} className="hover:text-white">Safar Guardian (Emergency 112)</button></li>
            </ul>
          </div>

          <div className="space-y-2">
            <span className="font-bold uppercase tracking-wider text-ivory-100 block">Community & Memories</span>
            <ul className="space-y-1.5 text-sandstone-400">
              <li><button onClick={() => setCurrentTab('community')} className="hover:text-white">Safar Tribe & Sunday Rides</button></li>
              <li><button onClick={() => setCurrentTab('passport')} className="hover:text-white">Travel Passport & Stamps</button></li>
              <li><button onClick={() => setCurrentTab('wallet')} className="hover:text-white">Safar Wallet & Expense Splits</button></li>
              <li><button onClick={() => setCurrentTab('garage')} className="hover:text-white">Personal Garage & Odometer Logs</button></li>
            </ul>
          </div>

          <div className="space-y-2">
            <span className="font-bold uppercase tracking-wider text-ivory-100 block">Safety & Integrity</span>
            <p className="text-sandstone-400 text-[11px] leading-relaxed">
              India Unified Emergency Reference: <strong>112</strong>. Automated external dispatch is configured in safe simulation mode until verified authority credentials are provided.
            </p>
            <div className="pt-2">
              <span className="bg-forest-900 border border-forest-700 px-2.5 py-1 rounded text-[11px] text-terracotta-400 font-bold block">
                Safar PWA v1.0.0 Commercial
              </span>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 mt-8 border-t border-forest-900 flex flex-col sm:flex-row justify-between items-center text-sandstone-500 text-[11px] gap-2">
          <span>© 2026 Safar Technologies India. All rights reserved. The journey is yours.</span>
          <div className="flex items-center space-x-4">
            <button onClick={() => setLegalTab('privacy')} className="hover:text-ivory-100">Privacy Policy</button>
            <button onClick={() => setLegalTab('terms')} className="hover:text-ivory-100">Terms of Use</button>
            <button onClick={() => setLegalTab('safety')} className="hover:text-ivory-100">112 Safety Notice</button>
          </div>
        </div>
      </footer>

      {/* Zero Data-Leak Hack-Proof Account Modal */}
      <AccountSecurityModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
        currentUser={currentUser}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
        }}
        onLogout={handleLogout}
      />

      <LegalPolicyModal
        isOpen={legalTab !== null}
        initialTab={legalTab || 'privacy'}
        onClose={() => setLegalTab(null)}
      />
    </div>
  );
};

export default App;

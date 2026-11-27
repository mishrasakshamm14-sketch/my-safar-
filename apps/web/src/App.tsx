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

  // User-driven active route state (starts EMPTY after login — zero hardcoded examples)
  const [planOrigin, setPlanOrigin] = useState<string>('');
  const [planDest, setPlanDest] = useState<string>('');
  const [planVehicle, setPlanVehicle] = useState<string>('');
  const [planMileage, setPlanMileage] = useState<number>(25);

  // Shared user garage vehicles synced across Home, Plan, Garage, and Guardian
  const [userVehicles, setUserVehicles] = useState<any[]>([]);

  const loadUserVehicles = useCallback(async () => {
    try {
      const list = await api.getGarage();
      if (Array.isArray(list)) {
        setUserVehicles(list);
      }
    } catch {
      setUserVehicles([]);
    }
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('safar_token');
    localStorage.removeItem('safar_user');
    setCurrentUser(null);
    setUserVehicles([]);
    setPlanOrigin('');
    setPlanDest('');
    setPlanVehicle('');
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
        await loadUserVehicles();
      } catch {
        localStorage.removeItem('safar_token');
        localStorage.removeItem('safar_user');
        setCurrentUser(null);
      } finally {
        setAuthChecking(false);
      }
    };

    verifySession();
  }, [handleLogout, loadUserVehicles]);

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

  const handleVehicleAdded = (newVehicle: any) => {
    setUserVehicles((prev) => [newVehicle, ...prev]);
    const label = newVehicle.nickname || `${newVehicle.make} ${newVehicle.model}`;
    setPlanVehicle(label);
    if (newVehicle.mileage_kmpl) {
      setPlanMileage(Number(newVehicle.mileage_kmpl));
    }
    // Also refresh from server for canonical IDs
    loadUserVehicles();
  };

  const handlePlanTrip = (origin: string, dest: string, vehicle: string, mileage?: number) => {
    setPlanOrigin(origin.trim());
    setPlanDest(dest.trim());
    setPlanVehicle(vehicle);
    if (mileage) setPlanMileage(mileage);
    setCurrentTab('plan');
  };

  const handleSelectDestination = (dest: Destination) => {
    setPlanDest(dest.name);
    setCurrentTab('plan');
  };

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

  if (!currentUser) {
    return (
      <AuthLandingPage
        onAuthenticated={async (verifiedUser) => {
          setCurrentUser(verifiedUser);
          setPlanOrigin('');
          setPlanDest('');
          await loadUserVehicles();
          setCurrentTab('home');
        }}
      />
    );
  }

  const t = i18n[lang];
  const isAdmin = currentUser?.role === 'admin';

  return (
    <div className="min-h-screen bg-ivory-100 flex flex-col font-sans selection:bg-terracotta-500 selection:text-white">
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

      <main className="flex-1">
        {currentTab === 'home' && (
          <HomeView
            onPlanTrip={handlePlanTrip}
            onExploreMood={() => setCurrentTab('explore')}
            onOpenDoctor={() => setCurrentTab('doctor')}
            onOpenGuardian={() => setCurrentTab('guardian')}
            onOpenSurpriseMe={() => setCurrentTab('explore')}
            userVehicles={userVehicles}
            onVehicleAdded={handleVehicleAdded}
            lang={lang}
          />
        )}

        {currentTab === 'plan' && (
          <PlanView
            initialOrigin={planOrigin}
            initialDest={planDest}
            initialVehicle={planVehicle}
            initialMileage={planMileage}
            userVehicles={userVehicles}
            onVehicleAdded={handleVehicleAdded}
            onRouteChange={(o, d) => {
              setPlanOrigin(o);
              setPlanDest(d);
            }}
            onOpenHighwayAssist={() => setCurrentTab('assist')}
            lang={lang}
          />
        )}

        {currentTab === 'explore' && (
          <ExploreView
            onSelectDestination={handleSelectDestination}
            lang={lang}
          />
        )}

        {currentTab === 'assist' && (
          <AssistView
            origin={planOrigin}
            destination={planDest}
            onUpdateRoute={(o, d) => {
              setPlanOrigin(o);
              setPlanDest(d);
            }}
            lang={lang}
          />
        )}

        {currentTab === 'doctor' && (
          <DoctorView
            lang={lang}
            onCallMechanic={() => setCurrentTab('assist')}
          />
        )}

        {currentTab === 'guardian' && (
          <GuardianView
            lang={lang}
            userVehicles={userVehicles}
            activeRouteLabel={planOrigin && planDest ? `${planOrigin} → ${planDest}` : ''}
          />
        )}

        {currentTab === 'community' && <CommunityView lang={lang} />}

        {currentTab === 'garage' && <GarageView lang={lang} />}

        {currentTab === 'wallet' && <WalletView lang={lang} />}

        {currentTab === 'passport' && <PassportView lang={lang} />}

        {currentTab === 'admin' && isAdmin && <AdminView lang={lang} />}
      </main>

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
              <li><button onClick={() => setCurrentTab('guardian')} className="hover:text-white">Safar Guardian (Vehicle Collision SOS)</button></li>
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
              India Emergency Numbers: <strong>112</strong> (Unified) · <strong>108</strong> (Ambulance) · <strong>100</strong> (Police). Connect your car or bike in Guardian for collision alerts.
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

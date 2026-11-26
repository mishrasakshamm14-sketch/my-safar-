import React from 'react';
import { 
  Compass, MapPin, Wrench, ShieldAlert, Users, 
  Car, Wallet, Award, Building2, Globe, Wifi, WifiOff, Lock, User 
} from 'lucide-react';
import { Language } from '../types';
import { i18n } from '../lib/i18n';
import { SafarLogo } from './SafarLogo';

interface NavProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  isOnline: boolean;
  onEmergencyClick: () => void;
  onAccountClick: () => void;
  userName?: string;
  isAdmin?: boolean;
}

export const Navigation: React.FC<NavProps> = ({
  currentTab,
  setCurrentTab,
  lang,
  setLang,
  isOnline,
  onEmergencyClick,
  onAccountClick,
  userName,
  isAdmin = false
}) => {
  const t = i18n[lang];

  const navItems = [
    { id: 'home', label: t.home, icon: Compass },
    { id: 'plan', label: t.plan, icon: MapPin },
    { id: 'explore', label: t.explore, icon: Globe },
    { id: 'assist', label: t.assist, icon: Building2 },
    { id: 'doctor', label: t.doctor, icon: Wrench },
    { id: 'guardian', label: t.guardian, icon: ShieldAlert },
    { id: 'community', label: t.tribe, icon: Users },
    { id: 'garage', label: t.garage, icon: Car },
    { id: 'wallet', label: t.wallet, icon: Wallet },
    { id: 'passport', label: t.passport, icon: Award }
  ];

  return (
    <header className="sticky top-0 z-50 bg-forest-900 border-b border-forest-800 text-ivory-100 shadow-md">
      {/* Top Notification / Connectivity Bar */}
      <div className="bg-forest-950 px-4 py-1 text-xs flex justify-between items-center border-b border-forest-800 text-sandstone-400">
        <div className="flex items-center space-x-3">
          <span className="font-semibold text-terracotta-400">SAFAR 2026</span>
          <span className="hidden sm:inline">|</span>
          <span className="hidden sm:inline text-ivory-100 font-editorial italic">{t.tagline}</span>
        </div>
        
        <div className="flex items-center space-x-4">
          {/* Online / Offline Status */}
          <div className="flex items-center space-x-1.5">
            {isOnline ? (
              <span className="flex items-center text-emerald-400 text-[11px]">
                <Wifi className="w-3.5 h-3.5 mr-1" />
                <span className="hidden sm:inline">Live Connected</span>
              </span>
            ) : (
              <span className="flex items-center text-amber-400 text-[11px]">
                <WifiOff className="w-3.5 h-3.5 mr-1" />
                <span>PWA Offline Mode</span>
              </span>
            )}
          </div>

          {/* Language Switcher */}
          <div className="flex items-center space-x-1 bg-forest-900 px-2 py-0.5 rounded border border-forest-700">
            <button
              onClick={() => setLang('en')}
              className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${lang === 'en' ? 'bg-terracotta-500 text-white' : 'text-sandstone-400 hover:text-white'}`}
            >
              EN
            </button>
            <button
              onClick={() => setLang('hi')}
              className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${lang === 'hi' ? 'bg-terracotta-500 text-white' : 'text-sandstone-400 hover:text-white'}`}
            >
              हिन्दी
            </button>
            <button
              onClick={() => setLang('mr')}
              className={`px-1.5 py-0.5 rounded text-[11px] font-bold ${lang === 'mr' ? 'bg-terracotta-500 text-white' : 'text-sandstone-400 hover:text-white'}`}
            >
              मराठी
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo — Handcrafted Indian Milestone Emblem */}
        <div 
          onClick={() => setCurrentTab('home')}
          className="flex items-center space-x-2.5 cursor-pointer group"
        >
          <SafarLogo size="md" />
          <div>
            <div className="flex items-baseline space-x-1.5 leading-none">
              <span className="font-display font-extrabold text-2xl tracking-tight text-ivory-100 group-hover:text-terracotta-400 transition-colors">
                SAFAR
              </span>
              <span className="font-devanagari text-terracotta-400 text-lg font-bold">
                सफ़र
              </span>
            </div>
            <p className="font-editorial italic text-[11px] text-sandstone-300 tracking-wide hidden sm:block mt-0.5">
              The Journey Is Yours
            </p>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden xl:flex items-center space-x-0.5 max-w-2xl overflow-x-auto no-scrollbar py-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`flex items-center space-x-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                  active 
                    ? 'bg-terracotta-500 text-white shadow-sm' 
                    : 'text-sandstone-300 hover:text-ivory-100 hover:bg-forest-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Medium Desktop / Tablet Fallback Navigation */}
        <nav className="hidden lg:flex xl:hidden items-center space-x-1">
          {navItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`flex items-center space-x-1 px-2 py-1.5 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                  active 
                    ? 'bg-terracotta-500 text-white shadow-sm' 
                    : 'text-sandstone-300 hover:text-ivory-100 hover:bg-forest-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Emergency SOS & Admin Actions */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {/* Account & Hack-Proof Security Status */}
          <button
            onClick={onAccountClick}
            className="flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold bg-forest-800 hover:bg-forest-750 text-ivory-100 border border-forest-700 hover:border-terracotta-500/80 transition-all shadow-sm"
            title="Safar Private & Hack-Proof Account"
          >
            <Lock className="w-3.5 h-3.5 text-sandstone-300" />
            <span className="hidden sm:inline font-mono text-[11px]">{userName ? userName : 'Sign In / Secure'}</span>
            <span className="sm:hidden font-mono text-[11px]">Account</span>
          </button>

          {isAdmin && (
            <button
              onClick={() => setCurrentTab('admin')}
              className={`hidden md:flex items-center space-x-1 px-2.5 py-1.5 rounded text-xs font-medium border ${
                currentTab === 'admin' 
                  ? 'bg-forest-800 text-sandstone-300 border-terracotta-500' 
                  : 'text-sandstone-400 border-forest-700 hover:text-white'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Admin</span>
            </button>
          )}

          {/* Prominent Emergency Action - Red only */}
          <button
            onClick={onEmergencyClick}
            className="flex items-center space-x-1.5 bg-emergency-500 hover:bg-emergency-600 text-white px-3.5 py-2 rounded-lg text-xs font-bold tracking-wider uppercase shadow-md hover:shadow-lg transition-all animate-pulse"
          >
            <ShieldAlert className="w-4 h-4" />
            <span>{t.sos_action}</span>
          </button>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-forest-950/95 backdrop-blur-md border-t border-forest-800 px-2 py-1.5 flex justify-around items-center">
        {navItems.slice(0, 6).map((item) => {
          const Icon = item.icon;
          const active = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`flex flex-col items-center py-1 px-2 rounded ${
                active ? 'text-terracotta-400 font-bold' : 'text-sandstone-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
};

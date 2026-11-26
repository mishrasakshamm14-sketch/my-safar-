import React, { useState } from 'react';
import { ShieldCheck, FileText, AlertTriangle, Lock } from 'lucide-react';

interface LegalPolicyModalProps {
  isOpen: boolean;
  initialTab?: 'privacy' | 'terms' | 'safety';
  onClose: () => void;
}

export const LegalPolicyModal: React.FC<LegalPolicyModalProps> = ({
  isOpen,
  initialTab = 'privacy',
  onClose,
}) => {
  const [tab, setTab] = useState<'privacy' | 'terms' | 'safety'>(initialTab);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-ivory-50 border border-sandstone-400 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 adventure-shadow relative max-h-[90vh] overflow-y-auto text-forest-900">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-slate-500 hover:text-forest-900 font-bold text-lg p-1"
          aria-label="Close legal modal"
        >
          ✕
        </button>

        <div className="flex items-center space-x-3 pb-3 border-b border-sandstone-300">
          <div className="w-10 h-10 rounded-xl bg-forest-900 text-terracotta-400 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-terracotta-600 uppercase tracking-widest block">
              SAFAR TRUST & COMPLIANCE
            </span>
            <h2 className="font-display font-extrabold text-2xl text-forest-900">
              Privacy, Terms & Road Safety Notice
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 bg-sandstone-200/70 p-1 rounded-xl">
          <button
            onClick={() => setTab('privacy')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 ${
              tab === 'privacy' ? 'bg-forest-900 text-white' : 'text-slate-700 hover:text-forest-900'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Privacy Policy</span>
          </button>
          <button
            onClick={() => setTab('terms')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 ${
              tab === 'terms' ? 'bg-forest-900 text-white' : 'text-slate-700 hover:text-forest-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Terms of Use</span>
          </button>
          <button
            onClick={() => setTab('safety')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 ${
              tab === 'safety' ? 'bg-terracotta-500 text-white' : 'text-slate-700 hover:text-forest-900'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>112 Safety Notice</span>
          </button>
        </div>

        {tab === 'privacy' && (
          <div className="space-y-3 text-xs leading-relaxed text-slate-700">
            <h3 className="font-bold text-sm text-forest-900">Your Personal Data Belongs Only to You</h3>
            <p>
              Safar collects only the minimum details needed to operate your private road travel account: your name, email address, home city, optional phone/bio, custom vehicles, saved trips, expenses, and emergency contacts.
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Zero Password Exposure:</strong> Passwords are salted and hashed with Bcrypt (12 rounds). Password reset codes are stored only as 15-minute one-time HMAC-SHA256 hashes.</li>
              <li><strong>Strict User Isolation:</strong> Every private record (garage, wallet, journals, emergency contacts) is locked behind signed JWT tokens so no other user can view your data.</li>
              <li><strong>Zero Ad Trackers or Data Sales:</strong> We never sell your email, location, or travel history to advertisers or third-party data brokers.</li>
              <li><strong>Right to Permanent Deletion:</strong> Under India DPDP & GDPR principles, you can permanently delete your account and all associated records anytime inside Account & Security settings.</li>
            </ul>
          </div>
        )}

        {tab === 'terms' && (
          <div className="space-y-3 text-xs leading-relaxed text-slate-700">
            <h3 className="font-bold text-sm text-forest-900">Fair Use & Travel Responsibility</h3>
            <p>
              By creating an account on Safar (सफ़र), you agree to use the platform responsibly for lawful road travel planning, vehicle awareness, and community riding.
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><strong>Estimated Costs & Distances:</strong> Fuel prices, toll estimates, and route calculations are helpful planning guides and may vary with local pump rates, traffic, and riding style.</li>
              <li><strong>Vehicle Diagnostics:</strong> Safar Doctor provides general educational troubleshooting. Always prioritize personal safety and consult a certified mechanic for brakes, steering, fuel leaks, or overheating.</li>
              <li><strong>Account Security:</strong> Keep your password and email recovery codes confidential. Never attempt automated scraping, brute-force logins, or unauthorized access.</li>
            </ul>
          </div>
        )}

        {tab === 'safety' && (
          <div className="space-y-3 text-xs leading-relaxed text-slate-700">
            <div className="p-4 bg-rose-50 border border-rose-300 rounded-2xl text-rose-950">
              <strong className="block mb-1">Important India Emergency Reference: Dial 112</strong>
              Safar Guardian helps organize your emergency contacts and simulate impact-alert workflows. Automated external dispatch to official police/ambulance authorities operates in Safe Simulation Mode unless formally integrated with licensed government ERSS services. In any real roadside emergency, immediately dial <strong>112</strong> (India Unified Emergency) or <strong>108</strong> (Ambulance).
            </div>
            <p>
              Never interact with your phone while riding or driving. Pull safely off the highway shoulder before checking maps, diagnostics, or expenses.
            </p>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button
            onClick={onClose}
            className="bg-forest-900 hover:bg-forest-800 text-ivory-100 font-bold py-2 px-5 rounded-xl text-xs uppercase tracking-wider"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
};

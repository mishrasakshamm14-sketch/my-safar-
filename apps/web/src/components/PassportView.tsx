import React, { useState, useEffect } from 'react';
import { 
  Award, BookOpen, Compass, MapPin, Calendar, 
  Heart, Plus, Share2 
} from 'lucide-react';
import { Language } from '../types';
import { api } from '../lib/api';
import { i18n } from '../lib/i18n';

interface PassportProps {
  lang: Language;
}

export const PassportView: React.FC<PassportProps> = ({ lang }) => {
  const t = i18n[lang];
  const [passportData, setPassportData] = useState<any | null>(null);
  const [journals, setJournals] = useState<any[]>([]);
  const [stories, setStories] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'passport' | 'journals' | 'stories'>('passport');
  const [showJournalModal, setShowJournalModal] = useState(false);

  // New Journal state
  const [jTitle, setJTitle] = useState('Melghat Monsoon Ride');
  const [jRoute, setJRoute] = useState('Amravati - Chikhaldara');
  const [jNotes, setJNotes] = useState('Rode through misty teak forests. Visited Gawilghur fort bastion.');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const p = await api.getPassport();
      setPassportData(p);
      const j = await api.getJournals();
      setJournals(j);
      const s = await api.getRoadStories();
      setStories(s);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createJournal({
        title: jTitle,
        route_summary: jRoute,
        notes: jNotes,
        total_km: 170.0,
        actual_expense_inr: 1670.0
      });
      setShowJournalModal(false);
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-sandstone-300 gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-forest-900 tracking-tight">
            SAFAR PASSPORT & TRAVEL MEMORIES
          </h1>
          <p className="text-xs text-slate-700 font-sans mt-1">
            Digital expedition stamps, personal adventure journals, and authentic road stories from across India.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('passport')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider ${
              activeTab === 'passport' ? 'bg-forest-900 text-white' : 'bg-white text-forest-900 border border-sandstone-300'
            }`}
          >
            Digital Passport
          </button>
          <button
            onClick={() => setActiveTab('journals')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider ${
              activeTab === 'journals' ? 'bg-forest-900 text-white' : 'bg-white text-forest-900 border border-sandstone-300'
            }`}
          >
            Journals
          </button>
          <button
            onClick={() => setActiveTab('stories')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider ${
              activeTab === 'stories' ? 'bg-forest-900 text-white' : 'bg-white text-forest-900 border border-sandstone-300'
            }`}
          >
            Road Stories
          </button>
        </div>
      </div>

      {/* Tab 1: Digital Passport & Badges */}
      {activeTab === 'passport' && passportData && (
        <div className="space-y-8">
          {/* Passport Banner */}
          <div className="bg-forest-900 text-ivory-100 rounded-2xl p-6 sm:p-8 border border-sandstone-400/30 flex flex-col sm:flex-row items-center justify-between gap-6 adventure-shadow">
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-terracotta-400">
                Official Safar Passport
              </span>
              <h2 className="font-display font-extrabold text-3xl text-ivory-50">
                Arjun Roy • {passportData.travel_rank}
              </h2>
              <div className="flex flex-wrap gap-4 text-xs text-sandstone-300 pt-1">
                <span>Total Recorded Distance: <strong className="text-ivory-100 font-mono">14,850 km</strong></span>
                <span>Expedition Stamps: <strong className="text-ivory-100 font-mono">{passportData.total_stamps} Collected</strong></span>
                <span>States Visited: <strong className="text-ivory-100">Maharashtra, Goa, Ladakh</strong></span>
              </div>
            </div>

            <div className="w-20 h-20 rounded-full border-4 border-sandstone-400 flex items-center justify-center p-2 text-center text-[10px] font-bold text-sandstone-300 uppercase tracking-tighter bg-forest-950">
              EXPLORER VERIFIED
            </div>
          </div>

          {/* Expedition Stamps Grid */}
          <div>
            <h3 className="font-display font-bold text-xl text-forest-900 uppercase mb-4">
              Commemorative Expedition Stamps
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {passportData.stamps.map((st: any) => (
                <div
                  key={st.id}
                  className="bg-ivory-50 border-2 border-dashed border-sandstone-400 rounded-2xl p-5 adventure-shadow text-center space-y-3 relative overflow-hidden"
                >
                  <div className="w-16 h-16 rounded-full bg-forest-900 border-2 border-sandstone-300 mx-auto flex items-center justify-center text-terracotta-400">
                    <Compass className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-display font-extrabold text-xl text-forest-900">
                      {st.destination_name}
                    </h4>
                    <span className="font-mono text-xs text-terracotta-600 font-bold block">
                      {st.stamp_code}
                    </span>
                    <span className="text-xs text-slate-500 block mt-1">
                      Visited on {st.date_visited} • {st.distance_logged_km} km logged
                    </span>
                  </div>
                  <div className="inline-block bg-sandstone-200/80 text-forest-900 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                    {st.badge_title}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Adventure Journals */}
      {activeTab === 'journals' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-display font-bold text-xl text-forest-900 uppercase">
              Personal Adventure Journal Timeline
            </h3>
            <button
              onClick={() => setShowJournalModal(true)}
              className="bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold px-4 py-2 rounded-xl text-xs uppercase tracking-wider"
            >
              + New Journal Entry
            </button>
          </div>

          <div className="space-y-4">
            {journals.map((j) => (
              <div key={j.id} className="bg-white border border-sandstone-300 rounded-2xl p-6 adventure-shadow space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-terracotta-600">
                      {j.route_summary}
                    </span>
                    <h4 className="font-display font-bold text-2xl text-forest-900 mt-0.5">
                      {j.title}
                    </h4>
                  </div>
                  <span className="text-xs text-slate-500">{j.entry_date}</span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed font-sans">
                  {j.notes}
                </p>

                <div className="flex flex-wrap gap-4 text-xs text-slate-600 pt-2 border-t border-sandstone-200">
                  <span>Logged: <strong>{j.total_km} km</strong></span>
                  <span>Trip Cost: <strong>₹{j.actual_expense_inr}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Editorial Road Stories */}
      {activeTab === 'stories' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {stories.map((s) => (
              <div key={s.id} className="bg-white border border-sandstone-300 rounded-2xl overflow-hidden adventure-shadow adventure-card-hover">
                <div className="h-64 bg-forest-900 relative">
                  <img src={s.cover_image_url} alt={s.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-ivory-100">
                    <span className="text-[11px] font-bold text-terracotta-400 uppercase tracking-widest block">
                      {s.region}
                    </span>
                    <h4 className="font-display font-extrabold text-2xl leading-tight mt-1 text-ivory-50">
                      {s.title}
                    </h4>
                  </div>
                </div>

                <div className="p-6 space-y-3">
                  <p className="font-editorial italic text-sm text-terracotta-600">
                    "{s.tagline}"
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed line-clamp-4 font-sans whitespace-pre-line">
                    {s.content}
                  </p>
                  <div className="flex justify-between items-center text-xs text-slate-500 pt-3 border-t border-sandstone-200">
                    <span>By <strong>{s.author_name}</strong> • {s.read_time_mins} min read</span>
                    <span className="flex items-center text-terracotta-600 font-bold">
                      <Heart className="w-3.5 h-3.5 mr-1 fill-current" /> {s.likes_count}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New Journal Modal */}
      {showJournalModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-sandstone-400 adventure-shadow animate-fadeIn">
            <div className="flex justify-between items-center pb-2 border-b border-sandstone-200">
              <h3 className="font-display font-extrabold text-xl text-forest-900 uppercase">
                New Adventure Journal Entry
              </h3>
              <button onClick={() => setShowJournalModal(false)} className="text-slate-400 font-bold">✕</button>
            </div>

            <form onSubmit={handleCreateJournal} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-forest-900 mb-1">Journey Title</label>
                <input
                  type="text"
                  value={jTitle}
                  onChange={(e) => setJTitle(e.target.value)}
                  className="w-full bg-ivory-50 border border-sandstone-300 rounded-xl px-3 py-2 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-forest-900 mb-1">Route Summary</label>
                <input
                  type="text"
                  value={jRoute}
                  onChange={(e) => setJRoute(e.target.value)}
                  className="w-full bg-ivory-50 border border-sandstone-300 rounded-xl px-3 py-2 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-forest-900 mb-1">Journal Notes</label>
                <textarea
                  rows={4}
                  value={jNotes}
                  onChange={(e) => setJNotes(e.target.value)}
                  className="w-full bg-ivory-50 border border-sandstone-300 rounded-xl px-3 py-2 font-medium"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold py-2.5 rounded-xl uppercase tracking-wider text-xs"
                >
                  Save Journal Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

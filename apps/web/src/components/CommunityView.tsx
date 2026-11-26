import React, { useState, useEffect } from 'react';
import { 
  Users, MapPin, Calendar, Clock, DollarSign, 
  Send, Sparkles, Check, MessageSquare, Plus 
} from 'lucide-react';
import { CommunityRide, Language } from '../types';
import { api } from '../lib/api';
import { i18n } from '../lib/i18n';

interface CommunityProps {
  lang: Language;
}

export const CommunityView: React.FC<CommunityProps> = ({ lang }) => {
  const t = i18n[lang];
  const [rides, setRides] = useState<CommunityRide[]>([]);
  const [selectedRide, setSelectedRide] = useState<any | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [joinedSuccess, setJoinedSuccess] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // New Ride form state
  const [newTitle, setNewTitle] = useState('Weekend Ghats Breakfast Ride');
  const [newStart, setNewStart] = useState('Amravati');
  const [newDest, setNewDest] = useState('Chikhaldara');
  const [newPace, setNewPace] = useState('Relaxed & Safe');

  useEffect(() => {
    loadRides();
  }, []);

  const loadRides = async () => {
    try {
      const res = await api.getRides();
      setRides(res);
      if (res && res.length > 0) {
        selectRide(res[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const selectRide = async (rideId: number) => {
    try {
      const details = await api.getRideDetails(rideId);
      setSelectedRide(details);
      const msgs = await api.getRideMessages(rideId);
      setMessages(msgs);
    } catch (err) {
      console.error(err);
    }
  };

  const handleJoinRide = async () => {
    if (!selectedRide) return;
    try {
      await api.joinRide(selectedRide.ride.id);
      setJoinedSuccess(true);
      selectRide(selectedRide.ride.id);
      setTimeout(() => setJoinedSuccess(false), 4000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedRide) return;
    try {
      await api.sendRideMessage(selectedRide.ride.id, newMessage);
      setNewMessage('');
      const msgs = await api.getRideMessages(selectedRide.ride.id);
      setMessages(msgs);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateRide = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createRide({
        title: newTitle,
        description: `Explore ${newDest} starting from ${newStart} at a ${newPace} pace.`,
        start_city: newStart,
        destination_name: newDest,
        meeting_point: `${newStart} Bypass Circle`,
        total_distance_km: 170.0,
        expected_duration_hours: 6.0,
        riding_pace: newPace
      });
      setShowCreateModal(false);
      loadRides();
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
            SAFAR TRIBE — TRAVELLER COMMUNITY
          </h1>
          <p className="text-xs text-slate-700 font-sans mt-1">
            Connect with verified road travellers, discover upcoming Sunday rides, and join group expeditions with compatibility matching.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center space-x-2 bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider shadow transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Host a Ride</span>
        </button>
      </div>

      {/* Main Grid: Ride Listings on Left, Active Ride Detail & Chat on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Ride Cards */}
        <div className="space-y-4">
          <h3 className="font-display font-bold text-xl text-forest-900 uppercase">
            Upcoming Community Rides
          </h3>

          {rides.map((r) => {
            const isSelected = selectedRide && selectedRide.ride && selectedRide.ride.id === r.id;
            return (
              <div
                key={r.id}
                onClick={() => selectRide(r.id)}
                className={`p-5 rounded-2xl border cursor-pointer transition-all ${
                  isSelected 
                    ? 'bg-ivory-50 border-terracotta-500 shadow-md ring-2 ring-terracotta-500/20' 
                    : 'bg-white border-sandstone-300 hover:border-sandstone-400'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-terracotta-500 text-white">
                    {r.ride_type}
                  </span>
                  <span className="text-xs text-slate-500 font-semibold">
                    {r.current_riders_count} / {r.max_riders} Riders
                  </span>
                </div>

                <h4 className="font-display font-bold text-lg text-forest-900 mb-1">
                  {r.title}
                </h4>
                <p className="text-xs text-slate-700 flex items-center mb-2">
                  <MapPin className="w-3.5 h-3.5 mr-1 text-terracotta-500 flex-shrink-0" />
                  <span>{r.start_city} → {r.destination_name} ({r.total_distance_km} km)</span>
                </p>

                <div className="text-[11px] text-slate-600 flex justify-between pt-2 border-t border-sandstone-200">
                  <span>Pace: <strong>{r.riding_pace}</strong></span>
                  <span>Est. Budget: <strong>₹{r.estimated_budget_per_rider}</strong></span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column: Selected Ride Details & Live Discussion Chat */}
        {selectedRide && selectedRide.ride && (
          <div className="lg:col-span-2 space-y-6">
            {/* Ride Overview Card */}
            <div className="bg-white border border-sandstone-300 rounded-2xl p-6 adventure-shadow space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-sandstone-200 gap-3">
                <div>
                  <h3 className="font-display font-extrabold text-2xl text-forest-900">
                    {selectedRide.ride.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">
                    Meeting Point: <strong>{selectedRide.ride.meeting_point}</strong>
                  </p>
                </div>

                <button
                  onClick={handleJoinRide}
                  disabled={selectedRide.is_joined}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider shadow transition-all ${
                    selectedRide.is_joined
                      ? 'bg-emerald-600 text-white cursor-default'
                      : 'bg-terracotta-500 hover:bg-terracotta-600 text-white'
                  }`}
                >
                  {selectedRide.is_joined ? '✓ Joined Ride' : 'Join This Ride'}
                </button>
              </div>

              {joinedSuccess && (
                <div className="bg-emerald-50 border border-emerald-300 p-3 rounded-xl text-xs text-emerald-800 font-bold">
                  ✓ Successfully joined community ride! Group chat enabled below.
                </div>
              )}

              {/* Compatibility Match Explainer (Algorithm requirement) */}
              {selectedRide.compatibility && (
                <div className="bg-ivory-50 border border-sandstone-300 p-4 rounded-xl space-y-2">
                  <div className="flex items-center space-x-2 text-forest-900 font-bold text-xs uppercase">
                    <Sparkles className="w-4 h-4 text-terracotta-500" />
                    <span>Explainable Compatibility: {selectedRide.compatibility.compatibility_level} ({selectedRide.compatibility.compatibility_score}%)</span>
                  </div>
                  <ul className="text-xs text-slate-700 space-y-1">
                    {selectedRide.compatibility.positive_factors.map((f: string, i: number) => (
                      <li key={i} className="flex items-start">
                        <span className="text-terracotta-500 mr-1.5">•</span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Riders List */}
              <div>
                <span className="text-xs font-bold text-forest-900 uppercase tracking-wider block mb-2">
                  Confirmed Riders ({selectedRide.participants.length}):
                </span>
                <div className="flex flex-wrap gap-2">
                  {selectedRide.participants.map((p: any, i: number) => (
                    <div key={i} className="px-3 py-1.5 bg-sandstone-100 rounded-xl text-xs text-forest-900 border border-sandstone-200">
                      <strong>{p.name}</strong> ({p.vehicle}) {p.is_organizer && <span className="text-terracotta-600 font-bold">[Host]</span>}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Ride Discussion Chat (Scenario 10) */}
            <div className="bg-forest-950 text-ivory-100 rounded-2xl p-6 border border-forest-800 space-y-4">
              <div className="flex items-center space-x-2 pb-3 border-b border-forest-800 text-sandstone-300">
                <MessageSquare className="w-4 h-4 text-terracotta-400" />
                <h4 className="font-display font-bold text-lg uppercase text-ivory-50">
                  Ride Group Discussion & Coordination
                </h4>
              </div>

              {/* Message Feed */}
              <div className="h-64 overflow-y-auto space-y-3 pr-2">
                {messages.map((m: any, idx: number) => (
                  <div key={idx} className="bg-forest-900 p-3 rounded-xl border border-forest-800 text-xs space-y-1">
                    <div className="flex justify-between items-center text-terracotta-400 font-bold">
                      <span>{m.sender_name}</span>
                      <span className="text-[10px] text-sandstone-400">Verified Member</span>
                    </div>
                    <p className="text-ivory-100 leading-relaxed">{m.content}</p>
                  </div>
                ))}
              </div>

              {/* Message Input */}
              <form onSubmit={handleSendMessage} className="flex gap-2 pt-2 border-t border-forest-800">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Share a message or question with the group..."
                  className="flex-1 bg-forest-900 border border-forest-700 rounded-xl px-4 py-2.5 text-xs text-ivory-100 placeholder-sandstone-400 focus:outline-none focus:ring-2 focus:ring-terracotta-500 font-medium"
                />
                <button
                  type="submit"
                  className="bg-terracotta-500 hover:bg-terracotta-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center space-x-1"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Host a Ride Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-sandstone-400 adventure-shadow animate-fadeIn">
            <div className="flex justify-between items-center pb-2 border-b border-sandstone-200">
              <h3 className="font-display font-extrabold text-xl text-forest-900 uppercase">
                Host a Community Ride
              </h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 font-bold">✕</button>
            </div>

            <form onSubmit={handleCreateRide} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-forest-900 mb-1">Ride Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-ivory-50 border border-sandstone-300 rounded-xl px-3 py-2 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-forest-900 mb-1">Start City</label>
                  <input
                    type="text"
                    value={newStart}
                    onChange={(e) => setNewStart(e.target.value)}
                    className="w-full bg-ivory-50 border border-sandstone-300 rounded-xl px-3 py-2 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-forest-900 mb-1">Destination</label>
                  <input
                    type="text"
                    value={newDest}
                    onChange={(e) => setNewDest(e.target.value)}
                    className="w-full bg-ivory-50 border border-sandstone-300 rounded-xl px-3 py-2 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-forest-900 mb-1">Riding Pace</label>
                <select
                  value={newPace}
                  onChange={(e) => setNewPace(e.target.value)}
                  className="w-full bg-ivory-50 border border-sandstone-300 rounded-xl px-3 py-2 font-medium"
                >
                  <option value="Relaxed & Safe">Relaxed & Safe (45-65 km/h)</option>
                  <option value="Steady Highway Cruising">Steady Highway Cruising (70-90 km/h)</option>
                  <option value="Expedition Pace">Expedition Endurance Pace</option>
                </select>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold py-2.5 rounded-xl uppercase tracking-wider text-xs"
                >
                  Publish Ride to Safar Tribe
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

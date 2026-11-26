import React, { useState } from 'react';
import { 
  Wrench, AlertTriangle, ShieldCheck, Camera, CheckCircle2, 
  ArrowRight, Phone, RotateCcw, Volume2, ShieldAlert 
} from 'lucide-react';
import { RepairGuide, Language } from '../types';
import { api } from '../lib/api';
import { i18n } from '../lib/i18n';

interface DoctorProps {
  lang: Language;
  onCallMechanic?: () => void;
}

export const DoctorView: React.FC<DoctorProps> = ({ lang, onCallMechanic }) => {
  const t = i18n[lang];
  const [query, setQuery] = useState('My bike chain has come off');
  const [vehicleType, setVehicleType] = useState('Motorcycle');
  const [guide, setGuide] = useState<RepairGuide | null>(null);
  const [analysis, setAnalysis] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [guideMode, setGuideMode] = useState<'overview' | 'guideme'>('overview');
  const [photoUploaded, setPhotoUploaded] = useState<string | null>(null);
  const [photoAnalysisResult, setPhotoAnalysisResult] = useState<any | null>(null);

  const handleDiagnose = async (customQuery?: string) => {
    const q = customQuery || query;
    if (!q.trim()) return;
    setLoading(true);
    setPhotoAnalysisResult(null);
    try {
      const res = await api.diagnoseSymptom(q, vehicleType);
      setGuide(res.guide);
      setAnalysis(res.analysis);
      setActiveStepIndex(0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoCapture = async (filename: string) => {
    setPhotoUploaded(filename);
    try {
      const result = await api.analyzePhoto(filename, vehicleType);
      setPhotoAnalysisResult(result);
    } catch (err) {
      console.error(err);
    }
  };

  // Pre-configured real scenarios
  const commonSymptoms = [
    { label: 'Bike chain slipped', query: 'My bike chain has come off', cat: 'Motorcycle' },
    { label: 'Engine overheating', query: 'My car is overheating and radiator leaking', cat: 'Car' },
    { label: 'Tubeless tyre puncture', query: 'My tyre is punctured by a nail', cat: 'Motorcycle' },
    { label: 'Dead battery', query: 'My vehicle is not starting clicking sound', cat: 'All' },
    { label: 'Brake pedal spongy', query: 'My brake lever feels spongy and soft', cat: 'Motorcycle' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-sandstone-300 gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-forest-900 tracking-tight">
            SAFAR DOCTOR — OFFLINE VEHICLE ASSISTANT
          </h1>
          <p className="text-xs text-slate-700 font-sans mt-1">
            Natural-language breakdown diagnosis, beginner-friendly step-by-step guidance, and safety-first repair triage.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-bold bg-ivory-50 border border-sandstone-300 px-3 py-1.5 rounded-xl">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Deterministic Offline Engine Ready</span>
        </div>
      </div>

      {/* Natural Language Query Box */}
      <div className="bg-forest-900 text-ivory-100 p-6 rounded-2xl border border-sandstone-400/30 adventure-shadow space-y-4">
        <label className="block text-xs font-bold uppercase tracking-wider text-sandstone-300">
          Describe what is happening with your vehicle in plain words:
        </label>
        
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. My bike chain has come off, or engine is overheating..."
            className="flex-1 bg-forest-800 border border-forest-700 rounded-xl px-4 py-3 text-sm text-ivory-100 placeholder-sandstone-400 focus:outline-none focus:ring-2 focus:ring-terracotta-500 font-medium"
          />
          <button
            onClick={() => handleDiagnose()}
            disabled={loading}
            className="bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold px-6 py-3 rounded-xl text-xs uppercase tracking-wider transition-all disabled:opacity-50 whitespace-nowrap"
          >
            {loading ? 'Diagnosing...' : 'Diagnose Problem'}
          </button>
        </div>

        {/* Quick Symptom Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-2">
          <span className="text-[11px] text-sandstone-400 font-semibold mr-1">Quick Scenarios:</span>
          {commonSymptoms.map((s, i) => (
            <button
              key={i}
              onClick={() => {
                setQuery(s.query);
                setVehicleType(s.cat);
                handleDiagnose(s.query);
              }}
              className="text-[11px] bg-forest-800 hover:bg-forest-700 text-sandstone-200 border border-forest-700 px-3 py-1 rounded-lg font-medium transition-colors"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Diagnostic & Safety Triage Result */}
      {analysis && (
        <div className="space-y-6">
          {/* Safety Triage Card */}
          <div className={`p-5 rounded-2xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            analysis.safety_tier === 'RED'
              ? 'bg-rose-50 border-emergency-500 text-rose-950'
              : analysis.safety_tier === 'AMBER'
              ? 'bg-amber-50 border-amber-500 text-amber-950'
              : 'bg-emerald-50 border-emerald-500 text-emerald-950'
          }`}>
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <span className={`px-2.5 py-0.5 rounded text-xs font-black uppercase text-white ${
                  analysis.safety_tier === 'RED' ? 'bg-emergency-500' : analysis.safety_tier === 'AMBER' ? 'bg-amber-500' : 'bg-emerald-500'
                }`}>
                  SAFETY TIER: {analysis.safety_tier}
                </span>
                <span className="font-bold text-sm uppercase tracking-wide">
                  {analysis.action_header}
                </span>
              </div>
              <p className="text-xs font-semibold leading-relaxed">
                {analysis.critical_warning}
              </p>
            </div>

            {analysis.safety_tier === 'RED' && (
              <button
                onClick={onCallMechanic}
                className="bg-emergency-500 hover:bg-emergency-600 text-white font-bold px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider shadow whitespace-nowrap"
              >
                Call Safar Towing
              </button>
            )}
          </div>

          {/* Photographic Inspection Simulation Tool */}
          <div className="bg-white border border-sandstone-300 rounded-2xl p-5 adventure-shadow space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-sandstone-200 gap-2">
              <div className="flex items-center space-x-2">
                <Camera className="w-5 h-5 text-terracotta-500" />
                <h3 className="font-display font-bold text-lg text-forest-900 uppercase">
                  Vehicle Camera / Photograph Inspection
                </h3>
              </div>
              <span className="text-xs text-slate-500">
                Upload or capture area photograph to verify component alignment
              </span>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => handlePhotoCapture('rear_chain_sprocket.jpg')}
                className="bg-ivory-100 hover:bg-ivory-200 border border-sandstone-400/60 px-4 py-2 rounded-xl text-xs font-bold text-forest-900 transition-colors"
              >
                📸 Capture Chain / Sprocket Photo
              </button>
              <button
                onClick={() => handlePhotoCapture('tubeless_tyre_tread.jpg')}
                className="bg-ivory-100 hover:bg-ivory-200 border border-sandstone-400/60 px-4 py-2 rounded-xl text-xs font-bold text-forest-900 transition-colors"
              >
                📸 Capture Tyre Tread Photo
              </button>
            </div>

            {photoAnalysisResult && (
              <div className="bg-forest-950 text-ivory-100 p-4 rounded-xl border border-forest-800 space-y-2 text-xs">
                <div className="flex justify-between items-center text-terracotta-400 font-bold">
                  <span>Detected: {photoAnalysisResult.component_detected}</span>
                  <span>{photoAnalysisResult.safety_verdict}</span>
                </div>
                <p className="text-sandstone-300">{photoAnalysisResult.condition_observed}</p>
                <div className="bg-forest-900 p-2.5 rounded-lg border border-forest-800 text-emerald-400 font-medium">
                  {photoAnalysisResult.recommendation}
                </div>
              </div>
            )}
          </div>

          {/* Guide Me Mode Step-by-Step Interactive Workflow */}
          {guide && (
            <div className="bg-white border border-sandstone-300 rounded-2xl overflow-hidden adventure-shadow">
              {/* Guide Header */}
              <div className="p-6 bg-forest-900 text-ivory-100 border-b border-forest-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-terracotta-400">
                    Step-by-Step Beginner Procedure
                  </span>
                  <h3 className="font-display font-extrabold text-2xl text-ivory-50 tracking-tight">
                    {guide.title}
                  </h3>
                  <div className="flex flex-wrap gap-4 text-xs text-sandstone-300 mt-2">
                    <span>⏱ Est. Time: <strong className="text-ivory-100">{guide.estimated_time_mins} mins</strong></span>
                    <span>💰 Est. Cost: <strong className="text-ivory-100">{guide.estimated_cost_inr}</strong></span>
                    <span>🔧 Tools: <strong className="text-ivory-100">{guide.required_tools.join(', ')}</strong></span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setGuideMode('overview')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider ${
                      guideMode === 'overview' ? 'bg-terracotta-500 text-white' : 'bg-forest-800 text-sandstone-300'
                    }`}
                  >
                    All Steps
                  </button>
                  <button
                    onClick={() => setGuideMode('guideme')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider ${
                      guideMode === 'guideme' ? 'bg-terracotta-500 text-white' : 'bg-forest-800 text-sandstone-300'
                    }`}
                  >
                    Guide Me Mode
                  </button>
                </div>
              </div>

              {/* Guide Me Interactive Single-Step Mode */}
              {guideMode === 'guideme' ? (
                <div className="p-6 sm:p-8 space-y-6">
                  {guide.guide_steps[activeStepIndex] && (
                    <div className="space-y-4 max-w-2xl">
                      <div className="flex items-center space-x-3">
                        <span className="w-8 h-8 rounded-full bg-terracotta-500 text-white font-black flex items-center justify-center text-sm">
                          {activeStepIndex + 1}
                        </span>
                        <h4 className="font-display font-extrabold text-xl text-forest-900">
                          {guide.guide_steps[activeStepIndex].title}
                        </h4>
                      </div>

                      <p className="text-sm text-slate-800 font-sans leading-relaxed bg-ivory-50 p-4 rounded-xl border border-sandstone-200">
                        {guide.guide_steps[activeStepIndex].instruction}
                      </p>

                      {guide.guide_steps[activeStepIndex].warning && (
                        <div className="bg-amber-50 border-l-4 border-amber-500 p-3 rounded-r-xl text-xs text-amber-900 font-semibold">
                          ⚠️ {guide.guide_steps[activeStepIndex].warning}
                        </div>
                      )}

                      {/* Interactive Step Controls */}
                      <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-sandstone-200">
                        <button
                          onClick={() => setActiveStepIndex(Math.min(activeStepIndex + 1, guide.guide_steps.length - 1))}
                          className="bg-forest-900 hover:bg-forest-800 text-white font-bold px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider flex items-center space-x-2"
                        >
                          <span>Next Step</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => setActiveStepIndex(Math.max(activeStepIndex - 1, 0))}
                          disabled={activeStepIndex === 0}
                          className="bg-sandstone-200 hover:bg-sandstone-300 text-forest-900 font-bold px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider disabled:opacity-40"
                        >
                          Previous
                        </button>

                        <button
                          onClick={() => alert("Repeating step: " + guide.guide_steps[activeStepIndex].instruction)}
                          className="bg-ivory-100 hover:bg-ivory-200 text-slate-700 font-bold px-3 py-2.5 rounded-xl text-xs uppercase tracking-wider flex items-center space-x-1"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Voice Narration</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* All Steps Overview Mode */
                <div className="p-6 space-y-4">
                  {guide.guide_steps.map((st) => (
                    <div key={st.step} className="p-4 rounded-xl bg-ivory-50 border border-sandstone-200 space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className="w-6 h-6 rounded-full bg-forest-900 text-white text-xs font-bold flex items-center justify-center">
                          {st.step}
                        </span>
                        <h4 className="font-bold text-sm text-forest-900">
                          {st.title}
                        </h4>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed pl-8">
                        {st.instruction}
                      </p>
                      {st.warning && (
                        <p className="text-[11px] text-amber-800 pl-8 font-semibold">
                          ⚠️ {st.warning}
                        </p>
                      )}
                    </div>
                  ))}

                  {/* Verification Procedure & Mechanic cutoff */}
                  <div className="bg-sandstone-100/60 p-4 rounded-xl space-y-2 text-xs border border-sandstone-300">
                    <div className="font-bold text-forest-900">
                      Verification Procedure: <span className="font-normal">{guide.verification_procedure}</span>
                    </div>
                    <div className="font-bold text-rose-900">
                      When to Stop & Call Mechanic: <span className="font-normal">{guide.when_to_stop}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

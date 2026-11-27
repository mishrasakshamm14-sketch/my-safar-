import React, { useState, useRef } from 'react';
import {
  Wrench,
  ShieldCheck,
  Camera,
  ArrowRight,
  Volume2,
  Upload,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { RepairGuide, Language } from '../types';
import { api } from '../lib/api';

interface DoctorProps {
  lang: Language;
  onCallMechanic?: () => void;
}

export const DoctorView: React.FC<DoctorProps> = ({ onCallMechanic }) => {
  // Starts EMPTY — user enters their own real vehicle problem
  const [query, setQuery] = useState('');
  const [vehicleType, setVehicleType] = useState('Motorcycle');
  const [guide, setGuide] = useState<RepairGuide | null>(null);
  const [analysis, setAnalysis] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [guideMode, setGuideMode] = useState<'overview' | 'guideme'>('overview');

  // Real Photo Upload state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoNote, setPhotoNote] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoAnalysisResult, setPhotoAnalysisResult] = useState<any | null>(null);

  const handleDiagnose = async (customQuery?: string, customCat?: string) => {
    const q = (customQuery ?? query).trim();
    const cat = customCat || vehicleType;
    if (!q) {
      setErrorMsg('Please describe the vehicle problem you are facing first.');
      return;
    }
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await api.diagnoseSymptom(q, cat);
      setGuide(res.guide);
      setAnalysis(res.analysis);
      setActiveStepIndex(0);
    } catch (err) {
      console.error(err);
      setErrorMsg('Unable to reach diagnostic engine right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrorMsg('Please select a valid image file (JPG, PNG, or WEBP).');
      return;
    }
    setErrorMsg(null);
    setSelectedFile(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
    setPhotoAnalysisResult(null);
  };

  const handleAnalyzeUploadedPhoto = async () => {
    if (!selectedFile) {
      setErrorMsg('Please choose or capture a photo first.');
      return;
    }
    setErrorMsg(null);
    setUploadingPhoto(true);
    try {
      const result = await api.uploadBreakdownPhoto(selectedFile, vehicleType, photoNote || query);
      setPhotoAnalysisResult(result);
      // Automatically populate the full triage & step-by-step repair solution!
      if (result.analysis) setAnalysis(result.analysis);
      if (result.guide) {
        setGuide(result.guide);
        setActiveStepIndex(0);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || 'Photo analysis failed. Please try a smaller JPG/PNG image.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const speakStep = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 0.95;
      window.speechSynthesis.speak(utter);
    }
  };

  const commonProblems = [
    { label: 'Engine overheating', query: 'My engine is overheating and steam is coming out', cat: 'Car' },
    { label: 'Flat tyre / puncture', query: 'My tyre is punctured by a nail', cat: 'Motorcycle' },
    { label: 'Battery dead / won’t start', query: 'My vehicle is not starting and makes clicking sound', cat: 'All' },
    { label: 'Chain slipped / loose', query: 'My bike chain has come off the sprocket', cat: 'Motorcycle' },
    { label: 'Brakes spongy / weak', query: 'My brakes feel spongy and weak', cat: 'Car' },
    { label: 'Clutch cable snapped', query: 'My clutch cable broke and gears won’t engage', cat: 'Motorcycle' },
    { label: 'Engine misfire / jerking', query: 'Engine is misfiring and jerking after rain', cat: 'Motorcycle' },
    { label: 'Oil leaking underneath', query: 'Engine oil is leaking under my vehicle', cat: 'Car' },
    { label: 'Headlight / fuse out', query: 'My headlight and horn stopped working suddenly', cat: 'All' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-sandstone-300 gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-forest-900 tracking-tight">
            SAFAR DOCTOR — OFFLINE VEHICLE DIAGNOSTICS & PHOTO ANALYSIS
          </h1>
          <p className="text-xs text-slate-700 font-sans mt-1">
            Describe any motorcycle, scooter, car, SUV, or EV problem — or upload a real photo — to get an immediate safety triage and step-by-step repair solution.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-bold bg-ivory-50 border border-sandstone-300 px-3 py-1.5 rounded-xl">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>16+ Offline Repair Guides Ready</span>
        </div>
      </div>

      {/* Main Problem Input & Real Photo Upload Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Text Symptom Diagnosis Box */}
        <div className="lg:col-span-2 bg-forest-900 text-ivory-100 p-6 rounded-2xl border border-sandstone-400/30 adventure-shadow space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-sandstone-300">
              What problem are you experiencing with your vehicle?
            </label>
            <select
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
              className="bg-forest-800 border border-forest-700 rounded-lg px-3 py-1.5 text-xs font-bold text-ivory-100"
            >
              <option value="Motorcycle">Motorcycle</option>
              <option value="Scooter">Scooter</option>
              <option value="Car">Car</option>
              <option value="SUV">SUV</option>
              <option value="EV">Electric Vehicle (EV)</option>
            </select>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleDiagnose();
            }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type your exact issue (e.g. battery not starting, brake spongy, clutch cable snapped, oil leak...)"
              className="flex-1 bg-forest-800 border border-forest-700 rounded-xl px-4 py-3 text-sm text-ivory-100 placeholder-sandstone-400 focus:outline-none focus:ring-2 focus:ring-terracotta-500 font-medium"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold px-6 py-3 rounded-xl text-xs uppercase tracking-wider transition-all disabled:opacity-50 whitespace-nowrap"
            >
              {loading ? 'Finding Solution...' : 'Get Solution'}
            </button>
          </form>

          {/* Quick Common Problem Chips */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-[11px] text-sandstone-400 font-semibold mr-1">Common Problems:</span>
            {commonProblems.map((s, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setQuery(s.query);
                  if (s.cat !== 'All') setVehicleType(s.cat);
                  handleDiagnose(s.query, s.cat === 'All' ? vehicleType : s.cat);
                }}
                className="text-[11px] bg-forest-800 hover:bg-forest-700 text-sandstone-200 border border-forest-700 px-3 py-1 rounded-lg font-medium transition-colors"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* REAL Photo Upload & Inspection Box */}
        <div className="bg-white border border-sandstone-300 rounded-2xl p-5 adventure-shadow space-y-3 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Camera className="w-5 h-5 text-terracotta-500" />
              <h3 className="font-display font-bold text-lg text-forest-900 uppercase">
                Upload Vehicle Photo
              </h3>
            </div>
            <p className="text-xs text-slate-600">
              Upload a real photo from your camera or gallery of the broken part, warning light, tyre, chain, or leak to get a tailored solution.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-2 border-dashed border-sandstone-400 hover:border-terracotta-500 bg-ivory-50 rounded-xl p-4 text-center transition-colors"
            >
              {photoPreviewUrl ? (
                <div className="space-y-2">
                  <img
                    src={photoPreviewUrl}
                    alt="Uploaded vehicle issue preview"
                    className="w-full h-32 object-cover rounded-lg border border-sandstone-300"
                  />
                  <span className="text-[11px] font-bold text-forest-900 block truncate">
                    {selectedFile?.name} (Click to change)
                  </span>
                </div>
              ) : (
                <div className="space-y-1.5 py-2">
                  <Upload className="w-6 h-6 text-terracotta-500 mx-auto" />
                  <span className="text-xs font-bold text-forest-900 block">
                    Choose Photo or Open Camera
                  </span>
                  <span className="text-[10px] text-slate-500">JPG, PNG, WEBP up to 5 MB</span>
                </div>
              )}
            </button>

            <input
              type="text"
              value={photoNote}
              onChange={(e) => setPhotoNote(e.target.value)}
              placeholder="Optional note (e.g. nail in tyre, oil leak, smoke)"
              className="w-full bg-ivory-50 border border-sandstone-300 rounded-xl px-3 py-2 text-xs text-forest-900"
            />
          </div>

          <button
            type="button"
            onClick={handleAnalyzeUploadedPhoto}
            disabled={!selectedFile || uploadingPhoto}
            className="w-full bg-forest-900 hover:bg-forest-800 text-ivory-100 font-bold py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider transition-all disabled:opacity-40"
          >
            {uploadingPhoto ? 'Analyzing Uploaded Photo...' : 'Analyze Photo & Show Solution'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-300 rounded-2xl text-xs font-bold text-rose-900 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Uploaded Photo Inspection Report */}
      {photoAnalysisResult && (
        <div className="bg-forest-950 text-ivory-100 p-5 rounded-2xl border border-terracotta-500/40 space-y-2 text-xs adventure-shadow">
          <div className="flex flex-wrap justify-between items-center gap-2 text-terracotta-400 font-bold">
            <span className="flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Photo Analyzed: {photoAnalysisResult.component_detected}</span>
            </span>
            <span className="bg-forest-800 px-2.5 py-0.5 rounded text-ivory-100">
              {photoAnalysisResult.safety_verdict}
            </span>
          </div>
          <p className="text-sandstone-300 leading-relaxed">{photoAnalysisResult.condition_observed}</p>
          <div className="bg-forest-900 p-3 rounded-xl border border-forest-800 text-emerald-400 font-semibold">
            Recommended Action: {photoAnalysisResult.recommendation}
          </div>
        </div>
      )}

      {/* Diagnostic & Step-by-Step Solution Result */}
      {analysis && (
        <div className="space-y-6">
          {/* Safety Triage Card */}
          <div
            className={`p-5 rounded-2xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              analysis.safety_tier === 'RED'
                ? 'bg-rose-50 border-emergency-500 text-rose-950'
                : analysis.safety_tier === 'AMBER'
                ? 'bg-amber-50 border-amber-500 text-amber-950'
                : 'bg-emerald-50 border-emerald-500 text-emerald-950'
            }`}
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded text-xs font-black uppercase text-white ${
                    analysis.safety_tier === 'RED'
                      ? 'bg-emergency-500'
                      : analysis.safety_tier === 'AMBER'
                      ? 'bg-amber-600'
                      : 'bg-emerald-600'
                  }`}
                >
                  SAFETY TIER: {analysis.safety_tier}
                </span>
                <span className="font-bold text-sm uppercase tracking-wide">{analysis.action_header}</span>
              </div>
              <p className="text-xs font-semibold leading-relaxed">{analysis.critical_warning}</p>
              <p className="text-xs opacity-90">{analysis.next_best_action}</p>
            </div>

            {onCallMechanic && (
              <button
                onClick={onCallMechanic}
                className="bg-forest-900 hover:bg-forest-800 text-white font-bold px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider shadow whitespace-nowrap"
              >
                Find Nearby Mechanic / Towing
              </button>
            )}
          </div>

          {/* Step-by-Step Repair Procedure */}
          {guide && (
            <div className="bg-white border border-sandstone-300 rounded-2xl overflow-hidden adventure-shadow">
              <div className="p-6 bg-forest-900 text-ivory-100 border-b border-forest-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-terracotta-400">
                    Matched Repair Solution ({guide.vehicle_category})
                  </span>
                  <h3 className="font-display font-extrabold text-2xl text-ivory-50 tracking-tight">
                    {guide.title}
                  </h3>
                  <div className="flex flex-wrap gap-4 text-xs text-sandstone-300 mt-2">
                    <span>
                      Est. Time: <strong className="text-ivory-100">{guide.estimated_time_mins} mins</strong>
                    </span>
                    <span>
                      Est. Cost: <strong className="text-ivory-100">{guide.estimated_cost_inr}</strong>
                    </span>
                    <span>
                      Tools: <strong className="text-ivory-100">{guide.required_tools.join(', ')}</strong>
                    </span>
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
                          Warning: {guide.guide_steps[activeStepIndex].warning}
                        </div>
                      )}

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
                          onClick={() =>
                            speakStep(
                              `Step ${activeStepIndex + 1}: ${guide.guide_steps[activeStepIndex].title}. ${guide.guide_steps[activeStepIndex].instruction}`
                            )
                          }
                          className="bg-ivory-100 hover:bg-ivory-200 text-slate-700 font-bold px-3 py-2.5 rounded-xl text-xs uppercase tracking-wider flex items-center space-x-1"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Read Aloud</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-6 space-y-4">
                  {guide.guide_steps.map((st) => (
                    <div key={st.step} className="p-4 rounded-xl bg-ivory-50 border border-sandstone-200 space-y-2">
                      <div className="flex items-center space-x-2.5">
                        <span className="w-6 h-6 rounded-full bg-forest-900 text-ivory-100 text-xs font-extrabold flex items-center justify-center">
                          {st.step}
                        </span>
                        <h4 className="font-bold text-sm text-forest-900">{st.title}</h4>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed pl-8">{st.instruction}</p>
                      {st.warning && (
                        <p className="text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5 ml-8">
                          Safety Note: {st.warning}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {!analysis && !photoAnalysisResult && (
        <div className="bg-white border border-dashed border-sandstone-400 rounded-3xl p-8 text-center space-y-2">
          <Wrench className="w-9 h-9 text-terracotta-500 mx-auto" />
          <h3 className="font-display font-bold text-xl text-forest-900">
            Ready to Diagnose Your Vehicle Issue
          </h3>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Type any symptom above (chain, puncture, overheating, dead battery, clutch, brake, misfire, oil leak, EV fault, fuse) or upload a real photo to get instant step-by-step roadside solutions.
          </p>
        </div>
      )}
    </div>
  );
};

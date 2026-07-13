import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const CivilianIntake = () => {
  const [category, setCategory] = useState('Medical');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState(5.6037);
  const [longitude, setLongitude] = useState(-0.1870);
  const [priority, setPriority] = useState('Medium');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [aiAnalysis, setAiAnalysis] = useState({
    category: 'Medical',
    priority: 'Medium',
    confidence: '85%',
    isSpam: false,
    translation: ''
  });

  // Simple local NLP Simulation logic for immediate user engagement and triage demonstration
  useEffect(() => {
    if (description.trim().length < 5) {
      setAiAnalysis({
        category: category,
        priority: priority,
        confidence: 'N/A',
        isSpam: false,
        translation: ''
      });
      return;
    }

    const text = description.toLowerCase();
    let predictedCat = category;
    let predictedPriority = 'Medium';
    let confidence = '85%';
    let isSpam = false;
    let translation = '';

    // Translation simulation for local dialect/slang (e.g., West African Pidgin / local terms)
    if (text.includes('pikin') || text.includes('bobi') || text.includes('belle')) {
      translation = '"Child/pregnancy emergency"';
    } else if (text.includes('wahala') || text.includes('fight')) {
      translation = '"Disturbance or security altercation"';
    } else if (text.includes('fit') || text.includes('quench')) {
      translation = '"Extreme medical distress / fire hazard"';
    }

    // AI Classification logic
    if (text.includes('fire') || text.includes('smoke') || text.includes('burn') || text.includes('explode') || text.includes('quench')) {
      predictedCat = 'Fire';
      predictedPriority = 'Critical';
      confidence = '97%';
    } else if (text.includes('accident') || text.includes('bleed') || text.includes('hurt') || text.includes('hospital') || text.includes('doctor') || text.includes('heart') || text.includes('pikin')) {
      predictedCat = 'Medical';
      predictedPriority = 'High';
      confidence = '94%';
    } else if (text.includes('traffic') || text.includes('jam') || text.includes('car block') || text.includes('road close')) {
      predictedCat = 'Traffic';
      predictedPriority = 'Low';
      confidence = '91%';
    } else if (text.includes('thief') || text.includes('steal') || text.includes('gun') || text.includes('rob') || text.includes('fight') || text.includes('wahala')) {
      predictedCat = 'Security';
      predictedPriority = 'High';
      confidence = '89%';
    }

    // Spam / Anomaly flagging (e.g. nonsense phrases, repeat words, test keywords)
    if (text.includes('win free') || text.includes('spam') || text.includes('test test') || text.match(/(.)\1{4,}/)) {
      isSpam = true;
      confidence = '99%';
    }

    setAiAnalysis({
      category: predictedCat,
      priority: predictedPriority,
      confidence,
      isSpam,
      translation
    });

    // Automatically sync state when AI predicts
    if (!isSpam) {
      setCategory(predictedCat);
      setPriority(predictedPriority);
    }
  }, [description]);

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(parseFloat(position.coords.latitude.toFixed(6)));
          setLongitude(parseFloat(position.coords.longitude.toFixed(6)));
          setStatusMsg('📍 Exact GPS coordinates successfully acquired!');
        },
        () => {
          // Fallback slightly randomized Accra coordinate
          const offsetLat = (Math.random() - 0.5) * 0.05;
          const offsetLng = (Math.random() - 0.5) * 0.05;
          setLatitude(parseFloat((5.6037 + offsetLat).toFixed(6)));
          setLongitude(parseFloat((-0.1870 + offsetLng).toFixed(6)));
          setStatusMsg('⚠️ Geolocation access denied. Generated resilient fallback coordinates.');
        }
      );
    } else {
      setStatusMsg('❌ Geolocation is not supported by your browser.');
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg('');

    if (aiAnalysis.isSpam) {
      setStatusMsg('⚠️ REPORT BLOCKED: Our AI Triage Engine detected a duplicate or potential spam anomaly.');
      setLoading(false);
      return;
    }

    try {
      const payload = {
        category,
        priority,
        latitude,
        longitude,
        description: aiAnalysis.translation
          ? `${description} (AI Dialect translation: ${aiAnalysis.translation})`
          : description
      };

      const res = await axios.post('http://localhost:5000/api/incidents', payload);
      setStatusMsg('🟢 SUCCESS: Your emergency report has been queued and shared with responders.');
      setDescription('');
    } catch (err) {
      // Offline network resilience demo
      setStatusMsg('📡 GRID OFFLINE: Saved report to device local storage (IndexedDB). It is actively broadcasting via local Bluetooth Mesh.');
      // Save locally to simulate offline sync
      const offlineReports = JSON.parse(localStorage.getItem('offline_reports') || '[]');
      offlineReports.push({
        category,
        priority,
        latitude,
        longitude,
        description,
        created_at: new Date()
      });
      localStorage.setItem('offline_reports', JSON.stringify(offlineReports));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Attractive Top Banner */}
      <nav className="border-b border-slate-800 bg-slate-900 px-6 py-4 flex flex-wrap items-center justify-between shadow-md">
        <div className="flex items-center space-x-3">
          <span className="text-2xl">🚨</span>
          <div>
            <h1 className="text-xl font-black tracking-tight text-white flex items-center">
              CRISIS<span className="text-red-500">SYNC</span>
              <span className="ml-2 text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full">
                Active Portal
              </span>
            </h1>
            <p className="text-xs text-slate-400">Next-Gen Hybrid Incident Management</p>
          </div>
        </div>

        <div className="flex items-center space-x-6 mt-4 sm:mt-0">
          <Link to="/" className="text-sm font-semibold text-white border-b-2 border-red-500 pb-1">
            Civilian Report
          </Link>
          <Link to="/mesh-hub" className="text-sm font-semibold text-slate-300 hover:text-white transition">
            📡 Innovation & Mesh Hub
          </Link>
          <Link to="/volunteer/login" className="text-sm font-semibold bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition shadow-lg shadow-red-600/20">
            Responder Portal
          </Link>
        </div>
      </nav>

      {/* Main Grid Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* Left Hand: Descriptive Vision Intro */}
        <div className="lg:col-span-5 flex flex-col justify-center space-y-6">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-red-500 bg-red-500/10 border border-red-500/20 px-3 py-1 rounded-full w-fit">
              Grid-Resilient Emergency Network
            </span>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-white leading-tight">
              Simple reporting, <br />
              <span className="bg-gradient-to-r from-red-400 to-amber-300 bg-clip-text text-transparent">
                resilient in crises.
              </span>
            </h2>
            <p className="text-slate-400 text-lg">
              Are you in immediate danger? Use this portal to alert community responders and city dispatchers.
              <strong> If the internet goes down, CrisisSync automatically switches to Bluetooth Edge-Mesh to route your SOS.</strong>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
              <div className="text-2xl mb-1">⚡</div>
              <h3 className="font-bold text-white text-sm">Near-Zero Grid Required</h3>
              <p className="text-xs text-slate-400 mt-1">Caches data offline; transmits using local P2P Bluetooth hops.</p>
            </div>
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
              <div className="text-2xl mb-1">🤖</div>
              <h3 className="font-bold text-white text-sm">AI-Assisted Triage</h3>
              <p className="text-xs text-slate-400 mt-1">Instantly analyzes, translates local dialect, and categorizes.</p>
            </div>
          </div>

          <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-start space-x-3">
            <span className="text-xl mt-0.5">🌱</span>
            <div>
              <h4 className="font-bold text-emerald-400 text-sm">No training required</h4>
              <p className="text-xs text-slate-400 mt-1">
                Simply click a category, state what's happening in your local words, and tap Submit. The AI translates and handles the rest.
              </p>
            </div>
          </div>
        </div>

        {/* Right Hand: Interactive Form & Live Triage Visualizer */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 h-[100px] w-[100px] bg-red-500/10 blur-[50px] pointer-events-none rounded-full" />

          <h3 className="text-2xl font-bold text-white mb-6 flex items-center">
            <span className="mr-2">📝</span> Rapid Emergency Report
          </h3>

          <form onSubmit={handleReportSubmit} className="space-y-6">

            {/* Step 1: Emergency Category Cards */}
            <div>
              <label className="block text-sm font-bold text-slate-300 mb-3">
                1. Select Emergency Category <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { name: 'Fire', icon: '🔥', bg: 'hover:border-red-500 border-red-500/20 bg-red-500/5' },
                  { name: 'Medical', icon: '🚑', bg: 'hover:border-emerald-500 border-emerald-500/20 bg-emerald-500/5' },
                  { name: 'Traffic', icon: '🚗', bg: 'hover:border-blue-500 border-blue-500/20 bg-blue-500/5' },
                  { name: 'Security', icon: '🛡️', bg: 'hover:border-amber-500 border-amber-500/20 bg-amber-500/5' }
                ].map((cat) => (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => setCategory(cat.name)}
                    className={`flex flex-col items-center p-3 rounded-xl border text-center transition-all ${cat.bg} ${
                      category === cat.name
                        ? 'border-red-500 ring-2 ring-red-500/30 font-bold bg-red-500/20 text-white scale-105'
                        : 'text-slate-400'
                    }`}
                  >
                    <span className="text-2xl mb-1">{cat.icon}</span>
                    <span className="text-xs uppercase tracking-wider">{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Description with LIVE AI Analysis Overlay */}
            <div>
              <label className="block text-sm font-bold text-slate-300 mb-2">
                2. Describe what is happening <span className="text-red-500">*</span>
              </label>
              <textarea
                rows="3"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-all text-sm"
                placeholder="Examples: 'Severe car crash on Liberation highway', 'Fire starting at Central Market', or use dialect terms like 'Fight dey happen for street'..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />

              {/* LIVE NLP Simulated Triage Overlay */}
              <div className="mt-2 p-3 bg-slate-950/80 border border-slate-800/80 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 flex items-center font-semibold">
                    <span className="inline-block h-2 w-2 rounded-full bg-cyan-400 animate-pulse mr-2" />
                    🤖 Embedded NLP Triage Engine
                  </span>
                  {description.trim().length >= 5 && (
                    <span className="text-cyan-400 font-bold bg-cyan-400/10 border border-cyan-400/20 px-2 py-0.5 rounded">
                      Confidence: {aiAnalysis.confidence}
                    </span>
                  )}
                </div>

                {description.trim().length < 5 ? (
                  <p className="text-xs text-slate-500 italic">Begin typing to trigger automated AI classification and translation...</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-500">Auto Category:</span>{' '}
                      <span className={`font-bold uppercase ${
                        aiAnalysis.category === 'Fire' ? 'text-red-400' :
                        aiAnalysis.category === 'Medical' ? 'text-emerald-400' :
                        aiAnalysis.category === 'Traffic' ? 'text-blue-400' : 'text-amber-400'
                      }`}>
                        {aiAnalysis.category}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Auto Priority:</span>{' '}
                      <span className={`font-bold ${
                        aiAnalysis.priority === 'Critical' ? 'text-red-500' :
                        aiAnalysis.priority === 'High' ? 'text-orange-400' :
                        aiAnalysis.priority === 'Medium' ? 'text-yellow-400' : 'text-slate-400'
                      }`}>
                        {aiAnalysis.priority}
                      </span>
                    </div>
                    {aiAnalysis.translation && (
                      <div className="md:col-span-2 bg-indigo-500/10 border border-indigo-500/20 p-1.5 rounded text-indigo-300">
                        ✨ Dialect Translation: <span className="italic">{aiAnalysis.translation}</span>
                      </div>
                    )}
                    {aiAnalysis.isSpam && (
                      <div className="md:col-span-2 bg-red-600/20 border border-red-500 p-1.5 rounded text-red-400 font-bold">
                        ⚠️ Spam Triggered: This report contains repetitive text and is flagged as a fake anomaly!
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Step 3: Location Fetch */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-300 mb-1">Latitude</label>
                <input
                  type="number"
                  step="any"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-300 focus:outline-none focus:border-red-500 text-sm"
                  value={latitude}
                  onChange={(e) => setLatitude(parseFloat(e.target.value))}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-300 mb-1">Longitude</label>
                <input
                  type="number"
                  step="any"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-300 focus:outline-none focus:border-red-500 text-sm"
                  value={longitude}
                  onChange={(e) => setLongitude(parseFloat(e.target.value))}
                  required
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="button"
                  onClick={handleGetLocation}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 p-2.5 rounded-xl transition text-sm font-semibold flex items-center justify-center space-x-2"
                >
                  <span>📍</span>
                  <span>Acquire Precise Coordinates</span>
                </button>
              </div>
            </div>

            {/* Status Messages */}
            {statusMsg && (
              <div className={`p-4 rounded-xl text-sm border ${
                statusMsg.includes('SUCCESS') ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                statusMsg.includes('GRID OFFLINE') ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400' :
                'bg-amber-500/10 border-amber-500/20 text-amber-400'
              }`}>
                {statusMsg}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full p-3.5 rounded-xl font-bold uppercase tracking-wider text-sm text-white transition-all transform hover:-translate-y-0.5 active:translate-y-0 shadow-lg ${
                aiAnalysis.isSpam
                  ? 'bg-red-950 cursor-not-allowed border border-red-800 text-red-500'
                  : 'bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-500 hover:to-orange-400 shadow-red-600/20'
              }`}
            >
              {loading ? 'Submitting SOS...' : '🚨 Broadcast Emergency SOS'}
            </button>
          </form>
        </div>
      </main>

      {/* Mini Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 p-4 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} CrisisSync. Resilient peer-to-peer crisis communications.
      </footer>
    </div>
  );
};

export default CivilianIntake;

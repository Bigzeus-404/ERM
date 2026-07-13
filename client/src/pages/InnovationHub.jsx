import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const InnovationHub = () => {
  // Simulator 1: Mesh Networking state
  const [gridOnline, setGridOnline] = useState(true);
  const [packetHopStep, setPacketHopStep] = useState(0);
  const [hopLogs, setHopLogs] = useState([]);

  // Simulator 2: AI Dialect Translation state
  const [dialectText, setDialectText] = useState('Pikin dey cough bad for house, fire de quench power');
  const [selectedDialect, setSelectedDialect] = useState('West African Pidgin');
  const [translationResult, setTranslationResult] = useState({
    translation: 'A child is coughing severely at home, power is out and fire hazard is imminent.',
    category: 'Medical / Fire',
    priority: 'Critical',
    spamFlag: 'Clean (High Confidence)'
  });

  // Simulator 3: Offline Database state
  const [localQueue, setLocalQueue] = useState([
    { id: 101, category: 'Medical', desc: 'Broken leg on roadside', status: 'Queued locally' },
    { id: 102, category: 'Fire', desc: 'Electrical sparks near tree', status: 'Queued locally' }
  ]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncLogs, setSyncLogs] = useState([]);

  // Simulator 1: Mesh Routing logic
  const handleSimulateMesh = () => {
    setPacketHopStep(1);
    setHopLogs(['[Initiated] Grid status: Offline. Primary cells un-reachable.', '[P2P] Alert converted to local Bluetooth advertising packet...']);

    setTimeout(() => {
      setPacketHopStep(2);
      setHopLogs(prev => [...prev, '[Hop 1] Discovered nearby Volunteer Node (Device ID: 0x8F2C) within 100 meters.', '[Hop 1] Transmitting secure encrypted packet via Bluetooth LE...']);
    }, 1500);

    setTimeout(() => {
      setPacketHopStep(3);
      setHopLogs(prev => [...prev, '[Hop 2] Volunteer device moved in range of HQ Satellite Gateway.', '[Hop 2] Decrypting and synchronization successful. Shared with dispatcher!']);
    }, 3000);
  };

  const handleResetMesh = () => {
    setPacketHopStep(0);
    setHopLogs([]);
  };

  // Simulator 2: Translation simulation logic
  const handleDialectChange = (text) => {
    setDialectText(text);
    const lower = text.toLowerCase();
    let trans = 'Standard english translation';
    let cat = 'Security';
    let pri = 'Medium';
    let spam = 'Clean (High Confidence)';

    if (lower.includes('pikin') || lower.includes('belle') || lower.includes('cough') || lower.includes('quench')) {
      trans = 'Child is extremely ill, and local power grids are offline.';
      cat = 'Medical';
      pri = 'High';
    } else if (lower.includes('wahala') || lower.includes('fight') || lower.includes('steal')) {
      trans = 'Altercation breaking out in public street, urgent security needed.';
      cat = 'Security';
      pri = 'High';
    } else if (lower.includes('fire') || lower.includes('smoke') || lower.includes('burn')) {
      trans = 'Severe fire spreading rapidly in residential structure.';
      cat = 'Fire';
      pri = 'Critical';
    } else if (lower.includes('car') || lower.includes('road') || lower.includes('jam')) {
      trans = 'Vehicular collision causing extreme traffic congestion.';
      cat = 'Traffic';
      pri = 'Low';
    }

    if (lower.includes('spam') || lower.includes('win free') || lower.includes('test test')) {
      spam = '🚨 Anomalous Noise Flagged (Spam Risk)';
      pri = 'N/A';
    }

    setTranslationResult({
      translation: trans,
      category: cat,
      priority: pri,
      spamFlag: spam
    });
  };

  // Simulator 3: Sync logic
  const handleSyncData = () => {
    if (localQueue.length === 0) return;
    setIsSyncing(true);
    setSyncLogs(['[Sync] Connecting to central PostgreSQL database...', '[Sync] Direct link established. Initializing secure sync...']);

    setTimeout(() => {
      setSyncLogs(prev => [...prev, '[Sync] Sending Item 101: Medical Incident (Synchronized)', '[Sync] Sending Item 102: Fire Incident (Synchronized)']);
    }, 1200);

    setTimeout(() => {
      setLocalQueue([]);
      setIsSyncing(false);
      setSyncLogs(prev => [...prev, '🟢 Sync Complete. Offline cache synchronized successfully. Local database cleared.']);
    }, 2500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900 px-6 py-4 flex flex-wrap items-center justify-between shadow-md">
        <div className="flex items-center space-x-3">
          <span className="text-2xl">🚨</span>
          <div>
            <h1 className="text-xl font-black tracking-tight text-white flex items-center">
              CRISIS<span className="text-red-500">SYNC</span>
              <span className="ml-2 text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/30 px-2 py-0.5 rounded-full">
                Tech Showcase
              </span>
            </h1>
            <p className="text-xs text-slate-400">Innovation Hub & Interactive Simulators</p>
          </div>
        </div>

        <div className="flex items-center space-x-6 mt-4 sm:mt-0">
          <Link to="/" className="text-sm font-semibold text-slate-300 hover:text-white transition">
            Civilian Report
          </Link>
          <Link to="/mesh-hub" className="text-sm font-semibold text-white border-b-2 border-red-500 pb-1">
            📡 Innovation & Mesh Hub
          </Link>
          <Link to="/volunteer/login" className="text-sm font-semibold bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition shadow-lg shadow-red-600/20">
            Responder Portal
          </Link>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-12">

        {/* Intro Hero Section */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-red-400 bg-red-400/10 border border-red-400/30 px-3 py-1 rounded-full">
            Core Solutions Simulator
          </span>
          <h2 className="text-4xl font-black text-white">How CrisisSync Solves Legacy Failures</h2>
          <p className="text-slate-400 text-sm sm:text-base">
            Legacy systems like Ushahidi, Everbridge, and Sahana fail when grids collapse and false data floods the network.
            CrisisSync integrates <strong>offline Bluetooth/Wi-Fi mesh routing, client-side caching, and local NLP translation</strong>
            to overcome these vulnerabilities. Try the active simulators below to see how our systems work.
          </p>
        </div>

        {/* Simulators Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* SIMULATOR 1: Edge Mesh Router */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-red-400 uppercase tracking-wider bg-red-400/10 border border-red-400/20 px-2.5 py-1 rounded">
                SIMULATOR 1: Bluetooth Mesh Routing
              </span>
              <h3 className="text-xl font-bold text-white mt-3 mb-2 flex items-center">
                <span>📡</span> <span className="ml-2">Zero-Grid Packet Hopping</span>
              </h3>
              <p className="text-xs text-slate-400 mb-6">
                Test how reports traverse the offline mesh using local device-to-device hops when the main cellular network is totally down.
              </p>

              {/* Graphical Mesh Simulation Map */}
              <div className="bg-slate-950 rounded-xl p-4 border border-slate-800 flex flex-col items-center relative overflow-hidden h-48 justify-center">

                {/* Node Icons and Lines */}
                <div className="flex items-center justify-around w-full relative z-10">

                  {/* Node A */}
                  <div className="flex flex-col items-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
                      packetHopStep >= 1 ? 'border-red-500 bg-red-500/20 scale-110 text-white animate-pulse' : 'border-slate-700 bg-slate-900 text-slate-500'
                    }`}>
                      📱
                    </div>
                    <span className="text-[10px] mt-1 font-semibold text-slate-400">Civilian</span>
                  </div>

                  {/* Hop line 1 */}
                  <div className="flex-1 h-0.5 bg-slate-800 relative mx-2">
                    {packetHopStep >= 2 && (
                      <div className="absolute top-0 left-0 h-full bg-red-500 animate-[ping_1.5s_infinite] w-full" />
                    )}
                  </div>

                  {/* Node B */}
                  <div className="flex flex-col items-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
                      packetHopStep >= 2 ? 'border-red-500 bg-red-500/20 scale-110 text-white animate-pulse' : 'border-slate-700 bg-slate-900 text-slate-500'
                    }`}>
                      🏍️
                    </div>
                    <span className="text-[10px] mt-1 font-semibold text-slate-400">Volunteer Hop</span>
                  </div>

                  {/* Hop line 2 */}
                  <div className="flex-1 h-0.5 bg-slate-800 relative mx-2">
                    {packetHopStep >= 3 && (
                      <div className="absolute top-0 left-0 h-full bg-red-500 animate-[ping_1.5s_infinite] w-full" />
                    )}
                  </div>

                  {/* Node C */}
                  <div className="flex flex-col items-center">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
                      packetHopStep >= 3 ? 'border-red-500 bg-red-500/20 scale-110 text-white animate-pulse' : 'border-slate-700 bg-slate-900 text-slate-500'
                    }`}>
                      🛰️
                    </div>
                    <span className="text-[10px] mt-1 font-semibold text-slate-400">HQ Satellite Gateway</span>
                  </div>

                </div>

                {/* Grid Status Alert */}
                <div className="absolute top-3 right-3 text-[10px] flex items-center space-x-1.5 bg-slate-900 border border-slate-800 rounded px-2 py-0.5">
                  <span className={`h-2 w-2 rounded-full ${gridOnline ? 'bg-emerald-500' : 'bg-red-500 animate-pulse'}`} />
                  <span className="text-slate-400 font-bold uppercase">{gridOnline ? 'Cellular Online' : 'Cellular Collapse'}</span>
                </div>
              </div>

              {/* Hop Action Logs */}
              <div className="mt-4 bg-slate-950 p-3 rounded-lg border border-slate-800 h-28 overflow-y-auto text-xs font-mono text-emerald-400 space-y-1">
                {hopLogs.length === 0 ? (
                  <span className="text-slate-500 italic">No packet active. Click 'Trigger Cellular Collapse' to simulate mesh routing.</span>
                ) : (
                  hopLogs.map((log, i) => <div key={i}>{log}</div>)
                )}
              </div>
            </div>

            <div className="mt-6 flex space-x-3">
              <button
                onClick={() => {
                  setGridOnline(false);
                  handleSimulateMesh();
                }}
                disabled={packetHopStep > 0}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold p-2.5 rounded-lg text-xs transition"
              >
                💥 Trigger Cellular Collapse
              </button>
              <button
                onClick={() => {
                  setGridOnline(true);
                  handleResetMesh();
                }}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 font-bold px-4 py-2.5 rounded-lg text-xs transition"
              >
                Reset Grid
              </button>
            </div>
          </div>

          {/* SIMULATOR 2: AI Triage & Dialect Translation */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider bg-indigo-400/10 border border-indigo-400/20 px-2.5 py-1 rounded">
                SIMULATOR 2: Local Dialect Triage Engine
              </span>
              <h3 className="text-xl font-bold text-white mt-3 mb-2 flex items-center">
                <span>🤖</span> <span className="ml-2">NLP Dialect & Slang Translation</span>
              </h3>
              <p className="text-xs text-slate-400 mb-6">
                Civilians state crises in local dialects. Our AI engine translates local terms to standard categories, priority levels, and strips spam.
              </p>

              {/* Dialect Selector and Textarea */}
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Target Region Slang / Dialect:</span>
                  <select
                    className="bg-slate-950 border border-slate-800 text-slate-200 px-2 py-1 rounded text-xs focus:outline-none"
                    value={selectedDialect}
                    onChange={(e) => setSelectedDialect(e.target.value)}
                  >
                    <option>West African Pidgin</option>
                    <option>East African Slang</option>
                    <option>Colloquial English / General</option>
                  </select>
                </div>

                <textarea
                  rows="2"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white placeholder-slate-500 focus:outline-none text-xs"
                  value={dialectText}
                  onChange={(e) => handleDialectChange(e.target.value)}
                />

                {/* Translation Display */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2 text-xs">
                  <div className="text-indigo-400 font-bold uppercase tracking-wider text-[10px]">AI Extracted Translation & Priority:</div>
                  <div className="text-white italic">"{translationResult.translation}"</div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-850">
                    <div>
                      <span className="text-slate-500">Category:</span>{' '}
                      <span className="font-bold text-white">{translationResult.category}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Priority:</span>{' '}
                      <span className="font-bold text-red-400">{translationResult.priority}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-500">Spam Check:</span>{' '}
                      <span className="font-bold text-emerald-400">{translationResult.spamFlag}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex space-x-2">
              <button
                onClick={() => handleDialectChange('Wahala dey for market place, dem dey steal motor-car! Spam test win free prize!')}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[11px] p-2 rounded-lg transition"
              >
                📝 Inject Dialect Alert
              </button>
              <button
                onClick={() => handleDialectChange('Win money free cash click here now spam offer!')}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[11px] p-2 rounded-lg transition"
              >
                ⚠️ Inject Spam Anomaly
              </button>
            </div>
          </div>

          {/* SIMULATOR 3: Client Cache and Sync */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col justify-between lg:col-span-2">
            <div>
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider bg-emerald-400/10 border border-emerald-400/20 px-2.5 py-1 rounded">
                SIMULATOR 3: Client Cache to Cloud Synchronizer
              </span>
              <h3 className="text-xl font-bold text-white mt-3 mb-2 flex items-center">
                <span>🔄</span> <span className="ml-2">Local SQLite/IndexedDB Offline Cache</span>
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                When internet connection fluctuates, reports are cached immediately inside the client's browser or device datastore. Once a network is found, they are synced back seamlessly.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Left side: local offline queue */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <h4 className="text-xs font-bold text-slate-300 mb-3 uppercase tracking-wider">Device Local Storage (IndexedDB)</h4>
                  {localQueue.length === 0 ? (
                    <div className="text-xs text-emerald-400 italic flex items-center h-20 justify-center">
                      🟢 All reports successfully synchronized! Queue is empty.
                    </div>
                  ) : (
                    <div className="space-y-2 h-20 overflow-y-auto">
                      {localQueue.map((item) => (
                        <div key={item.id} className="text-xs bg-slate-900 border border-slate-850 p-2 rounded flex justify-between items-center">
                          <div>
                            <span className="font-bold text-amber-400">[{item.category}]</span> <span className="text-slate-300">{item.desc}</span>
                          </div>
                          <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded">
                            {item.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Right side: sync status and logs */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <h4 className="text-xs font-bold text-slate-300 mb-3 uppercase tracking-wider">Cloud Database Sync Logs</h4>
                  <div className="h-20 overflow-y-auto font-mono text-[10px] text-cyan-400 space-y-1">
                    {syncLogs.length === 0 ? (
                      <span className="text-slate-500 italic">No sync in progress. Click 'Synchronize Database' to begin.</span>
                    ) : (
                      syncLogs.map((log, i) => <div key={i}>{log}</div>)
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800">
              <p className="text-xs text-slate-400 max-w-md">
                💡 **Dual-Mode SQL Fallback**: The backend utilizes a PostgreSQL layer that automatically falls back to a file-based mock datastore when disconnected.
              </p>
              <button
                onClick={handleSyncData}
                disabled={isSyncing || localQueue.length === 0}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold px-6 py-2.5 rounded-lg text-xs transition"
              >
                {isSyncing ? '🔄 Syncing with PostgreSQL...' : '🔄 Synchronize Database'}
              </button>
            </div>
          </div>

        </div>

        {/* Informational Cards (Tech Stack & Security) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-800">

          {/* Security Protocols Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md">
            <h4 className="text-lg font-bold text-white mb-3 flex items-center">
              <span>🔒</span> <span className="ml-2">Security & Privacy Protocols</span>
            </h4>
            <ul className="text-slate-400 text-xs space-y-2 list-disc pl-5">
              <li>
                <strong className="text-slate-200">End-to-End Encryption (AES-256)</strong>: All peer-to-peer mesh messages are encrypted before broadcast, protecting user data from interception.
              </li>
              <li>
                <strong className="text-slate-200">Automatic Metadata Stripping</strong>: Photo or audio reports have EXIF coordinates, time stamps, and device markers removed on entry to secure vulnerable populations.
              </li>
              <li>
                <strong className="text-slate-200">Geographic Coordinate Generalization</strong>: Approximates precise locations for public citizen boards, preventing user targeting.
              </li>
            </ul>
          </div>

          {/* Solution Comparison Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md">
            <h4 className="text-lg font-bold text-white mb-3 flex items-center">
              <span>💡</span> <span className="ml-2">Why CrisisSync Over legacy Platforms?</span>
            </h4>
            <ul className="text-slate-400 text-xs space-y-2 list-disc pl-5">
              <li>
                <strong className="text-slate-200">Ushahidi / Sahana Flaw</strong>: Severe data noise and false social media posts create bottlenecks. <span className="text-emerald-400">CrisisSync Solution: AI classification flags anomalies, matching reports with physical volunteer verification.</span>
              </li>
              <li>
                <strong className="text-slate-200">Everbridge Flaw</strong>: Totally grid-dependent, failing in major physical hurricanes/typhoons. <span className="text-emerald-400">CrisisSync Solution: Device-to-device Bluetooth routing with client-side databases.</span>
              </li>
            </ul>
          </div>

        </div>

      </main>

      <footer className="border-t border-slate-800 bg-slate-950 p-4 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} CrisisSync. Resilient peer-to-peer crisis communications.
      </footer>
    </div>
  );
};

export default InnovationHub;

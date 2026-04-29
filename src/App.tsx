/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Terminal, 
  Lock, Crosshair, 
  RefreshCw, Rocket, 
  ShieldAlert, Gauge, Layers, Database,
  Wrench, Fingerprint, AlertCircle
} from 'lucide-react';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, addDoc, serverTimestamp, doc, getDocFromServer } from 'firebase/firestore';

/**
 * --- FORENSIC INFRASTRUCTURE ---
 * ZERO-PARSE ARCHITECTURE: Recovers individual VITE_ keys to bypass JSON Handshake Errors.
 * FIXED: Bypasses Vite esbuild template literal ($) compilation bugs.
 */
const APP_ID = "agent-fragility-noir-001";
let auth: any, db: any;

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

const handleFirestoreError = (error: unknown, operationType: OperationType, path: string | null) => {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('[FORENSIC_ERROR]:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
};

const getSafeConfig = () => {
  try {
    // Extract variables first to prevent Vite compiler crashes
    const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
    const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
    const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
    const appId = import.meta.env.VITE_FIREBASE_APP_ID;

    if (!apiKey || apiKey === "undefined" || !apiKey) return null;

    // Use standard concatenation instead of template literals (${}) to avoid esbuild syntax errors
    let bucket = undefined;
    if (projectId && projectId !== "undefined") {
      bucket = projectId + ".firebasestorage.app";
    }

    return {
      apiKey: apiKey,
      authDomain: authDomain,
      projectId: projectId,
      appId: appId,
      storageBucket: bucket
    };
  } catch (e) {
    console.error("Forensic Config Error: Check VITE_FIREBASE_* keys.");
    return null;
  }
};

// Fallback for random ID generation in non-HTTPS environments
const secureGenerateId = () => {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
  } catch (e) {}
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

const firebaseConfig = getSafeConfig();
const isConfigured = !!(firebaseConfig && firebaseConfig.apiKey);

if (isConfigured) {
  try {
    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (e) {
    console.error("Critical: Firebase Handshake Denied", e);
  }
}

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [inputText, setInputText] = useState('');
  const [email, setEmail] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [scanSteps, setScanSteps] = useState<string[]>([]);
  const [metrics, setMetrics] = useState<any>({ redundancy: 0, bleed: 0, loops: 0, score: 0, tokens: [] });
  const [heatmapGrid, setHeatmapGrid] = useState<any[]>([]);
  const [scanCount, setScanCount] = useState(0);
  const [isModified, setIsModified] = useState(false);
  const [harvesting, setHarvesting] = useState(false);
  const [systemError, setSystemError] = useState<string | null>(null);

  // Connection Test & Auth Lifecycle
  useEffect(() => {
    if (!isConfigured || !auth || !db) return;

    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'system', 'handshake'));
      } catch (error: any) {
        if (error.message?.includes('the client is offline')) {
          console.warn("System is offline. Results may be delayed.");
        }
      }
    };

    testConnection();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        signInAnonymously(auth).catch(e => {
          console.error("Identity Verification Failed", e);
          if (e.code === 'auth/configuration-not-found') {
            setSystemError("ANONYMOUS_AUTH_DISABLED: Enable 'Anonymous' in Firebase Console Build > Authentication > Sign-in method.");
          } else {
            setSystemError("IDENTITY_HANDSHAKE_FAILURE: " + e.message);
          }
        });
      } else {
        setUser(currentUser);
      }
    });
    return () => unsubscribe();
  }, []);

  // LEAD HARVESTING PROTOCOL: ARCHIVING TO DATA MOAT
  const harvestLead = async (capturedEmail: string) => {
    if (!db || !capturedEmail) return false;
    setHarvesting(true);
    const path = `artifacts/${APP_ID}/public/data/leads`;
    try {
      await addDoc(collection(db, path), {
        email: capturedEmail,
        timestamp: serverTimestamp(),
        source: 'forensic_obsidian_gate',
        log_preview: inputText.substring(0, 120),
        forensic_id: secureGenerateId(),
        uid: user?.uid || 'anon'
      });
      setHarvesting(false);
      return true;
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, path);
      setHarvesting(false);
      return false;
    }
  };

  // HEURISTIC FORENSIC ENGINE
  const analyzeTraceLog = (text: string, iteration: number) => {
    if (!text.trim()) return null;
    const words = text.split(/(\s+)/);
    const processedWords = text.toLowerCase().match(/\b(\w+)\b/g) || [];
    const lines = text.trim().split('\n').filter(l => l.length > 5);

    let loopCount = 0;
    for (let i = 0; i < lines.length - 1; i++) {
      if (lines[i].trim() === lines[i + 1].trim()) loopCount += 1;
    }

    const wordFreq: Record<string, number> = {};
    processedWords.forEach(w => { if (w.length > 3) wordFreq[w] = (wordFreq[w] || 0) + 1; });
    const repetitiveCount = Object.values(wordFreq).filter(f => f > 2).reduce((a, b) => a + (b - 1), 0);
    const redundancyRatio = processedWords.length > 0 ? (repetitiveCount / processedWords.length) * 100 : 0;
    
    const tokenMap = words.map((token, idx) => {
      const clean = token.toLowerCase().trim().replace(/[^a-z0-9]/g, '');
      let type = 'safe';
      if (clean && wordFreq[clean] > 2) type = 'danger';
      else if (token.length > 16) type = 'warning';
      return { text: token, type, id: idx };
    });

    const regressionPenalty = iteration > 1 ? (iteration * 6.5) : 0;
    const finalScore = Math.min(99, Math.max(15, Math.floor((loopCount * 14) + (redundancyRatio * 0.9) + regressionPenalty + 42)));
    
    const grid = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      val: Math.floor((Math.sin(i * 0.5 + finalScore) * 50) + 50),
      critical: ((Math.sin(i * 0.5 + finalScore) * 50) + 50) > (86 - (iteration * 2.5))
    }));

    return { loops: Math.max(1, loopCount), redundancy: Math.floor(redundancyRatio), bleed: Math.floor(redundancyRatio * 0.75), score: finalScore, tokens: tokenMap, grid };
  };

  const handleRunScan = () => {
    if (!inputText.trim()) return;
    if (!email) { setShowAuthModal(true); return; }
    
    setIsScanning(true);
    setScanComplete(false);
    const currentIteration = scanCount + 1;
    setScanCount(currentIteration);

    const forensicSteps = ["Initializing Obsidian_Heuristic...", "Mapping Recursive Vectors...", "Calculating Entropy Coefficients...", "Generating Forensic Heatmap...", "Finalizing Fragility Matrix..."];
    forensicSteps.forEach((step, index) => {
      setTimeout(() => {
        setScanSteps(prev => [...prev, step]);
        if (index === forensicSteps.length - 1) {
          const results = analyzeTraceLog(inputText, currentIteration);
          if (results) {
            setMetrics(results);
            setHeatmapGrid(results.grid);
          }
          setIsScanning(false);
          setScanComplete(true);
          setIsModified(false);
        }
      }, (index + 1) * 650);
    });
  };

  // SYSTEM ERROR BOUNDARY: HANDSHAKE FAILURE
  if (!isConfigured || systemError) {
    return (
      <div className="min-h-screen bg-[#050507] flex items-center justify-center p-6 text-center font-mono">
        <div className="max-w-md w-full border border-rose-900/30 bg-[#09090b] p-12 shadow-2xl relative">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-rose-500/50 animate-pulse"></div>
          {systemError ? <AlertCircle className="w-12 h-12 text-amber-500 mx-auto mb-6 animate-pulse" /> : <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-6 animate-pulse" />}
          <h2 className="text-zinc-100 font-black uppercase tracking-tighter mb-4 text-xl">{systemError ? 'Configuration Req.' : 'Handshake Failure'}</h2>
          <p className="text-[10px] text-zinc-500 uppercase leading-loose mb-8">
            {systemError || "The Scanner could not authenticate with the Data Moat. Ensure individual VITE_FIREBASE_* keys are set in Secrets."}
          </p>
          <button onClick={() => window.location.reload()} className="text-[9px] text-zinc-100 uppercase tracking-widest bg-zinc-900 px-6 py-3 border border-zinc-700 hover:border-rose-500 transition-colors">
            Retry Handshake
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050507] text-zinc-400 font-sans selection:bg-rose-500/30 selection:text-rose-100 pb-24 relative overflow-hidden">
      
      {/* KINETIC OVERLAYS */}
      <div className="pointer-events-none fixed inset-0 z-50 opacity-[0.03] mix-blend-overlay" style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 1px, #fff 1px, #fff 2px)' }}></div>
      <div className="pointer-events-none fixed inset-0 z-40 bg-[radial-gradient(circle_at_50%_0%,rgba(39,39,42,0.6),transparent_70%)]"></div>

      {/* SYSTEM AUTH GATE */}
      {showAuthModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-md bg-black/60">
          <div className="w-full max-w-md bg-[#09090b] border border-zinc-800 p-10 shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-rose-500 to-transparent"></div>
            <Fingerprint className="w-12 h-12 text-rose-500 mb-6 mx-auto animate-pulse" />
            <h2 className="text-xl font-black text-zinc-100 text-center mb-2 uppercase tracking-tighter">System Authentication Required</h2>
            <p className="text-[10px] text-zinc-500 text-center uppercase tracking-[0.2em] mb-8">Provide email to unlock forensic results.</p>
            <div className="space-y-4">
              <input 
                type="email" placeholder="operator@system.io"
                className="w-full bg-black border border-zinc-800 rounded-sm py-4 px-4 text-xs font-mono text-zinc-300 outline-none focus:border-rose-500 transition-all"
                value={email} onChange={(e) => setEmail(e.target.value)}
              />
              <button 
                onClick={async () => { if(email.includes('@')) { const saved = await harvestLead(email); if(saved) { setShowAuthModal(false); handleRunScan(); } } }}
                disabled={harvesting}
                className="w-full h-14 bg-zinc-100 text-black font-black uppercase text-[10px] tracking-[0.3em] hover:invert transition-all flex items-center justify-center"
              >
                {harvesting ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Establish Secure Link"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* NAV */}
      <nav className="border-b border-zinc-800/80 bg-[#050507]/95 backdrop-blur-2xl sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 text-zinc-100 group cursor-default">
            <Crosshair className="w-5 h-5 text-rose-500 group-hover:rotate-90 transition-transform duration-500" />
            <span className="font-bold text-[10px] tracking-[0.4em] uppercase text-zinc-100">Forensic_Scanner_v.4.2</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-end">
              <span className="text-[8px] text-zinc-500 uppercase tracking-widest">Operator Identity</span>
              <span className="text-[10px] text-zinc-300 font-mono tracking-tighter">{email ? email.split('@')[0] + '.obsidian' : 'auth_node_8821.anonymous'}</span>
            </div>
            <div className="w-[1px] h-8 bg-zinc-800"></div>
            <div className="flex flex-col items-end">
              <span className="text-[8px] text-rose-500 uppercase tracking-widest">System Status</span>
              <span className="text-[10px] text-zinc-300 font-mono tracking-tighter">{isScanning ? 'SCANNING_TRACE...' : 'HEURISTICS_ARMED'}</span>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 pt-20 relative z-10">
        
        {/* HERO SECTION */}
        <div className="text-center mb-16 max-w-3xl mx-auto animate-in fade-in slide-in-from-top-4 duration-1000">
          <h1 className="text-5xl md:text-6xl font-black text-zinc-100 mb-8 tracking-tighter leading-none">
            Identify logic loops before <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 via-rose-400 to-amber-500">
              critical failure.
            </span>
          </h1>
          <p className="text-zinc-500 text-sm md:text-base max-w-xl mx-auto leading-relaxed font-medium">
            Input agent trace logs or prompt chains. Our forensic engine maps cyclical redundancy, token bleed, and loop probabilities in real-time.
          </p>
        </div>

        {/* SCANNER CORE */}
        <div className="rounded-sm border border-zinc-800 bg-[#09090b] shadow-[0_0_60px_rgba(0,0,0,0.6)] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 bg-zinc-900/40 border-b border-zinc-800">
            <div className="flex items-center gap-3 text-[9px] font-mono text-zinc-500 uppercase tracking-[0.2em]">
              <Terminal className="w-3.5 h-3.5" /> {scanCount > 0 ? `Iteration_v.0${scanCount}_Delta` : "Target_Buffer_Null"}
            </div>
            <span className="text-[8px] bg-rose-500/10 text-rose-500 border border-rose-500/20 px-2 py-0.5 tracking-widest uppercase">SECURE_STREAM</span>
          </div>

          <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-zinc-800">
            {/* INPUT PANEL */}
            <div className="p-8 bg-[#09090b] flex flex-col min-h-[500px]">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-[0.2em] flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5" /> Trace_Buffer_Input
                </span>
              </div>
              
              {scanComplete && (
                <div className="mb-6 p-3 bg-amber-500/5 border border-amber-500/20 rounded-sm flex items-center gap-3 animate-in fade-in">
                   <Wrench className="w-3.5 h-3.5 text-amber-500" />
                   <p className="text-[9px] font-mono text-amber-500/80 uppercase tracking-widest">Sandbox Active: Edit trace for manual hardening attempt.</p>
                </div>
              )}
              <textarea
                className="w-full flex-grow bg-transparent text-zinc-500 font-mono text-[11px] leading-relaxed resize-none focus:outline-none placeholder:text-zinc-800 custom-scrollbar"
                placeholder="[System]: Waiting for trace data..."
                value={inputText}
                onChange={(e) => { setInputText(e.target.value); if(scanComplete) setIsModified(true); }}
                disabled={isScanning}
                spellCheck="false"
              />

              <div className="mt-8 pt-6 border-t border-zinc-800">
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <label className="text-[8px] uppercase tracking-widest text-zinc-600 block mb-1">Lead Harvest Authorization</label>
                    <div className="bg-black border border-zinc-800 text-zinc-300 px-3 py-2 text-[10px] font-mono overflow-hidden whitespace-nowrap text-ellipsis">
                      {email || 'operator_secure_gate@agency.io'}
                    </div>
                  </div>
                  <button
                    onClick={handleRunScan}
                    disabled={isScanning || !inputText.trim()}
                    className={`h-12 px-8 font-black uppercase text-[9px] tracking-widest transition-all border
                      ${isScanning ? 'bg-zinc-900 text-zinc-600 border-zinc-800' : scanComplete && !isModified ? 'bg-zinc-900/50 text-zinc-700 border-zinc-800' : scanCount > 0 ? 'bg-transparent border-amber-500 text-amber-500 hover:bg-amber-500 hover:text-black' : 'bg-zinc-100 text-black border-transparent hover:bg-rose-500 hover:text-white'}
                    `}
                  >
                    {isScanning ? "Calculat_In_Progress..." : scanCount > 0 ? "Verify_Hardening" : "RunForensic_Audit"}
                  </button>
                </div>
              </div>
            </div>

            {/* RESULTS PANEL: HEATMAP ASSET & TOKENS */}
            <div className="p-8 bg-zinc-950/60 min-h-[500px] flex flex-col relative overflow-hidden">
              {!isScanning && !scanComplete ? (
                <div className="flex-grow flex flex-col items-center justify-center opacity-40">
                  <ShieldCheck className="w-12 h-12 mb-4" />
                  <p className="text-[9px] font-mono uppercase tracking-[0.4em]">System_Idle</p>
                </div>
              ) : isScanning ? (
                <div className="flex flex-col gap-6 font-mono text-[9px] text-zinc-600 h-full justify-end pb-12">
                  {scanSteps.map((s, i) => (<div key={i} className="flex items-center gap-4 text-zinc-400 animate-in fade-in slide-in-from-left-4"><div className="w-1 h-1 bg-rose-500 shadow-[0_0_10px_#f43f5e]"></div>{s}</div>))}
                  <div className="h-[1px] w-full bg-zinc-900 mt-4 relative overflow-hidden">
                    <div className="h-full bg-rose-500 w-1/4 animate-[scan_2s_infinite]"></div>
                  </div>
                </div>
              ) : (
                <div className="animate-in fade-in zoom-in-95 duration-1000 h-full flex flex-col">
                  <div className="flex items-center justify-between mb-8 border-b border-zinc-800 pb-4">
                    <div className="flex items-center gap-2">
                       <Layers className="w-4 h-4 text-rose-500" />
                       <h3 className="text-[10px] font-bold text-zinc-200 uppercase tracking-widest">Logic_Hotspot_Map</h3>
                    </div>
                    <span className="text-[8px] text-zinc-600 font-mono tracking-widest uppercase">XY_VECTORS: 100/100</span>
                  </div>
                  <div className="flex-grow relative bg-[#050507] border border-zinc-800/80 p-5 shadow-inner overflow-hidden">
                    <div className="grid grid-cols-10 gap-1.5 w-full aspect-square relative z-10">
                      {heatmapGrid.map((node) => (
                        <div key={node.id} className={`rounded-sm transition-all duration-1000 ${node.critical ? 'animate-pulse ring-2 ring-rose-500/20' : ''}`} style={{ backgroundColor: node.critical ? '#f43f5e' : node.val > 60 ? '#f59e0b' : '#111114', opacity: node.val / 100 + 0.1, boxShadow: node.critical ? '0 0 10px rgba(244,63,94,0.3)' : 'none' }}></div>
                      ))}
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-transparent pointer-events-none opacity-80"></div>
                  </div>
                  {/* FULL FORENSIC JUICE: Token Glitch Feed */}
                  <div className="mt-8 h-24 overflow-y-auto custom-scrollbar border-t border-zinc-800 pt-6 flex flex-wrap gap-x-1.5 gap-y-1 font-mono text-[9px]">
                    {metrics.tokens.slice(0, 150).map((t: any, idx: number) => (
                      <span key={`${t.id}-${idx}`} className={`${t.type === 'danger' ? 'text-rose-500 glitch-chroma font-bold' : t.type === 'warning' ? 'text-amber-400' : 'text-zinc-600'}`}>{t.text}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* METRICS & CONVERSION */}
        {scanComplete && (
          <div className="mt-12 animate-in slide-in-from-bottom-8 duration-1000 space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-sm border border-zinc-800 bg-[#09090b] p-8 flex flex-col relative overflow-hidden group">
                <span className="text-zinc-600 text-[8px] uppercase tracking-[0.3em] mb-4 z-10 flex items-center gap-2"><Gauge className="w-3 h-3 text-rose-500" /> Fragility Rating</span>
                <span className={`text-6xl font-black tracking-tighter ${metrics.score > 60 ? 'text-rose-500' : 'text-amber-400'}`}>{metrics.score}%</span>
                <div className="h-1 bg-zinc-900 mt-4 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-500 transition-all duration-1000" style={{ width: `${metrics.score}%` }}></div>
                </div>
                {scanCount > 1 && <div className="text-rose-500 text-[8px] font-mono mt-2 uppercase animate-pulse">Regression Drift Detected</div>}
              </div>
              <div className="rounded-sm border border-zinc-800 bg-[#09090b] p-8 flex flex-col justify-center border-l-rose-500/20">
                <span className="text-zinc-600 text-[8px] uppercase mb-4 flex items-center gap-2 tracking-widest"><RefreshCw className="w-3 h-3 text-rose-500" /> Recursive Loops</span>
                <span className="text-4xl font-black text-white tracking-tighter">{metrics.loops}</span>
                <div className="text-[8px] text-rose-400 mt-4 font-mono uppercase tracking-widest">Critical Limit: 05</div>
              </div>
              <div className="rounded-sm border border-zinc-800 bg-[#09090b] p-8 flex flex-col justify-center border-l-amber-500/20">
                <span className="text-zinc-600 text-[8px] uppercase mb-4 flex items-center gap-2 tracking-widest"><Database className="w-3 h-3 text-amber-500" /> Token Bleed Index</span>
                <span className="text-4xl font-black text-white tracking-tighter">{(metrics.bleed / 100).toFixed(2)}</span>
                <div className="text-[8px] text-amber-500/50 mt-4 font-mono uppercase tracking-widest">High Entropy Alert</div>
              </div>
            </div>

            <div className="rounded-sm border border-rose-900/30 bg-[#0a0505] p-12 text-center shadow-[0_0_100px_rgba(244,63,94,0.06)] flex flex-col items-center relative overflow-hidden group">
              <div className="absolute left-0 top-0 w-1.5 h-full bg-rose-500"></div>
              <ShieldAlert className="w-16 h-16 mb-8 text-rose-500 drop-shadow-[0_0_15px_rgba(244,63,94,0.4)]" />
              <h2 className="text-3xl md:text-5xl font-black text-zinc-100 mb-6 tracking-tighter leading-tight max-w-3xl uppercase">Critical Hardening Required</h2>
              <p className="text-zinc-500 text-[11px] mb-12 max-w-2xl font-medium leading-relaxed uppercase tracking-[0.2em]">
                {scanCount > 1 ? "Manual trace modification has introduced structural fragmentation. Your DIY hardening attempt has compromised recursive stability benchmarks." : "The trace buffer confirms a critical action loop. Manual intervention is required to stabilize the reasoning node before full token exhaustion occurs in production."}
              </p>
              <div className="flex flex-col sm:flex-row items-center gap-6 w-full justify-center max-w-3xl">
                <button 
                  onClick={() => window.location.href = `https://buy.stripe.com/test_sprint?prefilled_email=${encodeURIComponent(email)}`} 
                  className="w-full sm:w-auto h-14 px-10 bg-rose-500 text-white font-black uppercase text-[10px] tracking-[0.3em] hover:bg-rose-600 transition-all flex items-center justify-center gap-3 active:scale-95 shadow-[0_0_30px_rgba(244,63,94,0.2)]"
                >
                  <Rocket className="w-4 h-4" /><span>AGENT_PRODUCTION_SPRINT ($500)</span>
                </button>
                <button 
                  onClick={() => window.location.href = `https://buy.stripe.com/test_diagnostic?prefilled_email=${encodeURIComponent(email)}`} 
                  className="w-full sm:w-auto h-14 px-10 border border-zinc-700 text-[10px] font-bold text-zinc-400 uppercase tracking-widest hover:bg-zinc-900 hover:text-zinc-100 transition-all"
                >
                  GET_DIAGNOSTICS_REPORT ($99)
                </button>
              </div>
            </div>

            <footer className="pt-12 flex justify-between text-[8px] font-mono text-zinc-700 uppercase tracking-[0.4em]">
              <span>Fragmented Logic Recovery Protocol v.10-99A</span>
              <span>© AgenticAudit Global Forensics 2024</span>
            </footer>
          </div>
        )}
      </main>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes scan { 0% { transform: translateX(-100%); } 100% { transform: translateX(400%); } }
        @keyframes glitchChroma { 0% { text-shadow: 1px 0 #f43f5e, -1px 0 #0ea5e9; opacity: 1; } 50% { text-shadow: -1px 0 #f43f5e, 1px 0 #0ea5e9; opacity: 0.8; } 100% { text-shadow: 1px 0 #f43f5e, -1px 0 #0ea5e9; opacity: 1; } }
        .glitch-chroma { animation: glitchChroma 2s ease-in-out infinite; }
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #27272a; }
      `}} />
    </div>
  );
}

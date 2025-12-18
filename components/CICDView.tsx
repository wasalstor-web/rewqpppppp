
import React, { useState, useEffect } from 'react';
import { GitMerge, Play, CheckCircle2, Clock, XCircle, Loader2, GitBranch, Server, Rocket, Activity, AlertCircle, RefreshCw, Layers, ShieldCheck, Zap, ArrowRight, RotateCcw } from 'lucide-react';

interface PipelineStage {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'success' | 'failed';
  duration?: string;
}

interface Deployment {
  id: string;
  commit: string;
  author: string;
  env: 'staging' | 'production';
  status: 'success' | 'failed' | 'running';
  strategy: 'standard' | 'blue-green' | 'canary';
  timestamp: string;
}

type DeployStrategy = 'standard' | 'blue-green' | 'canary';

export const CICDView: React.FC = () => {
  const [activeEnv, setActiveEnv] = useState<'staging' | 'production'>('production');
  const [strategy, setStrategy] = useState<DeployStrategy>('canary');
  const [isBuilding, setIsBuilding] = useState(false);
  
  // Blue-Green State
  const [activeSide, setActiveSide] = useState<'blue' | 'green'>('blue');
  
  // Canary State
  const [canaryWeight, setCanaryWeight] = useState(10); // Percentage of traffic
  const [canaryHealth, setCanaryHealth] = useState(99.8);

  const [pipelineStages, setPipelineStages] = useState<PipelineStage[]>([
    { id: '1', name: 'Source Check', status: 'success', duration: '12s' },
    { id: '2', name: 'Security Scan', status: 'success', duration: '45s' },
    { id: '3', name: 'Neural Build', status: 'success', duration: '2m 10s' },
    { id: '4', name: 'Unit Tests', status: 'success', duration: '1m 5s' },
    { id: '5', name: 'Canary Verification', status: 'running', duration: '3m 20s' },
    { id: '6', name: 'Traffic Shift', status: 'pending', duration: '-' },
  ]);

  const [deployments] = useState<Deployment[]>([
    { id: 'DEP-910', commit: 'feat: canary rollout v4.3', author: 'Nagra AI', env: 'production', status: 'running', strategy: 'canary', timestamp: 'Now' },
    { id: 'DEP-902', commit: 'feat: optimize attention mechanism', author: 'Nagra AI', env: 'production', status: 'success', strategy: 'blue-green', timestamp: '2h ago' },
    { id: 'DEP-901', commit: 'fix: reduce edge latency overflow', author: 'Architect', env: 'staging', status: 'success', strategy: 'standard', timestamp: '5h ago' },
  ]);

  const triggerBuild = () => {
    setIsBuilding(true);
    const updatedStages = pipelineStages.map(s => ({ ...s, status: 'pending' as const }));
    setPipelineStages(updatedStages);

    let stageIdx = 0;
    const interval = setInterval(() => {
      if (stageIdx >= updatedStages.length) {
        clearInterval(interval);
        setIsBuilding(false);
        return;
      }
      
      setPipelineStages(prev => {
        const next = [...prev];
        next[stageIdx] = { ...next[stageIdx], status: 'running' };
        if (stageIdx > 0) next[stageIdx - 1] = { ...next[stageIdx - 1], status: 'success' };
        return next;
      });

      setTimeout(() => {
        setPipelineStages(prev => {
            const next = [...prev];
            next[stageIdx] = { ...next[stageIdx], status: 'success' };
            stageIdx++;
            return next;
        });
      }, 1500);
    }, 2000);
  };

  const getStatusIcon = (status: PipelineStage['status']) => {
    switch (status) {
      case 'success': return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case 'failed': return <XCircle className="w-5 h-5 text-red-500" />;
      case 'running': return <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />;
      default: return <Clock className="w-5 h-5 text-slate-600" />;
    }
  };

  return (
    <div className="p-8 h-full flex flex-col gap-8 overflow-y-auto custom-scrollbar">
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold font-tech flex items-center gap-3">
            <GitMerge className="text-indigo-500" /> ADVANCED DEPLOYMENT
          </h1>
          <p className="text-slate-500 text-xs font-mono uppercase tracking-widest mt-1">Nagra Architect // Zero-Downtime Engine</p>
        </div>
        
        <div className="flex flex-wrap gap-4 items-center">
          {/* Strategy Selector */}
          <div className="flex p-1 bg-slate-900/50 rounded-lg border border-white/5 backdrop-blur-md">
            {(['standard', 'blue-green', 'canary'] as DeployStrategy[]).map((s) => (
              <button
                key={s}
                onClick={() => setStrategy(s)}
                className={`px-3 py-1.5 rounded-md text-[10px] font-bold transition-all uppercase ${strategy === s ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-500 hover:text-slate-300'}`}
              >
                {s.replace('-', ' ')}
              </button>
            ))}
          </div>

          <div className="flex p-1 bg-slate-900/80 rounded-lg border border-white/5">
            <button 
                onClick={() => setActiveEnv('staging')}
                className={`px-4 py-1.5 rounded-md text-[10px] font-bold transition-all uppercase ${activeEnv === 'staging' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
            >
                Staging
            </button>
            <button 
                onClick={() => setActiveEnv('production')}
                className={`px-4 py-1.5 rounded-md text-[10px] font-bold transition-all uppercase ${activeEnv === 'production' ? 'bg-pink-600 text-white shadow-lg shadow-pink-500/20' : 'text-slate-500 hover:text-slate-300'}`}
            >
                Production
            </button>
          </div>
          
          <button 
            onClick={triggerBuild}
            disabled={isBuilding}
            className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white px-6 py-2 rounded-lg text-xs font-bold font-tech tracking-wider flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
          >
            {isBuilding ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Rocket className="w-4 h-4" />}
            INITIATE ROLLOUT
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">
        {/* Main Control Panel */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Strategy Visualization Area */}
          <div className="glass-panel rounded-3xl p-8 border border-white/10 relative overflow-hidden bg-gradient-to-br from-slate-900/50 to-indigo-900/10">
            <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none">
              <Zap className="w-24 h-24 text-indigo-500" />
            </div>

            {strategy === 'blue-green' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-white font-tech uppercase tracking-widest flex items-center gap-2">
                    <Layers className="w-4 h-4 text-blue-400" /> Blue-Green Switchboard
                  </h2>
                  <div className="text-[10px] font-mono text-emerald-400 flex items-center gap-2">
                    <ShieldCheck className="w-3 h-3" /> ACTIVE_SYNC_HEALTHY
                  </div>
                </div>

                <div className="flex items-center justify-center gap-12 relative py-8">
                  {/* Blue Environment */}
                  <div className={`relative group cursor-pointer transition-all duration-500 ${activeSide === 'blue' ? 'scale-110' : 'opacity-40 grayscale blur-[1px]'}`} onClick={() => setActiveSide('blue')}>
                    <div className={`w-32 h-32 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 bg-blue-600/10 ${activeSide === 'blue' ? 'border-blue-500 shadow-[0_0_30px_rgba(59,130,246,0.4)]' : 'border-slate-700'}`}>
                      <Server className={`w-8 h-8 ${activeSide === 'blue' ? 'text-blue-400' : 'text-slate-500'}`} />
                      <span className="text-xs font-bold font-tech tracking-wider">BLUE</span>
                    </div>
                    {activeSide === 'blue' && (
                      <div className="absolute -top-3 -right-3 px-2 py-0.5 bg-emerald-500 text-white text-[8px] font-bold rounded-full animate-pulse">LIVE</div>
                    )}
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <div className="h-0.5 w-16 bg-slate-800 relative">
                       <div className={`absolute top-1/2 left-0 h-1.5 w-1.5 rounded-full bg-indigo-500 -translate-y-1/2 transition-all duration-700 ${activeSide === 'blue' ? 'left-0' : 'left-full'}`} />
                    </div>
                    <button className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 transition-colors" onClick={() => setActiveSide(prev => prev === 'blue' ? 'green' : 'blue')}>
                      <RefreshCw className="w-4 h-4 text-indigo-400" />
                    </button>
                    <span className="text-[8px] font-mono text-slate-500 uppercase">Traffic Switch</span>
                  </div>

                  {/* Green Environment */}
                  <div className={`relative group cursor-pointer transition-all duration-500 ${activeSide === 'green' ? 'scale-110' : 'opacity-40 grayscale blur-[1px]'}`} onClick={() => setActiveSide('green')}>
                    <div className={`w-32 h-32 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 bg-emerald-600/10 ${activeSide === 'green' ? 'border-emerald-500 shadow-[0_0_30px_rgba(16,185,129,0.4)]' : 'border-slate-700'}`}>
                      <Server className={`w-8 h-8 ${activeSide === 'green' ? 'text-emerald-400' : 'text-slate-500'}`} />
                      <span className="text-xs font-bold font-tech tracking-wider">GREEN</span>
                    </div>
                    {activeSide === 'green' && (
                      <div className="absolute -top-3 -right-3 px-2 py-0.5 bg-emerald-500 text-white text-[8px] font-bold rounded-full animate-pulse">LIVE</div>
                    )}
                  </div>
                </div>

                <div className="bg-slate-900/80 rounded-xl p-4 border border-white/5 flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Routing Logic</div>
                    <div className="text-xs font-mono text-blue-300">Nginx // Upstream: {activeSide}-pool-v4</div>
                  </div>
                  <button className="px-4 py-2 bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/50 text-indigo-300 rounded-lg text-[10px] font-bold uppercase transition-all">
                    PROVISION IDLE NODE
                  </button>
                </div>
              </div>
            )}

            {strategy === 'canary' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold text-white font-tech uppercase tracking-widest flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-400" /> Canary Traffic Controller
                  </h2>
                  <div className="text-[10px] font-mono text-amber-400 flex items-center gap-2">
                    <Activity className="w-3 h-3 animate-pulse" /> VERIFYING_ROLLOUT_HEALTH
                  </div>
                </div>

                <div className="flex flex-col gap-6">
                  <div className="flex items-end justify-between">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] text-slate-500 uppercase font-mono">Current Split</span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-tech font-bold text-white">{canaryWeight}%</span>
                        <span className="text-sm text-slate-500">Canary</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 items-end">
                      <span className="text-[10px] text-slate-500 uppercase font-mono">Rollout Health</span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-tech font-bold text-emerald-400">{canaryHealth}%</span>
                        <ArrowRight className="w-3 h-3 text-slate-600" />
                      </div>
                    </div>
                  </div>

                  <div className="relative pt-4 pb-2">
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      step="5"
                      value={canaryWeight}
                      onChange={(e) => setCanaryWeight(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                    <div className="flex justify-between mt-2 text-[8px] font-mono text-slate-600 uppercase tracking-widest">
                      <span>Baseline (100%)</span>
                      <span>50/50 Split</span>
                      <span>Full Canary (100%)</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-900/50 rounded-2xl border border-white/5 space-y-3">
                       <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Baseline Cluster</h4>
                       <div className="flex justify-between items-center font-tech">
                          <span className="text-xl text-white">90% Traffic</span>
                          <span className="text-xs text-emerald-400">99.9% SLI</span>
                       </div>
                    </div>
                    <div className="p-4 bg-indigo-600/10 rounded-2xl border border-indigo-500/30 space-y-3 shadow-inner">
                       <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Canary Cluster (v4.3)</h4>
                       <div className="flex justify-between items-center font-tech">
                          <span className="text-xl text-indigo-300">{canaryWeight}% Traffic</span>
                          <span className="text-xs text-amber-400">{canaryHealth}% SLI</span>
                       </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {strategy === 'standard' && (
              <div className="py-12 flex flex-col items-center justify-center gap-6 animate-in fade-in duration-500">
                <GitBranch className="w-16 h-16 text-slate-700" />
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-tech font-bold text-slate-300">Standard Rolling Update</h3>
                  <p className="text-sm text-slate-500 max-w-sm">Incremental node-by-node replacement strategy for standard infrastructure updates.</p>
                </div>
              </div>
            )}
          </div>

          <div className="glass-panel rounded-3xl p-6 border border-white/5">
            <h2 className="text-sm font-bold text-white font-tech uppercase tracking-widest flex items-center gap-2 mb-8">
              <Activity className="w-4 h-4 text-indigo-400" /> Pipeline Verification
            </h2>

            <div className="relative">
              <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-slate-800 -translate-y-1/2" />
              <div className="flex justify-between relative z-10">
                {pipelineStages.map((stage) => (
                  <div key={stage.id} className="flex flex-col items-center gap-4 group">
                    <div className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all duration-500 ${
                      stage.status === 'success' ? 'bg-emerald-500/10 border-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.3)]' :
                      stage.status === 'running' ? 'bg-indigo-500/10 border-indigo-500 animate-pulse' :
                      stage.status === 'failed' ? 'bg-red-500/10 border-red-500' :
                      'bg-slate-900 border-slate-700'
                    }`}>
                      {getStatusIcon(stage.status)}
                    </div>
                    <div className="text-center">
                      <div className={`text-[10px] font-bold uppercase transition-colors ${stage.status === 'running' ? 'text-indigo-400' : 'text-slate-400'}`}>
                        {stage.name}
                      </div>
                      {stage.duration && <div className="text-[8px] font-mono text-slate-600">{stage.duration}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* History & Controls Sidebar */}
        <div className="space-y-6">
          <div className="glass-panel rounded-3xl p-6 flex flex-col gap-4">
            <h2 className="text-sm font-bold text-white font-tech uppercase tracking-widest flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-400" /> Deployment Feed
            </h2>
            <div className="space-y-3">
              {deployments.map(dep => (
                <div key={dep.id} className="p-3 bg-white/5 rounded-xl border border-white/5 flex items-center justify-between hover:bg-white/10 transition-all cursor-default group">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${dep.status === 'success' ? 'bg-emerald-500' : 'bg-indigo-500 animate-pulse'}`} />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-200 truncate pr-2">{dep.commit}</div>
                      <div className="flex items-center gap-2 mt-1">
                         <span className="text-[8px] font-mono text-slate-500 uppercase">{dep.id} • {dep.timestamp}</span>
                         <span className="text-[7px] px-1 bg-slate-800 rounded text-slate-400 border border-white/5">{dep.strategy}</span>
                      </div>
                    </div>
                  </div>
                  <div className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase border flex-shrink-0 ${
                    dep.env === 'production' ? 'bg-pink-500/10 border-pink-500/30 text-pink-400' : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                  }`}>
                    {dep.env}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-3xl p-6 bg-red-600/5 border border-red-500/20">
             <div className="flex items-center gap-3 mb-4">
                <RotateCcw className="w-4 h-4 text-red-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-widest">Rollback Command</h3>
             </div>
             <p className="text-[10px] text-slate-500 leading-relaxed mb-4">Immediate evacuation to last stable state. Traffic will be re-routed to Baseline Cluster v4.2.0.</p>
             <button className="w-full py-2 bg-red-600 hover:bg-red-500 text-white text-[10px] font-bold rounded-lg uppercase transition-all shadow-lg shadow-red-600/10">
                EXECUTE EMERGENCY ROLLBACK
             </button>
          </div>

          <div className="glass-panel rounded-3xl p-6 bg-indigo-600/10 border border-indigo-500/20">
             <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="w-5 h-5 text-indigo-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-widest">Global Policy</h3>
             </div>
             <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-slate-500">Strategy Lock:</span>
                    <span className="text-indigo-400">ENABLED</span>
                </div>
                <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-slate-500">Min Health:</span>
                    <span className="text-emerald-400">98.5%</span>
                </div>
                <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-slate-500">Approval Type:</span>
                    <span className="text-indigo-400">AI_AUTONOMOUS</span>
                </div>
             </div>
          </div>
        </div>

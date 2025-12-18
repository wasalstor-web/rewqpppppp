
import React, { useState, useEffect } from 'react';
import { Server, Activity, GitBranch, Zap, BarChart3, Cloud, Globe, ChevronDown, ChevronRight, ArrowUpRight, ArrowDownRight, Loader2, Play, RotateCcw, MoreVertical, CheckCircle2, Cpu, Plus, X, Layers, Clock } from 'lucide-react';
import { MetricSparkline } from './MetricSparkline';

interface ModelVersion {
  version: string;
  status: 'active' | 'standby' | 'archived' | 'training';
  created: string;
  metrics: {
    latency: number;
    accuracy: number;
    cost: number;
  };
}

interface Model {
  id: string;
  name: string;
  baseModel: string;
  version: string;
  status: 'active' | 'standby' | 'training' | 'offline';
  target: 'Cloud' | 'Edge';
  latency: number; // ms
  requests: number; // per min
  accuracy: number; // percentage
  lastUpdated: string;
  trainingProgress?: number;
  // Histories for charts
  latencyHistory: number[];
  requestsHistory: number[];
  versions: ModelVersion[];
}

// Helper to generate fake history
const generateHistory = (base: number, variance: number, length = 20) => {
  return Array.from({ length }, () => Math.max(1, base + (Math.random() - 0.5) * variance));
};

const MOCK_MODELS: Model[] = [
  {
    id: 'm-01',
    name: 'nagra-architect-core',
    baseModel: 'gemini-3-pro-preview',
    version: 'v3.0.0-rc1',
    status: 'active',
    target: 'Cloud',
    latency: 210,
    requests: 1240,
    accuracy: 99.2,
    lastUpdated: '1h ago',
    latencyHistory: generateHistory(210, 40),
    requestsHistory: generateHistory(1240, 150),
    versions: [
        { version: 'v3.0.0-rc1', status: 'active', created: '1h ago', metrics: { latency: 210, accuracy: 99.1, cost: 0.15 } },
        { version: 'v2.9.0', status: 'standby', created: '2d ago', metrics: { latency: 230, accuracy: 98.4, cost: 0.15 } },
    ]
  },
  {
    id: 'e-01',
    name: 'deepseek-reasoner-edge',
    baseModel: 'deepseek-r1-distill-llama-70b',
    version: 'v1.2.0',
    status: 'active',
    target: 'Edge',
    latency: 180,
    requests: 3500,
    accuracy: 97.8,
    lastUpdated: '15m ago',
    latencyHistory: generateHistory(180, 25),
    requestsHistory: generateHistory(3500, 400),
    versions: [
        { version: 'v1.2.0', status: 'active', created: '15m ago', metrics: { latency: 180, accuracy: 97.8, cost: 0.08 } },
        { version: 'v1.1.5', status: 'archived', created: '3d ago', metrics: { latency: 195, accuracy: 96.5, cost: 0.08 } },
    ]
  },
  {
    id: 'e-02',
    name: 'qwen-polyglot-lite',
    baseModel: 'qwen-1.5-7b-chat',
    version: 'v2.1.0',
    status: 'standby', // Standby as a fallback
    target: 'Edge',
    latency: 40,
    requests: 0,
    accuracy: 94.2,
    lastUpdated: '5d ago',
    latencyHistory: generateHistory(40, 5),
    requestsHistory: generateHistory(0, 0),
    versions: [
        { version: 'v2.1.0', status: 'standby', created: '5d ago', metrics: { latency: 40, accuracy: 94.2, cost: 0.01 } },
    ]
  },
  {
    id: 'e-03',
    name: 'llama-3-turbo',
    baseModel: '@cf/meta/llama-3-8b-instruct',
    version: 'v1.5.2',
    status: 'active',
    target: 'Edge',
    latency: 35,
    requests: 18500,
    accuracy: 93.5,
    lastUpdated: 'Just now',
    latencyHistory: generateHistory(35, 8),
    requestsHistory: generateHistory(18500, 1200),
    versions: [
        { version: 'v1.5.2', status: 'active', created: 'Just now', metrics: { latency: 35, accuracy: 93.5, cost: 0.02 } },
    ]
  },
  {
    id: 'm-02',
    name: 'nagra-vision-pro',
    baseModel: 'gemini-3-pro-image-preview',
    version: 'v2.0.1',
    status: 'active',
    target: 'Cloud',
    latency: 450,
    requests: 320,
    accuracy: 96.5,
    lastUpdated: '12h ago',
    latencyHistory: generateHistory(450, 60),
    requestsHistory: generateHistory(320, 50),
    versions: [
        { version: 'v2.0.1', status: 'active', created: '12h ago', metrics: { latency: 450, accuracy: 96.8, cost: 0.20 } },
    ]
  },
  {
    id: 'm-training',
    name: 'nagra-custom-finetune',
    baseModel: 'gemini-2.5-flash',
    version: 'v0.1-alpha',
    status: 'training',
    target: 'Cloud',
    latency: 0,
    requests: 0,
    accuracy: 0,
    lastUpdated: 'Now',
    trainingProgress: 12,
    latencyHistory: generateHistory(0, 0),
    requestsHistory: generateHistory(0, 0),
    versions: []
  }
];

export const ModelManagementView: React.FC = () => {
  const [models, setModels] = useState<Model[]>(MOCK_MODELS);
  const [expandedModelId, setExpandedModelId] = useState<string | null>(null);
  const [deployingTarget, setDeployingTarget] = useState<{ modelId: string, version: string } | null>(null);
  
  // Training Modal State
  const [showTrainingModal, setShowTrainingModal] = useState(false);
  const [trainingConfig, setTrainingConfig] = useState({
    name: '',
    baseModel: 'gemini-3-pro-preview',
    epochs: 10
  });

  // Simulate real-time data updates and training progress
  useEffect(() => {
    const interval = setInterval(() => {
      setModels(prevModels => prevModels.map(model => {
        let newStatus = model.status;
        let newTrainingProgress = model.trainingProgress;

        // Handle Training Progress Simulation
        if (model.status === 'training' && model.trainingProgress !== undefined) {
           // Increment progress randomly
           newTrainingProgress = model.trainingProgress + Math.random() * 3;
           
           // If complete, switch to standby
           if (newTrainingProgress >= 100) {
             newTrainingProgress = 100;
             newStatus = 'standby';
           }
        }

        if (newStatus !== 'active') {
           return { ...model, status: newStatus as any, trainingProgress: newTrainingProgress };
        }

        // Randomize metrics slightly for active models
        // If metrics are 0 (cold start), ramp them up slowly
        const isCold = model.requests === 0;
        const latencyBase = isCold ? 20 : model.latency;
        const requestsBase = isCold ? 100 : model.requests;
        const accuracyBase = model.accuracy || 95;

        const latencyChange = (Math.random() - 0.5) * 15;
        const requestsChange = (Math.random() - 0.5) * 100;
        const accuracyChange = (Math.random() - 0.5) * 0.1;
        
        const newLatency = Math.max(10, Math.round(latencyBase + latencyChange));
        const newRequests = Math.max(0, Math.round(requestsBase + requestsChange));
        const newAccuracy = Math.min(99.9, Math.max(70, accuracyBase + accuracyChange));

        const newLatencyHistory = [...model.latencyHistory.slice(1), newLatency];
        const newRequestsHistory = [...model.requestsHistory.slice(1), newRequests];

        return {
          ...model,
          latency: newLatency,
          requests: newRequests,
          accuracy: parseFloat(newAccuracy.toFixed(1)),
          latencyHistory: newLatencyHistory,
          requestsHistory: newRequestsHistory,
          trainingProgress: newTrainingProgress
        };
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedModelId(prev => prev === id ? null : id);
  };

  const handleOpenTrainingModal = () => {
    setTrainingConfig({
        name: `nagra-finetune-${Math.floor(Math.random() * 1000)}`,
        baseModel: 'gemini-3-pro-preview',
        epochs: 10
    });
    setShowTrainingModal(true);
  };

  const confirmStartTraining = () => {
    const newModel: Model = {
      id: `m-${Date.now()}`,
      name: trainingConfig.name || `nagra-custom-${Date.now()}`,
      baseModel: trainingConfig.baseModel,
      version: 'v0.1-alpha',
      status: 'training',
      target: trainingConfig.baseModel.includes('@cf') ? 'Edge' : 'Cloud',
      latency: 0,
      requests: 0,
      accuracy: 0,
      lastUpdated: 'Just now',
      trainingProgress: 0,
      latencyHistory: generateHistory(0, 0),
      requestsHistory: generateHistory(0, 0),
      versions: []
    };
    setModels(prev => [newModel, ...prev]);
    setShowTrainingModal(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'standby': return 'text-slate-400 bg-slate-500/10 border-slate-500/30';
      case 'training': return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'offline': return 'text-red-400 bg-red-500/10 border-red-500/30';
      case 'archived': return 'text-slate-600 bg-slate-800/50 border-slate-700/50';
      default: return 'text-slate-400';
    }
  };

  const handleDeployVersion = (modelId: string, version: string) => {
    setDeployingTarget({ modelId, version });
    
    // Simulate backend deployment delay
    setTimeout(() => {
        setModels(prev => prev.map(m => {
            if (m.id !== modelId) return m;
            
            // Set all versions to standby, except the new active one
            const updatedVersions = m.versions.map(v => ({
                ...v,
                status: (v.version === version ? 'active' : 'standby') as any
            }));

            // Find accuracy of deployed version or default
            const deployedVersion = m.versions.find(v => v.version === version);
            const startAccuracy = deployedVersion?.metrics.accuracy || 95;

            return {
                ...m,
                version: version,
                status: 'active',
                // Reset metrics for the "new" deployment to simulate cold start
                requests: 0, 
                latency: 0,
                accuracy: startAccuracy,
                latencyHistory: generateHistory(0, 0), 
                requestsHistory: generateHistory(0, 0),
                versions: updatedVersions
            };
        }));
        setDeployingTarget(null);
    }, 2000);
  };

  return (
    <div className="flex flex-col h-full p-8 overflow-y-auto">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-white font-tech flex items-center gap-3">
            <Cpu className="text-indigo-500 w-8 h-8" />
            NEURAL REGISTRY
          </h2>
          <p className="text-slate-400 mt-1 font-mono text-sm">ECOSYSTEM: GEMINI • DEEPSEEK • LLAMA • QWEN</p>
        </div>
        <div className="flex gap-4">
            <button 
                onClick={handleOpenTrainingModal}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-xs font-bold font-mono tracking-wider flex items-center gap-2 transition-colors shadow-[0_0_15px_rgba(99,102,241,0.3)]"
            >
                <Plus className="w-4 h-4" />
                FINE-TUNE NEW MODEL
            </button>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Active Models', value: models.filter(m => m.status === 'active').length.toString(), icon: Server, color: 'text-emerald-400' },
          { label: 'Total Requests/min', value: '25.4k', icon: Activity, color: 'text-blue-400' },
          { label: 'Avg Edge Latency', value: '38ms', icon: Zap, color: 'text-yellow-400' },
          { label: 'Est. Cost/hr', value: '$0.35', icon: BarChart3, color: 'text-pink-400' }
        ].map((stat, idx) => (
          <div key={idx} className="glass-panel p-4 rounded-xl border border-white/5 relative overflow-hidden group">
            <div className={`absolute -right-4 -top-4 w-24 h-24 bg-gradient-to-br from-white/5 to-transparent rounded-full blur-xl group-hover:bg-white/10 transition-colors`}></div>
            <div className="flex justify-between items-start mb-2 relative z-10">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">{stat.label}</span>
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
            </div>
            <div className="text-2xl font-bold text-white font-tech relative z-10">{stat.value}</div>
          </div>
        ))}
      </div>

      {/* Models Table */}
      <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden flex flex-col flex-1 min-h-[400px]">
        <div className="p-4 border-b border-white/5 bg-slate-900/50 flex justify-between items-center">
             <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-400" />
                ORCHESTRATION STATUS
             </h3>
             <div className="flex gap-2 text-[10px] font-mono text-slate-500">
                <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> ACTIVE</span>
                <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div> TRAINING</span>
             </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-xs font-mono text-slate-500 border-b border-white/5">
                <th className="w-8 p-4"></th>
                <th className="p-4 font-normal uppercase tracking-wider">Model Name</th>
                <th className="p-4 font-normal uppercase tracking-wider">Target</th>
                <th className="p-4 font-normal uppercase tracking-wider">Version</th>
                <th className="p-4 font-normal uppercase tracking-wider">Status</th>
                <th className="p-4 font-normal uppercase tracking-wider w-[280px]">Live KPI</th>
                <th className="p-4 font-normal uppercase tracking-wider">Last Updated</th>
                <th className="p-4 font-normal uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {models.map((model) => (
                <React.Fragment key={model.id}>
                <tr 
                    className={`border-b border-white/5 hover:bg-white/5 transition-colors group cursor-pointer ${expandedModelId === model.id ? 'bg-white/5' : ''}`}
                    onClick={() => toggleExpand(model.id)}
                >
                  <td className="p-4 text-slate-500">
                     {expandedModelId === model.id ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </td>
                  <td className="p-4">
                    <div className="font-bold text-slate-200">{model.name}</div>
                    <div className="text-xs text-slate-500 font-mono">{model.baseModel}</div>
                  </td>
                  <td className="p-4">
                    <div className={`inline-flex items-center gap-2 px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border ${model.target === 'Edge' ? 'border-orange-500/30 bg-orange-500/10 text-orange-400' : 'border-blue-500/30 bg-blue-500/10 text-blue-400'}`}>
                        {model.target === 'Edge' ? <Globe className="w-3 h-3" /> : <Cloud className="w-3 h-3" />}
                        {model.target}
                    </div>
                  </td>
                  <td className="p-4 font-mono text-indigo-300">{model.version}</td>
                  <td className="p-4">
                    {model.status === 'training' && model.trainingProgress !== undefined ? (
                        <div className="w-24 space-y-1">
                            <div className="flex justify-between text-[10px] text-amber-400 font-mono">
                                <span>TRAINING</span>
                                <span>{Math.round(model.trainingProgress)}%</span>
                            </div>
                            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                                <div 
                                    className="h-full bg-amber-500 transition-all duration-300 ease-linear" 
                                    style={{ width: `${model.trainingProgress}%` }}
                                ></div>
                            </div>
                        </div>
                    ) : (
                        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(model.status)}`}>
                            {model.status}
                        </span>
                    )}
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col gap-2">
                        <div className="flex gap-2">
                            {/* Latency Badge */}
                            <div className={`flex-1 p-1.5 rounded border text-xs font-mono font-bold flex flex-col items-center justify-center ${
                                model.latency === 0 ? 'bg-slate-800/50 border-slate-700 text-slate-500' :
                                model.latency < 100 ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
                                model.latency < 300 ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' :
                                'bg-red-500/10 border-red-500/30 text-red-400'
                            }`}>
                                <span className="text-[8px] opacity-70">LAT</span>
                                {model.latency}ms
                            </div>

                            {/* Requests Badge */}
                            <div className="flex-1 p-1.5 rounded border border-blue-500/30 bg-blue-500/10 text-blue-400 text-xs font-mono font-bold flex flex-col items-center justify-center">
                                <span className="text-[8px] opacity-70">RPS</span>
                                {model.requests > 1000 ? (model.requests/1000).toFixed(1) + 'k' : model.requests}
                            </div>

                            {/* Accuracy Badge */}
                             <div className={`flex-1 p-1.5 rounded border text-xs font-mono font-bold flex flex-col items-center justify-center ${
                                model.accuracy === 0 ? 'bg-slate-800/50 border-slate-700 text-slate-500' :
                                model.accuracy > 98 ? 'bg-purple-500/10 border-purple-500/30 text-purple-400' :
                                model.accuracy > 95 ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400' :
                                'bg-slate-500/10 border-slate-500/30 text-slate-400'
                             }`}>
                                <span className="text-[8px] opacity-70">ACC</span>
                                {model.accuracy}%
                            </div>
                        </div>
                         {/* Trend Line (Combined) - Fixed props to match MetricSparkline */}
                         <div className="h-4 w-full opacity-40">
                            <MetricSparkline data={model.requestsHistory} color="#3b82f6" />
                         </div>
                    </div>
                  </td>
                  <td className="p-4 text-slate-400 text-xs">{model.lastUpdated}</td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                       <button className="p-1.5 hover:bg-white/10 rounded text-slate-400 hover:text-emerald-400" title="Deploy" onClick={(e) => e.stopPropagation()}>
                          <Play className="w-4 h-4" />
                       </button>
                       <button className="p-1.5 hover:bg-white/10 rounded text-slate-400 hover:text-amber-400" title="Rollback" onClick={(e) => e.stopPropagation()}>
                          <RotateCcw className="w-4 h-4" />
                       </button>
                       <button className="p-1.5 hover:bg-white/10 rounded text-slate-400 hover:text-white" onClick={(e) => e.stopPropagation()}>
                          <MoreVertical className="w-4 h-4" />
                       </button>
                    </div>
                  </td>
                </tr>
                
                {/* Expanded Details Row */}
                {expandedModelId === model.id && (
                    <tr className="bg-[#0b1120]/80 animate-in fade-in slide-in-from-top-2 duration-200">
                        <td colSpan={8} className="p-0">
                            <div className="p-6 border-l-4 border-indigo-500 ml-4 my-4 bg-slate-900/50 rounded-r-lg shadow-inner relative overflow-hidden">
                                {/* Background decoration */}
                                <div className="absolute top-0 right-0 opacity-5 pointer-events-none">
                                    <GitBranch className="w-32 h-32" />
                                </div>
                                
                                <h4 className="font-bold text-white mb-6 flex items-center gap-2 text-sm font-tech tracking-widest">
                                    <GitBranch className="w-4 h-4 text-indigo-400" /> 
                                    VERSION HISTORY & PERFORMANCE METRICS
                                </h4>
                                
                                <table className="w-full text-sm text-left">
                                    <thead>
                                        <tr className="text-xs font-mono text-slate-500 border-b border-white/5">
                                            <th className="py-3 pl-2">VERSION ID</th>
                                            <th className="py-3">CREATED</th>
                                            <th className="py-3">AVG LATENCY</th>
                                            <th className="py-3">ACCURACY</th>
                                            <th className="py-3">COST/1k REQ</th>
                                            <th className="py-3">STATUS</th>
                                            <th className="py-3 text-right pr-2">ACTION</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {model.versions.length > 0 ? model.versions.map((v) => {
                                            const isCurrent = v.status === 'active';
                                            const isDeployingThis = deployingTarget?.modelId === model.id && deployingTarget?.version === v.version;
                                            const isDeployingAnything = deployingTarget !== null;
                                            
                                            // Comparison Logic (Simple styling)
                                            const betterLatency = !isCurrent && v.metrics.latency < model.latency;
                                            const betterAcc = !isCurrent && v.metrics.accuracy > (model.versions.find(cur => cur.status === 'active')?.metrics.accuracy || 0);

                                            return (
                                            <tr key={v.version} className={`border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors ${isCurrent ? 'bg-indigo-500/5' : ''}`}>
                                                <td className="py-3 pl-2 font-mono text-indigo-300 font-bold">{v.version}</td>
                                                <td className="py-3 text-slate-400 text-xs">{v.created}</td>
                                                <td className="py-3">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-slate-200">{v.metrics.latency}ms</span>
                                                        {betterLatency && <ArrowDownRight className="w-3 h-3 text-emerald-400" />}
                                                    </div>
                                                </td>
                                                <td className="py-3">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-slate-200">{v.metrics.accuracy}%</span>
                                                        {betterAcc && <ArrowUpRight className="w-3 h-3 text-emerald-400" />}
                                                    </div>
                                                </td>
                                                <td className="py-3 text-slate-400 font-mono">${v.metrics.cost}</td>
                                                <td className="py-3">
                                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(v.status)}`}>
                                                        {v.status}
                                                    </span>
                                                </td>
                                                <td className="py-3 text-right pr-2">
                                                    {!isCurrent && (
                                                        <button 
                                                            onClick={() => handleDeployVersion(model.id, v.version)}
                                                            disabled={isDeployingAnything}
                                                            className={`px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/50 rounded text-[10px] font-bold uppercase tracking-wider transition-all hover:shadow-[0_0_10px_rgba(99,102,241,0.3)] flex items-center justify-center gap-2 min-w-[90px] float-right ${isDeployingAnything ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                        >
                                                            {isDeployingThis ? (
                                                                <>
                                                                    <Loader2 className="w-3 h-3 animate-spin" />
                                                                    DEPLOYING
                                                                </>
                                                            ) : (
                                                                "DEPLOY"
                                                            )}
                                                        </button>
                                                    )}
                                                    {isCurrent && (
                                                        <span className="text-[10px] text-emerald-500 font-mono flex items-center justify-end gap-1">
                                                            <CheckCircle2 className="w-3 h-3" /> ACTIVE
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        )}) : (
                                            <tr>
                                                <td colSpan={7} className="py-4 text-center text-slate-500 font-mono text-xs">
                                                    NO VERSION HISTORY AVAILABLE
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </td>
                    </tr>
                )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Training Configuration Modal */}
      {showTrainingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setShowTrainingModal(false)}></div>
            <div className="relative w-full max-w-md bg-[#0b1120] border border-white/10 rounded-2xl shadow-2xl p-6 animate-in fade-in zoom-in-95 duration-200">
                <button 
                    onClick={() => setShowTrainingModal(false)}
                    className="absolute top-4 right-4 text-slate-500 hover:text-white"
                >
                    <X className="w-5 h-5" />
                </button>

                <div className="mb-6">
                    <h3 className="text-xl font-bold text-white font-tech">INITIATE TRAINING RUN</h3>
                    <p className="text-sm text-slate-400 font-mono">Configure fine-tuning parameters</p>
                </div>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Model Identifier</label>
                        <div className="relative">
                            <Layers className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                            <input 
                                type="text"
                                value={trainingConfig.name}
                                onChange={(e) => setTrainingConfig(prev => ({ ...prev, name: e.target.value }))}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-mono"
                                placeholder="e.g. nagra-custom-v1"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Base Architecture</label>
                        <div className="relative">
                             <Cpu className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                             <select
                                value={trainingConfig.baseModel}
                                onChange={(e) => setTrainingConfig(prev => ({ ...prev, baseModel: e.target.value }))}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 appearance-none"
                            >
                                <option value="gemini-3-pro-preview">Gemini 3 Pro (Cloud)</option>
                                <option value="gemini-2.5-flash">Gemini 2.5 Flash (Cloud)</option>
                                <option value="deepseek-r1-distill-llama-70b">DeepSeek R1 Distill (Edge)</option>
                                <option value="qwen-1.5-7b-chat">Qwen 1.5 7B (Edge)</option>
                                <option value="@cf/meta/llama-3-8b-instruct">Llama 3 8B (Edge)</option>
                                <option value="@cf/mistral/mistral-7b-instruct-v0.1">Mistral 7B (Edge)</option>
                             </select>
                             <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 text-slate-500 pointer-events-none" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Training Epochs</label>
                        <div className="relative">
                            <Clock className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                            <input 
                                type="number"
                                min="1"
                                max="100"
                                value={trainingConfig.epochs}
                                onChange={(e) => setTrainingConfig(prev => ({ ...prev, epochs: parseInt(e.target.value) || 10 }))}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 font-mono"
                            />
                        </div>
                    </div>
                </div>

                <div className="mt-8 pt-4 border-t border-white/5 flex justify-end gap-3">
                    <button 
                        onClick={() => setShowTrainingModal(false)}
                        className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={confirmStartTraining}
                        className="px-6 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase tracking-wider shadow-[0_0_15px_rgba(99,102,241,0.4)] transition-all hover:scale-105 flex items-center gap-2"
                    >
                        <Play className="w-3 h-3 fill-current" />
                        Start Training
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { TerminalSquare, Server, Cpu, HardDrive, Activity, Power, RefreshCw, Lock, Play, Square, Box, Database, Globe, Shield, CheckCircle2, Loader2 } from 'lucide-react';

interface ServerStats {
  cpu: number;
  ram: number;
  disk: number;
  networkIn: number;
  networkOut: number;
  uptime: string;
}

interface Process {
  id: string;
  name: string;
  status: 'running' | 'stopped' | 'error';
  cpu: number;
  ram: number;
  uptime: string;
}

export const ServerControlView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'terminal' | 'processes'>('dashboard');
  const [stats, setStats] = useState<ServerStats>({
    cpu: 12,
    ram: 45,
    disk: 32,
    networkIn: 0,
    networkOut: 0,
    uptime: '12d 04h 32m'
  });
  
  // Action State
  const [processingAction, setProcessingAction] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Mock Real-time Stats
  useEffect(() => {
    const interval = setInterval(() => {
      setStats(prev => ({
        ...prev,
        cpu: Math.max(5, Math.min(100, prev.cpu + (Math.random() - 0.5) * 10)),
        ram: Math.max(30, Math.min(90, prev.ram + (Math.random() - 0.5) * 5)),
        networkIn: Math.random() * 50,
        networkOut: Math.random() * 20,
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const [processes, setProcesses] = useState<Process[]>([
    { id: 'nginx', name: 'nginx: master process', status: 'running', cpu: 1.2, ram: 24, uptime: '12d' },
    { id: 'pm2-app', name: 'PM2: nagra-platform', status: 'running', cpu: 12.5, ram: 156, uptime: '4h' },
    { id: 'ai-gateway', name: 'ai-gateway: core', status: 'running', cpu: 8.4, ram: 420, uptime: '12d' },
    { id: 'postgres', name: 'postgres: main', status: 'running', cpu: 4.1, ram: 312, uptime: '12d' },
    { id: 'docker', name: 'dockerd', status: 'running', cpu: 2.3, ram: 89, uptime: '12d' },
    { id: 'redis', name: 'redis-server', status: 'running', cpu: 0.5, ram: 45, uptime: '12d' },
  ]);

  // Terminal State
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalHistory, setTerminalHistory] = useState([
    { type: 'info', text: 'Welcome to Hostinger VPS (Ubuntu 22.04.3 LTS)' },
    { type: 'info', text: 'Last login: Tue Mar 15 10:23:12 2024 from 192.168.1.5' },
  ]);
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalHistory]);

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!terminalInput.trim()) return;

    const cmd = terminalInput.trim();
    setTerminalHistory(prev => [...prev, { type: 'command', text: `root@vps:~# ${cmd}` }]);
    
    // Simulated Command Responses
    setTimeout(() => {
      let response = '';
      if (cmd === 'ls') response = 'bin  boot  dev  etc  home  lib  media  mnt  opt  proc  root  run  sbin  srv  sys  tmp  usr  var';
      else if (cmd === 'docker ps') response = 'CONTAINER ID   IMAGE          COMMAND                  CREATED       STATUS       PORTS                    NAMES\n8f3a2b1c       nagra:latest   "docker-entrypoint..."   4 hours ago   Up 4 hours   0.0.0.0:3000->3000/tcp   nagra-web';
      else if (cmd === 'htop' || cmd === 'top') response = 'Error: Interactive mode not supported in this web console.';
      else if (cmd === 'whoami') response = 'root';
      else if (cmd === 'uptime') response = ' 14:23:12 up 12 days,  4:32,  1 user,  load average: 0.12, 0.08, 0.05';
      else response = `bash: ${cmd}: command not found`;
      
      setTerminalHistory(prev => [...prev, { type: 'output', text: response }]);
    }, 200);

    setTerminalInput('');
  };

  const executeAction = (actionName: string) => {
      if (processingAction) return;
      setProcessingAction(actionName);
      
      // Simulate API call to VPS
      setTimeout(() => {
          setProcessingAction(null);
          setActionSuccess(actionName);
          setTimeout(() => setActionSuccess(null), 3000);
      }, 2000);
  };

  const ActionButton = ({ name, icon: Icon, label, color = 'slate' }: any) => {
      const isProcessing = processingAction === name;
      const isSuccess = actionSuccess === name;
      
      return (
        <button 
            onClick={() => executeAction(name)}
            disabled={processingAction !== null}
            className={`p-3 border rounded-lg flex flex-col items-center gap-2 text-xs font-bold transition-all relative overflow-hidden ${
                color === 'red' 
                ? 'bg-red-900/10 hover:bg-red-900/30 border-red-500/20 text-red-400' 
                : 'bg-slate-800/50 hover:bg-slate-700 border-white/5 text-slate-300'
            }`}
        >
            {isProcessing ? (
                <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
            ) : isSuccess ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
                <Icon className={`w-4 h-4 ${color === 'red' ? 'text-red-400' : 'text-indigo-400'}`} />
            )}
            
            <span>{isSuccess ? 'DONE' : label}</span>
            
            {isProcessing && (
                <div className="absolute bottom-0 left-0 h-1 bg-indigo-500 animate-[progress_2s_ease-in-out_infinite] w-full"></div>
            )}
        </button>
      );
  };

  return (
    <div className="flex flex-col h-full p-6 overflow-hidden">
      <header className="mb-6 flex justify-between items-end flex-shrink-0">
        <div>
          <h2 className="text-2xl font-bold text-white font-tech flex items-center gap-3">
            <TerminalSquare className="text-indigo-500 w-6 h-6" />
            INFRASTRUCTURE COMMAND CENTER
          </h2>
          <p className="text-slate-400 mt-1 font-mono text-xs flex items-center gap-2">
             <Globe className="w-3 h-3 text-emerald-500" />
             HOSTINGER VPS • 192.168.1.XXX • UBUNTU 22.04
          </p>
        </div>
        <div className="flex gap-2">
           <div className="flex items-center gap-2 px-3 py-1 bg-slate-800/50 rounded border border-slate-700">
               <span className="text-[10px] text-slate-400 font-mono">STATUS</span>
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
               <span className="text-xs font-bold text-emerald-400">ONLINE</span>
           </div>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-12 gap-6 overflow-hidden">
        {/* Left Column: Metrics & Services */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6 overflow-y-auto pr-2">
             {/* Resource Gauges */}
             <div className="glass-panel p-5 rounded-xl border border-white/5 space-y-6">
                 <div className="flex items-center justify-between border-b border-white/5 pb-2">
                     <h3 className="text-sm font-bold text-white font-tech tracking-wide">LIVE TELEMETRY</h3>
                     <Activity className="w-4 h-4 text-indigo-400" />
                 </div>

                 <div className="space-y-4">
                     {/* CPU */}
                     <div className="space-y-1">
                         <div className="flex justify-between text-xs font-mono text-slate-400">
                             <span className="flex items-center gap-2"><Cpu className="w-3 h-3" /> CPU Load</span>
                             <span>{stats.cpu.toFixed(1)}%</span>
                         </div>
                         <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                             <div className="h-full bg-indigo-500 transition-all duration-500" style={{ width: `${stats.cpu}%` }}></div>
                         </div>
                     </div>

                     {/* RAM */}
                     <div className="space-y-1">
                         <div className="flex justify-between text-xs font-mono text-slate-400">
                             <span className="flex items-center gap-2"><HardDrive className="w-3 h-3" /> Memory (RAM)</span>
                             <span>{stats.ram.toFixed(1)}%</span>
                         </div>
                         <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                             <div className="h-full bg-pink-500 transition-all duration-500" style={{ width: `${stats.ram}%` }}></div>
                         </div>
                     </div>

                     {/* Disk */}
                     <div className="space-y-1">
                         <div className="flex justify-between text-xs font-mono text-slate-400">
                             <span className="flex items-center gap-2"><Database className="w-3 h-3" /> Disk Usage</span>
                             <span>{stats.disk.toFixed(1)}%</span>
                         </div>
                         <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                             <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${stats.disk}%` }}></div>
                         </div>
                     </div>
                 </div>
             </div>

             {/* Quick Actions */}
             <div className="glass-panel p-5 rounded-xl border border-white/5">
                 <div className="flex items-center justify-between border-b border-white/5 pb-2 mb-4">
                     <h3 className="text-sm font-bold text-white font-tech tracking-wide">SERVICE CONTROL</h3>
                     <Power className="w-4 h-4 text-indigo-400" />
                 </div>
                 <div className="grid grid-cols-2 gap-3">
                     <ActionButton name="restart_nginx" icon={RefreshCw} label="RESTART NGINX" />
                     <ActionButton name="restart_pm2" icon={Box} label="RELOAD PM2" />
                     <ActionButton name="flush_redis" icon={Database} label="FLUSH REDIS" />
                     <ActionButton name="reboot_vps" icon={Power} label="REBOOT VPS" color="red" />
                 </div>
             </div>
        </div>

        {/* Right Column: Terminal & Processes */}
        <div className="col-span-12 lg:col-span-8 flex flex-col min-h-[400px]">
             {/* Tabs */}
             <div className="flex gap-1 mb-4">
                 <button 
                    onClick={() => setActiveTab('dashboard')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${activeTab === 'dashboard' ? 'bg-indigo-600 text-white' : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800'}`}
                 >
                    ACTIVE PROCESSES
                 </button>
                 <button 
                    onClick={() => setActiveTab('terminal')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors ${activeTab === 'terminal' ? 'bg-indigo-600 text-white' : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800'}`}
                 >
                    WEB SSH TERMINAL
                 </button>
             </div>

             <div className="flex-1 glass-panel rounded-xl border border-white/5 overflow-hidden flex flex-col">
                {activeTab === 'dashboard' && (
                    <div className="flex-1 overflow-y-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="text-xs font-mono text-slate-500 bg-slate-900/50 border-b border-white/5">
                                    <th className="p-4">SERVICE NAME</th>
                                    <th className="p-4">STATUS</th>
                                    <th className="p-4">CPU</th>
                                    <th className="p-4">MEM</th>
                                    <th className="p-4 text-right">UPTIME</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm text-slate-300">
                                {processes.map(proc => (
                                    <tr key={proc.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                        <td className="p-4 flex items-center gap-2">
                                            <Box className="w-4 h-4 text-slate-500" />
                                            <span className="font-bold">{proc.name}</span>
                                        </td>
                                        <td className="p-4">
                                            <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/20">
                                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                                                RUNNING
                                            </span>
                                        </td>
                                        <td className="p-4 font-mono text-xs">{proc.cpu}%</td>
                                        <td className="p-4 font-mono text-xs">{proc.ram}MB</td>
                                        <td className="p-4 text-right font-mono text-xs text-slate-500">{proc.uptime}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'terminal' && (
                    <div className="flex-1 bg-[#020617] p-4 font-mono text-sm flex flex-col">
                        <div className="flex-1 overflow-y-auto space-y-1 custom-scrollbar">
                             {terminalHistory.map((line, i) => (
                                 <div key={i} className={`${line.type === 'command' ? 'text-indigo-400 mt-2 font-bold' : 'text-slate-300'} break-words whitespace-pre-wrap`}>
                                     {line.text}
                                 </div>
                             ))}
                             <div ref={terminalEndRef} />
                        </div>
                        <form onSubmit={handleTerminalSubmit} className="mt-2 flex gap-2 items-center border-t border-white/10 pt-2">
                            <span className="text-emerald-500 font-bold select-none">root@vps:~#</span>
                            <input 
                                type="text" 
                                value={terminalInput}
                                onChange={(e) => setTerminalInput(e.target.value)}
                                className="flex-1 bg-transparent outline-none text-white focus:ring-0 border-none p-0"
                                autoFocus
                                spellCheck={false}
                            />
                        </form>
                    </div>
                )}
             </div>
        </div>
      </div>
    </div>
  );
};
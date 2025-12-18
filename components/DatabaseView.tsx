
import React, { useState } from 'react';
import { Database, Table, Search, Play, RefreshCw, Plus, MoreVertical, Server, HardDrive, Key } from 'lucide-react';

export const DatabaseView: React.FC = () => {
  const [query, setQuery] = useState('SELECT * FROM users WHERE active = true LIMIT 10;');
  const [activeTable, setActiveTable] = useState('users');
  const [results, setResults] = useState<any[] | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const tables = [
    { name: 'users', rows: 1240, size: '4.2 MB' },
    { name: 'projects', rows: 85, size: '1.1 MB' },
    { name: 'deployments', rows: 342, size: '2.8 MB' },
    { name: 'api_logs', rows: 15400, size: '45 MB' },
    { name: 'model_configs', rows: 12, size: '24 KB' },
  ];

  const runQuery = () => {
    setIsLoading(true);
    // Simulate DB Latency
    setTimeout(() => {
      setResults([
        { id: 1, email: 'admin@nagra.ai', role: 'super_admin', active: true, created_at: '2023-11-01T10:00:00Z' },
        { id: 2, email: 'dev@client.com', role: 'developer', active: true, created_at: '2024-01-15T14:30:00Z' },
        { id: 3, email: 'audit@system.local', role: 'auditor', active: true, created_at: '2024-02-20T09:15:00Z' },
      ]);
      setIsLoading(false);
    }, 600);
  };

  return (
    <div className="flex h-full bg-[#020617] overflow-hidden">
      {/* Schema Sidebar */}
      <div className="w-64 bg-[#0b1120] border-r border-white/5 flex flex-col">
        <div className="p-4 border-b border-white/5">
           <h2 className="text-sm font-bold text-white font-tech flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-400" /> DATA FORGE
           </h2>
           <p className="text-[10px] text-slate-500 font-mono mt-1">POSTGRESQL • 15.4</p>
        </div>
        <div className="p-2">
            <div className="bg-slate-900 rounded-lg p-2 mb-2 flex items-center gap-2 border border-slate-700/50">
                <Search className="w-3 h-3 text-slate-500" />
                <input type="text" placeholder="Search tables..." className="bg-transparent text-xs outline-none text-slate-300 w-full" />
            </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-2 mb-2 mt-2">Public Schema</div>
            {tables.map(table => (
                <button 
                    key={table.name}
                    onClick={() => setActiveTable(table.name)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs group transition-colors ${activeTable === table.name ? 'bg-indigo-600/20 text-indigo-300' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
                >
                    <div className="flex items-center gap-2">
                        <Table className="w-3 h-3" />
                        <span>{table.name}</span>
                    </div>
                    <span className="text-[10px] opacity-50 font-mono">{table.rows}</span>
                </button>
            ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
          {/* SQL Editor */}
          <div className="h-1/2 flex flex-col border-b border-white/5">
               <div className="h-10 bg-[#0b1120] border-b border-white/5 flex items-center justify-between px-4">
                   <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                       <Server className="w-3 h-3" /> hostinger-vps-01 
                       <span className="text-slate-600">/</span> 
                       <span className="text-indigo-400">nagra_production</span>
                   </div>
                   <div className="flex items-center gap-2">
                       <button onClick={runQuery} className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded flex items-center gap-2 transition-colors">
                           {isLoading ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3 fill-current" />}
                           RUN
                       </button>
                   </div>
               </div>
               <div className="flex-1 bg-[#020617] p-4 relative group">
                   <textarea 
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      className="w-full h-full bg-transparent text-slate-200 font-code text-sm outline-none resize-none"
                      spellCheck="false"
                   />
               </div>
          </div>

          {/* Results */}
          <div className="flex-1 bg-[#0b1120] flex flex-col overflow-hidden">
               <div className="h-10 border-b border-white/5 flex items-center px-4 gap-4">
                   <button className="text-xs font-bold text-white border-b-2 border-indigo-500 h-full">Results</button>
                   <button className="text-xs font-bold text-slate-500 hover:text-slate-300 h-full">Messages</button>
                   <button className="text-xs font-bold text-slate-500 hover:text-slate-300 h-full">Query Plan</button>
               </div>
               <div className="flex-1 overflow-auto p-4">
                   {results ? (
                       <table className="w-full text-left border-collapse">
                           <thead>
                               <tr className="border-b border-white/10 text-xs font-mono text-slate-500 uppercase">
                                   {Object.keys(results[0]).map(key => (
                                       <th key={key} className="p-3 font-normal">{key}</th>
                                   ))}
                               </tr>
                           </thead>
                           <tbody className="text-sm text-slate-300 font-mono">
                               {results.map((row, i) => (
                                   <tr key={i} className="border-b border-white/5 hover:bg-white/5">
                                       {Object.values(row).map((val: any, j) => (
                                           <td key={j} className="p-3">{val.toString()}</td>
                                       ))}
                                   </tr>
                               ))}
                           </tbody>
                       </table>
                   ) : (
                       <div className="h-full flex flex-col items-center justify-center text-slate-600 opacity-50">
                           <Database className="w-12 h-12 mb-2" />
                           <p className="text-sm font-mono">NO RESULTS TO DISPLAY</p>
                       </div>
                   )}
               </div>
               <div className="h-8 bg-[#020617] border-t border-white/5 flex items-center px-4 text-[10px] font-mono text-slate-500 justify-between">
                   <span>{results ? `${results.length} rows affected` : 'Ready'}</span>
                   <span>Ln 1, Col 1</span>
               </div>
          </div>
      </div>
    </div>
  );
};

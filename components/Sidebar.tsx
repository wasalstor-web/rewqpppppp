
import React from 'react';
import { LayoutDashboard, Code2, Terminal, Database, Cpu, Eye, Mic, Volume2, Settings, Box, GitMerge } from 'lucide-react';
import { AppView } from '../types';

export const Sidebar: React.FC<{ current: AppView, set: (v: AppView) => void }> = ({ current, set }) => {
  const items = [
    { id: AppView.DASHBOARD, icon: LayoutDashboard },
    { id: AppView.IDE, icon: Code2 },
    { id: AppView.SERVER, icon: Terminal },
    { id: AppView.DATABASE, icon: Database },
    { id: AppView.CICD, icon: GitMerge },
    { id: AppView.MODELS, icon: Cpu },
    { id: AppView.VISION, icon: Eye },
    { id: AppView.LIVE, icon: Mic },
    { id: AppView.TTS, icon: Volume2 },
    { id: AppView.SETTINGS, icon: Settings },
  ];

  return (
    <div className="w-16 h-full bg-slate-950 border-r border-white/5 flex flex-col items-center py-6 gap-6">
      <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
        <Box className="text-white w-6 h-6" />
      </div>
      <div className="flex-1 flex flex-col gap-4">
        {items.map(item => (
          <button
            key={item.id}
            onClick={() => set(item.id)}
            className={`p-3 rounded-xl transition-all ${current === item.id ? 'bg-indigo-600/20 text-indigo-400' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
          >
            <item.icon size={20} />
          </button>
        ))}
      </div>
    </div>
  );
};

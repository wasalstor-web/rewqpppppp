
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { Workspace } from './components/Workspace';
import { VisionView } from './components/VisionView';
import { TTSView } from './components/TTSView';
import { ServerControlView } from './components/ServerControlView';
import { DatabaseView } from './components/DatabaseView';
import { ModelManagementView } from './components/ModelManagementView';
import { LiveView } from './components/LiveView';
import { SettingsView } from './components/SettingsView';
import { CloudStorageView } from './components/CloudStorageView';
import { CICDView } from './components/CICDView';
import { CommandPalette } from './components/CommandPalette';
import { AppView } from './types';

export default function App() {
  const [view, setView] = useState<AppView>(AppView.DASHBOARD);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const renderView = () => {
    switch (view) {
      case AppView.DASHBOARD: return <DashboardView />;
      case AppView.IDE: return <Workspace />;
      case AppView.SERVER: return <ServerControlView />;
      case AppView.DATABASE: return <DatabaseView />;
      case AppView.STORAGE: return <CloudStorageView />;
      case AppView.MODELS: return <ModelManagementView />;
      case AppView.VISION: return <VisionView />;
      case AppView.LIVE: return <LiveView />;
      case AppView.TTS: return <TTSView />;
      case AppView.CICD: return <CICDView />;
      case AppView.SETTINGS: return <SettingsView />;
      default: return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#020617] text-slate-100 overflow-hidden relative">
      <Sidebar current={view} set={setView} />
      <main className="flex-1 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500/5 to-transparent pointer-events-none" />
        {renderView()}
      </main>
      <CommandPalette 
        isOpen={isCommandPaletteOpen} 
        onClose={() => setIsCommandPaletteOpen(false)} 
        onNavigate={(v) => setView(v)} 
      />
    </div>
  );
}

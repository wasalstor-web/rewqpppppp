
import React, { useState, useEffect, useRef } from 'react';
import { Search, ArrowRight, Monitor, Eye, Mic, Volume2, RefreshCw, Command as CommandIcon, Network, Settings, FileText, HelpCircle, TerminalSquare, LayoutDashboard, Database, HardDrive, GitMerge } from 'lucide-react';
import { AppView } from '../types';

interface Command {
  id: string;
  label: string;
  category: string;
  icon: React.ElementType;
  action: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: AppView) => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands: Command[] = [
    { id: 'nav-dash', label: 'Mission Control', category: 'View', icon: LayoutDashboard, action: () => onNavigate(AppView.DASHBOARD) },
    { id: 'nav-ide', label: 'Architect IDE', category: 'View', icon: Monitor, action: () => onNavigate(AppView.IDE) },
    { id: 'nav-server', label: 'Server Command Center', category: 'View', icon: TerminalSquare, action: () => onNavigate(AppView.SERVER) },
    { id: 'nav-db', label: 'Data Forge (SQL)', category: 'View', icon: Database, action: () => onNavigate(AppView.DATABASE) },
    { id: 'nav-cicd', label: 'CI/CD Pipelines', category: 'View', icon: GitMerge, action: () => onNavigate(AppView.CICD) },
    { id: 'nav-storage', label: 'Cloud Storage', category: 'View', icon: HardDrive, action: () => onNavigate(AppView.STORAGE) },
    { id: 'nav-models', label: 'Neural Registry', category: 'View', icon: Network, action: () => onNavigate(AppView.MODELS) },
    { id: 'nav-vision', label: 'Visual Cortex', category: 'View', icon: Eye, action: () => onNavigate(AppView.VISION) },
    { id: 'nav-live', label: 'Live Uplink', category: 'View', icon: Mic, action: () => onNavigate(AppView.LIVE) },
    { id: 'nav-tts', label: 'Vocal Synthesizer', category: 'View', icon: Volume2, action: () => onNavigate(AppView.TTS) },
    { id: 'nav-settings', label: 'System Configuration', category: 'System', icon: Settings, action: () => onNavigate(AppView.SETTINGS) },
    { id: 'sys-reload', label: 'Reboot Interface', category: 'System', icon: RefreshCw, action: () => window.location.reload() },
    { id: 'sys-docs', label: 'Documentation', category: 'Help', icon: FileText, action: () => window.open('https://docs.nagra.ai', '_blank') },
  ];

  const filteredCommands = commands.filter(cmd =>
    cmd.label.toLowerCase().includes(query.toLowerCase()) ||
    cmd.category.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % filteredCommands.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + filteredCommands.length) % filteredCommands.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action();
          onClose();
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredCommands, selectedIndex, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh] px-4">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}></div>
      
      <div className="w-full max-w-xl relative bg-[#0f172a] border border-indigo-500/30 rounded-xl shadow-[0_0_50px_rgba(99,102,241,0.15)] overflow-hidden ring-1 ring-white/10 flex flex-col animate-in fade-in zoom-in-95 duration-200 scale-100">
        <div className="flex items-center px-4 py-4 border-b border-indigo-500/20 bg-slate-900/50">
          <CommandIcon className="w-5 h-5 text-indigo-400 mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
            }}
            placeholder="Type a command..."
            className="flex-1 bg-transparent border-none outline-none text-white placeholder-slate-500 font-mono text-sm h-6"
          />
          <div className="flex items-center gap-2">
             <span className="text-[10px] font-mono text-slate-500 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">ESC</span>
          </div>
        </div>

        <div className="max-h-[60vh] overflow-y-auto py-2 bg-[#0f172a]/95">
          {filteredCommands.length === 0 ? (
            <div className="px-4 py-8 text-center text-slate-500 text-sm font-mono">
              No commands found.
            </div>
          ) : (
            filteredCommands.map((cmd, index) => (
              <button
                key={cmd.id}
                onClick={() => {
                  cmd.action();
                  onClose();
                }}
                onMouseEnter={() => setSelectedIndex(index)}
                className={`w-full flex items-center px-4 py-3 text-left transition-all duration-200 ${
                  index === selectedIndex 
                    ? 'bg-indigo-600/10 border-l-2 border-indigo-500 pl-5' 
                    : 'border-l-2 border-transparent pl-4 hover:bg-white/5'
                }`}
              >
                <cmd.icon className={`w-5 h-5 mr-4 ${index === selectedIndex ? 'text-indigo-400' : 'text-slate-500'}`} />
                <div className="flex-1">
                   <span className={`block text-sm font-bold font-tech tracking-wide ${index === selectedIndex ? 'text-white' : 'text-slate-300'}`}>
                     {cmd.label}
                   </span>
                   <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">
                     {cmd.category}
                   </span>
                </div>
                {index === selectedIndex && <ArrowRight className="w-4 h-4 text-indigo-400" />}
              </button>
            ))
          )}
        </div>
        
        <div className="bg-slate-900 px-4 py-2 border-t border-indigo-500/20 flex justify-between items-center text-[10px] text-slate-500 font-mono">
            <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                <span>SYSTEM READY</span>
            </div>
            <span>NAGRA OS // CMD_PALETTE</span>
        </div>
      </div>
    </div>
  );
};

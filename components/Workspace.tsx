
import React, { useState, useEffect } from 'react';
import { projectStore } from '../services/projectState';
import { ChatView } from './ChatView';
import { Folder, File, ChevronRight, ChevronDown, Play, Save } from 'lucide-react';

export const Workspace: React.FC = () => {
  const [state, setState] = useState(projectStore.getState());
  const [content, setContent] = useState('');

  useEffect(() => {
    const unsubscribe = projectStore.subscribe(setState);
    // Fixed cleanup to return void
    return () => { unsubscribe(); };
  }, []);

  useEffect(() => {
    if (state.selectedFileId) setContent(projectStore.getState().root[0].children?.find(f => f.id === state.selectedFileId)?.content || '');
  }, [state.selectedFileId]);

  const onSave = () => {
    // Fixed: changed updateFile to updateFileContent to match the method in services/projectState.ts
    if (state.selectedFileId) projectStore.updateFileContent(state.selectedFileId, content);
  };

  return (
    <div className="flex h-full overflow-hidden">
      <div className="w-60 bg-slate-950 border-r border-white/5 flex flex-col">
        <div className="p-4 border-b border-white/5 text-[10px] font-mono text-slate-500 uppercase tracking-widest">Explorer</div>
        <div className="flex-1 overflow-y-auto p-2">
          {state.root.map(folder => (
            <div key={folder.id} className="space-y-1">
              <div className="flex items-center gap-2 p-1 text-slate-300 text-xs font-bold"><ChevronDown size={14} /><Folder size={14} className="text-indigo-400" /> {folder.name}</div>
              <div className="pl-4 space-y-1">
                {folder.children?.map(file => (
                  <div 
                    key={file.id} 
                    onClick={() => projectStore.selectFile(file.id)}
                    className={`flex items-center gap-2 p-1 text-xs cursor-pointer rounded-lg transition-all ${state.selectedFileId === file.id ? 'bg-indigo-600/20 text-white' : 'text-slate-500 hover:text-white'}`}
                  >
                    <File size={12} /> {file.name}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 flex flex-col bg-[#0b1120]">
        <div className="h-10 border-b border-white/5 flex items-center justify-between px-4 bg-slate-950/50">
          <span className="text-xs font-mono text-slate-400">{state.selectedFileId}</span>
          <div className="flex gap-2">
            <button onClick={onSave} className="p-1.5 hover:bg-white/5 text-slate-400 hover:text-white transition-all"><Save size={14} /></button>
            <button className="px-3 py-1 bg-emerald-600 text-white text-[10px] font-bold rounded-lg flex items-center gap-1"><Play size={10} fill="currentColor" /> RUN</button>
          </div>
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="flex-1 bg-transparent p-6 text-slate-300 font-code text-sm outline-none resize-none leading-relaxed"
          spellCheck="false"
        />
      </div>

      <div className="w-80 border-l border-white/5 bg-slate-950">
        <ChatView />
      </div>
    </div>
  );
};

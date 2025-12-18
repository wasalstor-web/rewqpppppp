
import React, { useEffect, useRef, useState } from 'react';
import { projectStore } from '../services/projectState';
import { CheckCircle2, Cloud, RefreshCw, Save } from 'lucide-react';

interface CodeEditorProps {
  fileId: string;
}

type SaveStatus = 'saved' | 'saving' | 'unsaved';

export const CodeEditor: React.FC<CodeEditorProps> = ({ fileId }) => {
  const [content, setContent] = useState('');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  
  // Refs to hold values for cleanup functions
  const contentRef = useRef(content);
  const fileIdRef = useRef(fileId);

  // Keep refs synced
  useEffect(() => {
    contentRef.current = content;
    fileIdRef.current = fileId;
  }, [content, fileId]);

  // Initial load
  useEffect(() => {
    const initialContent = projectStore.getFileContent(fileId);
    setContent(initialContent);
    setSaveStatus('saved');
    
    const unsubscribe = projectStore.subscribe((state: any) => {
      if (state.selectedFileId === fileId) {
         const currentStoreContent = projectStore.getFileContent(fileId);
         if (currentStoreContent !== contentRef.current && saveStatus === 'saved') {
            setContent(currentStoreContent);
         }
      }
    });
    // Fixed cleanup to return void
    return () => { unsubscribe(); };
  }, [fileId]);

  // Auto-save Logic
  useEffect(() => {
    if (saveStatus === 'saved') return;

    const timer = setTimeout(() => {
      setSaveStatus('saving');
      
      setTimeout(() => {
        projectStore.updateFileContent(fileId, content);
        setSaveStatus('saved');
      }, 600);
      
    }, 2000);

    return () => clearTimeout(timer);
  }, [content, fileId, saveStatus]);

  // Save on unmount or file switch
  useEffect(() => {
    return () => {
      if (saveStatus !== 'saved') {
        projectStore.updateFileContent(fileIdRef.current, contentRef.current);
      }
    };
  }, [saveStatus]);

  // Syntax highlighting
  useEffect(() => {
    if ((window as any).Prism) {
      (window as any).Prism.highlightAll();
    }
  }, [content, fileId]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value;
    setContent(newContent);
    setSaveStatus('unsaved');
  };

  const handleScroll = () => {
    if (textareaRef.current && preRef.current) {
      preRef.current.scrollTop = textareaRef.current.scrollTop;
      preRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const getLang = (id: string) => {
    if (id.endsWith('tsx') || id.endsWith('ts')) return 'typescript';
    if (id.endsWith('js') || id.endsWith('jsx')) return 'javascript';
    if (id.endsWith('html')) return 'html';
    if (id.endsWith('css')) return 'css';
    if (id.endsWith('json')) return 'json';
    if (id.endsWith('yml') || id.endsWith('yaml')) return 'yaml';
    if (id.endsWith('sql')) return 'sql';
    if (id.includes('Dockerfile')) return 'docker';
    return 'markdown';
  };

  return (
    <div className="relative w-full h-full bg-[#0b1120] overflow-hidden font-code text-sm group">
      {/* Syntax Highlighting Layer (Underlay) */}
      <pre
        ref={preRef}
        className={`absolute inset-0 m-0 p-4 pointer-events-none overflow-hidden language-${getLang(fileId)} pb-10`}
        aria-hidden="true"
      >
        <code className={`language-${getLang(fileId)}`}>{content}</code>
      </pre>

      {/* Editing Layer (Overlay) */}
      <textarea
        ref={textareaRef}
        value={content}
        onChange={handleChange}
        onScroll={handleScroll}
        className="absolute inset-0 w-full h-full bg-transparent text-transparent caret-white p-4 border-none resize-none focus:outline-none font-code leading-relaxed z-10 whitespace-pre selection:bg-indigo-500/30 pb-10"
        spellCheck="false"
        autoCapitalize="off"
        autoComplete="off"
      />

      {/* Status Bar */}
      <div className="absolute bottom-4 right-4 z-20 flex items-center gap-3">
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-md border transition-colors duration-300 ${
            saveStatus === 'saved' 
            ? 'bg-emerald-50/10 border-emerald-500/30 text-emerald-400' 
            : saveStatus === 'saving'
            ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'
            : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
        }`}>
            {saveStatus === 'saved' && <CheckCircle2 className="w-3 h-3" />}
            {saveStatus === 'saving' && <RefreshCw className="w-3 h-3 animate-spin" />}
            {saveStatus === 'unsaved' && <Cloud className="w-3 h-3" />}
            
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider">
                {saveStatus === 'saved' ? 'Saved' : saveStatus === 'saving' ? 'Saving...' : 'Unsaved'}
            </span>
        </div>

        <div className="px-3 py-1.5 rounded-full bg-slate-800/80 border border-white/10 text-slate-400 text-[10px] font-mono uppercase tracking-wider">
            {getLang(fileId)}
        </div>
      </div>
    </div>
  );
};

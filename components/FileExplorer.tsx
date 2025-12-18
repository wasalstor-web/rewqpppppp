
import React, { useState, useEffect } from 'react';
import { FileNode, ProjectState } from '../types';
import { projectStore } from '../services/projectState';
import { Folder, FolderOpen, FileCode, FileJson, FileType2, File, ChevronRight, ChevronDown } from 'lucide-react';

const FileIcon = ({ name }: { name: string }) => {
  if (name.endsWith('.tsx') || name.endsWith('.ts')) return <FileCode className="w-4 h-4 text-blue-400" />;
  if (name.endsWith('.css')) return <FileType2 className="w-4 h-4 text-sky-300" />;
  if (name.endsWith('.json')) return <FileJson className="w-4 h-4 text-yellow-400" />;
  return <File className="w-4 h-4 text-slate-400" />;
};

interface FileTreeNodeProps {
  node: FileNode;
  depth: number;
  selectedId: string | null;
}

const FileTreeNode: React.FC<FileTreeNodeProps> = ({ node, depth, selectedId }) => {
  const isSelected = node.id === selectedId;

  const handleClick = () => {
    if (node.type === 'folder') {
      projectStore.toggleFolder(node.id);
    } else {
      projectStore.selectFile(node.id);
    }
  };

  return (
    <div>
      <div
        onClick={handleClick}
        className={`flex items-center gap-1.5 py-1 px-2 cursor-pointer transition-colors select-none ${
          isSelected ? 'bg-indigo-500/20 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
        }`}
        style={{ paddingLeft: `${depth * 12 + 12}px` }}
      >
        {node.type === 'folder' && (
          <span className="text-slate-500">
            {node.isOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          </span>
        )}
        
        {node.type === 'folder' ? (
          node.isOpen ? <FolderOpen className="w-4 h-4 text-indigo-400" /> : <Folder className="w-4 h-4 text-indigo-400" />
        ) : (
          <FileIcon name={node.name} />
        )}
        
        <span className="text-xs font-medium truncate">{node.name}</span>
      </div>
      
      {node.type === 'folder' && node.isOpen && node.children?.map(child => (
        <FileTreeNode key={child.id} node={child} depth={depth + 1} selectedId={selectedId} />
      ))}
    </div>
  );
};

export const FileExplorer: React.FC = () => {
  const [state, setState] = useState<ProjectState>(projectStore.getState());

  useEffect(() => {
    const unsubscribe = projectStore.subscribe(setState);
    // Fixed cleanup to return void
    return () => { unsubscribe(); };
  }, []);

  return (
    <div className="h-full flex flex-col">
      <div className="p-3 border-b border-white/5 flex items-center justify-between">
        <span className="text-xs font-bold text-slate-400 font-tech tracking-wider uppercase">Explorer</span>
      </div>
      <div className="flex-1 overflow-y-auto py-2">
        {state.root.map(node => (
          <FileTreeNode key={node.id} node={node} depth={0} selectedId={state.selectedFileId} />
        ))}
      </div>
    </div>
  );
};

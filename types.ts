
export enum AppView {
  DASHBOARD = 'DASHBOARD',
  IDE = 'IDE',
  SERVER = 'SERVER',
  DATABASE = 'DATABASE',
  STORAGE = 'STORAGE',
  MODELS = 'MODELS',
  VISION = 'VISION',
  LIVE = 'LIVE',
  TTS = 'TTS',
  CICD = 'CICD',
  SETTINGS = 'SETTINGS'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isStreaming?: boolean;
}

export interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  content?: string;
  language?: string;
  children?: FileNode[];
  isOpen?: boolean;
}

export interface ProjectState {
  root: FileNode[];
  selectedFileId: string | null;
  openFiles: string[];
}

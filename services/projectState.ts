
import { FileNode, ProjectState } from '../types';

const INITIAL_PROJECT: FileNode[] = [
  {
    id: 'root',
    name: 'nagra-nexus',
    type: 'folder',
    isOpen: true,
    children: [
      { id: 'App.tsx', name: 'App.tsx', type: 'file', language: 'tsx', content: 'export default function App() { return <div>Nagra Nexus v1.0</div> }' },
      { id: 'index.css', name: 'index.css', type: 'file', language: 'css', content: 'body { background: #000; }' },
      { id: 'config.json', name: 'config.json', type: 'file', language: 'json', content: '{\n  "version": "1.0.0",\n  "env": "production"\n}' }
    ]
  }
];

class ProjectStore {
  private state: ProjectState = { root: INITIAL_PROJECT, selectedFileId: 'App.tsx', openFiles: ['App.tsx'] };
  private listeners: Set<Function> = new Set();

  subscribe(fn: Function) {
    this.listeners.add(fn);
    return () => { this.listeners.delete(fn); };
  }

  getState() { return this.state; }

  getFileContent(id: string): string {
    const find = (nodes: FileNode[]): string | undefined => {
      for (const node of nodes) {
        if (node.id === id) return node.content;
        if (node.children) {
          const found = find(node.children);
          if (found !== undefined) return found;
        }
      }
      return undefined;
    };
    return find(this.state.root) || '';
  }

  selectFile(id: string) {
    this.state.selectedFileId = id;
    if (!this.state.openFiles.includes(id)) this.state.openFiles.push(id);
    this.notify();
  }

  updateFileContent(id: string, content: string) {
    const findAndUpdate = (nodes: FileNode[]) => {
      for (const node of nodes) {
        if (node.id === id) { node.content = content; return true; }
        if (node.children && findAndUpdate(node.children)) return true;
      }
      return false;
    };
    findAndUpdate(this.state.root);
    this.notify();
  }

  toggleFolder(id: string) {
    const findAndToggle = (nodes: FileNode[]) => {
      for (const node of nodes) {
        if (node.id === id) { node.isOpen = !node.isOpen; return true; }
        if (node.children && findAndToggle(node.children)) return true;
      }
      return false;
    };
    findAndToggle(this.state.root);
    this.notify();
  }

  writeFile(path: string, content: string) {
    const parts = path.split('/');
    const fileName = parts.pop()!;
    this.state.root[0].children?.push({ id: fileName, name: fileName, type: 'file', content, language: fileName.split('.').pop() });
    this.selectFile(fileName);
    this.notify();
  }

  updateEnvVar(key: string, value: string) {
    const root = this.state.root[0];
    let envFile = root.children?.find(f => f.name === '.env');
    if (envFile) {
      const lines = (envFile.content || '').split('\n');
      const index = lines.findIndex(l => l.startsWith(`${key}=`));
      if (index !== -1) lines[index] = `${key}=${value}`;
      else lines.push(`${key}=${value}`);
      envFile.content = lines.join('\n');
    } else {
      this.writeFile('.env', `${key}=${value}`);
    }
    this.notify();
  }

  private notify() { this.listeners.forEach(fn => fn(this.state)); }
}

export const projectStore = new ProjectStore();


import React, { useState } from 'react';
import { HardDrive, Cloud, Search, Folder, FileText, Image, FileCode, Upload, MoreHorizontal, Plus } from 'lucide-react';

export const CloudStorageView: React.FC = () => {
  const [provider, setProvider] = useState<'s3' | 'gdrive' | 'pcloud'>('s3');
  
  const files = [
    { name: 'training-dataset-v1.jsonl', size: '450 MB', type: 'data', date: '2024-03-10' },
    { name: 'model-weights-checkpoints/', size: '-', type: 'folder', date: '2024-03-12' },
    { name: 'user-uploads/', size: '-', type: 'folder', date: '2024-03-14' },
    { name: 'architecture-diagram.png', size: '2.4 MB', type: 'image', date: '2024-03-15' },
    { name: 'config.yaml', size: '4 KB', type: 'code', date: '2024-03-15' },
  ];

  return (
    <div className="flex h-full p-8 overflow-hidden flex-col">
        <header className="mb-8 flex justify-between items-end">
            <div>
                <h2 className="text-3xl font-bold text-white font-tech flex items-center gap-3">
                    <HardDrive className="text-blue-400 w-8 h-8" />
                    CLOUD STORAGE
                </h2>
                <p className="text-slate-400 mt-1 font-mono text-sm">UNIFIED ASSET MANAGEMENT • S3 / GDRIVE / PCLOUD</p>
            </div>
            <button className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-xs font-bold font-mono tracking-wider flex items-center gap-2 transition-colors shadow-lg">
                <Upload className="w-4 h-4" />
                UPLOAD FILE
            </button>
        </header>

        <div className="flex-1 glass-panel rounded-2xl border border-white/10 flex overflow-hidden">
            {/* Left Sidebar: Providers */}
            <div className="w-64 bg-[#0b1120] border-r border-white/5 p-4 flex flex-col gap-4">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-widest px-2">Connected Providers</div>
                <button 
                    onClick={() => setProvider('s3')}
                    className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${provider === 's3' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'text-slate-400 hover:bg-white/5'}`}
                >
                    <div className="w-8 h-8 rounded bg-[#020617] flex items-center justify-center border border-white/10"><Cloud className="w-4 h-4" /></div>
                    <div className="text-left">
                        <div className="text-sm font-bold">AWS S3</div>
                        <div className="text-[10px] opacity-60">nagra-assets-bucket</div>
                    </div>
                </button>
                <button 
                    onClick={() => setProvider('gdrive')}
                    className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${provider === 'gdrive' ? 'bg-green-500/20 text-green-300 border border-green-500/30' : 'text-slate-400 hover:bg-white/5'}`}
                >
                    <div className="w-8 h-8 rounded bg-[#020617] flex items-center justify-center border border-white/10"><HardDrive className="w-4 h-4" /></div>
                    <div className="text-left">
                        <div className="text-sm font-bold">Google Drive</div>
                        <div className="text-[10px] opacity-60">team@nagra.ai</div>
                    </div>
                </button>
                 <button 
                    onClick={() => setProvider('pcloud')}
                    className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${provider === 'pcloud' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'text-slate-400 hover:bg-white/5'}`}
                >
                    <div className="w-8 h-8 rounded bg-[#020617] flex items-center justify-center border border-white/10"><Cloud className="w-4 h-4" /></div>
                    <div className="text-left">
                        <div className="text-sm font-bold">PCloud</div>
                        <div className="text-[10px] opacity-60">Encrypted Storage</div>
                    </div>
                </button>

                <button className="mt-auto flex items-center justify-center gap-2 p-3 rounded-lg border border-dashed border-slate-600 text-slate-500 hover:text-white hover:border-slate-400 text-xs font-bold transition-colors">
                    <Plus className="w-4 h-4" /> Connect New
                </button>
            </div>

            {/* File Browser */}
            <div className="flex-1 flex flex-col bg-[#020617]">
                <div className="h-14 border-b border-white/5 flex items-center justify-between px-6">
                    <div className="flex items-center gap-2 text-slate-400 text-sm">
                        <span className="hover:text-white cursor-pointer">Bucket</span>
                        <span>/</span>
                        <span className="text-white font-bold">projects</span>
                        <span>/</span>
                        <span className="text-white font-bold">ai-models</span>
                    </div>
                    <div className="bg-slate-900 rounded-lg p-2 flex items-center gap-2 border border-slate-700/50 w-64">
                        <Search className="w-4 h-4 text-slate-500" />
                        <input type="text" placeholder="Filter files..." className="bg-transparent text-xs outline-none text-slate-300 w-full" />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-6">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="text-xs font-mono text-slate-500 uppercase border-b border-white/5">
                                <th className="pb-4 pl-2 w-1/2">Name</th>
                                <th className="pb-4">Date Modified</th>
                                <th className="pb-4">Type</th>
                                <th className="pb-4">Size</th>
                                <th className="pb-4 text-right pr-2">Action</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm text-slate-300">
                            {files.map((file, idx) => (
                                <tr key={idx} className="border-b border-white/5 hover:bg-white/5 group cursor-pointer">
                                    <td className="py-3 pl-2 flex items-center gap-3">
                                        {file.type === 'folder' ? <Folder className="w-4 h-4 text-indigo-400 fill-indigo-400/20" /> : 
                                         file.type === 'image' ? <Image className="w-4 h-4 text-pink-400" /> :
                                         file.type === 'code' ? <FileCode className="w-4 h-4 text-blue-400" /> :
                                         <FileText className="w-4 h-4 text-slate-400" />}
                                        <span className={file.type === 'folder' ? 'font-bold text-white' : ''}>{file.name}</span>
                                    </td>
                                    <td className="py-3 text-slate-500 text-xs font-mono">{file.date}</td>
                                    <td className="py-3 text-slate-500 text-xs uppercase">{file.type}</td>
                                    <td className="py-3 text-slate-500 text-xs font-mono">{file.size}</td>
                                    <td className="py-3 text-right pr-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button className="p-1 hover:bg-white/10 rounded"><MoreHorizontal className="w-4 h-4" /></button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
  );
};

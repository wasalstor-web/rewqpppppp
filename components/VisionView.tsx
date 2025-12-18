
import React, { useState } from 'react';
import { Eye, Upload, Loader2, Sparkles } from 'lucide-react';
import { analyzeImage } from '../services/gemini';

export const VisionView: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');

  const onUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setImage(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const onAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const base64 = image.split(',')[1];
      const res = await analyzeImage(base64, 'image/png', 'Analyze this technical interface or architectural diagram.');
      setResult(res || '');
    } catch (e) {
      setResult('Optical failure.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 h-full flex flex-col gap-8 overflow-y-auto">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold font-tech flex items-center gap-3"><Eye className="text-pink-500" /> VISUAL CORTEX</h1>
          <p className="text-slate-500 text-xs font-mono uppercase tracking-widest mt-1">Image Analysis Unit</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-1">
        <div className="glass-panel rounded-3xl p-6 flex flex-col gap-6">
          <div className="aspect-video bg-slate-900 rounded-2xl border border-white/5 flex items-center justify-center relative overflow-hidden">
            {image ? <img src={image} className="w-full h-full object-contain" /> : <Eye size={48} className="text-slate-800" />}
          </div>
          <div className="flex gap-4">
            <label className="flex-1 bg-slate-800 hover:bg-slate-700 text-white py-3 rounded-xl cursor-pointer flex items-center justify-center gap-2 font-tech font-bold transition-all">
              <Upload size={18} /> UPLOAD SOURCE
              <input type="file" className="hidden" onChange={onUpload} />
            </label>
            <button 
              onClick={onAnalyze}
              disabled={!image || loading}
              className="flex-1 bg-pink-600 hover:bg-pink-500 disabled:opacity-50 text-white py-3 rounded-xl flex items-center justify-center gap-2 font-tech font-bold transition-all shadow-lg shadow-pink-500/20"
            >
              {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />} ANALYZE
            </button>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-6 bg-slate-950/50 flex flex-col">
          <h3 className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-4">Neural Output</h3>
          <div className="flex-1 text-slate-300 font-light text-sm leading-relaxed overflow-y-auto">
            {result || 'System idle. Awaiting visual data input...'}
          </div>
        </div>
      </div>
    </div>
  );
};

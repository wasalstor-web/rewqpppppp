
import React, { useState } from 'react';
import { Volume2, Play, Loader2 } from 'lucide-react';
import { synthesizeSpeech } from '../services/gemini';
import { TTS_VOICES } from '../constants';

export const TTSView: React.FC = () => {
  const [text, setText] = useState('Nagra neural network initialized. Systems operational.');
  const [voice, setVoice] = useState('Kore');
  const [loading, setLoading] = useState(false);

  const onSynthesize = async () => {
    if (!text || loading) return;
    setLoading(true);
    try {
      const b64 = await synthesizeSpeech(text, voice);
      if (b64) {
        const audio = new Audio(`data:audio/wav;base64,${b64}`);
        audio.play();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 h-full flex flex-col gap-8 max-w-4xl mx-auto">
      <header>
        <h1 className="text-3xl font-bold font-tech flex items-center gap-3"><Volume2 className="text-emerald-500" /> VOCAL SYNTHESIZER</h1>
        <p className="text-slate-500 text-xs font-mono uppercase tracking-widest mt-1">Waveform Generation Console</p>
      </header>

      <div className="glass-panel p-8 rounded-[40px] space-y-8 bg-slate-900/40">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full bg-slate-950 border border-white/10 rounded-3xl p-6 text-lg font-light text-emerald-50 focus:border-emerald-500 outline-none resize-none h-40 transition-all shadow-inner"
        />

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {TTS_VOICES.map(v => (
            <button
              key={v}
              onClick={() => setVoice(v)}
              className={`py-3 rounded-2xl text-[10px] font-bold uppercase transition-all border ${voice === v ? 'bg-emerald-600 border-emerald-400 text-white shadow-lg shadow-emerald-500/20' : 'bg-slate-800 border-white/5 text-slate-500 hover:text-slate-300'}`}
            >
              {v}
            </button>
          ))}
        </div>

        <button
          onClick={onSynthesize}
          disabled={loading}
          className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 py-5 rounded-3xl text-white font-tech font-bold text-xl tracking-wider transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-4"
        >
          {loading ? <Loader2 className="animate-spin" /> : <Play fill="currentColor" />} SYNTHESIZE AUDIO
        </button>
      </div>
    </div>
  );
};

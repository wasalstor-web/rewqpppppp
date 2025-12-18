
import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Radio, Activity, Zap } from 'lucide-react';
import { LiveClient } from '../services/liveClient';
import { TTS_VOICES } from '../constants';

export const LiveView: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedVoice, setSelectedVoice] = useState('Zephyr');
  const [status, setStatus] = useState<'idle' | 'connecting' | 'connected'>('idle');
  
  const clientRef = useRef<LiveClient | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    clientRef.current = new LiveClient();
    return () => {
      if (isActive) {
        clientRef.current?.disconnect();
      }
    };
  }, []);

  const toggleSession = async () => {
    if (isActive) {
      await clientRef.current?.disconnect();
      setIsActive(false);
      setStatus('idle');
    } else {
      setError(null);
      setStatus('connecting');
      try {
        await clientRef.current?.connect(selectedVoice);
        setIsActive(true);
        setStatus('connected');
        startVisualizer();
      } catch (e: any) {
        console.error(e);
        setError("Connection failed. Verify media permissions.");
        setStatus('idle');
      }
    }
  };

  const startVisualizer = () => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    const animate = () => {
      if (!isActive) return;
      
      const width = canvasRef.current!.width;
      const height = canvasRef.current!.height;
      ctx.clearRect(0, 0, width, height);

      // Circular Frequency Visualization (The Reactor Ring)
      const centerX = width / 2;
      const centerY = height / 2;
      const radius = 80;
      const time = Date.now() / 500;
      
      // Draw Core Glow
      const gradient = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, 120);
      gradient.addColorStop(0, 'rgba(99, 102, 241, 0.8)');
      gradient.addColorStop(0.5, 'rgba(236, 72, 153, 0.2)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Draw Rotating Rings
      ctx.strokeStyle = '#818cf8';
      ctx.lineWidth = 2;
      
      const bars = 60;
      for (let i = 0; i < bars; i++) {
         const angle = (i / bars) * Math.PI * 2 + time;
         const amplitude = Math.sin(i * 2 + time * 3) * 15 + Math.random() * 5;
         
         const x1 = centerX + Math.cos(angle) * radius;
         const y1 = centerY + Math.sin(angle) * radius;
         const x2 = centerX + Math.cos(angle) * (radius + amplitude);
         const y2 = centerY + Math.sin(angle) * (radius + amplitude);
         
         ctx.beginPath();
         ctx.moveTo(x1, y1);
         ctx.lineTo(x2, y2);
         ctx.stroke();
      }

      // Inner Core Pulse
      const coreSize = 40 + Math.sin(time * 4) * 5;
      ctx.beginPath();
      ctx.arc(centerX, centerY, coreSize, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(centerX, centerY, coreSize + 5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.stroke();

      animationRef.current = requestAnimationFrame(animate);
    };
    animate();
  };

  useEffect(() => {
    if (!isActive && animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      const ctx = canvasRef.current?.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current!.width, canvasRef.current!.height);
    }
  }, [isActive]);

  return (
    <div className="flex flex-col h-full items-center justify-center relative overflow-hidden">
        {/* 3D Background Grid */}
        <div className="absolute inset-0 pointer-events-none" style={{
            backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            transform: 'perspective(500px) rotateX(60deg) translateY(-100px) translateZ(-200px)',
            opacity: 0.3
        }}></div>

      <div className="relative z-10 w-full max-w-2xl flex flex-col items-center space-y-12">
        <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 mb-4">
                 <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`}></div>
                 <span className="text-[10px] font-mono uppercase text-indigo-300 tracking-widest">Realtime Voice Bridge</span>
            </div>
          <h2 className="text-4xl font-bold text-white font-tech tracking-tight flex items-center justify-center gap-4 drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
            GEMINI LIVE CORE
          </h2>
        </div>

        {/* Reactor Visualizer */}
        <div className="relative w-80 h-80 flex items-center justify-center">
            {/* Decorative Rings */}
            <div className={`absolute inset-0 border border-indigo-500/20 rounded-full ${isActive ? 'animate-[spin_10s_linear_infinite]' : ''}`}></div>
            <div className={`absolute inset-4 border border-dashed border-pink-500/20 rounded-full ${isActive ? 'animate-[spin_15s_linear_infinite_reverse]' : ''}`}></div>
            
            {isActive ? (
                <canvas ref={canvasRef} width={320} height={320} className="absolute inset-0 z-20" />
            ) : (
                <div className="absolute inset-0 flex items-center justify-center z-20">
                    <div className="w-32 h-32 rounded-full bg-slate-800/50 border border-slate-600 flex items-center justify-center backdrop-blur-sm">
                        <Zap className="w-12 h-12 text-slate-500" />
                    </div>
                </div>
            )}
        </div>

        {/* Controls Panel */}
        <div className="glass-panel p-6 rounded-2xl w-full border border-white/10 relative">
             {/* Tech lines */}
             <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-indigo-500 rounded-tl-lg -mt-1 -ml-1"></div>
             <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-indigo-500 rounded-br-lg -mb-1 -mr-1"></div>

            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <span className="text-xs text-slate-400 font-mono">VOICE_MODULE_SELECT:</span>
                    <div className="flex gap-1">
                        {TTS_VOICES.map(voice => (
                            <button
                                key={voice}
                                onClick={() => !isActive && setSelectedVoice(voice)}
                                disabled={isActive}
                                className={`px-3 py-1.5 text-xs font-mono rounded border transition-all ${
                                    selectedVoice === voice 
                                    ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300 shadow-[0_0_10px_rgba(99,102,241,0.2)]' 
                                    : 'border-transparent text-slate-500 hover:border-slate-600'
                                }`}
                            >
                                {voice}
                            </button>
                        ))}
                    </div>
                </div>

                <button
                    onClick={toggleSession}
                    disabled={status === 'connecting'}
                    className={`px-8 py-3 rounded-lg font-bold tracking-wider transition-all duration-300 flex items-center gap-3 shadow-lg ${
                        isActive 
                        ? 'bg-red-500/10 text-red-400 border border-red-500/50 hover:bg-red-500/20 hover:shadow-[0_0_20px_rgba(239,68,68,0.3)]' 
                        : 'bg-indigo-600 text-white border border-indigo-400 hover:bg-indigo-500 hover:scale-105 hover:shadow-[0_0_20px_rgba(99,102,241,0.5)]'
                    }`}
                >
                    {status === 'connecting' ? (
                        <>INITIALIZING...</>
                    ) : isActive ? (
                        <>TERMINATE UPLINK <MicOff className="w-4 h-4" /></>
                    ) : (
                        <>ENGAGE LINK <Radio className="w-4 h-4" /></>
                    )}
                </button>
            </div>
            
            <div className="h-6 mt-4 text-center">
                {error && <p className="text-red-400 text-xs font-mono bg-red-900/20 inline-block px-2 py-1 rounded border border-red-500/30">ERROR: {error}</p>}
                {!error && isActive && <p className="text-emerald-400 text-xs font-mono animate-pulse">STATUS: CONNECTION_STABLE // DATA_FLOW_NORMAL</p>}
            </div>
        </div>
      </div>
    </div>
  );
};
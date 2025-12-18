
import React, { useState, useEffect } from 'react';
import { Activity, Zap, Shield, Globe, Cpu, Server, MapPin } from 'lucide-react';
import { MetricSparkline } from './MetricSparkline';
import { projectStore } from '../services/projectState';

export const DashboardView: React.FC = () => {
  const [metrics, setMetrics] = useState<number[]>(Array(20).fill(50));
  const [zipCode, setZipCode] = useState('10001');

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => [...prev.slice(1), Math.random() * 100]);
    }, 2000);
    const unsubscribe = projectStore.subscribe((state: any) => {
        const env = projectStore.getFileContent('.env');
        const match = env.match(/ZIP_CODE=(.*)/);
        if (match) setZipCode(match[1]);
    });
    return () => {
        clearInterval(interval);
        unsubscribe();
    };
  }, []);

  const cards = [
    { label: 'Neural Traffic', value: '1.2M RPS', icon: Zap, color: 'text-indigo-400' },
    { label: 'Security Shield', value: 'Active', icon: Shield, color: 'text-emerald-400' },
    { label: 'Deployment Region', value: zipCode, icon: MapPin, color: 'text-amber-400' },
    { label: 'Memory Core', value: '45%', icon: Cpu, color: 'text-pink-400' },
  ];

  return (
    <div className="p-8 h-full overflow-y-auto space-y-8 bg-slate-950/20">
      <header>
        <h1 className="text-3xl font-bold font-tech tracking-wider uppercase">MISSION CONTROL</h1>
        <p className="text-slate-500 text-sm font-mono uppercase tracking-widest mt-1">Platform Status: Nominal // Region: {zipCode}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {cards.map(c => (
          <div key={c.label} className="glass-panel p-5 rounded-2xl space-y-3 hover:scale-105 transition-transform cursor-default">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{c.label}</span>
              <c.icon size={16} className={c.color} />
            </div>
            <div className="text-2xl font-bold font-tech text-white">{c.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold font-tech text-white flex items-center gap-2"><Activity size={16} className="text-indigo-500" /> SYSTEM TELEMETRY</h3>
          </div>
          <div className="h-48 relative">
            <MetricSparkline data={metrics} color="#818cf8" />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl space-y-6">
          <h3 className="text-sm font-bold font-tech text-white flex items-center gap-2"><Server size={16} className="text-emerald-500" /> ACTIVE NODES</h3>
          <div className="space-y-4">
            {['EU-CENTRAL-1', 'US-EAST-2', 'ASIA-SOUTH-1'].map(node => (
              <div key={node} className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                <span className="text-xs font-mono text-slate-300">{node}</span>
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

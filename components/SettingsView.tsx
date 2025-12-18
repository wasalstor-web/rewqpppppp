
import React, { useState } from 'react';
import { 
  Settings, Monitor, Cpu, Shield, User, 
  ToggleLeft, ToggleRight, Save, RotateCcw, Sliders, 
  Type, Globe, Key, Trash2, Plus, X, Check, Lock, MapPin
} from 'lucide-react';
import { projectStore } from '../services/projectState';

type Category = 'general' | 'editor' | 'neural' | 'security' | 'account';

interface APIProvider {
    id: string;
    name: string;
    key: string;
    model: string;
}

export const SettingsView: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<Category>('general');
  const [hasChanges, setHasChanges] = useState(false);
  const [language, setLanguage] = useState<'en' | 'ar'>('en');

  const [settings, setSettings] = useState({
    domain: 'ai.onlainee.space',
    zipCode: '10001',
    theme: 'midnight',
    animations: true,
    notifications: true,
    fontSize: 14,
    temperature: 0.7,
    dbConnection: 'postgres://user:pass@localhost:5432/nagra',
  });

  const [providers, setProviders] = useState<APIProvider[]>([
      { id: 'gemini', name: 'Google Gemini', key: '', model: 'gemini-3-pro' },
      { id: 'openai', name: 'OpenAI', key: '', model: 'gpt-4o' }
  ]);

  const handleChange = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const saveSettings = () => {
      setHasChanges(false);
      projectStore.updateEnvVar('ZIP_CODE', settings.zipCode);
      projectStore.updateEnvVar('DB_URL', settings.dbConnection);
  };

  const categories = [
    { id: 'general', label: language === 'en' ? 'General' : 'عام', icon: Monitor },
    { id: 'editor', label: language === 'en' ? 'Editor' : 'المحرر', icon: Type },
    { id: 'neural', label: language === 'en' ? 'Neural' : 'العصبي', icon: Cpu },
    { id: 'security', label: language === 'en' ? 'Security' : 'الأمان', icon: Shield },
    { id: 'account', label: language === 'en' ? 'Account' : 'الحساب', icon: User },
  ];

  return (
    <div className="flex h-full p-6 overflow-hidden" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="max-w-6xl mx-auto w-full flex gap-8 h-full">
        <div className="w-64 flex-shrink-0 flex flex-col gap-2">
            <h2 className="text-2xl font-bold text-white font-tech flex items-center gap-2 mb-6">
                <Settings className="w-6 h-6 text-slate-400" /> SYSTEM_CONF
            </h2>
            {categories.map(cat => (
                <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id as Category)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-sm font-medium ${
                        activeCategory === cat.id ? 'bg-indigo-600/10 text-indigo-300 border border-indigo-500/30' : 'text-slate-400 hover:bg-white/5'
                    }`}
                >
                    <cat.icon className="w-4 h-4" /> {cat.label}
                </button>
            ))}
            {hasChanges && (
                <button onClick={saveSettings} className="mt-auto bg-emerald-600 hover:bg-emerald-500 text-white py-3 rounded-xl text-xs font-bold shadow-lg transition-all flex items-center justify-center gap-2">
                    <Save className="w-3 h-3" /> SYNC CONFIG
                </button>
            )}
        </div>

        <div className="flex-1 glass-panel rounded-2xl border border-white/10 p-8 overflow-y-auto space-y-8">
            {activeCategory === 'account' && (
                <div className="space-y-6 animate-in fade-in duration-300">
                    <h3 className="text-xl font-bold text-white font-tech">ACCOUNT_CREDENTIALS</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <MapPin className="w-3 h-3 text-indigo-400" /> POSTAL / ZIP CODE
                            </label>
                            <input 
                                type="text" 
                                value={settings.zipCode}
                                onChange={(e) => handleChange('zipCode', e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-white focus:border-indigo-500 outline-none"
                                placeholder="e.g. 90210"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">PRODUCTION DOMAIN</label>
                            <input type="text" value={settings.domain} disabled className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-emerald-400 font-mono opacity-60" />
                        </div>
                    </div>
                </div>
            )}
            
            {activeCategory === 'general' && (
                <div className="space-y-6">
                    <h3 className="text-xl font-bold text-white font-tech">INTERFACE_DYNAMICS</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <button onClick={() => setLanguage('en')} className={`p-4 rounded-xl border font-bold ${language === 'en' ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/5 bg-slate-900/50'}`}>English</button>
                        <button onClick={() => setLanguage('ar')} className={`p-4 rounded-xl border font-bold ${language === 'ar' ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/5 bg-slate-900/50'}`}>العربية</button>
                    </div>
                </div>
            )}
            
            <div className="text-center text-[10px] text-slate-600 font-mono mt-20">NAGRA_OS_V3_PLATFORM_BUILD_0423</div>
        </div>
      </div>
    </div>
  );
};

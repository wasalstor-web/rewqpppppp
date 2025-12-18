
import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Loader2, Zap } from 'lucide-react';
import { createChat } from '../services/gemini';
import { projectStore } from '../services/projectState';
import { ChatMessage } from '../types';

export const ChatView: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatRef = useRef<any>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatRef.current = createChat();
    setMessages([{ id: '1', role: 'model', text: 'Architect online. Ready for instruction.' }]);
  }, []);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), [messages]);

  const parseActions = (text: string) => {
    const fileRegex = /<boltAction type="file" path="([^"]+)">([\s\S]*?)<\/boltAction>/g;
    let match;
    while ((match = fileRegex.exec(text))) {
      projectStore.writeFile(match[1], match[2].trim());
    }
  };

  const onSend = async () => {
    if (!input.trim() || loading) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await chatRef.current.sendMessage(input);
      const text = response.text;
      setMessages(prev => [...prev, { id: (Date.now() + 1).toString(), role: 'model', text }]);
      parseActions(text);
    } catch (e) {
      setMessages(prev => [...prev, { id: 'err', role: 'model', text: 'Error in neural link.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/50">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map(m => (
          <div key={m.id} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${m.role === 'model' ? 'bg-indigo-600' : 'bg-slate-700'}`}>
              {m.role === 'model' ? <Bot size={16} /> : <User size={16} />}
            </div>
            <div className={`p-3 rounded-2xl max-w-[80%] text-sm font-light leading-relaxed ${m.role === 'user' ? 'bg-indigo-600/10 text-indigo-100' : 'bg-slate-800 text-slate-200'}`}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && <div className="flex gap-2 text-indigo-400 text-xs font-mono animate-pulse"><Loader2 size={14} className="animate-spin" /> Processing...</div>}
        <div ref={endRef} />
      </div>
      <div className="p-4 border-t border-white/5 bg-slate-950/50">
        <div className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), onSend())}
            placeholder="Instruct the architect..."
            className="w-full bg-slate-900 border border-white/10 rounded-xl p-3 pr-12 text-sm focus:border-indigo-500 outline-none resize-none h-20 font-light"
          />
          <button onClick={onSend} className="absolute bottom-3 right-3 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-all">
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

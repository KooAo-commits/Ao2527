import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import { ChatMessage } from '../types';
import { sendMessageToGemini } from '../services/geminiService';
import { GenerateContentResponse } from '@google/genai';

const ChatBot: React.FC = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: 'สวัสดีครับ! ผมคือผู้ช่วย AI ของ Ao Downloader มีอะไรให้ช่วยไหมครับ?', timestamp: new Date() }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const responseStream = await sendMessageToGemini(history, userMsg.text);

      let fullResponse = '';
      const botMsgId = (Date.now() + 1).toString();
      
      setMessages(prev => [...prev, {
        id: botMsgId,
        role: 'model',
        text: '',
        timestamp: new Date()
      }]);

      for await (const chunk of responseStream) {
         const c = chunk as GenerateContentResponse;
         if (c.text) {
             fullResponse += c.text;
             setMessages(prev => prev.map(msg => 
               msg.id === botMsgId ? { ...msg, text: fullResponse } : msg
             ));
         }
      }

    } catch (error) {
      console.error("Chat Error:", error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: 'ขออภัย เกิดข้อผิดพลาดในการเชื่อมต่อกับ AI',
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-4xl mx-auto bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="bg-black/10 p-4 border-b border-white/10 flex items-center gap-3">
        <div className="bg-white p-2 rounded-xl shadow-lg">
           <Bot className="text-blue-600" size={24} />
        </div>
        <div>
          <h3 className="text-white font-bold text-lg">Ao Assistant</h3>
          <p className="text-xs text-white/60">Powered by Gemini 3 Pro</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth" ref={scrollRef}>
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex items-start max-w-[80%] gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-white text-blue-600' : 'bg-blue-600 text-white'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-md ${
                msg.role === 'user' 
                  ? 'bg-white text-slate-800 rounded-tr-none' 
                  : 'bg-black/40 text-white rounded-tl-none border border-white/10'
              }`}>
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="bg-black/30 rounded-2xl rounded-tl-none p-4 flex items-center gap-2 text-white/70 text-sm border border-white/5">
                <Loader2 size={16} className="animate-spin" />
                กำลังพิมพ์...
             </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 bg-black/10 border-t border-white/10">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="พิมพ์ข้อความของคุณที่นี่..."
            className="flex-1 bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all shadow-inner backdrop-blur-sm"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="bg-white hover:bg-slate-100 text-blue-600 p-4 rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg transform active:scale-95"
          >
            <Send size={24} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;
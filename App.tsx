import React, { useState } from 'react';
import { Download, MessageSquare, Image, Mic, Menu, X, Globe } from 'lucide-react';
import Downloader from './components/Downloader';
import ChatBot from './components/ChatBot';
import ImageGenerator from './components/ImageGenerator';
import TextToSpeech from './components/TextToSpeech';
import { AppTab } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.DOWNLOADER);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.DOWNLOADER: return <Downloader />;
      case AppTab.CHAT: return <ChatBot />;
      case AppTab.IMAGE: return <ImageGenerator />;
      case AppTab.TTS: return <TextToSpeech />;
      default: return <Downloader />;
    }
  };

  const navItems = [
    { id: AppTab.DOWNLOADER, label: 'ดาวน์โหลด', icon: Download },
    { id: AppTab.CHAT, label: 'แชทบอท AI', icon: MessageSquare },
    { id: AppTab.IMAGE, label: 'สร้างรูปภาพ', icon: Image },
    { id: AppTab.TTS, label: 'ข้อความเป็นเสียง', icon: Mic },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-violet-600 to-fuchsia-600 text-slate-100 flex font-sans">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 w-64 bg-white/10 backdrop-blur-xl border-r border-white/20 z-50 transform transition-transform duration-300 lg:transform-none ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
           <div className="flex items-center gap-2">
             <div className="w-8 h-8 bg-white text-blue-600 rounded-lg flex items-center justify-center shadow-lg">
               <Download size={20} className="stroke-[3]" />
             </div>
             <h1 className="text-xl font-bold text-white drop-shadow-md">
               Ao Load
             </h1>
           </div>
           <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-white/70 hover:text-white">
             <X size={24} />
           </button>
        </div>

        <nav className="p-4 space-y-2">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${
                activeTab === item.id 
                  ? 'bg-white/20 text-white shadow-lg border border-white/20 backdrop-blur-sm' 
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <item.icon size={20} className={activeTab === item.id ? 'animate-pulse' : ''} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="absolute bottom-0 w-full p-6 border-t border-white/10">
          <div className="flex items-center gap-3 text-white/60 text-sm">
            <Globe size={16} />
            <span>Offline Ready</span>
          </div>
          <p className="text-xs text-white/40 mt-2">Version 2.0 (Vivid)</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-h-screen relative overflow-hidden">
        {/* Mobile Header */}
        <header className="lg:hidden p-4 bg-white/10 backdrop-blur-md border-b border-white/20 flex items-center justify-between sticky top-0 z-30">
           <div className="flex items-center gap-2">
             <button onClick={() => setIsSidebarOpen(true)} className="text-white">
               <Menu size={24} />
             </button>
             <span className="font-bold text-white">Ao Downloader</span>
           </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 lg:p-8 scroll-smooth">
           {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
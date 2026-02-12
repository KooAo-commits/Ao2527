import React, { useState, useRef } from 'react';
import { Volume2, Play, Pause, Download, Wand2 } from 'lucide-react';
import { generateSpeech, decodeAudio } from '../services/geminiService';

const TextToSpeech: React.FC = () => {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleGenerate = async () => {
    if (!text.trim()) return;
    setIsLoading(true);
    setAudioUrl(null);

    try {
      const base64Audio = await generateSpeech(text);
      if (base64Audio) {
        const audioBuffer = decodeAudio(base64Audio);
        const blob = new Blob([audioBuffer], { type: 'audio/mp3' });
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
      }
    } catch (error) {
      console.error("TTS Error", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlayPause = () => {
    if (!audioUrl) return;
    if (!audioRef.current) {
        audioRef.current = new Audio(audioUrl);
        audioRef.current.onended = () => setIsPlaying(false);
    }
    
    if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
    } else {
        audioRef.current.play();
        setIsPlaying(true);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="text-center space-y-2 py-4">
        <h2 className="text-3xl font-bold text-white drop-shadow-md">แปลงข้อความเป็นเสียง (TTS)</h2>
        <p className="text-white/70">ใช้โมเดล Gemini 2.5 Flash TTS ที่ให้เสียงธรรมชาติสมจริง</p>
      </div>

      <div className="bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20 shadow-2xl">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="พิมพ์ข้อความที่ต้องการให้ AI อ่าน..."
          className="w-full h-48 bg-black/20 border border-white/10 rounded-2xl p-5 text-white placeholder-white/40 focus:ring-2 focus:ring-white/30 focus:outline-none resize-none text-lg leading-relaxed shadow-inner"
        />
        
        <div className="mt-6 flex justify-between items-center">
          <div className="text-white/50 text-sm font-medium">
            {text.length} ตัวอักษร
          </div>
          <button
            onClick={handleGenerate}
            disabled={isLoading || !text}
            className="bg-white text-blue-700 hover:bg-blue-50 px-8 py-3 rounded-xl font-bold transition-all flex items-center gap-2 disabled:opacity-50 shadow-lg transform hover:scale-105"
          >
            {isLoading ? <div className="animate-spin w-5 h-5 border-2 border-blue-200 border-t-blue-600 rounded-full"></div> : <Wand2 size={20} />}
            สร้างเสียง
          </button>
        </div>
      </div>

      {/* Result Player */}
      {audioUrl && (
        <div className="bg-white/10 backdrop-blur-xl p-6 rounded-2xl border border-white/20 flex items-center gap-6 animate-in slide-in-from-bottom-4 shadow-xl">
          <button 
            onClick={handlePlayPause}
            className="w-16 h-16 bg-white text-blue-600 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
          >
            {isPlaying ? <Pause size={28} fill="currentColor" /> : <Play size={28} className="ml-1" fill="currentColor" />}
          </button>
          
          <div className="flex-1">
             <div className="h-16 flex items-center justify-center bg-black/20 rounded-xl overflow-hidden relative border border-white/5">
                {/* Visualization Bars Simulation */}
                <div className="flex items-end gap-1 h-8">
                    {[...Array(25)].map((_, i) => (
                        <div 
                           key={i} 
                           className="w-1.5 bg-cyan-300 rounded-t-sm animate-pulse shadow-[0_0_10px_rgba(34,211,238,0.5)]" 
                           style={{ 
                               height: isPlaying ? `${Math.random() * 80 + 20}%` : '20%',
                               animationDuration: `${Math.random() * 0.4 + 0.2}s`
                            }} 
                        />
                    ))}
                </div>
             </div>
          </div>

          <a 
            href={audioUrl} 
            download="generated_speech.mp3"
            className="p-4 text-white hover:bg-white/10 rounded-xl transition-colors"
            title="Download Audio"
          >
            <Download size={24} />
          </a>
        </div>
      )}
    </div>
  );
};

export default TextToSpeech;
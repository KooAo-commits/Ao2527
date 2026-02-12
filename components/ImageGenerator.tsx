import React, { useState } from 'react';
import { Image as ImageIcon, Sparkles, Download, Maximize2 } from 'lucide-react';
import { generateImage } from '../services/geminiService';
import { AspectRatio, ImageSize } from '../types';

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [size, setSize] = useState<ImageSize>(ImageSize.SIZE_1K);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.SQUARE);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt) return;
    
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const result = await generateImage(prompt, size, aspectRatio);
      if (result) {
        setGeneratedImage(result);
      } else {
        setError('ไม่สามารถสร้างรูปภาพได้ กรุณาลองใหม่อีกครั้ง');
      }
    } catch (err: any) {
      console.error(err);
      if (err.message && err.message.includes("API key")) {
          setError("จำเป็นต้องเลือก API Key ที่มีสิทธิ์เข้าถึง (Paid Tier) สำหรับการสร้างภาพคุณภาพสูง");
      } else {
          setError('เกิดข้อผิดพลาดในการเชื่อมต่อกับ AI');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Controls */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white/10 backdrop-blur-xl p-6 rounded-3xl border border-white/20 shadow-2xl">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <Sparkles className="text-yellow-300" />
            ตั้งค่าการสร้าง
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-white/80 text-sm mb-2 font-medium">คำบรรยายภาพ (Prompt)</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="อธิบายภาพที่คุณต้องการ..."
                className="w-full h-32 bg-black/20 border border-white/10 rounded-2xl p-4 text-white focus:ring-2 focus:ring-white/30 focus:outline-none resize-none placeholder-white/40"
              />
            </div>

            <div>
              <label className="block text-white/80 text-sm mb-2 font-medium">ความละเอียด</label>
              <div className="grid grid-cols-3 gap-2">
                {[ImageSize.SIZE_1K, ImageSize.SIZE_2K, ImageSize.SIZE_4K].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSize(s)}
                    className={`py-2 rounded-xl text-sm font-bold transition-all border ${
                      size === s 
                      ? 'bg-white border-white text-blue-600 shadow-lg' 
                      : 'bg-black/20 border-white/10 text-white/70 hover:bg-black/30'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-white/80 text-sm mb-2 font-medium">อัตราส่วนภาพ</label>
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                className="w-full bg-black/20 border border-white/10 text-white rounded-xl p-3 focus:ring-white/30 cursor-pointer"
              >
                <option value={AspectRatio.SQUARE} className="text-black">1:1 (Square)</option>
                <option value={AspectRatio.LANDSCAPE} className="text-black">16:9 (Landscape)</option>
                <option value={AspectRatio.PORTRAIT} className="text-black">9:16 (Portrait)</option>
                <option value={AspectRatio.LANDSCAPE_ALT} className="text-black">4:3 (Standard)</option>
              </select>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isLoading || !prompt}
              className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white py-4 rounded-xl font-bold shadow-lg transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2 border border-white/20 mt-4"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  กำลังสร้าง...
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  สร้างรูปภาพ
                </>
              )}
            </button>
            {error && <p className="text-red-300 text-sm text-center bg-red-900/20 p-2 rounded-lg">{error}</p>}
          </div>
        </div>
      </div>

      {/* Preview Area */}
      <div className="lg:col-span-2">
        <div className="bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 h-[640px] flex items-center justify-center relative overflow-hidden group shadow-2xl">
          {generatedImage ? (
            <>
              <img 
                src={generatedImage} 
                alt="Generated" 
                className="w-full h-full object-contain"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 backdrop-blur-sm">
                 <button className="bg-white text-blue-900 px-8 py-3 rounded-full font-bold flex items-center gap-2 hover:bg-blue-50 transition-colors shadow-xl transform hover:scale-105">
                    <Download size={20} /> บันทึก
                 </button>
                 <button className="bg-white/20 text-white backdrop-blur-md px-5 py-3 rounded-full hover:bg-white/30 transition-colors border border-white/20">
                    <Maximize2 size={20} />
                 </button>
              </div>
            </>
          ) : (
            <div className="text-center text-white/40 p-8">
              <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6 border border-white/5">
                <ImageIcon size={48} className="opacity-50" />
              </div>
              <p className="text-xl font-bold text-white/60">ภาพที่สร้างจะปรากฏที่นี่</p>
              <p className="text-sm opacity-60 mt-2">รองรับความละเอียดสูงถึง 4K ด้วย Gemini 3 Pro</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageGenerator;
import React, { useState, useEffect } from 'react';
import { Download, Play, Pause, Folder, CheckCircle, AlertCircle, FileVideo, Music, Settings, HardDrive, Laptop } from 'lucide-react';
import { DownloadTask } from '../types';

const Downloader: React.FC = () => {
  const [url, setUrl] = useState('');
  const [tasks, setTasks] = useState<DownloadTask[]>([]);
  const [quality, setQuality] = useState('1080p');
  const [format, setFormat] = useState<'MP4' | 'MP3'>('MP4');
  const [downloadPath, setDownloadPath] = useState<string>('Downloads (Default)');
  const [dirHandle, setDirHandle] = useState<any>(null);

  // Simulate download progress
  useEffect(() => {
    const interval = setInterval(() => {
      setTasks(prevTasks => 
        prevTasks.map(task => {
          if (task.status === 'downloading') {
            const newProgress = Math.min(task.progress + Math.random() * 8, 100);
            return {
              ...task,
              progress: newProgress,
              status: newProgress >= 100 ? 'completed' : 'downloading',
              speed: newProgress >= 100 ? '0 MB/s' : `${(Math.random() * 10 + 5).toFixed(1)} MB/s`
            };
          }
          return task;
        })
      );
    }, 800);
    return () => clearInterval(interval);
  }, []);

  const handleSelectFolder = async () => {
    try {
      // Modern File System Access API
      if ('showDirectoryPicker' in window) {
        try {
          const handle = await (window as any).showDirectoryPicker({
            id: 'download-path',
            mode: 'readwrite',
          });
          if (handle && handle.name) {
            setDownloadPath(handle.name);
            setDirHandle(handle); // Store handle for actual writing logic simulation
          }
        } catch (err: any) {
          if (err.name === 'AbortError') return;
          console.warn("Folder access restricted:", err);
          alert("หมายเหตุ: ไม่สามารถเข้าถึงโฟลเดอร์ที่เลือกได้ในขณะนี้ ระบบจะใช้โฟลเดอร์ Downloads มาตรฐาน");
        }
      } else {
        alert("เบราว์เซอร์นี้ไม่รองรับการเลือกโฟลเดอร์แบบกำหนดเอง ระบบจะใช้โฟลเดอร์ Downloads มาตรฐาน");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDownload = () => {
    if (!url) return;

    const newTask: DownloadTask = {
      id: Date.now().toString(),
      url,
      title: `Media_File_${Date.now()}`,
      format,
      quality,
      progress: 0,
      status: 'downloading',
      speed: 'Waiting...',
      size: 'Calculating...'
    };

    setTasks(prev => [newTask, ...prev]);
    setUrl('');
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="text-center space-y-2 py-4">
        <h2 className="text-4xl font-bold text-white drop-shadow-md">
          Ao Downloader
        </h2>
        <p className="text-white/80 text-lg">วางลิงก์วิดีโอจาก YouTube, Facebook, TikTok เพื่อดาวน์โหลดทันที</p>
      </div>

      {/* Main Glass Card */}
      <div className="bg-white/10 backdrop-blur-xl p-8 rounded-3xl border border-white/20 shadow-2xl space-y-6">
        
        {/* URL Input */}
        <div className="relative group">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
             <Laptop className="text-white/60" size={20} />
          </div>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="วาง URL ที่นี่ (เช่น https://www.youtube.com/watch?v=...)"
            className="w-full bg-black/20 hover:bg-black/30 border border-white/10 rounded-2xl pl-12 pr-5 py-5 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all text-lg shadow-inner backdrop-blur-sm"
          />
        </div>

        {/* Controls Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Left Column: Format & Quality */}
          <div className="space-y-4 bg-black/10 p-5 rounded-2xl border border-white/5">
            <div className="flex items-center justify-between">
               <span className="text-white/80 font-medium">รูปแบบไฟล์</span>
               <div className="flex bg-black/20 rounded-xl p-1 border border-white/5">
                <button
                  onClick={() => setFormat('MP4')}
                  className={`px-5 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${format === 'MP4' ? 'bg-white text-blue-600 shadow-lg' : 'text-white/60 hover:text-white'}`}
                >
                  <FileVideo size={18} /> MP4
                </button>
                <button
                  onClick={() => setFormat('MP3')}
                  className={`px-5 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${format === 'MP3' ? 'bg-white text-blue-600 shadow-lg' : 'text-white/60 hover:text-white'}`}
                >
                  <Music size={18} /> MP3
                </button>
              </div>
            </div>

            {format === 'MP4' && (
              <div className="flex items-center justify-between">
                <span className="text-white/80 font-medium">ความละเอียด</span>
                <select
                  value={quality}
                  onChange={(e) => setQuality(e.target.value)}
                  className="bg-black/20 border border-white/10 text-white text-sm rounded-lg focus:ring-white/50 block px-4 py-2 w-[140px] cursor-pointer"
                >
                  <option value="4K" className="text-black">4K Ultra HD</option>
                  <option value="1080p" className="text-black">1080p Full HD</option>
                  <option value="720p" className="text-black">720p HD</option>
                  <option value="480p" className="text-black">480p</option>
                </select>
              </div>
            )}
          </div>

          {/* Right Column: Path & Action */}
          <div className="space-y-4 flex flex-col justify-end">
            
            {/* Folder Selection (Vivid Style) */}
            <div className="space-y-2">
               <label className="text-xs text-white/70 ml-1 font-medium tracking-wide uppercase">บันทึกไปที่ (Computer):</label>
               <div className="flex items-center gap-3">
                  <div className="flex-1 bg-black/20 border border-white/10 rounded-xl px-4 py-3 flex items-center gap-3 text-white overflow-hidden backdrop-blur-sm" title={downloadPath}>
                     <HardDrive size={20} className="text-cyan-300 shrink-0" />
                     <span className="text-sm font-medium truncate select-none">{downloadPath}</span>
                  </div>
                  <button 
                    onClick={handleSelectFolder}
                    className="bg-white/10 hover:bg-white/20 text-white px-5 py-3 rounded-xl text-sm font-bold transition-all border border-white/20 whitespace-nowrap active:scale-95 hover:shadow-lg backdrop-blur-md"
                  >
                    เลือกโฟลเดอร์...
                  </button>
               </div>
            </div>

            <button
                onClick={handleDownload}
                disabled={!url}
                className="w-full bg-white text-blue-700 hover:bg-blue-50 py-4 rounded-xl font-bold shadow-xl transform hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 border border-white/50"
              >
                <Download size={22} strokeWidth={3} />
                เริ่มดาวน์โหลดทันที
            </button>
          </div>

        </div>
      </div>

      {/* Tasks List */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white px-2 flex items-center gap-2">
           <Settings size={20} className="text-white/60" /> 
           รายการดาวน์โหลด
        </h3>
        {tasks.map(task => (
          <div key={task.id} className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 flex items-center gap-4 animate-in fade-in slide-in-from-bottom-2 shadow-lg group hover:bg-white/15 transition-colors">
            <div className="h-14 w-14 bg-white/10 rounded-xl flex items-center justify-center text-white/80 group-hover:scale-110 transition-transform">
              {task.format === 'MP4' ? <FileVideo size={24} /> : <Music size={24} />}
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex justify-between mb-2">
                <h3 className="text-white font-bold truncate pr-4 text-lg">{task.title}</h3>
                <span className="text-xs text-white/70 flex items-center gap-3 shrink-0">
                  <span className="bg-black/20 px-2 py-1 rounded-md text-cyan-200 border border-white/5 font-mono">{task.quality}</span>
                  <span className="font-mono">{task.size}</span>
                  {task.status === 'downloading' && <span className="text-green-300 font-mono font-bold animate-pulse">{task.speed}</span>}
                </span>
              </div>
              
              <div className="w-full bg-black/20 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${task.status === 'completed' ? 'bg-green-400' : 'bg-gradient-to-r from-cyan-400 to-blue-400'}`}
                  style={{ width: `${task.progress}%` }}
                ></div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {task.status === 'downloading' ? (
                <button className="p-3 hover:bg-white/10 rounded-full text-yellow-300 transition-colors">
                  <Pause size={24} />
                </button>
              ) : task.status === 'paused' ? (
                <button className="p-3 hover:bg-white/10 rounded-full text-green-300 transition-colors">
                  <Play size={24} />
                </button>
              ) : task.status === 'completed' ? (
                <button className="p-3 hover:bg-white/10 rounded-full text-green-400 transition-colors">
                  <CheckCircle size={24} />
                </button>
              ) : (
                <button className="p-3 hover:bg-white/10 rounded-full text-red-400 transition-colors">
                  <AlertCircle size={24} />
                </button>
              )}
            </div>
          </div>
        ))}
        
        {tasks.length === 0 && (
          <div className="text-center py-16 text-white/30 bg-white/5 rounded-3xl border border-white/5 border-dashed">
            <Download size={64} className="mx-auto mb-4 opacity-50" />
            <p className="font-medium">ยังไม่มีรายการดาวน์โหลด</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Downloader;
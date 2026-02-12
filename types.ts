export enum AppTab {
  DOWNLOADER = 'DOWNLOADER',
  CHAT = 'CHAT',
  IMAGE = 'IMAGE',
  TTS = 'TTS'
}

export interface DownloadTask {
  id: string;
  url: string;
  title: string;
  format: 'MP4' | 'MP3';
  quality: string;
  progress: number;
  status: 'downloading' | 'completed' | 'paused' | 'error';
  speed: string;
  size: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

export enum ImageSize {
  SIZE_1K = '1K',
  SIZE_2K = '2K',
  SIZE_4K = '4K'
}

export enum AspectRatio {
  SQUARE = '1:1',
  LANDSCAPE = '16:9',
  PORTRAIT = '9:16',
  PORTRAIT_ALT = '3:4',
  LANDSCAPE_ALT = '4:3'
}

// Global augmentation for AI Studio
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    aistudio?: AIStudio;
  }
}

"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, User } from 'lucide-react';

interface WPAudioPlayerProps {
  audioUrl: string;
  avatarUrl?: string | null;
  disableSpeed?: boolean;
}

export function WPAudioPlayer({ audioUrl, avatarUrl, disableSpeed = false }: WPAudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const audioRef = useRef<HTMLAudioElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);
    const onEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      audio.currentTime = 0;
    };

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const changeSpeed = () => {
    if (audioRef.current) {
      const nextRate = playbackRate === 1 ? 1.5 : playbackRate === 1.5 ? 2 : 1;
      audioRef.current.playbackRate = nextRate;
      setPlaybackRate(nextRate);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current && progressRef.current) {
      const bounds = progressRef.current.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const percentage = Math.max(0, Math.min(1, x / bounds.width));
      audioRef.current.currentTime = percentage * duration;
    }
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="flex items-center gap-2 max-w-[280px] min-w-[220px]">
      {/* Avatar */}
      <div className="w-[36px] h-[36px] rounded-full overflow-hidden flex-shrink-0 bg-zinc-300 relative">
        {avatarUrl ? (
           // eslint-disable-next-line @next/next/no-img-element
           <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
        ) : (
           <User className="w-6 h-6 text-zinc-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        )}
        <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#25D366] border-2 border-white rounded-full"></div>
      </div>

      <div className="flex-1 flex items-center gap-3">
        {/* Play/Pause Button */}
        <button 
          onClick={togglePlay}
          className="w-9 h-9 flex items-center justify-center flex-shrink-0"
        >
          {isPlaying ? (
            <Pause className="w-6 h-6 text-zinc-600 fill-zinc-600" />
          ) : (
            <Play className="w-6 h-6 text-zinc-600 fill-zinc-600 ml-1" />
          )}
        </button>

        {/* Timeline & Speed */}
        <div className="flex-1 flex flex-col pt-1">
           <div className="flex items-center justify-between mb-1">
              <div 
                ref={progressRef}
                onClick={handleSeek}
                className="h-1.5 bg-zinc-200 rounded-full flex-1 cursor-pointer relative"
              >
                 <div 
                   className="absolute top-0 left-0 h-full bg-[#1da075] rounded-full"
                   style={{ width: `${progressPercent}%` }}
                 />
                 {/* Thumb */}
                 <div 
                   className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-[#1da075] rounded-full shadow-sm"
                   style={{ left: `calc(${progressPercent}% - 6px)` }}
                 />
              </div>
           </div>
           
           <div className="flex items-center justify-between">
              <span className="text-[11px] text-zinc-500 font-medium">
                 {isPlaying ? formatTime(currentTime) : formatTime(duration || 0)}
              </span>
              
              {/* Speed Button or Placeholder */}
              {!disableSpeed ? (
                <button 
                  onClick={changeSpeed}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-colors ${
                    playbackRate > 1 ? 'bg-blue-100 text-blue-600' : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200'
                  }`}
                >
                  {playbackRate}x
                </button>
              ) : (
                <div className="w-8" />
              )}
           </div>
        </div>
      </div>

      <audio ref={audioRef} src={audioUrl} className="hidden" preload="metadata" />
    </div>
  );
}

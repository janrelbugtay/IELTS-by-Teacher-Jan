import React, { useState, useEffect, forwardRef, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, Headphones } from 'lucide-react';

interface CustomAudioPlayerProps {
  isMockMode?: boolean;
  src: string;
  onPlayClick?: () => boolean | void;
}

export const CustomAudioPlayer = forwardRef<HTMLAudioElement, CustomAudioPlayerProps>(({ src, isMockMode, onPlayClick }, ref) => {
  const innerAudioRef = useRef<HTMLAudioElement | null>(null);
  
  const setRefs = (node: HTMLAudioElement | null) => {
    innerAudioRef.current = node;
    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [useIframeFallback, setUseIframeFallback] = useState(false);

  // Extract Google Drive ID from src
  let driveId = '';
  if (src && src.includes('?id=')) {
    driveId = src.split('?id=')[1].split('&')[0];
  } else if (src && src.includes('file/d/')) {
    driveId = src.split('file/d/')[1].split('/')[0];
  }

  let actualSrc = src;
  if (driveId) {
    actualSrc = `/api/audio?id=${driveId}`;
  }

  const iframePreviewSrc = driveId
    ? `https://drive.google.com/file/d/${driveId}/preview`
    : src;

  useEffect(() => {
    setUseIframeFallback(false);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
  }, [src]);

  useEffect(() => {
    const audio = innerAudioRef.current;
    if (!audio || useIframeFallback) return;

    const setAudioData = () => {
      if (Number.isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
      setCurrentTime(audio.currentTime);
    };

    const setAudioTime = () => setCurrentTime(audio.currentTime);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);
    const onVolumeChange = () => {
      setIsMuted(audio.muted || audio.volume === 0);
      setVolume(audio.volume);
    };
    const onError = () => {
      if (driveId) {
        setUseIframeFallback(true);
      }
    };

    audio.addEventListener('loadedmetadata', setAudioData);
    audio.addEventListener('durationchange', setAudioData);
    audio.addEventListener('canplay', setAudioData);
    audio.addEventListener('timeupdate', setAudioTime);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('volumechange', onVolumeChange);
    audio.addEventListener('error', onError);

    return () => {
      audio.removeEventListener('loadedmetadata', setAudioData);
      audio.removeEventListener('durationchange', setAudioData);
      audio.removeEventListener('canplay', setAudioData);
      audio.removeEventListener('timeupdate', setAudioTime);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('volumechange', onVolumeChange);
      audio.removeEventListener('error', onError);
    };
  }, [driveId, useIframeFallback]);

  const togglePlayPause = () => {
    const audio = innerAudioRef.current;
    if (!audio) return;
    
    if (!isPlaying && onPlayClick) {
      const preventDefault = onPlayClick();
      if (preventDefault) return;
    }
    
    if (isPlaying) {
      if (isMockMode) return;
      audio.pause();
    } else {
      audio.play().catch(() => {
        if (driveId) {
          setUseIframeFallback(true);
        }
      });
    }
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = innerAudioRef.current;
    if (!audio || isMockMode) return;
    const time = Number(e.target.value);
    if (Number.isFinite(time)) {
      audio.currentTime = time;
      setCurrentTime(time);
    }
  };

  const toggleMute = () => {
    const audio = innerAudioRef.current;
    if (!audio) return;
    audio.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVolumeSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = innerAudioRef.current;
    const nextVol = Number(e.target.value);
    setVolume(nextVol);
    if (audio) {
      audio.volume = nextVol;
      if (nextVol > 0 && audio.muted) {
        audio.muted = false;
        setIsMuted(false);
      }
    }
  };

  const formatTime = (timeInSeconds: number) => {
    if (!Number.isFinite(timeInSeconds) || timeInSeconds < 0) return '0:00';
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  if (useIframeFallback) {
    return (
      <div className="relative bg-[#26272b] rounded-xl shadow-sm border border-slate-300 w-[340px] sm:w-[420px] h-[66px] overflow-hidden shrink-0">
        <iframe
          src={iframePreviewSrc}
          width="100%"
          height="150"
          allow="autoplay"
          title="Listening Audio Player"
          style={{ position: 'absolute', top: '-6px', left: 0, width: 'calc(100% + 44px)', height: '150px' }}
          className="border-0"
        />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 bg-slate-50 rounded-xl px-3.5 py-2 shadow-sm border border-slate-200 w-full sm:w-auto max-w-[520px]">
      <audio ref={setRefs} src={actualSrc || undefined} preload="metadata" />

      <button
        type="button"
        onClick={togglePlayPause}
        disabled={isMockMode && isPlaying}
        title={isPlaying ? 'Pause audio' : 'Play audio'}
        className={`w-9 h-9 flex items-center justify-center text-white rounded-full transition-all shrink-0 shadow-sm ${
          isMockMode && isPlaying
            ? 'bg-slate-400 cursor-not-allowed'
            : 'bg-[#1E4DB7] hover:bg-blue-800 active:scale-95 cursor-pointer'
        }`}
      >
        {isPlaying ? (
          <Pause className="w-4 h-4" fill="currentColor" />
        ) : (
          <Play className="w-4 h-4 ml-0.5" fill="currentColor" />
        )}
      </button>

      <div className="flex flex-col flex-1 min-w-[180px] sm:min-w-[230px] gap-1">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 leading-none">
          <span className="flex items-center gap-1 text-slate-700">
            <Headphones className="w-3 h-3 text-[#1E4DB7]" />
            <span>Listening Audio</span>
          </span>
          <span className="font-mono tabular-nums text-slate-600">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>

        <div className="relative flex items-center">
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={handleProgressChange}
            disabled={isMockMode}
            style={{
              background: `linear-gradient(to right, #1E4DB7 ${progressPercent}%, #cbd5e1 ${progressPercent}%)`,
            }}
            className={`w-full h-1.5 rounded-lg appearance-none accent-[#1E4DB7] ${
              isMockMode ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
            }`}
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5 pl-2 border-l border-slate-200">
        <button
          type="button"
          onClick={toggleMute}
          title={isMuted ? 'Unmute' : 'Mute'}
          className="text-slate-600 hover:text-slate-900 transition-colors p-1 cursor-pointer"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="w-4 h-4 text-rose-500" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#1E4DB7]" />
          )}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={isMuted ? 0 : volume}
          onChange={handleVolumeSliderChange}
          title="Volume"
          style={{
            background: `linear-gradient(to right, #1E4DB7 ${(isMuted ? 0 : volume) * 100}%, #cbd5e1 ${(isMuted ? 0 : volume) * 100}%)`,
          }}
          className="w-16 h-1.5 rounded-lg appearance-none accent-[#1E4DB7] cursor-pointer"
        />
      </div>
    </div>
  );
});

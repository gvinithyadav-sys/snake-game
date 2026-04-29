import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, Music } from 'lucide-react';

const tracks = [
  {
    id: 1,
    title: "AI Synthwave Alpha",
    artist: "Neural Network",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://images.unsplash.com/photo-1614729939124-032f0b5609ce?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: 2,
    title: "Cybernetic Dream",
    artist: "DeepMind Audio",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
    cover: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=400&q=80",
  },
  {
    id: 3,
    title: "Neon Overdrive",
    artist: "Generative AI",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
    cover: "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=400&q=80",
  }
];

export function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const track = tracks[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch((e) => {
          console.error("Audio play failed, user interaction may be needed.", e);
          setIsPlaying(false);
        });
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + tracks.length) % tracks.length);
    setIsPlaying(true);
  };

  const handleEnded = () => {
    handleNext();
  };

  return (
    <div className="flex flex-col items-center bg-[#111] border border-[#222] p-4 rounded-xl shadow-2xl relative overflow-hidden group w-full max-w-sm">
      {/* Decorative neon glow */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-700 pointer-events-none" style={{ background: 'radial-gradient(circle at center, #ff00ff, transparent 70%)' }}></div>
      <audio
        ref={audioRef}
        src={track.src}
        onEnded={handleEnded}
      />
      
      <div className="w-48 h-48 mb-4 relative rounded-md overflow-hidden ring-1 ring-white/10 shadow-[0_0_15px_rgba(255,0,255,0.2)]">
        <img 
          src={track.cover} 
          alt={track.title} 
          className={`w-full h-full object-cover transition-transform duration-1000 ${isPlaying ? 'scale-105' : 'scale-100'}`} 
        />
        {isPlaying && (
          <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
             <div className="flex gap-1 items-end h-8">
               <div className="w-1.5 h-full bg-[#00ffff] animate-[bounce_1s_infinite] origin-bottom rounded-t-sm" style={{animationDelay: '0s'}}></div>
               <div className="w-1.5 h-3/5 bg-[#ff00ff] animate-[bounce_1s_infinite] origin-bottom rounded-t-sm" style={{animationDelay: '0.2s'}}></div>
               <div className="w-1.5 h-4/5 bg-[#39ff14] animate-[bounce_1s_infinite] origin-bottom rounded-t-sm" style={{animationDelay: '0.4s'}}></div>
               <div className="w-1.5 h-2/5 bg-[#00ffff] animate-[bounce_1s_infinite] origin-bottom rounded-t-sm" style={{animationDelay: '0.1s'}}></div>
               <div className="w-1.5 h-full bg-[#ff00ff] animate-[bounce_1s_infinite] origin-bottom rounded-t-sm" style={{animationDelay: '0.5s'}}></div>
             </div>
          </div>
        )}
      </div>

      <div className="text-center mb-6 w-full px-2">
        <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider truncate glow-text-pink">{track.title}</h3>
        <p className="font-mono text-xs text-[#8e9299] uppercase tracking-widest mt-1 truncate">{track.artist}</p>
      </div>

      <div className="flex items-center justify-center gap-6 w-full">
        <button 
          onClick={handlePrev} 
          className="text-[#8e9299] hover:text-[#00ffff] transition-colors focus:outline-none hover:drop-shadow-[0_0_8px_rgba(0,255,255,0.8)]"
        >
          <SkipBack size={24} />
        </button>
        <button 
          onClick={handlePlayPause} 
          className="w-12 h-12 flex items-center justify-center rounded-full bg-white text-black hover:bg-[#39ff14] transition-colors focus:outline-none shadow-[0_0_10px_rgba(255,255,255,0.2)] hover:shadow-[0_0_20px_rgba(57,255,20,0.6)]"
        >
          {isPlaying ? <Pause size={24} className="fill-current" /> : <Play size={24} className="fill-current ml-1" />}
        </button>
        <button 
          onClick={handleNext} 
          className="text-[#8e9299] hover:text-[#00ffff] transition-colors focus:outline-none hover:drop-shadow-[0_0_8px_rgba(0,255,255,0.8)]"
        >
          <SkipForward size={24} />
        </button>
      </div>
      
      {/* Decorative lines */}
      <div className="w-full mt-6 h-px bg-gradient-to-r from-transparent via-[#222] to-transparent"></div>
      <div className="w-full mt-2 flex justify-between px-2 opacity-30">
         <span className="font-mono text-[9px] tracking-widest uppercase">AI AUDIO SYSTEM</span>
         <span className="font-mono text-[9px] tracking-widest uppercase text-[#39ff14]">ONLINE</span>
      </div>
    </div>
  );
}

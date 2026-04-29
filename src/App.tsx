/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { MusicPlayer } from './components/MusicPlayer';
import { SnakeGame } from './components/SnakeGame';

export default function App() {
  return (
    <div className="flex-1 flex flex-col md:flex-row items-center justify-center gap-12 p-8 max-w-7xl mx-auto w-full relative h-full">
      
      {/* Background Decorative Grid */}
      <div className="absolute inset-0 z-[-1] opacity-20 pointer-events-none" 
           style={{
             backgroundImage: `linear-gradient(#222 1px, transparent 1px), linear-gradient(90deg, #222 1px, transparent 1px)`,
             backgroundSize: '40px 40px',
             maskImage: 'radial-gradient(ellipse at center, black 40%, transparent 80%)',
             WebkitMaskImage: 'radial-gradient(ellipse at center, black 40%, transparent 80%)'
           }}>
      </div>
      
      {/* Title & Decorative Header */}
      <div className="absolute top-8 left-8 right-8 flex justify-between items-start pointer-events-none z-0 hidden md:flex">
         <div>
             <h1 className="text-4xl font-black italic tracking-tighter text-white font-sans uppercase drop-shadow-[0_0_15px_rgba(255,255,255,0.4)]">
                 Neon <span className="text-transparent" style={{ WebkitTextStroke: '1px #00ffff' }}>Snake</span>
             </h1>
             <p className="font-mono text-[10px] text-[#00ffff] tracking-[0.3em] uppercase mt-1">Interactive Audio Experience</p>
         </div>
         <div className="text-right">
             <div className="font-mono text-xs text-[#8e9299]">v1.0.0</div>
             <div className="flex gap-1 mt-2 justify-end">
                 <div className="w-1 h-3 bg-[#39ff14]/50"></div>
                 <div className="w-1 h-3 bg-[#39ff14]/50"></div>
                 <div className="w-1 h-3 bg-[#39ff14]"></div>
             </div>
         </div>
      </div>

      <div className="flex-shrink-0 z-10 w-full max-w-sm">
        <MusicPlayer />
      </div>

      <div className="flex-shrink-0 z-10 p-6 bg-[#111111]/80 backdrop-blur border border-[#333] rounded-2xl shadow-[0_0_40px_rgba(0,0,0,0.8)]">
        <SnakeGame />
      </div>

    </div>
  );
}

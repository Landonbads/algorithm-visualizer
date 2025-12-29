import { type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Play, 
  Pause, 
  RotateCcw, 
  Settings2,
  Gauge,
  Rabbit,
  Turtle
} from 'lucide-react';

interface LayoutProps {
  title: string;
  children: ReactNode;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  size: number;
  onSizeChange: (val: number) => void;
  speedMultiplier: number;
  onSpeedChange: (val: number) => void;
  sizeDisplay?: string;
  minSize?: number;
  maxSize?: number;
}

export default function Layout({
  title,
  children,
  isPlaying,
  onTogglePlay,
  onReset,
  size,
  onSizeChange,
  speedMultiplier,
  onSpeedChange,
  sizeDisplay,
  minSize = 10,
  maxSize = 100
}: LayoutProps) {
  const navigate = useNavigate();

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-200 overflow-hidden font-sans">
      
      {/* --- Sidebar --- */}
      <aside className="w-72 bg-zinc-900 border-r border-zinc-800 p-6 flex flex-col gap-8 z-20 shadow-xl">
        
        {/* Back / Title */}
        <div className="flex items-center gap-3 mb-2">
          <button 
            onClick={() => navigate('/')} 
            className="p-2 -ml-2 hover:bg-zinc-800 rounded-lg transition-colors text-zinc-400 hover:text-white"
          >
            <ArrowLeft size={20} />
          </button>
          <span className="font-semibold text-zinc-100 tracking-tight">Controls</span>
        </div>

        {/* Playback Controls */}
        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={onTogglePlay}
            className={`
              flex items-center justify-center gap-2 p-4 rounded-xl transition-all duration-200 shadow-lg
              ${isPlaying 
                ? 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border border-amber-500/20' 
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/20'}
            `}
          >
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
            <span className="text-sm font-medium">{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button 
            onClick={onReset}
            className="flex items-center justify-center gap-2 p-4 bg-zinc-800 hover:bg-zinc-700 rounded-xl transition-all border border-zinc-700"
          >
            <RotateCcw size={20} />
            <span className="text-sm font-medium">Reset</span>
          </button>
        </div>

        {/* Speed Controls */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 uppercase tracking-wider">
            <Gauge size={14} />
            <span>Speed</span>
          </div>
          <div className="grid grid-cols-3 gap-2 bg-zinc-950/50 p-1 rounded-lg border border-zinc-800">
            {[
              { label: 'Slow', val: 4, icon: Turtle },
              { label: 'Norm', val: 2, icon: Play },
              { label: 'Fast', val: 1, icon: Rabbit },
            ].map((opt) => (
              <button
                key={opt.label}
                onClick={() => onSpeedChange(opt.val)} // onSpeedChange call triggers Visualizer component rerender
                className={`
                  flex flex-col items-center justify-center py-2 rounded-md text-xs font-medium transition-all
                  ${speedMultiplier === opt.val 
                    ? 'bg-zinc-800 text-blue-400 shadow-sm' 
                    : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'}
                `}
              >
                <opt.icon size={14} className="mb-1" />
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sliders */}
        <div className="space-y-6 pt-4 border-t border-zinc-800/50">
          <div className="space-y-3">
            <div className="flex justify-between text-xs font-medium text-zinc-400 uppercase tracking-wider">
              <span>Problem Size</span>
              <span className="text-zinc-200">{sizeDisplay || size}</span>
            </div>
            <input 
              type="range" 
              min={minSize} 
              max={maxSize} 
              value={size} 
              onChange={(e) => onSizeChange(Number(e.target.value))}
              className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500 hover:accent-blue-400"
            />
          </div>
        </div>

        {/* Visualization Info Box */}
        <div className="mt-auto p-4 bg-zinc-950/50 rounded-lg border border-zinc-800/50 text-xs text-zinc-500 leading-relaxed">
          <div className="flex items-center gap-2 text-zinc-400 mb-2 font-medium">
            <Settings2 size={14} />
            <span>Visualization Config</span>
          </div>
          Adjust speed or size to customize the visualization experience.
        </div>
      </aside>

      {/* --- Main Content --- */}
      <main className="flex-1 flex flex-col relative">
        <header className="h-20 border-b border-zinc-800 flex items-center px-8 bg-zinc-950/80 backdrop-blur-md z-10 absolute top-0 w-full">
          <h2 className="text-2xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-zinc-100 to-zinc-500">
            {title}
          </h2>
        </header>

        <div className="flex-1 pt-20 bg-zinc-950 relative overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:32px_32px]"></div>
          {children}
        </div>
      </main>
    </div>
  );
}
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Network, GitMerge, Map } from 'lucide-react';

const algorithms = [
  { id: 'merge-sort', label: 'Merge Sort', icon: GitMerge, color: 'text-blue-400' },
  { id: 'dijkstra', label: "Dijkstra's", icon: Map, color: 'text-emerald-400' },
  { id: 'bfs', label: 'BFS', icon: Network, color: 'text-purple-400' },
];

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold mb-16 tracking-tight text-white">
        Algorithm Visualizer
      </h1>
      
      <div className="flex gap-8">
        {algorithms.map((algo) => (
          <motion.div
            key={algo.id}
            layoutId={algo.id}
            onClick={() => navigate(`/algo/${algo.id}`)}
            className="group relative flex flex-col items-center justify-center w-40 h-40 bg-zinc-900 border border-zinc-800 rounded-2xl cursor-pointer overflow-hidden"
            whileHover={{ scale: 1.1, height: 240 }} // Expand effect
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          >
            <algo.icon className={`w-12 h-12 ${algo.color} mb-4`} />
            <span className="text-zinc-300 font-medium">{algo.label}</span>
            
            {/* 'Visualize' text that appears on hover */}
            <motion.div 
              className="absolute bottom-6 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 text-xs text-zinc-500"
            >
              Visualize <ArrowRight size={12} />
            </motion.div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
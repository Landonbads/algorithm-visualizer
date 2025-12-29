import { useEffect, useState, useRef, useCallback } from 'react';
import { generateRandomGraph, type Graph } from '../../algorithms/graph';
import { generateBFSAnimations, type BFSStep } from '../../algorithms/bfs';
import { motion, AnimatePresence } from 'framer-motion';

interface BFSProps {
  size: number;
  isPlaying: boolean;
  onFinished: () => void;
  resetTrigger: number;
  speedMultiplier: number;
}

export default function BFS({
  size,
  isPlaying,
  onFinished,
  resetTrigger,
  speedMultiplier
}: BFSProps) {
  // used to gather height and width of user's screen
  const containerRef = useRef<HTMLDivElement>(null);
  
  // state
  const [graph, setGraph] = useState<Graph>({ nodes: [], edges: [] });
  const [visited, setVisited] = useState<Set<number>>(new Set());
  const [inQueue, setInQueue] = useState<Set<number>>(new Set());
  const [current, setCurrent] = useState<number | null>(null);
  const [checkEdge, setCheckEdge] = useState<{s: number, t: number} | null>(null);
  
  // unique ID for the current graph generation
  const [graphGeneration, setGraphGeneration] = useState(0);
  
  // animation loop Refs
  const stepsRef = useRef<BFSStep[]>([]);
  const stepIndexRef = useRef(0);
  const timeoutRef = useRef<number | null>(null);
  const speedRef = useRef(speedMultiplier);

  // update speed 
  useEffect(() => {
    speedRef.current = speedMultiplier;
  }, [speedMultiplier]);

  const reset = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    const width = containerRef.current?.clientWidth || 800;
    const height = containerRef.current?.clientHeight || 500;
    
    const newGraph = generateRandomGraph(size, width, height);
    setGraph(newGraph);
    setGraphGeneration(prev => prev + 1);
    
    setVisited(new Set());
    setInQueue(new Set());
    setCurrent(null);
    setCheckEdge(null);
    
    stepsRef.current = generateBFSAnimations(newGraph, 0);
    stepIndexRef.current = 0;
  }, [size]);

  useEffect(() => {
    reset();
  }, [reset, resetTrigger]);

  useEffect(() => {
    if (!isPlaying) {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      return;
    }

    const animate = () => {
      if (stepIndexRef.current >= stepsRef.current.length) {
        onFinished();
        return;
      }

      const step = stepsRef.current[stepIndexRef.current];
      stepIndexRef.current++;

      setCheckEdge(null);

      switch (step.type) {
        case 'visit':
          setCurrent(step.nodeId);
          setInQueue(prev => {
            const next = new Set(prev);
            next.delete(step.nodeId);
            return next;
          });
          setVisited(prev => new Set(prev).add(step.nodeId));
          break;
        case 'check':
          setCheckEdge({ s: step.source, t: step.target });
          break;
        case 'push':
          setInQueue(prev => new Set(prev).add(step.nodeId));
          break;
        case 'done':
          setCurrent(null);
          break;
      }

      const delay = 300 * speedRef.current;
      timeoutRef.current = setTimeout(animate, delay);
    };

    animate();

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [isPlaying, onFinished]);

  return (
    <div ref={containerRef} className="w-full h-full relative bg-zinc-950">
      <svg key={graphGeneration} className="w-full h-full pointer-events-none">
        
        {/* Edges */}
        {graph.edges.map((edge, idx) => {
          const s = graph.nodes[edge.source];
          const t = graph.nodes[edge.target];
          const isCheck = checkEdge && 
            ((checkEdge.s === edge.source && checkEdge.t === edge.target) || 
             (checkEdge.s === edge.target && checkEdge.t === edge.source));

          return (
            <motion.line
              key={`edge-${idx}`}
              x1={s.x} y1={s.y}
              x2={t.x} y2={t.y}
              stroke={isCheck ? '#f59e0b' : '#27272a'}
              strokeWidth={isCheck ? 3 : 2}
              animate={{ stroke: isCheck ? '#f59e0b' : '#27272a' }}
              transition={{ duration: 0.1 }}
            />
          );
        })}

        {/* Nodes */}
        {graph.nodes.map((node) => {
          const isCurrent = current === node.id;
          const isVisited = visited.has(node.id);
          const isInQueue = inQueue.has(node.id);

          let fill = '#27272a'; // Zinc-800
          let stroke = '#52525b'; // Zinc-600
          
          if (isCurrent) {
            fill = '#f59e0b'; // Amber-500
            stroke = '#fff';
          } else if (isInQueue) {
            fill = '#3b82f6'; // Blue-500
            stroke = '#93c5fd';
          } else if (isVisited) {
            fill = '#10b981'; // Green-500
            stroke = '#6ee7b7';
          }

          return (
            <g key={`node-${node.id}`}>
              {/* Highlight Ring */}
              <AnimatePresence>
                {isCurrent && (
                  <motion.circle 
                    cx={node.x} cy={node.y} 
                    initial={{ r: 20, opacity: 0.5 }}
                    animate={
                      isPlaying 
                        ? { r: [20, 28, 20], opacity: [0.5, 0.2, 0.5] } 
                        : { r: 24, opacity: 0.5 }
                    }
                    exit={{ r: 20, opacity: 0, transition: { duration: 0.2 } }}
                    transition={{ 
                      duration: 1.5, 
                      repeat: Infinity, 
                      ease: "easeInOut" 
                    }}
                    fill="none" 
                    stroke="#f59e0b" 
                    strokeWidth={2} 
                  />
                )}
              </AnimatePresence>
              
              {/* Main Node Body */}
              <motion.circle
                cx={node.x} cy={node.y}
                r={20}
                animate={{ fill, stroke }}
                transition={{ duration: 0.3 }}
                strokeWidth={2}
              />
              <text 
                x={node.x} y={node.y} dy=".3em"
                textAnchor="middle"
                fill="#fff"
                fontSize={12}
                fontWeight="bold"
              >
                {node.id}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
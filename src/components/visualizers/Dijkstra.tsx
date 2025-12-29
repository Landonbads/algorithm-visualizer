import { useEffect, useState, useRef, useCallback } from 'react';
import { 
  type DijkstraStep, 
  generateDijkstraAnimations 
} from '../../algorithms/dijkstra';
import { generateRandomGraph, type Graph } from '../../algorithms/graph';
import { motion } from 'framer-motion';

interface DijkstraProps {
  size: number;
  isPlaying: boolean;
  onFinished: () => void;
  resetTrigger: number;
  speedMultiplier: number;
}

export default function Dijkstra({
  size,
  isPlaying,
  onFinished,
  resetTrigger,
  speedMultiplier
}: DijkstraProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // graph state
  const [graph, setGraph] = useState<Graph>({ nodes: [], edges: [] });
  
  // visual State Tracking
  const [distances, setDistances] = useState<Record<number, number>>({});
  const [visited, setVisited] = useState<Set<number>>(new Set());
  const [currentNode, setCurrentNode] = useState<number | null>(null);
  const [activeEdge, setActiveEdge] = useState<number | null>(null); // Index of edge being checked
  
  // animation Loop Refs
  const stepsRef = useRef<DijkstraStep[]>([]);
  const stepIndexRef = useRef(0);
  const timeoutRef = useRef<number | null>(null);
  const speedRef = useRef(speedMultiplier);

  useEffect(() => {
    speedRef.current = speedMultiplier;
  }, [speedMultiplier]);

  // initialize or reset
  const reset = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    
    const width = containerRef.current?.clientWidth || 800;
    const height = containerRef.current?.clientHeight || 500;
    
    // generate new graph
    const newGraph = generateRandomGraph(size, width, height);
    setGraph(newGraph);
    
    // reset Visuals
    setDistances({});
    setVisited(new Set());
    setCurrentNode(null);
    setActiveEdge(null);
    
    stepsRef.current = generateDijkstraAnimations(newGraph, 0); // Start at node 0
    stepIndexRef.current = 0;
    
  }, [size]); // trigger rerun if size changes

  useEffect(() => {
    reset();
  }, [reset, resetTrigger]);

  // animation Loop
  useEffect(() => {
    if (!isPlaying) {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      return;
    }

    const animate = () => {
      if (stepIndexRef.current >= stepsRef.current.length) {
        onFinished();
        setCurrentNode(null);
        setActiveEdge(null);
        return;
      }

      const step = stepsRef.current[stepIndexRef.current];
      stepIndexRef.current++;

      switch (step.type) {
        case 'start':
          break;
        case 'select':
          setCurrentNode(step.nodeId);
          setActiveEdge(null);
          break;
        case 'check-edge':
          setActiveEdge(step.edgeIdx);
          break;
        case 'update':
          setDistances(prev => ({ ...prev, [step.nodeId]: step.distance }));
          break;
        case 'finish-node':
          setVisited(prev => new Set(prev).add(step.nodeId));
          break;
      }

      // speed logic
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
      {/* SVG Canvas */}
      <svg className="w-full h-full pointer-events-none">
        {/* Edges */}
        {graph.edges.map((edge, idx) => {
          const source = graph.nodes[edge.source];
          const target = graph.nodes[edge.target];
          const isCheck = activeEdge === idx;
          
          return (
            <g key={idx}>
              <motion.line
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                x1={source.x} y1={source.y}
                x2={target.x} y2={target.y}
                stroke={isCheck ? '#f59e0b' : '#27272a'} // Amber-500 or Zinc-800
                strokeWidth={isCheck ? 4 : 2}
                transition={{ duration: 0.2 }}
              />
              {/* Edge Weight Label */}
              <text 
                x={(source.x + target.x) / 2} 
                y={(source.y + target.y) / 2 - 5} 
                fill={isCheck ? '#f59e0b' : '#52525b'}
                fontSize={12}
                textAnchor="middle"
                className="font-mono bg-zinc-950"
              >
                {edge.weight}
              </text>
            </g>
          );
        })}

        {/* Nodes */}
        {graph.nodes.map((node) => {
          const isCurrent = currentNode === node.id;
          const isVisited = visited.has(node.id);
          const dist = distances[node.id];
          const distLabel = dist === undefined ? '∞' : dist;

          return (
            <g key={node.id}>
              {/* Outer Glow for Current */}
              {isCurrent && (
                <circle 
                  cx={node.x} cy={node.y} r={25} 
                  fill="none" stroke="#f59e0b" strokeWidth={2} opacity={0.5}
                  className="animate-pulse"
                />
              )}
              
              {/* Node Circle */}
              <motion.circle
                cx={node.x} cy={node.y}
                r={20}
                fill={isVisited ? '#10b981' : isCurrent ? '#f59e0b' : '#27272a'} // Green, Amber, Zinc
                stroke={isCurrent || isVisited ? '#fff' : '#52525b'}
                strokeWidth={2}
                transition={{ duration: 0.3 }}
              />
              
              {/* Node ID (Center) */}
              <text 
                x={node.x} y={node.y} dy=".3em"
                textAnchor="middle"
                fill="#fff"
                fontSize={14}
                fontWeight="bold"
              >
                {node.id}
              </text>

              {/* Distance Label (Above) */}
              <text
                x={node.x} y={node.y - 28}
                textAnchor="middle"
                fill={dist !== undefined ? '#10b981' : '#71717a'}
                fontSize={12}
                fontWeight="bold"
                className="font-mono"
              >
                d: {distLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
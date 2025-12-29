import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import MergeSort from '../components/visualizers/MergeSort';
import Dijkstra from '../components/visualizers/Dijkstra';
import BFS from '../components/visualizers/BFS';

export default function Visualizer() {
  const { id } = useParams(); // grab the defined id from URL (merge-sort || bfs || dijkstra)
  
  // determine if in graph mode
  const isGraph = id === 'dijkstra' || id === 'bfs';

  // state hooks
  const [isPlaying, setIsPlaying] = useState(false);
  const [size, setSize] = useState(isGraph ? 15 : 50); // default size is 15 nodes for graphs, 50 elements for sorting
  const [resetTrigger, setResetTrigger] = useState(0);
  const [speedMultiplier, setSpeedMultiplier] = useState(2); // default speed value at 2

  // reset defaults when switching algorithms
  useEffect(() => {
    setIsPlaying(false);
    setSize(isGraph ? 15 : 50);
  }, [id, isGraph]);

  // headers to be used on respective pages
  const titles: Record<string, string> = {
    'merge-sort': 'Merge Sort',
    'dijkstra': "Dijkstra's Algorithm",
    'bfs': 'Breadth First Search',
  };

  const title = titles[id || '']; 

  const handleReset = () => {
    setIsPlaying(false);
    setResetTrigger(prev => prev + 1);
  };

  const handleFinished = () => {
    setIsPlaying(false);
  };

  const getSizeLabel = () => {
    if (id === 'merge-sort') return `${size} Bars`;
    if (isGraph) return `${size} Nodes`;
    return `${size}`;
  };

  const renderVisualizer = () => {
    switch (id) {
      case 'merge-sort':
        return (
          <MergeSort 
            size={size} 
            isPlaying={isPlaying} 
            onFinished={handleFinished} 
            resetTrigger={resetTrigger}
            speedMultiplier={speedMultiplier}
          />
        );
      case 'dijkstra':
        return (
          <Dijkstra 
            size={size}
            isPlaying={isPlaying}
            onFinished={handleFinished}
            resetTrigger={resetTrigger}
            speedMultiplier={speedMultiplier}
          />
        );
      case 'bfs':
        return (
          <BFS 
            size={size}
            isPlaying={isPlaying}
            onFinished={handleFinished}
            resetTrigger={resetTrigger}
            speedMultiplier={speedMultiplier}
          />
        );
    }
  };

  return (
    <Layout
      title={title}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying(!isPlaying)}
      onReset={handleReset}
      size={size}
      onSizeChange={setSize}
      speedMultiplier={speedMultiplier}
      onSpeedChange={setSpeedMultiplier}
      sizeDisplay={getSizeLabel()}
      minSize={isGraph ? 5 : 10}
      maxSize={isGraph ? 25 : 100}
    >
      <div className="h-full w-full flex items-center justify-center">
        {renderVisualizer()}
      </div>
    </Layout>
  );
}
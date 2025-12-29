import { type Graph } from './graph';

export type DijkstraStep =
  | { type: 'start'; startNode: number }
  | { type: 'select'; nodeId: number; distance: number }
  | { type: 'check-edge'; edgeIdx: number; source: number; target: number }
  | { type: 'update'; nodeId: number; distance: number; parent: number | null }
  | { type: 'finish-node'; nodeId: number }
  | { type: 'complete'; path: number[] }; 


export function generateDijkstraAnimations(graph: Graph, startNodeId: number = 0): DijkstraStep[] {
  const steps: DijkstraStep[] = [];
  const n = graph.nodes.length;
  
  const dist = new Array(n).fill(Infinity);
  const parent = new Array(n).fill(null); // parent == predecessor
  const visited = new Array(n).fill(false); // acting as a set
  
  // adjacency list creation
  const adj: Record<number, { target: number; weight: number; edgeIdx: number }[]> = {};
  graph.edges.forEach((e, idx) => {
    if (!adj[e.source]) adj[e.source] = [];
    if (!adj[e.target]) adj[e.target] = [];
    adj[e.source].push({ target: e.target, weight: e.weight, edgeIdx: idx });
    adj[e.target].push({ target: e.source, weight: e.weight, edgeIdx: idx });
  });

  // initialization of algorithm
  dist[startNodeId] = 0;
  steps.push({ type: 'start', startNode: startNodeId });
  steps.push({ type: 'update', nodeId: startNodeId, distance: 0, parent: null });

  // main traversal
  for (let i = 0; i < n; i++) {
    // pick min dist node not in visited
    let u = -1;
    let minDist = Infinity;
    
    for (let v = 0; v < n; v++) {
      if (!visited[v] && dist[v] < minDist) {
        minDist = dist[v];
        u = v;
      }
    }

    visited[u] = true;
    steps.push({ type: 'select', nodeId: u, distance: dist[u] });

    // check neighbors
    const neighbors = adj[u];
    for (const edge of neighbors) {
      if (visited[edge.target]) continue;

      steps.push({ type: 'check-edge', edgeIdx: edge.edgeIdx, source: u, target: edge.target });
      
      const newDist = dist[u] + edge.weight;
      if (newDist < dist[edge.target]) {
        dist[edge.target] = newDist;
        parent[edge.target] = u;
        steps.push({ type: 'update', nodeId: edge.target, distance: newDist, parent: u });
      }
    }
    
    steps.push({ type: 'finish-node', nodeId: u });
  }
  return steps;
}
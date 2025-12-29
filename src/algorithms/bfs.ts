import { type Graph } from './graph';

export type BFSStep =
  | { type: 'start'; startNode: number }
  | { type: 'visit'; nodeId: number; queue: number[] } // dequeue and process
  | { type: 'check'; source: number; target: number } // look at neighbor
  | { type: 'push'; nodeId: number; queue: number[] } // push to queue
  | { type: 'done' };

export function generateBFSAnimations(graph: Graph, startNodeId: number = 0): BFSStep[] {
  const steps: BFSStep[] = [];
  const n = graph.nodes.length;
  
  const visited = new Array(n).fill(false); // array of size n filled with False
  const queue: number[] = []; // empty queue
  
  // create adjacency list
  const adj: Record<number, number[]> = {};
  graph.edges.forEach((e) => {
    if (!adj[e.source]) adj[e.source] = [];
    if (!adj[e.target]) adj[e.target] = [];
    adj[e.source].push(e.target);
    adj[e.target].push(e.source);
  });

  // sort neighbors for consistent ordered traversal
  for (const id in adj) {
    adj[id].sort((a, b) => a - b);
  }

  // initialization of traversal
  visited[startNodeId] = true;
  queue.push(startNodeId);
  steps.push({ type: 'start', startNode: startNodeId });
  steps.push({ type: 'push', nodeId: startNodeId, queue: [...queue] });

  // main traversal loop
  while (queue.length > 0) {
    const u = queue.shift()!; // ! to satisfy type reqs
    steps.push({ type: 'visit', nodeId: u, queue: [...queue] });

    const neighbors = adj[u];
    
    // check all neighbors
    for (const v of neighbors) {
      steps.push({ type: 'check', source: u, target: v });
      
      if (!visited[v]) {
        visited[v] = true;
        queue.push(v);
        steps.push({ type: 'push', nodeId: v, queue: [...queue] });
      }
    }
  }

  steps.push({ type: 'done' });
  return steps;
}
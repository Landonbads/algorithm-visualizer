export interface Node {
  id: number;
  x: number;
  y: number;
}

export interface Edge {
  source: number;
  target: number;
  weight: number;
}

export interface Graph {
  nodes: Node[];
  edges: Edge[];
}


export function generateRandomGraph(nodeCount: number, width: number, height: number): Graph {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  
  const minDistance = 40;

  // Generate Nodes
  let attempts = 0;
  while (nodes.length < nodeCount && attempts < 2000) {
    const x = Math.floor(Math.random() * (width - 100)) + 50;
    const y = Math.floor(Math.random() * (height - 100)) + 50;
    
    const tooClose = nodes.some(n => Math.hypot(n.x - x, n.y - y) < minDistance);
    if (!tooClose) {
      nodes.push({ id: nodes.length, x, y });
    }
    attempts++;
  }

  // Generate Edges
  const connections = new Set<string>();
  
  nodes.forEach((node, i) => {
    // Find neighbors
    const neighbors = nodes
      .map((n, idx) => ({ idx, dist: Math.hypot(n.x - node.x, n.y - node.y) })) // calculate distance between each neighbor
      .filter(n => n.idx !== i) // remove current node from the list
      .sort((a, b) => a.dist - b.dist) // sort list based on distance
      .slice(0, 3); // create edges with 3 closest neighbors

    neighbors.forEach(neighbor => {
      const u = Math.min(i, neighbor.idx);
      const v = Math.max(i, neighbor.idx);
      const key = `${u}-${v}`; // avoid duplicate edges
      
      if (!connections.has(key)) {
        // 30% chance to skip an edge for variety, unless graph is too sparse
        if (Math.random() > 0.3 || connections.size < nodes.length) {
            connections.add(key);
            const weight = Math.floor(neighbor.dist / 4); // weight directly calculated from pixel distance
            edges.push({ source: u, target: v, weight });
        }
      }
    });
  });

  // Ensure connectivity by connecting islands
  while (true) {
    const visited = getReachableNodes(edges);
    
    if (visited.size === nodes.length) break; // break if there aren't any islands

    // otherwise, find the closest bridge between the visited and unvisited islands
    let minDist = Infinity;
    let bridge: Edge | null = null;

    for (const u of nodes) {
      if (visited.has(u.id)) {
        for (const v of nodes) {
          if (!visited.has(v.id)) {
            const dist = Math.hypot(u.x - v.x, u.y - v.y);
            if (dist < minDist) {
              minDist = dist;
              bridge = { 
                source: Math.min(u.id, v.id), 
                target: Math.max(u.id, v.id), 
                weight: Math.floor(dist / 4) 
              };
            }
          }
        }
      }
    }

    // add the bridge edge to connect the two islands
    if (bridge) {
      const key = `${bridge.source}-${bridge.target}`;
      if (!connections.has(key)) {
        connections.add(key);
        edges.push(bridge);
      }
    }
  }

  return { nodes, edges };
}


// BFS to check which nodes are reachable from the starting node (0)
function getReachableNodes(edges: Edge[]): Set<number> {
  const visited = new Set<number>();
  const queue = [0];
  visited.add(0);

  // build adjacency list for traversal
  const adj: Record<number, number[]> = {};
  edges.forEach(e => {
    if (!adj[e.source]) adj[e.source] = [];
    if (!adj[e.target]) adj[e.target] = [];
    adj[e.source].push(e.target);
    adj[e.target].push(e.source);
  });

  while (queue.length > 0) {
    const u = queue.shift()!;
    const neighbors = adj[u] || [];
    for (const v of neighbors) {
      if (!visited.has(v)) {
        visited.add(v);
        queue.push(v);
      }
    }
  }

  return visited;
}


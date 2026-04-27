// Dijkstra, A*, Prim MST, DP scheduling — use with full graph (see graph.js).
import { NODES, EDGES, ADJ, edgeWeight } from './graph.js';

const NODE_BY_ID = Object.fromEntries(NODES.map((n) => [n.id, n]));

class Heap {
  constructor(cmp) {
    this.a = [];
    this.cmp = cmp;
  }
  push(v) {
    this.a.push(v);
    this._up(this.a.length - 1);
  }
  pop() {
    if (!this.a.length) return undefined;
    const top = this.a[0];
    const last = this.a.pop();
    if (this.a.length) {
      this.a[0] = last;
      this._down(0);
    }
    return top;
  }
  get size() {
    return this.a.length;
  }
  _up(i) {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.cmp(this.a[i], this.a[p]) < 0) {
        [this.a[i], this.a[p]] = [this.a[p], this.a[i]];
        i = p;
      } else break;
    }
  }
  _down(i) {
    const n = this.a.length;
    for (;;) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      let m = i;
      if (l < n && this.cmp(this.a[l], this.a[m]) < 0) m = l;
      if (r < n && this.cmp(this.a[r], this.a[m]) < 0) m = r;
      if (m === i) break;
      [this.a[i], this.a[m]] = [this.a[m], this.a[i]];
      i = m;
    }
  }
}

function reconstruct(prev, target) {
  const path = [];
  let cur = target;
  while (cur != null) {
    path.push(cur);
    cur = prev[cur];
  }
  return path.reverse();
}

function pathEdges(path) {
  const out = [];
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i];
    const b = path[i + 1];
    const ed = EDGES.find(
      (x) => (x.a === a && x.b === b) || (x.b === a && x.a === b)
    );
    if (ed) out.push(ed);
  }
  return out;
}

function heuristic(a, b) {
  const A = NODE_BY_ID[a];
  const B = NODE_BY_ID[b];
  const dx = A.x - B.x;
  const dy = A.y - B.y;
  const svgDist = Math.sqrt(dx * dx + dy * dy);
  const km = svgDist * 1.3;
  return (km / 80) * 60;
}

export function dijkstra(src, dst, trafficMult = 0) {
  const t0 = performance.now();
  const dist = {};
  const prev = {};
  for (const n of NODES) {
    dist[n.id] = Infinity;
    prev[n.id] = null;
  }
  dist[src] = 0;
  const heap = new Heap((a, b) => a.d - b.d);
  heap.push({ id: src, d: 0 });
  const visitedOrder = [];
  const visited = new Set();
  const steps = [];
  while (heap.size) {
    const { id, d } = heap.pop();
    if (visited.has(id)) continue;
    visited.add(id);
    visitedOrder.push(id);
    steps.push({ kind: 'visit', node: id, dist: d });
    if (id === dst) break;
    for (const { to, edge } of ADJ[id] || []) {
      if (visited.has(to)) continue;
      const w = edgeWeight(edge, trafficMult);
      const nd = d + w;
      if (nd < dist[to]) {
        dist[to] = nd;
        prev[to] = id;
        heap.push({ id: to, d: nd });
        steps.push({ kind: 'relax', edge, from: id, to });
      }
    }
  }
  const path = reconstruct(prev, dst);
  const edges = pathEdges(path);
  for (const e of edges) steps.push({ kind: 'pathEdge', edge: e });
  return {
    path,
    visitedOrder,
    cost: dist[dst],
    edges,
    steps,
    ms: performance.now() - t0,
  };
}

export function astar(src, dst, trafficMult = 0) {
  const t0 = performance.now();
  const g = {};
  const f = {};
  const prev = {};
  for (const n of NODES) {
    g[n.id] = Infinity;
    f[n.id] = Infinity;
    prev[n.id] = null;
  }
  g[src] = 0;
  f[src] = heuristic(src, dst);
  const heap = new Heap((a, b) => a.f - b.f);
  heap.push({ id: src, f: f[src] });
  const closed = new Set();
  const visitedOrder = [];
  const steps = [];
  while (heap.size) {
    const { id } = heap.pop();
    if (closed.has(id)) continue;
    closed.add(id);
    visitedOrder.push(id);
    steps.push({ kind: 'visit', node: id, dist: g[id] });
    if (id === dst) break;
    for (const { to, edge } of ADJ[id] || []) {
      if (closed.has(to)) continue;
      const tentative = g[id] + edgeWeight(edge, trafficMult);
      if (tentative < g[to]) {
        g[to] = tentative;
        prev[to] = id;
        f[to] = tentative + heuristic(to, dst);
        heap.push({ id: to, f: f[to] });
        steps.push({ kind: 'relax', edge, from: id, to });
      }
    }
  }
  const path = reconstruct(prev, dst);
  const edges = pathEdges(path);
  for (const e of edges) steps.push({ kind: 'pathEdge', edge: e });
  return {
    path,
    visitedOrder,
    cost: g[dst],
    edges,
    steps,
    ms: performance.now() - t0,
  };
}

export function mst(src) {
  const t0 = performance.now();
  const inTree = new Set();
  const heap = new Heap((a, b) => a.w - b.w);
  inTree.add(src);
  const visitedOrder = [src];
  const steps = [{ kind: 'visit', node: src }];
  const treeEdges = [];
  let totalCost = 0;
  for (const { to, edge } of ADJ[src] || [])
    heap.push({ from: src, to, edge, w: edge.dist });
  while (heap.size && inTree.size < NODES.length) {
    const { to, edge, w } = heap.pop();
    if (inTree.has(to)) continue;
    inTree.add(to);
    visitedOrder.push(to);
    treeEdges.push(edge);
    totalCost += w;
    steps.push({ kind: 'visit', node: to });
    steps.push({ kind: 'pathEdge', edge });
    for (const { to: nb, edge: nbE } of ADJ[to] || []) {
      if (!inTree.has(nb)) heap.push({ from: to, to: nb, edge: nbE, w: nbE.dist });
    }
  }
  return {
    path: [],
    visitedOrder,
    cost: totalCost,
    edges: treeEdges,
    steps,
    ms: performance.now() - t0,
  };
}

export function dpSchedule(src, dst, K = 6, minSpacing = 30) {
  const t0 = performance.now();
  const A = NODE_BY_ID[src];
  const B = NODE_BY_ID[dst];
  const dx = B.x - A.x;
  const dy = B.y - A.y;
  const len2 = dx * dx + dy * dy || 1;
  const cand = NODES.map((n) => {
    const t = ((n.x - A.x) * dx + (n.y - A.y) * dy) / len2;
    const px = A.x + t * dx;
    const py = A.y + t * dy;
    const perp = Math.hypot(n.x - px, n.y - py);
    return { n, t, perp, projX: px, projY: py };
  })
    .filter((o) => o.t >= 0 && o.t <= 1 && o.perp < 80)
    .sort((a, b) => a.t - b.t);
  if (!cand.find((c) => c.n.id === src)) cand.unshift({ n: A, t: 0, perp: 0 });
  if (!cand.find((c) => c.n.id === dst)) cand.push({ n: B, t: 1, perp: 0 });
  const Nl = cand.length;
  const dp = Array.from({ length: Nl }, () => Array(K + 1).fill(-Infinity));
  const par = Array.from({ length: Nl }, () => Array(K + 1).fill(-1));
  const positions = cand.map(
    (c) => Math.sqrt((c.t * dx) ** 2 + (c.t * dy) ** 2) * 1.3
  );
  for (let i = 0; i < Nl; i++) dp[i][1] = cand[i].n.pop;
  for (let k = 2; k <= K; k++) {
    for (let j = 0; j < Nl; j++) {
      for (let i = 0; i < j; i++) {
        if (positions[j] - positions[i] < minSpacing) continue;
        const v = dp[i][k - 1] + cand[j].n.pop;
        if (v > dp[j][k]) {
          dp[j][k] = v;
          par[j][k] = i;
        }
      }
    }
  }
  let bestK = 1;
  let bestI = 0;
  let bestV = -Infinity;
  for (let k = 2; k <= K; k++) {
    for (let i = 0; i < Nl; i++) {
      if (dp[i][k] > bestV) {
        bestV = dp[i][k];
        bestI = i;
        bestK = k;
      }
    }
  }
  const chosen = [];
  let i = bestI;
  let k = bestK;
  while (i !== -1 && k > 0) {
    chosen.unshift(cand[i].n.id);
    i = par[i][k];
    k--;
  }
  const visitedOrder = [];
  const steps = [];
  const edges = [];
  for (let s = 0; s < chosen.length; s++) {
    visitedOrder.push(chosen[s]);
    steps.push({ kind: 'visit', node: chosen[s] });
    if (s > 0) {
      const seg = dijkstra(chosen[s - 1], chosen[s], 0);
      for (const e of seg.edges) {
        edges.push(e);
        steps.push({ kind: 'pathEdge', edge: e });
      }
    }
  }
  return {
    path: chosen,
    visitedOrder,
    cost: bestV,
    edges,
    steps,
    ms: performance.now() - t0,
    scheduledStops: chosen,
  };
}

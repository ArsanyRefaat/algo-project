// dashboard-ui.jsx
// Sidebar (route picker, algorithm select, run/results), top bar (logo + clock + sim mode),
// info panel (legend, tooltip), and the algorithm-race overlay.

const ALGOS = [
  { id: 'dijkstra', name: 'Dijkstra',  ar: 'ديكسترا', sub: 'Shortest path',          color: 'oklch(0.78 0.14 75)',  complexity: 'O((V+E) log V)' },
  { id: 'astar',    name: 'A★',         ar: 'ايه ستار', sub: 'Emergency routing',     color: 'oklch(0.72 0.18 30)',   complexity: 'O((V+E) log V)' },
  { id: 'mst',      name: 'MST · Prim', ar: 'الشجرة الممتدة', sub: 'Infrastructure',         color: 'oklch(0.78 0.14 165)', complexity: 'O(E log V)' },
  { id: 'dp',       name: 'DP Schedule',ar: 'الجدولة الديناميكية', sub: 'Public transport stops', color: 'oklch(0.74 0.16 280)', complexity: 'O(N²K)' },
];

function Logo({ accent }) {
  return (
    <div className="logo">
      <div className="logo-mark">
        <svg viewBox="0 0 32 32" width="34" height="34">
          <defs>
            <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={accent} />
              <stop offset="1" stopColor="oklch(0.65 0.16 30)" />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="14" fill="none" stroke="url(#lg)" strokeWidth="1.2" />
          <path d="M 6 22 Q 12 8 16 16 T 26 10" fill="none" stroke="url(#lg)" strokeWidth="2" strokeLinecap="round"/>
          <circle cx="6" cy="22" r="2" fill={accent} />
          <circle cx="26" cy="10" r="2" fill="#fff" />
        </svg>
      </div>
      <div className="logo-text">
        <div className="logo-ar" style={{ color: accent }}>مسار</div>
        <div className="logo-en">MASAR · Smart Transit</div>
      </div>
    </div>
  );
}

function TopBar({ accent, simMode, setSimMode, sound, setSound, onCompare }) {
  const [time, setTime] = React.useState('');
  React.useEffect(() => {
    const upd = () => {
      const d = new Date();
      setTime(d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    upd(); const id = setInterval(upd, 1000); return () => clearInterval(id);
  }, []);
  return (
    <div className="topbar">
      <Logo accent={accent} />
      <div className="topbar-center">
        <div className="seg">
          {['dawn','morning','midday','evening','night'].map(m => (
            <button key={m} data-on={simMode === m ? 1 : 0}
              onClick={() => { setSimMode(m); window.MASAR_AUDIO?.click(); }}>
              {m}
            </button>
          ))}
        </div>
      </div>
      <div className="topbar-right">
        <button className="ghost-btn" onClick={onCompare}>
          <span className="dotrow"><i/><i/><i/></span> Compare algorithms
        </button>
        <button className="icon-btn" onClick={() => { setSound(!sound); window.MASAR_AUDIO?.setEnabled(!sound); }} aria-label="sound">
          {sound ? '♪' : '◇'}
        </button>
        <div className="clock">
          <span className="clock-label">CAIRO</span>
          <span className="clock-time">{time}</span>
        </div>
      </div>
    </div>
  );
}

function NodePicker({ label, value, nodes, onPick, accent, role }) {
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState('');
  const node = nodes.find(n => n.id === value);
  const filtered = nodes.filter(n =>
    !q || n.name.toLowerCase().includes(q.toLowerCase()) || n.ar.includes(q) || n.gov.toLowerCase().includes(q.toLowerCase())
  ).slice(0, 60);
  return (
    <div className="picker">
      <div className="picker-label">
        <i className="dot" style={{ background: accent }} />
        {label}
      </div>
      <button className="picker-btn" onClick={() => setOpen(o => !o)}>
        {node ? (
          <>
            <div>
              <div className="pn-en">{node.name}</div>
              <div className="pn-ar">{node.ar} · {node.gov}</div>
            </div>
          </>
        ) : <span className="muted">Tap a city on the map…</span>}
        <span className="caret">›</span>
      </button>
      {open && (
        <div className="picker-pop" onMouseLeave={() => setOpen(false)}>
          <input autoFocus className="picker-search" placeholder="Search city or governorate…" value={q} onChange={e => setQ(e.target.value)} />
          <div className="picker-list">
            {filtered.map(n => (
              <div key={n.id} className="picker-item"
                onClick={() => { onPick(n.id, role); setOpen(false); window.MASAR_AUDIO?.select(); }}>
                <div className="pn-en">{n.name}</div>
                <div className="pn-ar">{n.ar} · {n.gov}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AlgoCard({ algo, active, onSelect }) {
  return (
    <button className="algo-card" data-on={active ? 1 : 0}
      style={{ '--ac': algo.color }}
      onClick={() => { onSelect(algo.id); window.MASAR_AUDIO?.click(); }}>
      <div className="ac-head">
        <span className="ac-name">{algo.name}</span>
        <span className="ac-ar">{algo.ar}</span>
      </div>
      <div className="ac-sub">{algo.sub}</div>
      <div className="ac-cx">{algo.complexity}</div>
    </button>
  );
}

function ResultPanel({ result, algo, accent, nodesById }) {
  if (!result) return null;
  const a = ALGOS.find(a => a.id === algo);
  const totalKm = result.edges?.reduce((s,e) => s + e.dist, 0) || 0;
  const minutes = result.cost && isFinite(result.cost) ? result.cost : null;
  const hops = result.path?.length ? result.path.length - 1 : (result.edges?.length || 0);
  return (
    <div className="result">
      <div className="result-row"><span>Algorithm</span><b style={{color: a.color}}>{a.name}</b></div>
      {algo !== 'mst' && minutes != null && (
        <div className="result-row"><span>Travel time</span><b>{Math.round(minutes)} min</b></div>
      )}
      <div className="result-row">
        <span>{algo === 'mst' ? 'Total network' : 'Distance'}</span>
        <b>{totalKm.toFixed(0)} km</b>
      </div>
      {algo !== 'mst' && (
        <div className="result-row"><span>Hops</span><b>{hops}</b></div>
      )}
      <div className="result-row"><span>Nodes expanded</span><b>{result.visitedOrder?.length ?? 0}</b></div>
      <div className="result-row"><span>Compute</span><b>{result.ms.toFixed(2)} ms</b></div>
      {result.path && result.path.length > 1 && algo !== 'mst' && (
        <div className="route-strip">
          {result.path.map((id, i) => {
            const n = nodesById[id];
            return (
              <React.Fragment key={i}>
                <span className="route-stop">
                  <span className="rs-en">{n?.name}</span>
                  <span className="rs-ar">{n?.ar}</span>
                </span>
                {i < result.path.length - 1 && <span className="route-arrow">→</span>}
              </React.Fragment>
            );
          })}
        </div>
      )}
    </div>
  );
}

function HoverCard({ node, accent }) {
  if (!node) return null;
  return (
    <div className="hover-card">
      <div className="hc-head">
        <div className="hc-en">{node.name}</div>
        <div className="hc-ar" style={{ color: accent }}>{node.ar}</div>
      </div>
      <div className="hc-rows">
        <div><span>Governorate</span><b>{node.gov}</b></div>
        <div><span>Type</span><b>{node.type}</b></div>
        <div><span>Population</span><b>{node.pop.toLocaleString()}</b></div>
      </div>
    </div>
  );
}

function Legend({ accent, layers, setLayer }) {
  return (
    <div className="legend">
      <div className="leg-title">Layers</div>
      <label><input type="checkbox" checked={layers.roads}      onChange={e => setLayer('roads', e.target.checked)} /> Roads</label>
      <label><input type="checkbox" checked={layers.heatmap}    onChange={e => setLayer('heatmap', e.target.checked)} /> Traffic heatmap</label>
      <label><input type="checkbox" checked={layers.facilities} onChange={e => setLayer('facilities', e.target.checked)} /> Cities</label>
      <div className="leg-divider"/>
      <div className="leg-row"><span className="sw" style={{background:accent}}/> Source / route</div>
      <div className="leg-row"><span className="sw" style={{background:'#fff'}}/> Destination</div>
      <div className="leg-row"><span className="sw" style={{background:'#dab16c'}}/> City</div>
      <div className="leg-row"><span className="sw heat-sw"/> Congestion</div>
    </div>
  );
}

function CompareOverlay({ open, onClose, runAll, accent, results }) {
  if (!open) return null;
  return (
    <div className="cmp-root" onClick={onClose}>
      <div className="cmp-card" onClick={e => e.stopPropagation()}>
        <div className="cmp-head">
          <div>
            <div className="cmp-ar" style={{color:accent}}>سباق الخوارزميات</div>
            <div className="cmp-en">Algorithm race · same source/destination, side-by-side</div>
          </div>
          <button className="icon-btn" onClick={onClose}>✕</button>
        </div>
        <div className="cmp-grid">
          {ALGOS.filter(a => a.id !== 'mst').map(a => {
            const r = results[a.id];
            return (
              <div key={a.id} className="cmp-tile" style={{'--ac': a.color}}>
                <div className="cmp-tile-head">
                  <span className="ct-name">{a.name}</span>
                  <span className="ct-ar">{a.ar}</span>
                </div>
                <div className="cmp-mini">
                  {r ? <CompareMini result={r} accent={a.color} /> : <div className="muted">— not run —</div>}
                </div>
                <div className="cmp-stats">
                  <div><span>Time</span><b>{r ? Math.round(r.cost) + ' min' : '—'}</b></div>
                  <div><span>Expanded</span><b>{r ? r.visitedOrder.length : '—'}</b></div>
                  <div><span>Compute</span><b>{r ? r.ms.toFixed(2) + 'ms' : '—'}</b></div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="cmp-foot">
          <button className="primary-btn" style={{background: accent, color: '#0a1322'}} onClick={runAll}>
            ▶ Race all algorithms
          </button>
        </div>
      </div>
    </div>
  );
}

function CompareMini({ result, accent }) {
  const { NODES, EDGES } = window.MASAR_GRAPH;
  const nodeById = Object.fromEntries(NODES.map(n => [n.id, n]));
  const visited = new Set(result.visitedOrder);
  const pathK = new Set(result.edges.map(e => e.a + '-' + e.b));
  return (
    <svg viewBox="0 0 1000 1200" preserveAspectRatio="xMidYMid meet" style={{width: '100%', height: '100%'}}>
      {EDGES.map(e => {
        const A = nodeById[e.a], B = nodeById[e.b];
        const isPath = pathK.has(e.a + '-' + e.b);
        return <line key={e.a+e.b} x1={A.x} y1={A.y} x2={B.x} y2={B.y}
          stroke={isPath ? accent : 'rgba(140,165,190,0.18)'} strokeWidth={isPath ? 3 : 0.6}
          opacity={isPath ? 1 : 0.7} />;
      })}
      {NODES.map(n => {
        const isVis = visited.has(n.id);
        return <circle key={n.id} cx={n.x} cy={n.y} r={isVis ? 3.5 : 1.6}
          fill={isVis ? accent : 'rgba(218,177,108,0.4)'} />;
      })}
    </svg>
  );
}

Object.assign(window, { ALGOS, TopBar, NodePicker, AlgoCard, ResultPanel, HoverCard, Legend, CompareOverlay });

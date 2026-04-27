import React from 'react';

const EG_OUTLINE_PATH = `M 95 220 L 105 215 L 200 232 L 280 240 L 360 248 L 405 252 L 430 245 L 460 248 L 510 252 L 555 255 L 600 268 L 640 270 L 680 270 L 705 282 L 735 295 L 760 320 L 770 350 L 765 380 L 750 410 L 730 440 L 745 470 L 760 510 L 765 555 L 750 590 L 720 615 L 695 635 L 680 670 L 670 720 L 660 770 L 670 815 L 670 870 L 670 940 L 665 1000 L 670 1050 L 670 1090 L 660 1110 L 645 1130 L 615 1170 L 580 1180 L 540 1180 L 470 1180 L 380 1180 L 320 1180 L 260 1175 L 215 1160 L 195 1140 L 175 1100 L 165 1040 L 155 970 L 145 880 L 145 800 L 155 720 L 165 640 L 175 560 L 175 480 L 165 410 L 150 340 L 130 280 Z`;
const NILE_PATH = `M 595 1170 Q 615 1080 622 1040 Q 625 1000 615 970 Q 600 940 595 920 Q 580 880 555 850 Q 535 820 520 780 Q 510 740 505 700 Q 500 660 500 620 Q 510 580 515 540 Q 520 500 510 470 Q 500 445 488 420 Q 475 400 470 380 Q 460 350 470 320 Q 480 300 480 280 Q 482 260 470 250`;
const NILE_BRANCH_W = `M 488 320 Q 470 290 430 270 Q 405 255 395 245`;
const NILE_BRANCH_E = `M 500 305 Q 525 280 545 265 Q 555 255 555 250`;

export default function MapView({
  nodes,
  edges,
  src,
  dst,
  hover,
  onSelect,
  onHover,
  visited,
  pathEdges,
  relaxedEdges,
  mstEdges,
  layers,
  accent,
  trafficMult,
  reboundT,
  scheduledStops,
  heatTheme = 'dark',
}) {
  const svgRef = React.useRef(null);
  const [view, setView] = React.useState({ x: 0, y: 0, k: 1 });
  const [drag, setDrag] = React.useState(null);

  const onWheel = (e) => {
    e.preventDefault();
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const factor = Math.exp(-e.deltaY * 0.0015);
    setView((v) => {
      const k2 = Math.max(0.5, Math.min(6, v.k * factor));
      const sx = (mx - v.x) / v.k;
      const sy = (my - v.y) / v.k;
      return { k: k2, x: mx - sx * k2, y: my - sy * k2 };
    });
  };
  const onMouseDown = (e) => {
    if (e.button !== 0) return;
    setDrag({ sx: e.clientX, sy: e.clientY, x: view.x, y: view.y });
  };
  const onMouseMove = (e) => {
    if (!drag) return;
    setView((v) => ({
      ...v,
      x: drag.x + (e.clientX - drag.sx),
      y: drag.y + (e.clientY - drag.sy),
    }));
  };
  const onMouseUp = () => setDrag(null);

  const visitedSet = visited || new Set();
  const pathEdgeKeys = new Set((pathEdges || []).map((e) => e.a + '-' + e.b));
  const mstEdgeKeys = new Set((mstEdges || []).map((e) => e.a + '-' + e.b));
  const relaxedKeys = new Set((relaxedEdges || []).map((e) => e.a + '-' + e.b));
  const nodeById = React.useMemo(
    () => Object.fromEntries(nodes.map((n) => [n.id, n])),
    [nodes]
  );

  const landFill = heatTheme === 'light' ? '#b8c8d8' : '#0a1322';
  const landTop = heatTheme === 'light' ? '#d4e0ed' : '#1a2942';
  const pattern = heatTheme === 'light' ? 'rgba(100,80,50,0.12)' : 'rgba(218,177,108,0.06)';

  const edgeColor = (e) => {
    if (mstEdgeKeys.has(e.a + '-' + e.b) || pathEdgeKeys.has(e.a + '-' + e.b)) return accent;
    if (relaxedKeys.has(e.a + '-' + e.b)) return 'rgba(180,200,220,0.35)';
    return heatTheme === 'light' ? 'rgba(60,80,100,0.25)' : 'rgba(140,165,190,0.18)';
  };

  const trafficColor = (t) => {
    const v = Math.min(1, t * (1 + trafficMult));
    const h = 130 - v * 130;
    return `hsl(${h}, 70%, 50%)`;
  };

  return (
    <div className="map-wrap">
      <svg
        ref={svgRef}
        viewBox="0 0 1000 1200"
        preserveAspectRatio="xMidYMid meet"
        onWheel={onWheel}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        style={{
          width: '100%',
          height: '100%',
          cursor: drag ? 'grabbing' : 'grab',
          display: 'block',
        }}
      >
        <defs>
          <pattern
            id="hatch"
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="6"
              stroke="rgba(220,200,160,0.06)"
              strokeWidth="1"
            />
          </pattern>
          <pattern
            id="islamic"
            width="40"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <g fill="none" stroke={pattern} strokeWidth="0.6">
              <circle cx="20" cy="20" r="14" />
              <path d="M 20 6 L 34 20 L 20 34 L 6 20 Z" />
              <path d="M 6 20 L 34 20 M 20 6 L 20 34" />
            </g>
          </pattern>
          <radialGradient id="landGlow" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor={landTop} />
            <stop offset="100%" stopColor={landFill} />
          </radialGradient>
          <linearGradient id="nileGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(80,160,200,0.6)" />
            <stop offset="100%" stopColor="rgba(60,130,180,0.7)" />
          </linearGradient>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="strongGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g transform={`translate(${view.x},${view.y}) scale(${view.k})`}>
          <path
            d={EG_OUTLINE_PATH}
            fill="url(#landGlow)"
            stroke="rgba(218,177,108,0.22)"
            strokeWidth="0.8"
          />
          <path d={EG_OUTLINE_PATH} fill="url(#hatch)" />
          <path d={EG_OUTLINE_PATH} fill="url(#islamic)" />
          <path
            d={NILE_PATH}
            fill="none"
            stroke="url(#nileGrad)"
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d={NILE_PATH}
            fill="none"
            stroke="rgba(100,180,220,0.5)"
            strokeWidth="1.2"
          />
          <path
            d={NILE_BRANCH_W}
            fill="none"
            stroke="url(#nileGrad)"
            strokeWidth="3.5"
            opacity="0.85"
          />
          <path
            d={NILE_BRANCH_E}
            fill="none"
            stroke="url(#nileGrad)"
            strokeWidth="3.5"
            opacity="0.85"
          />
          <rect
            x="0"
            y="0"
            width="1000"
            height="220"
            fill="rgba(60,100,160,0.08)"
          />
          <rect
            x="755"
            y="380"
            width="245"
            height="700"
            fill="rgba(60,100,160,0.08)"
          />

          {layers.heatmap &&
            edges.map((e) => {
              const A = nodeById[e.a];
              const B = nodeById[e.b];
              if (!A || !B) return null;
              const t = Math.min(1, e.traffic * (1 + trafficMult * 1.2));
              return (
                <line
                  key={'h' + e.a + e.b}
                  x1={A.x}
                  y1={A.y}
                  x2={B.x}
                  y2={B.y}
                  stroke={trafficColor(e.traffic)}
                  strokeWidth={1 + t * 6}
                  strokeLinecap="round"
                  opacity={0.18 + t * 0.25}
                />
              );
            })}

          {layers.roads &&
            edges.map((e) => {
              const A = nodeById[e.a];
              const B = nodeById[e.b];
              if (!A || !B) return null;
              const isPath = pathEdgeKeys.has(e.a + '-' + e.b) || mstEdgeKeys.has(e.a + '-' + e.b);
              const isRelax = relaxedKeys.has(e.a + '-' + e.b);
              const sw = isPath
                ? 2.6
                : e.cap >= 4
                  ? 1.4
                  : e.cap >= 3
                    ? 1.0
                    : 0.7;
              return (
                <line
                  key={'e' + e.a + e.b}
                  x1={A.x}
                  y1={A.y}
                  x2={B.x}
                  y2={B.y}
                  stroke={edgeColor(e)}
                  strokeWidth={sw}
                  strokeLinecap="round"
                  opacity={isPath ? 0.9 : isRelax ? 0.7 : 0.55}
                  filter={isPath ? 'url(#glow)' : undefined}
                />
              );
            })}

          {pathEdges &&
            pathEdges.map((e, i) => {
              const A = nodeById[e.a];
              const B = nodeById[e.b];
              if (!A || !B) return null;
              const len = Math.hypot(B.x - A.x, B.y - A.y);
              return (
                <line
                  key={'pa' + i}
                  x1={A.x}
                  y1={A.y}
                  x2={B.x}
                  y2={B.y}
                  stroke={accent}
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeDasharray={`${len} ${len}`}
                  strokeDashoffset={len}
                  style={{
                    animation: `dashDraw 700ms ${i * 90}ms cubic-bezier(.2,.8,.2,1) forwards`,
                    filter: 'drop-shadow(0 0 6px ' + accent + ')',
                  }}
                />
              );
            })}

          {layers.facilities &&
            nodes.map((n) => {
              const isVisited = visitedSet.has(n.id);
              const isSrc = n.id === src;
              const isDst = n.id === dst;
              const isHov = hover === n.id;
              const isStop = scheduledStops && scheduledStops.includes(n.id);
              const r = n.type === 'capital' ? 5.5 : n.type === 'city' ? 3.8 : 2.6;
              return (
                <g
                  key={n.id}
                  transform={`translate(${n.x},${n.y})`}
                  onMouseEnter={() => onHover(n.id)}
                  onMouseLeave={() => onHover(null)}
                  onClick={(e) =>
                    onSelect(
                      n.id,
                      e.shiftKey ? 'dst' : src ? 'dst' : 'src'
                    )
                  }
                  onContextMenu={(e) => {
                    e.preventDefault();
                    onSelect(n.id, 'dst');
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  {(isSrc || isDst) && (
                    <circle
                      r={r + 8}
                      fill="none"
                      stroke={accent}
                      strokeWidth="1"
                      opacity="0.9"
                      style={{ animation: 'ping 1.6s infinite' }}
                    />
                  )}
                  {isVisited && <circle r={r + 3} fill={accent} opacity="0.18" />}
                  <circle
                    r={r}
                    fill={
                      isSrc
                        ? accent
                        : isDst
                          ? '#ffffff'
                          : isStop
                            ? accent
                            : isVisited
                              ? accent
                              : '#dab16c'
                    }
                    stroke={isHov ? '#fff' : 'rgba(255,255,255,0.4)'}
                    strokeWidth={isHov ? 1.5 : 0.6}
                    filter={
                      isSrc || isDst || isStop ? 'url(#strongGlow)' : undefined
                    }
                  />
                  {(n.type === 'capital' || isSrc || isDst || isHov) && (
                    <text
                      y={-r - 5}
                      textAnchor="middle"
                      fontSize={n.type === 'capital' ? '8' : '7'}
                      fontFamily="Inter, sans-serif"
                      fontWeight="500"
                      fill={isSrc || isDst ? accent : 'rgba(230,225,210,0.85)'}
                      style={{
                        paintOrder: 'stroke',
                        stroke: 'rgba(8,16,28,0.85)',
                        strokeWidth: 2.5,
                      }}
                    >
                      {n.name}
                    </text>
                  )}
                </g>
              );
            })}

          {reboundT != null &&
            pathEdges &&
            pathEdges.length > 0 &&
            (() => {
              const last = pathEdges[pathEdges.length - 1];
              const N = nodeById[last.b] || nodeById[last.a];
              if (!N) return null;
              return (
                <circle
                  cx={N.x}
                  cy={N.y}
                  r={10 + reboundT * 60}
                  fill="none"
                  stroke={accent}
                  strokeWidth={2 - reboundT * 2}
                  opacity={1 - reboundT}
                />
              );
            })()}
        </g>
        <g transform="translate(40,1140)" opacity="0.5">
          <text
            fontSize="9"
            fill="#dab16c"
            fontFamily="Inter, monospace"
            letterSpacing="0.1em"
          >
            N ↑ 1cm ≈ 50 km
          </text>
        </g>
      </svg>
      <style>{`
        @keyframes dashDraw { to { stroke-dashoffset: 0; } }
        @keyframes ping { 0% { transform: scale(0.6); opacity: 1; } 100% { transform: scale(2.4); opacity: 0; } }
      `}</style>
    </div>
  );
}

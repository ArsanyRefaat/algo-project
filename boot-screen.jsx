// boot-screen.jsx
// Animated intro: Arabic مسار wordmark assembles, telemetry lines stream, "Initializing transit grid".
// Calls onDone() when finished.

function BootScreen({ onDone, accent }) {
  const [phase, setPhase] = React.useState(0);
  const [lines, setLines] = React.useState([]);
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    const tlines = [
      'init › masar.kernel/v2.4.1',
      'load › egypt.gov manifest … 27 governorates',
      'load › road_graph.bin … 80 nodes / 138 edges',
      'load › traffic.feed … syncing congestion model',
      'compile › dijkstra · a★ · prim · dp.scheduler',
      'verify › heuristics  ok',
      'link  › visualization layer',
      'mount › masar.dashboard',
      'ready.',
    ];
    let i = 0;
    const id = setInterval(() => {
      setLines(prev => [...prev, tlines[i]]);
      window.MASAR_AUDIO?.click();
      i++;
      if (i >= tlines.length) {
        clearInterval(id);
        setTimeout(() => setPhase(1), 280);
        setTimeout(() => onDone(), 1100);
      }
    }, 200);
    return () => clearInterval(id);
  }, [onDone]);

  React.useEffect(() => {
    const start = performance.now();
    let raf;
    const tick = () => {
      const t = Math.min(1, (performance.now() - start) / 1900);
      setProgress(t);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="boot-root" data-phase={phase}>
      {/* Backdrop grid */}
      <div className="boot-grid" />
      {/* Geometric pattern */}
      <svg className="boot-pattern" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="bp" width="80" height="80" patternUnits="userSpaceOnUse">
            <g fill="none" stroke="rgba(218,177,108,0.10)" strokeWidth="0.5">
              <circle cx="40" cy="40" r="34" />
              <circle cx="40" cy="40" r="22" />
              <path d="M 40 6 L 74 40 L 40 74 L 6 40 Z" />
              <path d="M 40 6 L 40 74 M 6 40 L 74 40" />
              <path d="M 16 16 L 64 64 M 64 16 L 16 64" />
            </g>
          </pattern>
        </defs>
        <rect width="800" height="800" fill="url(#bp)" />
      </svg>

      <div className="boot-center">
        <div className="boot-arabic" style={{ color: accent }}>
          <span style={{ animationDelay: '0ms' }}>م</span>
          <span style={{ animationDelay: '90ms' }}>س</span>
          <span style={{ animationDelay: '180ms' }}>ا</span>
          <span style={{ animationDelay: '270ms' }}>ر</span>
        </div>
        <div className="boot-tagline">
          <span>MASAR</span>
          <span className="dot">·</span>
          <span>Smart transit · Egypt</span>
        </div>

        <div className="boot-bar">
          <div className="boot-bar-fill" style={{ width: (progress*100)+'%', background: accent }} />
        </div>

        <div className="boot-log">
          {lines.map((l, i) => (
            <div key={i} className="boot-log-line"><span className="lc">›</span>{l.slice(2)}</div>
          ))}
          <span className="cursor" style={{ background: accent }} />
        </div>
      </div>

      <style>{`
        .boot-root{position:fixed;inset:0;background:radial-gradient(ellipse at 50% 30%, #0d1929 0%, #050a13 70%);
          display:flex;align-items:center;justify-content:center;z-index:50;overflow:hidden;
          transition:opacity .6s ease;}
        .boot-root[data-phase="1"]{opacity:0;pointer-events:none}
        .boot-grid{position:absolute;inset:0;background-image:
          linear-gradient(rgba(218,177,108,.06) 1px, transparent 1px),
          linear-gradient(90deg, rgba(218,177,108,.06) 1px, transparent 1px);
          background-size:60px 60px;mask-image:radial-gradient(ellipse at center, black 30%, transparent 75%);}
        .boot-pattern{position:absolute;inset:0;width:100%;height:100%;opacity:.6}
        .boot-center{position:relative;text-align:center;font-family:'Inter',sans-serif}
        .boot-arabic{font-family:'Reem Kufi',sans-serif;font-size:140px;font-weight:600;letter-spacing:.08em;
          direction:rtl;display:inline-flex;gap:0;line-height:1;
          filter:drop-shadow(0 0 24px rgba(218,177,108,.35));}
        .boot-arabic span{display:inline-block;animation:letterIn .7s cubic-bezier(.2,.8,.2,1) backwards}
        @keyframes letterIn{
          0%{opacity:0;transform:translateY(20px) scale(.7);filter:blur(8px)}
          100%{opacity:1;transform:none;filter:blur(0)}
        }
        .boot-tagline{margin-top:14px;color:rgba(230,225,210,.55);font-size:11px;
          letter-spacing:.32em;text-transform:uppercase;display:flex;gap:14px;justify-content:center;align-items:center}
        .boot-tagline .dot{color:rgba(218,177,108,.7)}
        .boot-bar{margin:34px auto 22px;width:380px;max-width:60vw;height:2px;background:rgba(218,177,108,.12);overflow:hidden;border-radius:2px}
        .boot-bar-fill{height:100%;transition:width 60ms linear;box-shadow:0 0 12px currentColor}
        .boot-log{font-family:'JetBrains Mono','SF Mono',monospace;font-size:11px;color:rgba(180,200,215,.65);
          text-align:left;width:380px;max-width:60vw;margin:0 auto;min-height:160px;
          line-height:1.7;letter-spacing:.02em;}
        .boot-log-line{opacity:0;animation:lineIn .25s ease forwards}
        .boot-log-line .lc{color:#dab16c;margin-right:8px;opacity:.7}
        @keyframes lineIn{from{opacity:0;transform:translateX(-4px)}to{opacity:1;transform:none}}
        .cursor{display:inline-block;width:7px;height:11px;animation:blink 1s steps(1) infinite;margin-left:2px;vertical-align:-1px}
        @keyframes blink{50%{opacity:0}}
      `}</style>
    </div>
  );
}

window.BootScreen = BootScreen;

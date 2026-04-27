import React from 'react';
import { MASAR_AUDIO } from './audio.js';
import { useI18n } from './I18nContext.jsx';

/**
 * Two-phase boot:
 * 1) Interval appends log lines.
 * 2) When `lines.length` reaches the full set, a separate effect schedules `onDone()`.
 * This avoids the Strict Mode issue where the interval’s `setTimeout(onDone)` was
 * cleared on effect cleanup *before* it fired, so the dashboard never mounted
 * and only the body background (navy) was visible.
 */
export default function BootScreen({ onDone, accent, nodeCount, edgeCount }) {
  const { t } = useI18n();
  const [lines, setLines] = React.useState([]);
  const [progress, setProgress] = React.useState(0);
  const tlines = React.useMemo(
    () => [
      t('bootLine0'),
      t('bootLine1'),
      t('bootLine2', { nodeCount, edgeCount }),
      t('bootLine3'),
      t('bootLine4'),
      t('bootLine5'),
      t('bootLine6'),
      t('bootLine7'),
      t('bootLine8'),
    ],
    [t, nodeCount, edgeCount]
  );
  const onDoneRef = React.useRef(onDone);
  onDoneRef.current = onDone;
  const handoffFired = React.useRef(false);

  React.useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      if (i >= tlines.length) {
        clearInterval(id);
        return;
      }
      const raw = tlines[i];
      i += 1;
      const line = raw != null && typeof raw === 'string' ? raw : `· line ${i}`;
      setLines((prev) => [...prev, line]);
      MASAR_AUDIO?.click();
      if (i >= tlines.length) clearInterval(id);
    }, 200);
    return () => clearInterval(id);
  }, [tlines]);

  React.useEffect(() => {
    if (tlines.length === 0) return;
    if (lines.length < tlines.length) return;
    if (handoffFired.current) return;
    handoffFired.current = true;
    const t = setTimeout(() => onDoneRef.current(), 300);
    return () => {
      clearTimeout(t);
    };
  }, [lines.length, tlines.length]);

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

  const letters = ['م', 'س', 'ا', 'ر'];

  return (
    <div
      className="boot-root"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'radial-gradient(ellipse at 50% 30%, #0d1929 0%, #050a13 70%)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(218,177,108,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(218,177,108,.06) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 75%)',
        }}
      />
      <svg
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.6 }}
        viewBox="0 0 800 800"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <pattern
            id="bp"
            width="80"
            height="80"
            patternUnits="userSpaceOnUse"
          >
            <g
              fill="none"
              stroke="rgba(218,177,108,0.10)"
              strokeWidth="0.5"
            >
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

      <div style={{ position: 'relative', textAlign: 'center', fontFamily: 'Inter' }}>
        <div
          className="boot-arabic"
          style={{
            color: accent,
            fontFamily: 'Reem Kufi, sans-serif',
            fontSize: 120,
            fontWeight: 600,
            letterSpacing: '0.08em',
            direction: 'rtl',
            display: 'inline-flex',
            gap: 0,
            lineHeight: 1,
            filter: 'drop-shadow(0 0 24px rgba(218,177,108,.35))',
          }}
        >
          {letters.map((ch, i) => (
            <span
              key={i}
              style={{
                display: 'inline-block',
                animation: `letterIn 0.55s ${i * 0.09}s cubic-bezier(0.2, 0.8, 0.2, 1) backwards`,
              }}
            >
              {ch}
            </span>
          ))}
        </div>
        <div
          style={{
            marginTop: 14,
            color: 'rgba(230,225,210,.55)',
            fontSize: 11,
            letterSpacing: '0.32em',
            textTransform: 'uppercase',
            display: 'flex',
            gap: 14,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <span>MASAR</span>
          <span style={{ color: 'rgba(218,177,108,0.7)' }}>·</span>
          <span>{t('bootSubRight')}</span>
        </div>
        <div
          style={{
            margin: '30px auto 20px',
            width: 360,
            maxWidth: '60vw',
            height: 2,
            background: 'rgba(218,177,108,.12)',
            overflow: 'hidden',
            borderRadius: 2,
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${progress * 100}%`,
              background: accent,
              transition: 'width 60ms linear',
              boxShadow: '0 0 12px currentColor',
            }}
          />
        </div>
        <div
          style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 11,
            color: 'rgba(180,200,215,.65)',
            textAlign: 'left',
            width: 360,
            maxWidth: '60vw',
            margin: '0 auto',
            minHeight: 155,
            lineHeight: 1.7,
            letterSpacing: '0.02em',
          }}
        >
          {lines.map((l, i) => {
            const line = typeof l === 'string' ? l : '';
            return (
            <div
              key={i}
              style={{
                opacity: 0,
                animation: 'lineIn 0.25s ease forwards',
              }}
            >
              <span style={{ color: '#dab16c', marginRight: 8, opacity: 0.7 }}>›</span>
              {line.length > 2 ? line.slice(2) : line}
            </div>
            );
          })}
          <span
            style={{
              display: 'inline-block',
              width: 7,
              height: 11,
              background: accent,
              marginLeft: 2,
              verticalAlign: -1,
              animation: 'blink 1s steps(1) infinite',
            }}
          />
        </div>
        <style>{`
          @keyframes letterIn {
            0% { opacity: 0; transform: translateY(20px) scale(0.7); filter: blur(8px); }
            100% { opacity: 1; transform: none; filter: none; }
          }
          @keyframes lineIn { from { opacity: 0; transform: translateX(-4px); } to { opacity: 1; transform: none; } }
          @keyframes blink { 50% { opacity: 0; } }
        `}</style>
      </div>
    </div>
  );
}

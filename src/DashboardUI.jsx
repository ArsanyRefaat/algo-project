import React from 'react';
import { NODES, EDGES } from './graph.js';
import { useI18n } from './I18nContext.jsx';
import { tAlgoSub, nodeTypeLabel, formatSecondaryLabelI18n } from './i18n.js';

export const ALGOS = [
  {
    id: 'dijkstra',
    name: 'Dijkstra',
    ar: 'ديكسترا',
    sub: 'Shortest path',
    color: 'oklch(0.78 0.14 75)',
    complexity: 'O((V+E) log V)',
  },
  {
    id: 'astar',
    name: 'A★',
    ar: 'ايه ستار',
    sub: 'Emergency routing',
    color: 'oklch(0.72 0.18 30)',
    complexity: 'O((V+E) log V)',
  },
  {
    id: 'mst',
    name: 'MST · Prim',
    ar: 'الشجرة الممتدة',
    sub: 'Infrastructure',
    color: 'oklch(0.78 0.14 165)',
    complexity: 'O(E log V)',
  },
  {
    id: 'dp',
    name: 'DP Schedule',
    ar: 'الجدولة الديناميكية',
    sub: 'Public transport stops',
    color: 'oklch(0.74 0.16 280)',
    complexity: 'O(N²K)',
  },
];

export function Logo({ accent }) {
  const { t, lang } = useI18n();
  return (
    <div className="logo">
      <div className="logo-mark">
        <svg viewBox="0 0 32 32" width="34" height="34" aria-hidden>
          <defs>
            <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={accent} />
              <stop offset="1" stopColor="#c05530" />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="14" fill="none" stroke="url(#lg)" strokeWidth="1.2" />
          <path
            d="M 6 22 Q 12 8 16 16 T 26 10"
            fill="none"
            stroke="url(#lg)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="6" cy="22" r="2" fill={accent} />
          <circle cx="26" cy="10" r="2" fill="#fff" />
        </svg>
      </div>
      <div className="logo-text">
        <div className="logo-ar" style={{ color: accent }}>مسار</div>
        <div className="logo-en" style={lang === 'ar' ? { direction: 'rtl', fontFamily: 'Reem Kufi, sans-serif' } : undefined}>
          {t('logoSubtitle')}
        </div>
      </div>
    </div>
  );
}

const SIM_ORDER = ['dawn', 'morning', 'midday', 'evening', 'night'];

export function TopBar({ accent, simMode, setSimMode, sound, setSound, onCompare, MASAR_AUDIO }) {
  const { t } = useI18n();
  const [time, setTime] = React.useState('');
  React.useEffect(() => {
    const upd = () => {
      const d = new Date();
      setTime(
        d.toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    upd();
    const id = setInterval(upd, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="topbar">
      <Logo accent={accent} />
      <div className="topbar-center">
        <div className="seg" role="group" aria-label={t('trafficAria')}>
          {SIM_ORDER.map((m) => (
            <button
              key={m}
              type="button"
              data-on={simMode === m ? 1 : 0}
              onClick={() => {
                setSimMode(m);
                MASAR_AUDIO?.click();
              }}
            >
              {t(`time${m.charAt(0).toUpperCase() + m.slice(1)}`)}
            </button>
          ))}
        </div>
      </div>
      <div className="topbar-right">
        <button
          type="button"
          className="ghost-btn"
          onClick={onCompare}
        >
          <span className="dotrow" aria-hidden>
            <i /><i /><i />
          </span>
          {t('compare')}
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            setSound((s) => {
              MASAR_AUDIO.setEnabled(!s);
              return !s;
            });
          }}
          aria-label="Toggle sound"
        >
          {sound ? '♪' : '◇'}
        </button>
        <div className="clock">
          <span className="clock-label">{t('clockCity')}</span>
          <span className="clock-time">{time}</span>
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ label, accent, rtl }) {
  if (rtl) {
    return (
      <div className="picker-label" style={{ marginBottom: 2 }}>
        <span className="ar" style={{ fontFamily: 'Reem Kufi, sans-serif' }}>
          {label}
        </span>
      </div>
    );
  }
  return (
    <div className="picker-label" style={{ marginBottom: 2 }}>
      <span className="en">
        <i className="dot" style={{ background: accent }} />
        {label}
      </span>
    </div>
  );
}

export function NodePicker({ label, value, nodes, onPick, accent, role, MASAR_AUDIO }) {
  const { t, lang } = useI18n();
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState('');
  const node = nodes.find((n) => n.id === value);
  const filtered = nodes
    .filter(
      (n) =>
        !q ||
        (n.name && n.name.toLowerCase().includes(q.toLowerCase())) ||
        (n.ar && n.ar.includes(q)) ||
        (n.gov && n.gov.toLowerCase().includes(q.toLowerCase()))
    )
    .slice(0, 60);
  return (
    <div className="picker">
      <SectionLabel label={label} accent={accent} rtl={lang === 'ar'} />
      <button type="button" className="picker-btn" onClick={() => setOpen((o) => !o)}>
        {node ? (
          <div>
            {lang === 'ar' ? (
              <>
                <div className="pn-en" style={{ fontWeight: 600 }}>{node.ar}</div>
                <div className="pn-ar" style={{ direction: 'ltr' }}>
                  {node.name} · {node.gov}
                </div>
              </>
            ) : (
              <>
                <div className="pn-en">{node.name}</div>
                <div className="pn-ar">
                  {node.ar} · {node.gov}
                </div>
              </>
            )}
          </div>
        ) : (
          <span className="muted">{t('tapMap')}</span>
        )}
        <span className="caret">›</span>
      </button>
      {open && (
        <div className="picker-pop" onMouseLeave={() => setOpen(false)}>
          <input
            autoFocus
            className="picker-search"
            placeholder={t('searchCities')}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <div className="picker-list">
            {filtered.map((n) => (
              <div
                key={n.id}
                className="picker-item"
                onClick={() => {
                  onPick(n.id, role);
                  setOpen(false);
                  MASAR_AUDIO?.select();
                }}
              >
                {lang === 'ar' ? (
                  <>
                    <div className="pn-en" style={{ fontWeight: 600 }}>{n.ar}</div>
                    <div className="pn-ar" style={{ direction: 'ltr' }}>{n.name} · {n.gov}</div>
                  </>
                ) : (
                  <>
                    <div className="pn-en">{n.name}</div>
                    <div className="pn-ar">
                      {n.ar} · {n.gov}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function AlgoCard({ algo, active, onSelect, MASAR_AUDIO }) {
  const { lang } = useI18n();
  return (
    <button
      type="button"
      className="algo-card"
      data-on={active ? 1 : 0}
      style={{ '--ac': algo.color }}
      onClick={() => {
        onSelect(algo.id);
        MASAR_AUDIO?.click();
      }}
    >
      <div className="ac-head">
        {lang === 'ar' ? (
          <>
            <span className="ac-name" style={{ direction: 'rtl' }}>{algo.ar}</span>
            <span className="ac-ar">{algo.name}</span>
          </>
        ) : (
          <span className="ac-name">{algo.name}</span>
        )}
      </div>
      <div className="ac-sub">{tAlgoSub(lang, algo.id)}</div>
      <div className="ac-cx">{algo.complexity}</div>
    </button>
  );
}

export function ResultPanel({ result, algo, nodesById }) {
  const { t, lang } = useI18n();
  if (!result) return null;
  const a = ALGOS.find((x) => x.id === algo) ?? ALGOS[0];
  const totalKm = result.edges?.reduce((s, e) => s + e.dist, 0) || 0;
  const isDp = algo === 'dp';
  const isMst = algo === 'mst';
  const minutes = result.cost != null && isFinite(result.cost) && !isDp
    ? result.cost
    : null;

  const algoName = lang === 'ar' ? a.ar : a.name;
  return (
    <div className="result">
      {lang === 'ar' ? (
        <div className="ar-section" style={{ marginBottom: 6 }}>{t('result')}</div>
      ) : (
        <div className="en-section" style={{ marginBottom: 6, letterSpacing: '0.08em' }}>{t('result')}</div>
      )}
      <div className="result-row">
        <span>{t('algLabel')}</span>
        <b style={{ color: a.color }}>{algoName}</b>
      </div>
      {!isMst && !isDp && minutes != null && (
        <div className="result-row">
          <span>{t('travelTime')}</span>
          <b>
            {Math.round(minutes)} {t('min')}
          </b>
        </div>
      )}
      {isDp && result.cost != null && isFinite(result.cost) && (
        <div className="result-row">
          <span>{t('popServed')}</span>
          <b>{Math.round(result.cost).toLocaleString()}</b>
        </div>
      )}
      <div className="result-row">
        <span>{isMst ? t('mstTotal') : t('routeDist')}</span>
        <b>{totalKm.toFixed(0)} km</b>
      </div>
      {!isMst && (
        <div className="result-row">
          <span>{t('segments')}</span>
          <b>
            {result.path?.length
              ? result.path.length - 1
              : result.edges?.length || 0}
          </b>
        </div>
      )}
      <div className="result-row">
        <span>{t('nodesVis')}</span>
        <b>{result.visitedOrder?.length ?? 0}</b>
      </div>
      <div className="result-row">
        <span>{t('compute')}</span>
        <b>
          {result.ms.toFixed(2)} {t('ms')}
        </b>
      </div>
      {result.path && result.path.length > 1 && !isMst && (
        <div className="route-strip">
          {result.path.map((id, i) => {
            const n = nodesById[id];
            return (
              <React.Fragment key={i}>
                <span className="route-stop">
                  {lang === 'ar' ? (
                    <>
                      <span className="rs-en" style={{ fontWeight: 600 }}>{n?.ar}</span>
                      <span className="rs-ar" style={{ direction: 'ltr', opacity: 0.8 }}>{n?.name}</span>
                    </>
                  ) : (
                    <>
                      <span className="rs-en">{n?.name}</span>
                      <span className="rs-ar">{n?.ar}</span>
                    </>
                  )}
                </span>
                {i < result.path.length - 1 && (
                  <span className="route-arrow">→</span>
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function HoverCard({ node, accent }) {
  const { t, lang } = useI18n();
  if (!node) return null;
  return (
    <div className="hover-card">
      <div className="hc-head">
        {lang === 'ar' ? (
          <>
            <div className="hc-en" style={{ color: accent, fontWeight: 600 }}>{node.ar}</div>
            <div className="hc-ar" style={{ color: 'var(--muted)', direction: 'ltr' }}>{node.name}</div>
          </>
        ) : (
          <>
            <div className="hc-en">{node.name}</div>
            <div className="hc-ar" style={{ color: accent }}>{node.ar}</div>
          </>
        )}
      </div>
      <div className="hc-rows">
        <div>
          <span>{t('governorate')}</span>
          <b>{node.gov}</b>
        </div>
        <div>
          <span>{t('type')}</span>
          <b>{nodeTypeLabel(lang, node.type)}</b>
        </div>
        <div>
          <span>{t('population')}</span>
          <b>{node.pop.toLocaleString()}</b>
        </div>
      </div>
    </div>
  );
}

export function Legend({ accent, layers, setLayer }) {
  const { t, lang } = useI18n();
  return (
    <div className="legend">
      {lang === 'ar' ? (
        <div className="ar-section">{t('layers')}</div>
      ) : (
        <div className="leg-title">{t('layers')}</div>
      )}
      <div className="leg-title" style={lang === 'ar' ? { fontSize: 10, opacity: 0.85, marginTop: 2 } : undefined}>
        {t('layersSub')}
      </div>
      <label>
        <input
          type="checkbox"
          checked={layers.roads}
          onChange={(e) => setLayer('roads', e.target.checked)}
        />{' '}
        {t('roads')}
      </label>
      <label>
        <input
          type="checkbox"
          checked={layers.heatmap}
          onChange={(e) => setLayer('heatmap', e.target.checked)}
        />{' '}
        {t('heatmap')}
      </label>
      <label>
        <input
          type="checkbox"
          checked={layers.facilities}
          onChange={(e) => setLayer('facilities', e.target.checked)}
        />{' '}
        {t('cities')}
      </label>
      <div className="leg-divider" />
      <div className="leg-row">
        <span className="sw" style={{ background: accent }} /> {t('legSrc')}
      </div>
      <div className="leg-row">
        <span className="sw" style={{ background: '#fff' }} /> {t('legDst')}
      </div>
      <div className="leg-row">
        <span className="sw" style={{ background: '#dab16c' }} /> {t('legCity')}
      </div>
      <div className="leg-row">
        <span className="sw heat-sw" /> {t('legCong')}
      </div>
    </div>
  );
}

function CompareMini({ result, accent }) {
  const nodeById = Object.fromEntries(NODES.map((n) => [n.id, n]));
  const visited = new Set(result.visitedOrder);
  const pathK = new Set(result.edges.map((e) => e.a + '-' + e.b));
  return (
    <svg
      viewBox="0 0 1000 1200"
      preserveAspectRatio="xMidYMid meet"
      style={{ width: '100%', height: '100%' }}
      aria-hidden
    >
      {EDGES.map((e) => {
        const A = nodeById[e.a];
        const B = nodeById[e.b];
        if (!A || !B) return null;
        const isPath = pathK.has(e.a + '-' + e.b);
        return (
          <line
            key={e.a + e.b}
            x1={A.x}
            y1={A.y}
            x2={B.x}
            y2={B.y}
            stroke={isPath ? accent : 'rgba(140,165,190,0.15)'}
            strokeWidth={isPath ? 3 : 0.5}
            opacity={isPath ? 1 : 0.45}
          />
        );
      })}
      {NODES.map((n) => {
        const isVis = visited.has(n.id);
        return (
          <circle
            key={n.id}
            cx={n.x}
            cy={n.y}
            r={isVis ? 3.2 : 1.2}
            fill={isVis ? accent : 'rgba(218,177,108,0.3)'}
          />
        );
      })}
    </svg>
  );
}

function formatPrimaryStat(algoId, r) {
  if (!r) return '—';
  if (algoId === 'dijkstra' || algoId === 'astar') {
    return `${Math.round(r.cost)} min`;
  }
  if (algoId === 'mst') {
    return `${Math.round(r.cost)} km`;
  }
  if (algoId === 'dp') {
    return `${Math.round(r.cost).toLocaleString()} pop.`;
  }
  return '—';
}

export function CompareOverlay({ open, onClose, runAll, accent, results, MASAR_AUDIO }) {
  const { t, lang } = useI18n();
  if (!open) return null;
  return (
    <div className="cmp-root" onClick={onClose} role="dialog" aria-modal>
      <div className="cmp-card" onClick={(e) => e.stopPropagation()}>
        <div className="cmp-head">
          <div>
            {lang === 'ar' ? (
              <div className="cmp-ar" style={{ color: accent }}>{t('compareTitle')}</div>
            ) : (
              <div className="cmp-en">{t('compareTitle')}</div>
            )}
            <div style={{ fontSize: 10, marginTop: 2, color: 'var(--muted)', direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
              {t('compareSub')}
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div className="cmp-grid">
          {ALGOS.map((a) => {
            const r = results[a.id];
            return (
              <div key={a.id} className="cmp-tile" style={{ '--ac': a.color }}>
                <div className="cmp-tile-head">
                  {lang === 'ar' ? (
                    <>
                      <span className="ct-name" style={{ direction: 'rtl' }}>{a.ar}</span>
                      <span className="ct-ar">{a.name}</span>
                    </>
                  ) : (
                    <span className="ct-name">{a.name}</span>
                  )}
                </div>
                <div className="cmp-mini">
                  {r ? (
                    <CompareMini result={r} accent={a.color} />
                  ) : (
                    <div className="muted" style={{ padding: 8 }}>{t('notRun')}</div>
                  )}
                </div>
                <div className="cmp-stats">
                  <div>
                    <span>{formatSecondaryLabelI18n(a.id, lang)}</span>
                    <b>{formatPrimaryStat(a.id, r)}</b>
                  </div>
                  <div>
                    <span>{t('expanded')}</span>
                    <b>{r ? r.visitedOrder.length : '—'}</b>
                  </div>
                  <div>
                    <span>{t('compute')}</span>
                    <b>{r ? `${r.ms.toFixed(2)}${t('ms')}` : '—'}</b>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <div className="cmp-foot">
          <button
            type="button"
            className="primary-btn"
            style={{ background: accent, color: '#0a1322' }}
            onClick={() => {
              runAll();
              MASAR_AUDIO?.click();
            }}
          >
            ▶ {t('raceAll')}
          </button>
        </div>
      </div>
    </div>
  );
}

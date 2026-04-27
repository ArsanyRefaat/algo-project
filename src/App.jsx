import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { dijkstra, astar, mst, dpSchedule } from './algorithms.js';
import {
  NODES,
  EDGES,
  pickEdgesForView,
  graphStats,
  GRAPH_VERSION,
} from './graph.js';
import { MASAR_AUDIO } from './audio.js';
import { runOptimizeRemote } from './api.js';
import MapView from './MapView.jsx';
import GoogleMapView from './GoogleMapView.jsx';
import BootScreen from './BootScreen.jsx';
import {
  TopBar,
  NodePicker,
  AlgoCard,
  ResultPanel,
  HoverCard,
  Legend,
  CompareOverlay,
  ALGOS,
} from './DashboardUI.jsx';
import MasarTweaksPanel, { TweakField, TweakRow, TweakToggle } from './TweaksPanel.jsx';
import { I18nProvider } from './I18nContext.jsx';
import { readStoredLang, persistLang, tx } from './i18n.js';

const TWEAK_DEFAULTS = {
  accent: '#d97757',
  animSpeed: 15,
  graphDensity: 100,
  dark: true,
  lang: 'en',
};

const SIM_TRAFFIC = { dawn: 0.25, morning: 1, midday: 0.55, evening: 1.15, night: 0.08 };

function useHashCompare(setOpen) {
  useEffect(() => {
    const sync = () => {
      if (window.location.hash === '#/compare' || window.location.hash === '#compare') {
        setOpen(true);
      }
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, [setOpen]);
}

export default function App() {
  const [booted, setBooted] = useState(false);
  const [viewPage, setViewPage] = useState('planner');
  const [src, setSrc] = useState(null);
  const [dst, setDst] = useState(null);
  const [algo, setAlgo] = useState('dijkstra');
  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [visited, setVisited] = useState(() => new Set());
  const [pathEdges, setPathEdges] = useState([]);
  const [relaxedEdges, setRelaxedEdges] = useState([]);
  const [mstEdges, setMstEdges] = useState([]);
  const [scheduledStops, setScheduledStops] = useState(null);
  const [layers, setLayers] = useState({ roads: true, heatmap: true, facilities: true });
  const [simMode, setSimMode] = useState('morning');
  const [sound, setSound] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareResults, setCompareResults] = useState({});
  const [hover, setHover] = useState(null);
  const [reboundT, setReboundT] = useState(null);
  const [tweaks, setTweaks] = useState(() => ({
    ...TWEAK_DEFAULTS,
    lang: readStoredLang(),
  }));
  const [tweaksOpen, setTweaksOpen] = useState(false);
  const twkRef = React.useRef(null);
  const twkOff = React.useRef({ x: 16, y: 16 });

  const nodesById = useMemo(
    () => Object.fromEntries(NODES.map((n) => [n.id, n])),
    []
  );
  const trafficMult = SIM_TRAFFIC[simMode] ?? 0.5;
  const accent = tweaks.accent;
  const viewEdges = useMemo(
    () => pickEdgesForView(EDGES, tweaks.graphDensity),
    [tweaks.graphDensity]
  );

  useHashCompare(setCompareOpen);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', tweaks.dark ? 'dark' : 'light');
  }, [tweaks.dark]);

  const setTweak = useCallback((k, v) => {
    if (k === 'lang') persistLang(v);
    setTweaks((p) => ({ ...p, [k]: v }));
  }, []);

  const lang = tweaks.lang === 'ar' ? 'ar' : 'en';
  const t = useCallback((k, p) => tx(lang, k, p), [lang]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang === 'ar' ? 'ar' : 'en');
  }, [lang]);

  const setLayer = (key, val) => {
    setLayers((p) => ({ ...p, [key]: val }));
  };

  const onSelect = (id, role) => {
    MASAR_AUDIO.select();
    if (role === 'src') {
      setSrc(id);
      setResult(null);
    } else {
      setDst(id);
      setResult(null);
    }
  };
  const onAlgoSelect = useCallback((nextAlgo) => {
    setAlgo(nextAlgo);
    setResult(null);
    setVisited(new Set());
    setPathEdges([]);
    setRelaxedEdges([]);
    setMstEdges([]);
    setScheduledStops(null);
    setReboundT(null);
  }, []);

  const runLocal = useCallback(
    (name) => {
      if (name === 'mst') {
        if (!src) return null;
        return mst(src);
      }
      if (name === 'dp') {
        if (!src || !dst) return null;
        return dpSchedule(src, dst);
      }
      if (name === 'astar') {
        if (!src || !dst) return null;
        return astar(src, dst, trafficMult);
      }
      if (!src || !dst) return null;
      return dijkstra(src, dst, trafficMult);
    },
    [src, dst, trafficMult]
  );

  const runAlgo = useCallback(async () => {
    if (!src || running) return;
    if (algo !== 'mst' && !dst) return;
    if (algo !== 'mst' && src === dst) return;

    setRunning(true);
    setVisited(new Set());
    setPathEdges([]);
    setRelaxedEdges([]);
    setMstEdges([]);
    setScheduledStops(null);
    setResult(null);
    setReboundT(null);

    let res = null;
    try {
      const remote = await runOptimizeRemote({
        algorithm: algo,
        sourceId: src,
        targetId: algo === 'mst' ? null : dst,
        trafficMult,
        graphVersion: GRAPH_VERSION,
      });
      if (remote && Array.isArray(remote.steps) && remote.steps.length) {
        res = remote;
      } else {
        res = runLocal(algo);
      }
    } catch (e) {
      console.error(e);
      res = runLocal(algo);
    }
    if (!res) {
      setRunning(false);
      return;
    }

    const steps = res.steps;
    const speed = Math.max(1, tweaks.animSpeed || 15);
    let i = 0;
    const visAcc = new Set();
    const relAcc = [];
    const pathAcc = [];
    const mstAcc = [];

    const tick = () => {
      for (let b = 0; b < speed && i < steps.length; b += 1, i += 1) {
        const s = steps[i];
        if (s.kind === 'visit') {
          visAcc.add(s.node);
          MASAR_AUDIO.visit();
        } else if (s.kind === 'relax') relAcc.push(s.edge);
        else if (s.kind === 'pathEdge') {
          (algo === 'mst' ? mstAcc : pathAcc).push(s.edge);
        }
      }
      setVisited(new Set(visAcc));
      setRelaxedEdges([...relAcc]);
      setPathEdges([...pathAcc]);
      setMstEdges([...mstAcc]);

      if (i < steps.length) {
        requestAnimationFrame(tick);
      } else {
        setRunning(false);
        setResult(res);
        if (res.scheduledStops) setScheduledStops(res.scheduledStops);
        MASAR_AUDIO.found();
        let start = null;
        const pulse = (ts) => {
          if (!start) start = ts;
          const frac = (ts - start) / 700;
          setReboundT(Math.min(1, frac));
          if (frac < 1) requestAnimationFrame(pulse);
          else setReboundT(null);
        };
        requestAnimationFrame(pulse);
      }
    };
    requestAnimationFrame(tick);
  }, [src, dst, algo, trafficMult, running, tweaks.animSpeed, runLocal]);

  const runAll = useCallback(() => {
    if (!src) return;
    const rs = {};
    if (src && dst) {
      try {
        rs.dijkstra = dijkstra(src, dst, trafficMult);
        rs.astar = astar(src, dst, trafficMult);
        rs.dp = dpSchedule(src, dst);
      } catch (e) {
        console.error(e);
      }
    }
    try {
      rs.mst = mst(src);
    } catch (e) {
      console.error(e);
    }
    setCompareResults(rs);
  }, [src, dst, trafficMult]);

  const openCompare = useCallback(() => {
    // Ensure compare always has enough inputs to render non-empty stats.
    const ensureSrc = src || 'CAI';
    const ensureDst = dst || (ensureSrc === 'GIZ' ? 'CAI' : 'GIZ');
    if (!src) setSrc(ensureSrc);
    if (!dst) setDst(ensureDst);
    setCompareOpen(true);
  }, [src, dst]);

  useEffect(() => {
    if (!compareOpen) return;
    runAll();
  }, [compareOpen, runAll]);

  const handleBootDone = useCallback(() => {
    setBooted(true);
    MASAR_AUDIO.boot();
  }, []);

  const onTweakDrag = (e) => {
    const panel = twkRef.current;
    if (!panel) return;
    const r = panel.getBoundingClientRect();
    const sx = e.clientX;
    const sy = e.clientY;
    const startRight = window.innerWidth - r.right;
    const startBottom = window.innerHeight - r.bottom;
    const move = (ev) => {
      const nx = startRight - (ev.clientX - sx);
      const ny = startBottom - (ev.clientY - sy);
      twkOff.current = { x: Math.max(8, nx), y: Math.max(8, ny) };
      panel.style.right = `${twkOff.current.x}px`;
      panel.style.bottom = `${twkOff.current.y}px`;
    };
    const up = () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', up);
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
  };

  const heatTheme = tweaks.dark ? 'dark' : 'light';
  const googleMapsEnabled = true;

  if (!booted) {
    return (
      <I18nProvider lang={lang}>
        <BootScreen
          onDone={handleBootDone}
          accent={accent}
          nodeCount={graphStats.nodeCount}
          edgeCount={graphStats.edgeCount}
        />
      </I18nProvider>
    );
  }

  return (
    <I18nProvider lang={lang}>
    <div className="shell">
      <TopBar
        accent={accent}
        simMode={simMode}
        setSimMode={setSimMode}
        sound={sound}
        setSound={setSound}
        onCompare={openCompare}
        MASAR_AUDIO={MASAR_AUDIO}
      />
      <div className="body">
        <aside className="sidebar">
          <div className="topbar-subnav">
            <span className="subnav-pill">{t('views')}</span>
            <div className="subnav-btns">
              <button
                type="button"
                data-on={viewPage === 'planner' ? 1 : 0}
                onClick={() => { setViewPage('planner'); MASAR_AUDIO.click(); }}
              >
                {t('planner')}
              </button>
              <button
                type="button"
                data-on={viewPage === 'simulation' ? 1 : 0}
                onClick={() => { setViewPage('simulation'); MASAR_AUDIO.click(); }}
              >
                {t('simulation')}
              </button>
            </div>
          </div>

          {viewPage === 'simulation' && (
            <div className="sim-page" style={lang === 'ar' ? { direction: 'rtl' } : undefined}>
              <h3 className={lang === 'ar' ? 'ar' : undefined} style={lang === 'ar' ? { fontFamily: 'Reem Kufi, sans-serif' } : undefined}>
                {t('simTitle')}
              </h3>
              <p>
                {t('simBlurb')}
              </p>
            </div>
          )}

          <NodePicker
            label={t('origin')}
            value={src}
            nodes={NODES}
            onPick={onSelect}
            accent={accent}
            role="src"
            MASAR_AUDIO={MASAR_AUDIO}
          />

          <NodePicker
            label={t('destination')}
            value={dst}
            nodes={NODES}
            onPick={onSelect}
            accent={accent}
            role="dst"
            MASAR_AUDIO={MASAR_AUDIO}
          />

          {lang === 'ar' ? (
            <div className="ar-section" style={{ marginTop: 4 }}>{t('algorithm')}</div>
          ) : (
            <div className="en-section" style={{ marginBottom: 4, letterSpacing: '0.08em' }}>{t('algorithm')}</div>
          )}
          <div className="algo-grid">
            {ALGOS.map((a) => (
              <AlgoCard
                key={a.id}
                algo={a}
                active={algo === a.id}
                onSelect={onAlgoSelect}
                MASAR_AUDIO={MASAR_AUDIO}
              />
            ))}
          </div>
          <button
            type="button"
            className="run-btn"
            style={{ background: accent, color: '#0a1322' }}
            disabled={running || !src || (algo !== 'mst' && !dst)}
            onClick={runAlgo}
          >
            {running ? `⏳  ${t('running')}` : `▶  ${t('run')}`}
          </button>
          {result && <ResultPanel result={result} algo={algo} nodesById={nodesById} />}

          <Legend accent={accent} layers={layers} setLayer={setLayer} />
          <button
            type="button"
            className="ghost-btn"
            style={{ justifyContent: 'center', marginTop: 'auto', fontSize: 12 }}
            onClick={() => { setTweaksOpen(true); MASAR_AUDIO.click(); }}
          >
            ⚙ {t('tweaks')}
          </button>
        </aside>
        <main className="map-area">
          {googleMapsEnabled ? (
            <GoogleMapView
              nodes={NODES}
              edges={viewEdges}
              src={src}
              dst={dst}
              onSelect={onSelect}
              accent={accent}
              pathEdges={pathEdges}
              mstEdges={mstEdges}
              algo={algo}
              running={running}
              layers={layers}
              trafficMult={trafficMult}
            />
          ) : (
            <MapView
              nodes={NODES}
              edges={viewEdges}
              src={src}
              dst={dst}
              hover={hover}
              onSelect={onSelect}
              onHover={setHover}
              visited={visited}
              pathEdges={pathEdges}
              relaxedEdges={relaxedEdges}
              mstEdges={mstEdges}
              layers={layers}
              accent={accent}
              trafficMult={trafficMult}
              reboundT={reboundT}
              scheduledStops={scheduledStops}
              heatTheme={heatTheme}
            />
          )}
          {hover && nodesById[hover] && (
            <HoverCard node={nodesById[hover]} accent={accent} />
          )}
        </main>
      </div>
      <CompareOverlay
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        runAll={runAll}
        accent={accent}
        results={compareResults}
        MASAR_AUDIO={MASAR_AUDIO}
      />
      <MasarTweaksPanel
        open={tweaksOpen}
        onClose={() => setTweaksOpen(false)}
        onDragStart={onTweakDrag}
        dragRef={twkRef}
        offset={twkOff.current}
        title={t('tweaks')}
        lang={lang}
      >
        <TweakField label={t('interfaceLanguage')} lang={lang}>
          <div className="seg" style={{ width: '100%' }} role="group" aria-label={t('interfaceLanguage')}>
            <button
              type="button"
              data-on={lang === 'en' ? 1 : 0}
              onClick={() => setTweak('lang', 'en')}
            >
              {t('langNameEn')}
            </button>
            <button
              type="button"
              data-on={lang === 'ar' ? 1 : 0}
              onClick={() => setTweak('lang', 'ar')}
              style={{ fontFamily: 'Reem Kufi, sans-serif' }}
            >
              {t('langNameAr')}
            </button>
          </div>
        </TweakField>
        <TweakField label={t('theme')} lang={lang}>
          <TweakToggle
            label={t('darkMode')}
            value={tweaks.dark}
            onChange={(v) => setTweak('dark', v)}
          />
        </TweakField>
        <TweakField label={t('accent')} lang={lang}>
          <TweakRow label={t('hex')} value={tweaks.accent}>
            <input
              type="color"
              className="twk-swatch"
              value={tweaks.accent}
              onChange={(e) => setTweak('accent', e.target.value)}
              aria-label={t('accent')}
            />
          </TweakRow>
        </TweakField>
        <TweakField label={t('anim')} lang={lang}>
          <TweakRow label={t('stepSpeed')} value={`${tweaks.animSpeed}×`}>
            <input
              type="range"
              className="twk-slider"
              min={1}
              max={60}
              value={tweaks.animSpeed}
              onChange={(e) => setTweak('animSpeed', Number(e.target.value))}
            />
          </TweakRow>
          <TweakRow label={t('mapDensity')} value={`${tweaks.graphDensity}%`}>
            <input
              type="range"
              className="twk-slider"
              min={5}
              max={100}
              value={tweaks.graphDensity}
              onChange={(e) => setTweak('graphDensity', Number(e.target.value))}
            />
          </TweakRow>
        </TweakField>
        <p className="muted" style={{ fontSize: 10, lineHeight: 1.5, direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
          {t('helpApi')}
        </p>
      </MasarTweaksPanel>
    </div>
    </I18nProvider>
  );
}

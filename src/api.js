// Optional FastAPI/Flask backend. Set VITE_MASAR_API in .env (e.g. http://127.0.0.1:8000)
// Server should accept POST { algorithm, sourceId, targetId, trafficMult, graphVersion }
// and return the same result shape as local algorithms, or 404.

export async function runOptimizeRemote({
  algorithm,
  sourceId,
  targetId,
  trafficMult = 0,
  graphVersion = 0,
}) {
  const base = import.meta.env.VITE_MASAR_API;
  if (!base || String(base).trim() === '') return null;
  const root = String(base).replace(/\/$/, '');
  const url = `${root}/api/optimize`;
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), 12000);
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        algorithm,
        sourceId,
        targetId,
        trafficMult,
        graphVersion,
      }),
      signal: ac.signal,
    });
    if (!r.ok) return null;
    return await r.json();
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

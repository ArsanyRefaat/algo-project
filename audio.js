// audio.js — tiny Web Audio synth for UI feedback. Silent if disabled.
(function () {
  let ctx = null;
  let enabled = false;
  function ensure() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone({ freq = 440, dur = 0.08, type = 'sine', gain = 0.05, slide = 0 }) {
    if (!enabled) return;
    const c = ensure();
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(60, freq + slide), c.currentTime + dur);
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(gain, c.currentTime + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    osc.connect(g).connect(c.destination);
    osc.start(); osc.stop(c.currentTime + dur + 0.02);
  }
  window.MASAR_AUDIO = {
    setEnabled(v) { enabled = !!v; if (enabled) ensure(); },
    isEnabled() { return enabled; },
    click() { tone({ freq: 880, dur: 0.04, gain: 0.04 }); },
    select() { tone({ freq: 660, dur: 0.06, gain: 0.05, slide: 240 }); },
    visit() { tone({ freq: 1200, dur: 0.025, gain: 0.018, type: 'triangle' }); },
    found() {
      tone({ freq: 520, dur: 0.12, gain: 0.06, type: 'triangle', slide: 280 });
      setTimeout(() => tone({ freq: 880, dur: 0.18, gain: 0.06, type: 'sine', slide: 200 }), 80);
    },
    boot() { tone({ freq: 200, dur: 0.6, gain: 0.04, type: 'sine', slide: 600 }); },
  };
})();

// ============================================================================
// 音频核心：优先用 assets/audio/*.wav（原创录制素材）；单文件版 file:// 下无法 fetch 时
// 自动回退到 WebAudio 实时合成，保证处处有声。首个用户手势解锁音频上下文。
// ============================================================================
window.G = window.G || {};
G.Core = G.Core || {};

G.Core.audio = (function () {
  let ctx = null, master = null, sfxGain = null, musicGain = null;
  let muted = false, started = false;
  let buffers = {};
  let musicTimer = null, step = 0, musicOn = false;

  const NAMES = ["click", "ui", "task", "hit", "win", "lose", "exit"];

  function init() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ctx.destination);
    sfxGain = ctx.createGain(); sfxGain.gain.value = 0.85; sfxGain.connect(master);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.30; musicGain.connect(master);
    started = true;
    loadWavs();
  }

  function loadWavs() {
    NAMES.forEach((n) => {
      const src = (window.__AUDIO_DATA__ && window.__AUDIO_DATA__[n]) || ("assets/audio/" + n + ".wav");
      fetch(src).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); })
        .then((ab) => ctx.decodeAudioData(ab)).then((buf) => { buffers[n] = buf; })
        .catch(() => {});
    });
  }

  function now() { return ctx ? ctx.currentTime : 0; }
  function tone(freq, t0, dur, type, gain, dest) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.3, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest || sfxGain); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  const recipes = {
    ui()    { tone(660, now(), 0.07, "sine", 0.2); },
    click() { tone(520, now(), 0.08, "triangle", 0.25); tone(820, now() + 0.02, 0.07, "sine", 0.16); },
    task()  { const t = now(); tone(523, t, 0.1, "sine", 0.25); tone(784, t + 0.08, 0.14, "triangle", 0.2); },
    hit()   { const t = now(); tone(140, t, 0.18, "sawtooth", 0.3); tone(90, t + 0.03, 0.16, "square", 0.22); },
    win()   { const t = now(); [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * 0.1, 0.3, "triangle", 0.24)); },
    lose()  { const t = now(); [392, 330, 262, 196].forEach((f, i) => tone(f, t + i * 0.13, 0.34, "sawtooth", 0.26)); },
    exit()  { tone(440, now(), 0.12, "sine", 0.22); tone(660, now() + 0.06, 0.12, "triangle", 0.18); }
  };

  function play(name) {
    if (!started || muted) return;
    const buf = buffers[name];
    if (buf) {
      try { const src = ctx.createBufferSource(); src.buffer = buf; src.connect(sfxGain); src.start(); return; }
      catch (e) {}
    }
    const fn = recipes[name]; if (fn) { try { fn(); } catch (e) {} }
  }

  // —— BGM：轻快循环琶音（回退合成）——
  const prog = [[220, 261.6, 329.6], [174.6, 220, 261.6], [261.6, 329.6, 392], [196, 246.9, 392]];
  const lead = [0, 2, 1, 2, 0, 1, 2, 1];
  const stepDur = 0.24;
  function scheduleStep() {
    if (!ctx || muted || !musicOn) return;
    const t = now() + 0.05;
    const bar = Math.floor(step / 8) % prog.length, chord = prog[bar];
    if (step % 8 === 0) chord.forEach((f) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = f / 2;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.1, t + 0.1);
      g.gain.exponentialRampToValueAtTime(0.0001, t + stepDur * 8);
      o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + stepDur * 8);
    });
    const f = chord[lead[step % lead.length]] * 2;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.15, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + stepDur * 0.9);
    o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + stepDur);
    if (step % 2 === 0) tone(chord[2] * 4, t, 0.08, "sine", 0.04, musicGain);
    step++;
  }
  function startMusic() {
    if (!started) return;
    if (musicOn) return;
    musicOn = true;
    musicTimer = setInterval(scheduleStep, stepDur * 1000);
  }
  function stopMusic() {
    musicOn = false;
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  }
  function setMuted(m) { muted = !!m; if (master) master.gain.value = muted ? 0 : 0.9; }
  function toggleMute() { setMuted(!muted); if (window.G.Core.storage) window.G.Core.storage.setMuted(muted); return muted; }
  function isMuted() { return muted; }

  return { init, play, startMusic, stopMusic, setMuted, toggleMute, isMuted, get started() { return started; } };
})();

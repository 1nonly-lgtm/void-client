'use strict';
// Dźwięki launchera – generowane na bieżąco (Web Audio), bez plików.
// Ciche, krótkie i miękkie: kliknięcia, przełączniki, start gry, sukces i błąd.
// Włącza/wyłącza je opcja „Dźwięki w launcherze” (klasa .sfx na <body>).

(() => {
  let ctx = null, master = null, verb = null;
  const on = () => document.body.classList.contains('sfx') && !document.hidden;

  function init() {
    if (ctx) return true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch { return false; }
    master = ctx.createGain();
    master.gain.value = 0.55;
    // delikatny "pogłos" z krótkiego echa – brzmi przestrzennie, jak w pustce
    verb = ctx.createDelay(0.5);
    verb.delayTime.value = 0.11;
    const fb = ctx.createGain(); fb.gain.value = 0.28;
    const wet = ctx.createGain(); wet.gain.value = 0.22;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
    verb.connect(lp); lp.connect(fb); fb.connect(verb); lp.connect(wet); wet.connect(master);
    master.connect(ctx.destination);
    return true;
  }

  function ready() {
    if (!on() || !init()) return false;
    if (ctx.state === 'suspended') ctx.resume();
    loadMc();
    return true;
  }

  // ── Styl „Minecraft”: prawdziwe dźwięki z plików gry na dysku (lib/mcsounds.js) ──
  let mc = null, mcAt = 0;
  async function loadMc() {
    if (mc || Date.now() - mcAt < 60000 || !window.api || !window.api.mcSounds) return;
    mcAt = Date.now();
    try {
      const raw = await window.api.mcSounds();
      if (!raw) return; // gra jeszcze nie była uruchomiona – spróbujemy później
      const out = {};
      for (const [k, u8] of Object.entries(raw)) {
        try { out[k] = await ctx.decodeAudioData(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength)); } catch { /* pomijamy */ }
      }
      if (out.click) mc = out;
    } catch { /* zostają stare dźwięki */ }
  }
  const useMc = () => mc && document.body.dataset.sound !== 'void';
  function sample(name, { pitch = 1, vol = 0.35, at = 0 } = {}) {
    const b = mc && mc[name];
    if (!b) return false;
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.playbackRate.value = pitch;
    const g = ctx.createGain();
    g.gain.value = vol;
    s.connect(g); g.connect(master);
    s.start(ctx.currentTime + at);
    return true;
  }
  const vary = (p, d = 0.08) => p * (1 + (Math.random() - 0.5) * d);

  /** Jeden miękki ton: sinus z szybkim narastaniem i łagodnym wygaszeniem. */
  function tone(freq, { at = 0, dur = 0.12, vol = 0.08, type = 'sine', to = null, echo = true } = {}) {
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    if (echo) g.connect(verb);
    o.start(t); o.stop(t + dur + 0.02);
  }

  /** Szum przepuszczony przez filtr – "whoosh". */
  function whoosh({ at = 0, dur = 0.5, vol = 0.05, from = 300, to = 3000 } = {}) {
    const t = ctx.currentTime + at;
    const len = Math.ceil(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4;
    f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(master); g.connect(verb);
    src.start(t); src.stop(t + dur);
  }

  const sfx = {
    // zwykłe kliknięcie: krótki, miękki "tik" z lekkim spadkiem wysokości
    click() {
      if (!ready()) return;
      if (useMc() && sample('click', { pitch: vary(1, 0.05), vol: 0.3 })) return;
      const p = 1 + (Math.random() - 0.5) * 0.06; // minimalnie różny za każdym razem
      tone(1250 * p, { dur: 0.07, vol: 0.06, to: 820 * p });
      tone(2500 * p, { dur: 0.035, vol: 0.015, echo: false });
    },
    // zakładka w menu bocznym: niższy, okrągły "pop"
    nav() {
      if (!ready()) return;
      if (useMc() && sample('wood', { pitch: vary(1.15), vol: 0.4 })) return;
      tone(520, { dur: 0.11, vol: 0.07, to: 760 });
      tone(1040, { at: 0.02, dur: 0.08, vol: 0.02 });
    },
    // przełącznik: w górę przy włączeniu, w dół przy wyłączeniu
    toggle(state) {
      if (!ready()) return;
      if (useMc() && sample('click', { pitch: state ? 0.6 : 0.5, vol: 0.35 })) return; // jak dźwignia w grze
      if (state) { tone(660, { dur: 0.08, vol: 0.06 }); tone(990, { at: 0.06, dur: 0.12, vol: 0.06 }); }
      else { tone(880, { dur: 0.08, vol: 0.05 }); tone(587, { at: 0.06, dur: 0.12, vol: 0.05 }); }
    },
    // start gry: narastający szum i rozłożony akord jak otwarcie portalu
    play() {
      if (!ready()) return;
      if (useMc() && sample('levelup', { vol: 0.32 })) { sample('portal', { vol: 0.08, pitch: 1.4 }); return; }
      whoosh({ dur: 0.7, vol: 0.06, from: 250, to: 4200 });
      tone(110, { dur: 0.6, vol: 0.09, to: 55, type: 'triangle' });
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, { at: 0.05 + i * 0.055, dur: 0.55, vol: 0.05 }));
    },
    // sukces (instalacja, dodanie pliku, logowanie): dwa wesołe dzwoneczki
    success() {
      if (!ready()) return;
      if (useMc() && sample('orb', { pitch: vary(1, 0.4), vol: 0.3 })) return;
      tone(784, { dur: 0.16, vol: 0.06 });
      tone(1175, { at: 0.09, dur: 0.28, vol: 0.06 });
      tone(2350, { at: 0.09, dur: 0.12, vol: 0.012, echo: false });
    },
    // błąd: niski, miękki podwójny dźwięk – bez piszczenia
    error() {
      if (!ready()) return;
      if (useMc() && sample('no', { pitch: vary(1, 0.1), vol: 0.4 })) return;
      tone(330, { dur: 0.12, vol: 0.07, type: 'triangle' });
      tone(262, { at: 0.13, dur: 0.2, vol: 0.07, type: 'triangle' });
    }
  };
  // kosmetyk założony: XP; zdjęty: „pop”; powiadomienie (np. wiadomość od znajomego): toast z gry
  sfx.equip = on2 => { if (!ready()) return; if (useMc() && sample(on2 ? 'orb' : 'pop', { pitch: vary(on2 ? 1.1 : 1, 0.3), vol: 0.3 })) return; sfx.click(); };
  sfx.notify = () => { if (!ready()) return; if (useMc() && sample('toast', { vol: 0.4 })) return; sfx.success(); };
  // emotka w podglądzie: jedna pętla (4 s) dźwięków z gry – ta sama tabela co w modzie (emotesnd.js)
  let emBuf = {}, emLoaded = false, emSrc = [];
  async function emLoad() {
    if (emLoaded || !window.api || !window.api.mcEvents || !window.EMOTE_SND) return;
    emLoaded = true;
    try {
      const raw = await window.api.mcEvents(Object.values(EMOTE_SND.snd));
      for (const [k, u8] of Object.entries(raw || {})) {
        try { emBuf[k] = await ctx.decodeAudioData(u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength)); } catch { /* pomijamy */ }
      }
      if (!Object.keys(emBuf).length) emLoaded = false; // gra jeszcze nie pobrana – spróbujemy później
    } catch { emLoaded = false; }
  }
  sfx.emote = async id => {
    emSrc.forEach(s => { try { s.stop(); } catch { /* już zagrał */ } }); emSrc = [];
    if (!id || !ready() || !window.EMOTE_SND) return;
    await emLoad();
    const src = EMOTE_SND.t[id];
    if (!src) return;
    const t0 = ctx.currentTime + 0.05;
    for (const tok of src.split(/\s+/)) {
      const m = /^([\d.]+)@(\w+)(?:\/(\d+))?(?:\*([\d.]+))?$/.exec(tok);
      if (!m) continue;
      const ev = EMOTE_SND.snd[m[2]], b = emBuf[ev];
      if (!b) continue;
      const s = ctx.createBufferSource();
      s.buffer = b;
      s.playbackRate.value = m[3] !== undefined && ev.includes('note_block') ? Math.pow(2, (+m[3] - 12) / 12) : 1;
      const g = ctx.createGain(); g.gain.value = (m[4] ? +m[4] : 0.6) * 0.7;
      s.connect(g); g.connect(master);
      s.start(t0 + +m[1]);
      emSrc.push(s);
    }
  };
  window.voidSfx = sfx;

  document.addEventListener('click', e => {
    const el = e.target.closest('button, .profile, a');
    if (!el || el.disabled || el.id === 'playBtn') return; // GRAJ ma własny dźwięk
    if (el.classList.contains('it') || el.classList.contains('gki')) return; // kosmetyki: sfx.equip
    if (el.classList.contains('switch')) return sfx.toggle(el.classList.contains('on'));
    if (el.classList.contains('nav')) return sfx.nav();
    sfx.click();
  });
})();

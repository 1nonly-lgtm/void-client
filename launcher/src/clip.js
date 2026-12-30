'use strict';
// Klipy: ukryte okno launchera nagrywa okno gry w pętli (ostatnie ~30 s), kodując na bieżąco (WebCodecs).
// Na sygnał z gry (klawisz w grze → linia „[VoidClip] save” w logu) skleja ostatnie sekundy w plik .webm.
// W pamięci trzymamy tylko zakodowane klatki (~25 MB), a nie surowy obraz.

(function () {
  const api = window.clipApi;
  let seconds = 30;
  let stream = null, reader = null, encoder = null, cfg = null;
  let chunks = [];      // { ts (µs), key, data }
  let frameNo = 0;
  let sourceId = null;
  let running = false;

  const CODECS = [
    { codec: 'vp09.00.10.08', id: 'V_VP9', hw: 'prefer-hardware' },
    { codec: 'vp8', id: 'V_VP8', hw: 'no-preference' },
    { codec: 'vp09.00.10.08', id: 'V_VP9', hw: 'prefer-software' }
  ];

  async function makeEncoder(w, h) {
    for (const c of CODECS) {
      const conf = { codec: c.codec, width: w, height: h, bitrate: w * h > 1e6 ? 8e6 : 5e6, framerate: 30, latencyMode: 'realtime', hardwareAcceleration: c.hw };
      try {
        const sup = await VideoEncoder.isConfigSupported(conf);
        if (!sup.supported) continue;
        const e = new VideoEncoder({
          output: (chunk) => {
            const data = new Uint8Array(chunk.byteLength);
            chunk.copyTo(data);
            chunks.push({ ts: chunk.timestamp, key: chunk.type === 'key', data });
            prune();
          },
          error: err => { api.log('Koder klipów: ' + err.message); encoder = null; }
        });
        e.configure(conf);
        return { e, w, h, id: c.id };
      } catch { /* następny kodek */ }
    }
    throw new Error('Brak kodeka wideo do klipów');
  }

  // zostawiamy ostatnie `seconds` s + zapas od poprzedniej klatki kluczowej
  function prune() {
    if (chunks.length < 2) return;
    const lastTs = chunks[chunks.length - 1].ts;
    const cut = lastTs - (seconds + 1.5) * 1e6;
    let k = -1;
    for (let i = 0; i < chunks.length; i++) {
      if (chunks[i].ts > cut) break;
      if (chunks[i].key) k = i;
    }
    if (k > 0) chunks = chunks.slice(k);
  }

  async function stop() {
    running = false;
    try { reader && await reader.cancel(); } catch { /* ignore */ }
    try { stream && stream.getTracks().forEach(t => t.stop()); } catch { /* ignore */ }
    try { encoder && encoder.state !== 'closed' && encoder.close(); } catch { /* ignore */ }
    reader = stream = encoder = cfg = null;
    chunks = [];
  }

  async function start(id) {
    await stop();
    sourceId = id;
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { mandatory: { chromeMediaSource: 'desktop', chromeMediaSourceId: id, maxWidth: 1280, maxHeight: 720, maxFrameRate: 30 } }
    });
    const track = stream.getVideoTracks()[0];
    track.addEventListener('ended', () => { if (sourceId === id) { api.log('Okno gry zniknęło'); stop(); api.lost(); } });
    reader = new MediaStreamTrackProcessor({ track }).readable.getReader();
    running = true;
    frameNo = 0;
    api.log('Nagrywanie klipów: start');
    (async () => {
      while (running) {
        const { value: frame, done } = await reader.read();
        if (done || !frame) break;
        try {
          const w = frame.displayWidth & ~1, h = frame.displayHeight & ~1;
          if (!cfg || cfg.w !== w || cfg.h !== h) { // pierwsza klatka albo zmiana rozmiaru okna
            try { encoder && encoder.close(); } catch { /* ignore */ }
            chunks = [];
            cfg = await makeEncoder(w, h);
            encoder = cfg.e;
            frameNo = 0;
          }
          if (encoder && encoder.state === 'configured' && encoder.encodeQueueSize < 6) {
            encoder.encode(frame, { keyFrame: frameNo % 30 === 0 });
            frameNo++;
          }
        } catch (e) {
          api.log('Klatka: ' + e.message);
        } finally {
          frame.close();
        }
      }
    })();
  }

  async function save(reqId) {
    try {
      if (!encoder || !cfg) throw new Error('Nagrywanie nie działa – okno gry nie zostało znalezione');
      await encoder.flush();
      const all = chunks.slice();
      if (all.length < 10) throw new Error('Za mało nagrania – poczekaj chwilę');
      const lastTs = all[all.length - 1].ts;
      const from = lastTs - seconds * 1e6;
      let start = 0;
      for (let i = 0; i < all.length; i++) { if (all[i].key) start = i; if (all[i].ts >= from) break; }
      const file = window.voidWebm.mux({ codec: cfg.id, width: cfg.w, height: cfg.h, chunks: all.slice(start) });
      frameNo = 0; // po flush koder zaczyna od nowej klatki kluczowej
      api.done({ reqId, data: file, secs: Math.round((lastTs - all[start].ts) / 1e6) });
    } catch (e) {
      api.done({ reqId, error: e.message || String(e) });
    }
  }

  api.onSource(({ id, secs }) => { if (secs) seconds = secs; if (id !== sourceId || !running) start(id).catch(e => { api.log('Start: ' + e.message); api.lost(); }); });
  api.onSave(save);
  api.onStop(() => { sourceId = null; stop(); });
  api.ready();
})();

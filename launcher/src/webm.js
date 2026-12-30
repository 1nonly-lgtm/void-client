'use strict';
// Mały muxer WebM (Matroska) dla klipów: zakodowane klatki VP8/VP9 z WebCodecs → plik .webm,
// który odtworzy przeglądarka, Discord, VLC i Windows. Bez bibliotek – tylko to, czego klip potrzebuje:
// nagłówek, informacje o ścieżce, klastry od klatek kluczowych i spis (Cues) do przewijania.

(function (root) {
  const enc = new TextEncoder();

  function vint(n) { // rozmiar elementu w kodowaniu EBML (najkrótszy możliwy)
    for (let len = 1; len <= 8; len++) {
      if (n < Math.pow(2, 7 * len) - 1) {
        const out = new Uint8Array(len);
        let v = n;
        for (let i = len - 1; i >= 0; i--) { out[i] = v % 256; v = Math.floor(v / 256); }
        out[0] |= 1 << (8 - len);
        return out;
      }
    }
    throw new Error('Za duży element');
  }
  function uint(n, fixed) {
    const bytes = [];
    let v = n;
    do { bytes.unshift(v % 256); v = Math.floor(v / 256); } while (v > 0);
    while (fixed && bytes.length < fixed) bytes.unshift(0);
    return Uint8Array.from(bytes);
  }
  function float64(x) { const b = new Uint8Array(8); new DataView(b.buffer).setFloat64(0, x); return b; }
  function idBytes(id) { const b = []; let v = id; while (v > 0) { b.unshift(v & 255); v = Math.floor(v / 256); } return Uint8Array.from(b); }
  function concat(parts) {
    let len = 0;
    for (const p of parts) len += p.length;
    const out = new Uint8Array(len);
    let o = 0;
    for (const p of parts) { out.set(p, o); o += p.length; }
    return out;
  }
  function el(id, data) {
    const body = data instanceof Uint8Array ? data : Array.isArray(data) ? concat(data) : typeof data === 'string' ? enc.encode(data) : uint(data);
    return concat([idBytes(id), vint(body.length), body]);
  }

  /**
   * @param {{codec:'V_VP8'|'V_VP9', width:number, height:number,
   *          chunks:{ts:number (µs), key:boolean, data:Uint8Array}[]}} o – klatki od klatki kluczowej
   * @returns {Uint8Array} cały plik
   */
  function mux(o) {
    const chunks = o.chunks;
    if (!chunks.length || !chunks[0].key) throw new Error('Klip musi zaczynać się od klatki kluczowej');
    const t0 = chunks[0].ts;
    const ms = c => Math.round((c.ts - t0) / 1000);
    const last = chunks[chunks.length - 1];
    const frameMs = chunks.length > 1 ? ms(last) / (chunks.length - 1) : 33;
    const duration = ms(last) + frameMs;

    const ebml = el(0x1A45DFA3, [el(0x4286, 1), el(0x42F7, 1), el(0x42F2, 4), el(0x42F3, 8), el(0x4282, 'webm'), el(0x4287, 4), el(0x4285, 2)]);
    const info = el(0x1549A966, [el(0x2AD7B1, 1000000), el(0x4D80, 'Void Client'), el(0x5741, 'Void Client'), el(0x4489, float64(duration))]);
    const tracks = el(0x1654AE6B, el(0xAE, [el(0xD7, 1), el(0x73C5, 1), el(0x9C, 0), el(0x83, 1), el(0x86, o.codec),
      el(0x23E383, Math.round(frameMs * 1e6)), el(0xE0, [el(0xB0, o.width), el(0xBA, o.height)])]));

    // klastry: nowy przy każdej klatce kluczowej (albo gdy przesunięcie nie mieści się w 16 bitach)
    const clusters = [];
    const cues = [];
    let cur = null;
    let prev = -1;
    for (const c of chunks) {
      const t = Math.max(ms(c), prev + 1); // czas musi rosnąć (przechwytywanie potrafi dać dwie klatki w tej samej ms)
      prev = t;
      if (!cur || c.key || t - cur.t > 30000) { cur = { t, blocks: [], key: c.key }; clusters.push(cur); }
      const hdr = new Uint8Array(4);
      hdr[0] = 0x81; // ścieżka 1
      new DataView(hdr.buffer).setInt16(1, t - cur.t);
      hdr[3] = c.key ? 0x80 : 0;
      cur.blocks.push(el(0xA3, concat([hdr, c.data])));
    }
    const clusterBytes = clusters.map(c => el(0x1F43B675, [el(0xE7, c.t), ...c.blocks]));

    // SeekHead ma stały rozmiar (pozycje zapisane na 8 bajtach), więc najpierw liczymy jego długość
    const seekEntry = (id, pos) => el(0x4DBB, [el(0x53AB, idBytes(id)), el(0x53AC, uint(pos, 8))]);
    const seekLen = el(0x114D9B74, [seekEntry(0x1549A966, 0), seekEntry(0x1654AE6B, 0), seekEntry(0x1C53BB6B, 0)]).length;
    const infoPos = seekLen, tracksPos = infoPos + info.length;
    let pos = tracksPos + tracks.length;
    clusters.forEach((c, i) => { if (c.key) cues.push(el(0xBB, [el(0xB3, c.t), el(0xB7, [el(0xF7, 1), el(0xF1, pos)])])); pos += clusterBytes[i].length; });
    const cuesPos = pos;
    const seek = el(0x114D9B74, [seekEntry(0x1549A966, infoPos), seekEntry(0x1654AE6B, tracksPos), seekEntry(0x1C53BB6B, cuesPos)]);
    const cuesEl = el(0x1C53BB6B, cues);
    const segment = el(0x18538067, [seek, info, tracks, ...clusterBytes, cuesEl]);
    return concat([ebml, segment]);
  }

  root.voidWebm = { mux };
  if (typeof module !== 'undefined') module.exports = { mux };
})(typeof window !== 'undefined' ? window : globalThis);

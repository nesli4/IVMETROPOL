/* İVMETROPOL — görsel temalar ve arka plan müziği (telifsiz klasik eserler, tarayıcıda notadan sentezlenir) */
(function () {
  'use strict';
  const MQ = window.MQ, C = MQ.C, D = MQ.D;
  const DARK = Object.assign({}, C);
  const LIGHT = Object.assign({}, C, { ink: '#16232C', dim: '#4F5F69', faint: '#8A99A2', line: '#C9D4DA', line2: '#B3C1C9', cyan: '#0E8A7E', amber: '#C46A00', red: '#D23B40', green: '#1E9447', violet: '#6A4BD6', blue: '#2D74C4', pink: '#C83F82' });
  const t = () => performance.now() / 1000;
  const grad = (g, H, stops) => { const gr = g.createLinearGradient(0, 0, 0, H); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
  function clouds(g, W, y0, alpha, speed, seed) { g.save(); g.fillStyle = `rgba(255,255,255,${alpha})`; for (let i = 0; i < 5; i++) { const x = ((i * 233 + seed * 97 + t() * speed * (1 + i * 0.2)) % (W + 240)) - 120, y = y0 + ((i * 57) % 90); [[0, 0, 26], [26, -10, 22], [50, 2, 20], [22, 8, 24]].forEach(([a, b, r]) => { g.beginPath(); g.arc(x + a, y + b, r, 0, 7); g.fill(); }); } g.restore(); }
  function hills(g, W, H, y, amp, freq, col, phase) { g.save(); g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 10) g.lineTo(x, y + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.3 + phase * 2) * amp * 0.35); g.lineTo(W, H); g.closePath(); g.fill(); g.restore(); }
  function sun(g, x, y, r, col, glow) { g.save(); const gr = g.createRadialGradient(x, y, r * 0.2, x, y, r * 3); gr.addColorStop(0, glow); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore(); }

  MQ.THEMES = {
    space: { name: 'Uzay', light: false, paint(g, W, H) {
      g.fillStyle = grad(g, H, [[0, '#0C1620'], [1, '#05080B']]); g.fillRect(0, 0, W, H);
      const n = g.createRadialGradient(W * 0.75, H * 0.3, 10, W * 0.75, H * 0.3, 380); n.addColorStop(0, 'rgba(168,139,255,.12)'); n.addColorStop(1, 'rgba(168,139,255,0)'); g.fillStyle = n; g.fillRect(0, 0, W, H);
      D.starsRaw(g, W, H, 90, 21);
    } },
    aurora: { name: 'Kutup gecesi', light: false, paint(g, W, H) {
      g.fillStyle = grad(g, H, [[0, '#03101A'], [1, '#0A1D22']]); g.fillRect(0, 0, W, H); D.starsRaw(g, W, H * 0.6, 70, 5);
      g.save(); g.globalCompositeOperation = 'lighter';
      [['rgba(107,214,138,.10)', 120, 0], ['rgba(168,139,255,.08)', 170, 1.7], ['rgba(79,209,197,.07)', 90, 3.1]].forEach(([c, y, p]) => { g.strokeStyle = c; g.lineWidth = 46; g.beginPath(); for (let x = -20; x <= W + 20; x += 16) g.lineTo(x, y + Math.sin(x / 140 + t() * 0.3 + p) * 34); g.stroke(); });
      g.restore(); hills(g, W, H, H * 0.9, 14, 0.008, 'rgba(10,30,36,.9)', 1);
    } },
    dusk: { name: 'Gün batımı', light: false, paint(g, W, H) {
      g.fillStyle = grad(g, H, [[0, '#170E2E'], [0.6, '#3E1E45'], [1, '#5A2A3E']]); g.fillRect(0, 0, W, H); D.starsRaw(g, W, H * 0.4, 40, 9);
      sun(g, W * 0.78, H * 0.78, 60, 'rgba(242,140,70,.55)', 'rgba(242,120,60,.25)');
      hills(g, W, H, H * 0.8, 30, 0.006, 'rgba(30,14,40,.85)', 0.5); hills(g, W, H, H * 0.9, 18, 0.011, 'rgba(18,8,26,.95)', 2);
    } },
    lab: { name: 'Beyaz laboratuvar', light: true, panel: 'rgba(255,255,255,.93)', stroke: '#BFCBD2', paint(g, W, H) {
      g.fillStyle = grad(g, H, [[0, '#FFFFFF'], [1, '#E8EFF3']]); g.fillRect(0, 0, W, H);
      g.save(); g.lineWidth = 1; for (let x = 0; x <= W; x += 24) { g.strokeStyle = x % 120 ? 'rgba(70,130,180,.08)' : 'rgba(70,130,180,.2)'; g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); g.stroke(); }
      for (let y = 0; y <= H; y += 24) { g.strokeStyle = y % 120 ? 'rgba(70,130,180,.08)' : 'rgba(70,130,180,.2)'; g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); } g.restore();
    } },
    candy: { name: 'Pastel atölye', light: true, panel: 'rgba(255,255,255,.93)', stroke: '#E2C9DA', paint(g, W, H) {
      g.fillStyle = grad(g, H, [[0, '#FFF6FB'], [1, '#EFE7FD']]); g.fillRect(0, 0, W, H);
      g.save(); for (let i = 0; i < 9; i++) { const x = (i * 173) % W, y = (i * 97) % H, r = 40 + (i % 4) * 30; g.fillStyle = ['rgba(242,127,178,.08)', 'rgba(168,139,255,.08)', 'rgba(79,209,197,.08)'][i % 3]; g.beginPath(); g.arc(x + Math.sin(t() * 0.3 + i) * 10, y, r, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(200,63,130,.10)'; for (let x = 12; x < W; x += 32) for (let y = 12; y < H; y += 32) g.fillRect(x, y, 2, 2); g.restore();
    } },
    ocean: { name: 'Açık deniz', light: true, panel: 'rgba(255,255,255,.92)', stroke: '#B6CEDA', paint(g, W, H) {
      g.fillStyle = grad(g, H, [[0, '#7CC6EC'], [0.6, '#CDEBF8'], [1, '#EAF7FC']]); g.fillRect(0, 0, W, H);
      sun(g, W * 0.86, 60, 26, '#FFF3C4', 'rgba(255,240,180,.45)'); clouds(g, W, 40, 0.75, 8, 3);
      g.save(); g.strokeStyle = 'rgba(40,60,80,.5)'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { const x = (i * 210 + t() * 30) % (W + 100) - 50, y = 120 + i * 24 + Math.sin(t() * 2 + i) * 4; g.beginPath(); g.moveTo(x - 8, y - 4); g.quadraticCurveTo(x - 4, y - 7, x, y); g.quadraticCurveTo(x + 4, y - 7, x + 8, y - 4); g.stroke(); } g.restore();
      hills(g, W, H, H * 0.58, 12, 0.007, 'rgba(110,150,170,.35)', 2);
    } },
    forest: { name: 'Yeşil vadi', light: true, panel: 'rgba(255,255,255,.92)', stroke: '#B9D3BE', paint(g, W, H) {
      g.fillStyle = grad(g, H, [[0, '#9ED7F5'], [0.7, '#E2F4FB'], [1, '#F3FBF2']]); g.fillRect(0, 0, W, H);
      sun(g, W * 0.12, 70, 30, '#FFE9A0', 'rgba(255,230,150,.5)'); clouds(g, W, 50, 0.85, 10, 7);
      hills(g, W, H, H * 0.7, 26, 0.005, 'rgba(124,190,120,.45)', 1); hills(g, W, H, H * 0.82, 18, 0.009, 'rgba(84,160,92,.45)', 4);
      g.save(); g.fillStyle = 'rgba(46,110,60,.35)'; for (let i = 0; i < 14; i++) { const x = (i * 71 + 30) % W, y = H * 0.82 + Math.sin(x * 0.009 + 4) * 18 + 4; g.beginPath(); g.moveTo(x, y - 34); g.lineTo(x - 11, y); g.lineTo(x + 11, y); g.closePath(); g.fill(); } g.restore();
    } },
  };
  MQ.setTheme = function (name) {
    const th = MQ.THEMES[name] || MQ.THEMES.space; MQ.theme = th;
    Object.assign(C, th.light ? LIGHT : DARK);
  };
  MQ.setTheme('space');

  /* ---------- müzik ---------- */
  const SEMI = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, 'E#': 5, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  const freq = (n) => { const m = /^([A-G][#b]?)(\d)$/.exec(n); if (!m) return 0; const midi = 12 * (+m[2] + 1) + SEMI[m[1]]; return 440 * Math.pow(2, (midi - 69) / 12); };
  const parse = (s) => s.trim().split(/\s+/).map((tok) => { const [n, d] = tok.split(':'); return [n === 'r' ? 0 : freq(n), parseFloat(d)]; });
  const rep = (s, k) => Array(k).fill(s).join(' ');
  const arp = (notes) => rep(notes.split(' ').map((n) => n + ':0.25').join(' '), 2);
  MQ.TRACKS = {
    ode: { title: 'Neşeye Övgü (9. Senfoni)', by: 'L. van Beethoven, 1824', bpm: 108, wave: 'triangle',
      lead: 'E5:1 E5:1 F5:1 G5:1 G5:1 F5:1 E5:1 D5:1 C5:1 C5:1 D5:1 E5:1 E5:1.5 D5:0.5 D5:2 ' +
        'E5:1 E5:1 F5:1 G5:1 G5:1 F5:1 E5:1 D5:1 C5:1 C5:1 D5:1 E5:1 D5:1.5 C5:0.5 C5:2 ' +
        'D5:1 D5:1 E5:1 C5:1 D5:1 E5:0.5 F5:0.5 E5:1 C5:1 D5:1 E5:0.5 F5:0.5 E5:1 D5:1 C5:1 D5:1 G4:2 ' +
        'E5:1 E5:1 F5:1 G5:1 G5:1 F5:1 E5:1 D5:1 C5:1 C5:1 D5:1 E5:1 D5:1.5 C5:0.5 C5:2 r:2',
      bass: 'C3:4 G2:4 C3:4 G2:4 C3:4 G2:4 C3:4 G2:2 C3:2 G2:4 C3:4 G2:4 C3:2 G2:2 C3:4 G2:4 C3:4 G2:2 C3:2 r:2' },
    elise: { title: 'Für Elise', by: 'L. van Beethoven, 1810', bpm: 66, wave: 'sine',
      lead: 'E5:0.25 D#5:0.25 E5:0.25 D#5:0.25 E5:0.25 B4:0.25 D5:0.25 C5:0.25 A4:0.5 r:0.25 C4:0.25 E4:0.25 A4:0.25 B4:0.5 r:0.25 E4:0.25 G#4:0.25 B4:0.25 C5:0.5 r:0.25 E4:0.25 ' +
        'E5:0.25 D#5:0.25 E5:0.25 D#5:0.25 E5:0.25 B4:0.25 D5:0.25 C5:0.25 A4:0.5 r:0.25 C4:0.25 E4:0.25 A4:0.25 B4:0.5 r:0.25 E4:0.25 C5:0.25 B4:0.25 A4:1.5 r:1' },
    mountain: { title: 'Dağ Kralının Sarayında', by: 'E. Grieg, 1875', bpm: 138, wave: 'square',
      lead: rep('B3:0.5 C#4:0.5 D4:0.5 E4:0.5 F#4:0.5 D4:0.5 F#4:1 E#4:0.5 C#4:0.5 E#4:1 E4:0.5 C4:0.5 E4:1 B3:0.5 C#4:0.5 D4:0.5 E4:0.5 F#4:0.5 D4:0.5 F#4:0.5 B4:0.5 A4:0.5 F#4:0.5 D4:0.5 F#4:0.5 A4:2', 2) + ' r:1',
      bass: rep('B2:1 F#2:1', 16) + ' r:1' },
    nacht: { title: 'Eine kleine Nachtmusik', by: 'W. A. Mozart, 1787', bpm: 120, wave: 'triangle',
      lead: 'G4:1 r:0.5 D4:0.5 G4:1 r:0.5 D4:0.5 G4:0.5 D4:0.5 G4:0.5 B4:0.5 D5:2 C5:1 r:0.5 A4:0.5 C5:1 r:0.5 A4:0.5 C5:0.5 A4:0.5 F#4:0.5 A4:0.5 D4:2 r:2',
      bass: 'G2:2 G2:2 G2:2 G2:2 D2:2 D2:2 D2:2 D2:2 r:2' },
    minuet: { title: 'Sol Majör Minuet', by: 'C. Petzold, ~1725', bpm: 126, wave: 'triangle',
      lead: 'D5:1 G4:0.5 A4:0.5 B4:0.5 C5:0.5 D5:1 G4:1 G4:1 E5:1 C5:0.5 D5:0.5 E5:0.5 F#5:0.5 G5:1 G4:1 G4:1 C5:1 D5:0.5 C5:0.5 B4:0.5 A4:0.5 B4:1 C5:0.5 B4:0.5 A4:0.5 G4:0.5 F#4:1 G4:0.5 A4:0.5 B4:0.5 G4:0.5 A4:3 r:1',
      bass: 'G2:3 B2:3 C3:3 B2:3 A2:3 G2:3 D3:3 F#2:3 r:1' },
    prelude: { title: 'Do Majör Prelüd (BWV 846)', by: 'J. S. Bach, 1722', bpm: 64, wave: 'sine',
      lead: [arp('C4 E4 G4 C5 E5 G4 C5 E5'), arp('C4 D4 A4 D5 F5 A4 D5 F5'), arp('B3 D4 G4 D5 F5 G4 D5 F5'), arp('C4 E4 G4 C5 E5 G4 C5 E5'), arp('C4 E4 A4 E5 A5 A4 E5 A5'), arp('C4 D4 F#4 A4 D5 F#4 A4 D5'), arp('B3 D4 G4 D5 G5 G4 D5 G5'), arp('B3 C4 E4 G4 C5 E4 G4 C5')].join(' ') + ' r:1' },
  };
  Object.values(MQ.TRACKS).forEach((tr) => { tr.L = parse(tr.lead); tr.B = tr.bass ? parse(tr.bass) : null; });

  const Music = (MQ.Music = {
    on: true, cur: null, timer: null, out: null, vol: 0.5,
    graph() {
      const S = MQ.Sfx; S.ensure(); const c = S.ctx; if (!c) return null;
      if (!this.out) {
        this.out = c.createGain(); this.out.gain.value = 0;
        const dl = c.createDelay(); dl.delayTime.value = 0.27; const fb = c.createGain(); fb.gain.value = 0.25; const wet = c.createGain(); wet.gain.value = 0.3;
        this.out.connect(c.destination); this.out.connect(dl); dl.connect(fb).connect(dl); dl.connect(wet).connect(c.destination);
      }
      return c;
    },
    note(c, f, t0, dur, wave, vol) {
      if (!f) return; const o = c.createOscillator(), g = c.createGain(); o.type = wave; o.frequency.value = f;
      const a = Math.min(0.03, dur * 0.2), rel = Math.max(0.05, dur * 0.85);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + a); g.gain.exponentialRampToValueAtTime(vol * 0.5, t0 + rel * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t0 + rel);
      o.connect(g).connect(this.out); o.start(t0); o.stop(t0 + rel + 0.05);
    },
    play(id) {
      if (this.cur === id && this.timer) return; this.stop(true); this.cur = id;
      if (!this.on) return; const c = this.graph(); if (!c) return; const tr = MQ.TRACKS[id]; if (!tr) return;
      const beat = 60 / tr.bpm; let tl = c.currentTime + 0.15, tb = tl, il = 0, ib = 0;
      this.out.gain.cancelScheduledValues(c.currentTime); this.out.gain.setValueAtTime(this.out.gain.value, c.currentTime); this.out.gain.linearRampToValueAtTime(this.vol * (tr.wave === 'square' ? 0.4 : 0.7), c.currentTime + 1.2);
      const lv = tr.wave === 'square' ? 0.12 : 0.22;
      const tick = () => {
        const now = c.currentTime; if (tl < now) { tl = now + 0.05; tb = Math.max(tb, tl); }
        while (tl < now + 0.35) { const [f, d] = tr.L[il]; this.note(c, f, tl, d * beat, tr.wave, lv); tl += d * beat; il = (il + 1) % tr.L.length; }
        if (tr.B) while (tb < now + 0.35 && tb < tl + 4 * beat) { const [f, d] = tr.B[ib]; this.note(c, f, tb, d * beat, 'sine', 0.3); tb += d * beat; ib = (ib + 1) % tr.B.length; }
      };
      tick(); this.timer = setInterval(tick, 60);
    },
    stop(keepId) { if (this.timer) clearInterval(this.timer); this.timer = null; if (this.out && MQ.Sfx.ctx) { const c = MQ.Sfx.ctx; this.out.gain.cancelScheduledValues(c.currentTime); this.out.gain.setValueAtTime(0, c.currentTime); } if (!keepId) this.cur = null; },
    toggle(v) { this.on = v; if (!v) { const id = this.cur; this.stop(); this.cur = id; } else if (this.cur) { const id = this.cur; this.cur = null; this.play(id); } },
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (Music.timer) { Music._resume = Music.cur; Music.stop(); } } else if (Music._resume) { const id = Music._resume; Music._resume = null; Music.play(id); } });
})();

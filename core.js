/* İVMETROPOL — çekirdek: kayıt, ses, çizim yardımcıları, oyun kabuğu */
(function () {
  'use strict';
  const MQ = (window.MQ = window.MQ || {});
  MQ.G = 10; // okul problemlerindeki gibi g = 10 m/s²
  MQ.games = {};
  MQ.registerGame = function (def) { MQ.games[def.id] = def; };

  /* ---------- yardımcılar ---------- */
  const U = (MQ.U = {
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    lerp: (a, b, t) => a + (b - a) * t,
    rand: (a, b) => a + Math.random() * (b - a),
    randInt: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(Math.random() * arr.length)],
    shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    round: (v, d = 0) => { const p = Math.pow(10, d); return Math.round(v * p) / p; },
    fmt(v, d = 1) {
      if (!isFinite(v)) return '—';
      let s = (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d);
      if (d > 0) s = s.replace(/0+$/, '').replace(/\.$/, '');
      const neg = s[0] === '-'; if (neg) s = s.slice(1);
      let [i, f] = s.split('.');
      i = i.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      return (neg ? '−' : '') + i + (f ? ',' + f : '');
    },
    parse(str) { if (typeof str === 'number') return str; let s = String(str).trim().replace(/\s/g, '').replace('−', '-'); if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.'); return parseFloat(s); },
    esc: (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    // göreli hata → 0..1 doğruluk (tol: tam puanın bittiği oran, zero: sıfır puan oranı)
    accuracy(val, target, zero = 0.3, full = 0.03) {
      const e = Math.abs(val - target) / Math.max(1e-9, Math.abs(target));
      if (e <= full) return 1;
      if (e >= zero) return 0;
      return 1 - (e - full) / (zero - full);
    },
    el(tag, attrs, html) { const e = document.createElement(tag); if (attrs) for (const k in attrs) { if (k === 'class') e.className = attrs[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); } if (html != null) e.innerHTML = html; return e; },
  });

  /* ---------- renkler ---------- */
  const C = (MQ.C = {
    void: '#070B0E', bg: '#0B1115', panel: '#111A20', panel2: '#16222A', line: '#22323B', line2: '#2F434E',
    ink: '#E6EBEE', dim: '#9EADB6', faint: '#5F707A', cyan: '#4FD1C5', amber: '#F2A33A', red: '#F06A6E', green: '#6BD68A', violet: '#A88BFF', blue: '#5AA9F0', pink: '#F27FB2',
  });
  const FONT = { display: '"Space Grotesk","IBM Plex Sans",system-ui,sans-serif', body: '"IBM Plex Sans",system-ui,sans-serif', mono: '"IBM Plex Mono",ui-monospace,monospace' };
  MQ.FONT = FONT;

  /* ---------- çizim ---------- */
  const D = (MQ.D = {
    rrect(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); },
    text(g, s, x, y, o = {}) {
      g.save(); g.fillStyle = o.color || C.ink; g.textAlign = o.align || 'left'; g.textBaseline = o.base || 'middle';
      g.font = `${o.weight || 500} ${o.size || 16}px ${FONT[o.font || 'body']}`;
      if (o.shadow) { g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 6; }
      if (o.max) { g.fillText(s, x, y, o.max); } else g.fillText(s, x, y);
      g.restore();
    },
    arrow(g, x1, y1, x2, y2, color, w = 3, head = 12) {
      const a = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1); if (len < 1) return;
      head = Math.min(head, len * 0.6);
      g.save(); g.strokeStyle = color; g.fillStyle = color; g.lineWidth = w; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * head * 0.7, y2 - Math.sin(a) * head * 0.7); g.stroke();
      g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - Math.cos(a - 0.42) * head, y2 - Math.sin(a - 0.42) * head); g.lineTo(x2 - Math.cos(a + 0.42) * head, y2 - Math.sin(a + 0.42) * head); g.closePath(); g.fill();
      g.restore();
    },
    bg(g, W, H) { MQ.theme.paint(g, W, H); },
    rawBg(g, W, H, top, bot) { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, W, H); },
    grid(g, x, y, w, h, step, color = 'rgba(79,209,197,.07)') { g.save(); g.strokeStyle = color; g.lineWidth = 1; g.beginPath(); for (let i = x; i <= x + w + 0.1; i += step) { g.moveTo(i + 0.5, y); g.lineTo(i + 0.5, y + h); } for (let j = y; j <= y + h + 0.1; j += step) { g.moveTo(x, j + 0.5); g.lineTo(x + w, j + 0.5); } g.stroke(); g.restore(); },
    panel(g, x, y, w, h, o = {}) {
      const T = MQ.theme, darkFill = !o.fill || /^rgba\((0|1\d|10)\s*,/.test(o.fill) || /^#[01]/.test(o.fill);
      const fill = T.light && darkFill ? T.panel : (o.fill || 'rgba(17,26,32,.86)');
      const stroke = o.stroke || (T.light ? T.stroke : C.line2);
      g.save(); D.rrect(g, x, y, w, h, o.r || 10); if (T.light) { g.shadowColor = 'rgba(30,50,70,.12)'; g.shadowBlur = 10; g.shadowOffsetY = 2; } g.fillStyle = fill; g.fill(); g.shadowColor = 'transparent'; g.strokeStyle = stroke; g.lineWidth = o.lw || 1; g.stroke(); g.restore();
    },
    stars(g, W, H, n = 70, seed = 7) { if (MQ.theme.light || MQ.theme.noStars) return; D.starsRaw(g, W, H, n, seed); },
    starsRaw(g, W, H, n = 70, seed = 7) { g.save(); let s = seed; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < n; i++) { g.globalAlpha = 0.2 + r() * 0.6; g.fillStyle = '#cfe'; g.fillRect(r() * W, r() * H, r() < 0.1 ? 2 : 1, r() < 0.1 ? 2 : 1); } g.restore(); },
    // basit bir "ölçüm cihazı" etiketi
    readout(g, x, y, label, value, color = C.cyan, w = 150) {
      D.panel(g, x, y, w, 44, { r: 8 });
      D.text(g, label, x + 10, y + 13, { size: 11, color: C.dim, font: 'mono' });
      D.text(g, value, x + 10, y + 31, { size: 17, color, font: 'mono', weight: 600 });
    },
    wrap(g, text, maxW, size = 16, weight = 500, font = 'body') {
      g.save(); g.font = `${weight} ${size}px ${FONT[font]}`;
      const words = String(text).split(/\s+/), lines = []; let cur = '';
      for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
      if (cur) lines.push(cur); g.restore(); return lines;
    },
    para(g, text, x, y, maxW, o = {}) {
      const size = o.size || 16, lh = o.lh || size * 1.35; const lines = D.wrap(g, text, maxW, size, o.weight || 500, o.font || 'body');
      const y0 = o.vcenter ? y - ((lines.length - 1) * lh) / 2 : y;
      lines.forEach((l, i) => D.text(g, l, x, y0 + i * lh, Object.assign({}, o, { size })));
      return lines.length * lh;
    },
    crate(g, x, y, w, h, color = '#8A6A3E', label) {
      g.save(); g.fillStyle = color; D.rrect(g, x, y, w, h, 4); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; g.strokeRect(x + 4, y + 4, w - 8, h - 8);
      g.beginPath(); g.moveTo(x + 4, y + 4); g.lineTo(x + w - 4, y + h - 4); g.moveTo(x + w - 4, y + 4); g.lineTo(x + 4, y + h - 4); g.stroke();
      if (label) D.text(g, label, x + w / 2, y + h / 2, { size: Math.min(15, h * 0.4), align: 'center', weight: 700, color: '#fff', shadow: true, font: 'mono' });
      g.restore();
    },
  });

  /* ---------- ses (WebAudio, ağ yok) ---------- */
  const Sfx = (MQ.Sfx = {
    ctx: null, on: true,
    ensure() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; } } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
    tone(f, d, type = 'sine', vol = 0.12, slide = 0, delay = 0) {
      if (!this.on) return; this.ensure(); const c = this.ctx; if (!c) return;
      const t = c.currentTime + delay, o = c.createOscillator(), gn = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + d);
      gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + 0.01); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(gn).connect(c.destination); o.start(t); o.stop(t + d + 0.05);
    },
    noise(d = 0.3, vol = 0.15, lp = 900) {
      if (!this.on) return; this.ensure(); const c = this.ctx; if (!c) return;
      const n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), a = b.getChannelData(0);
      for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; const gn = c.createGain(); gn.gain.value = vol;
      s.connect(f).connect(gn).connect(c.destination); s.start();
    },
    play(name, combo = 0) {
      switch (name) {
        case 'click': this.tone(660, 0.05, 'square', 0.04); break;
        case 'hit': this.tone(520 + combo * 40, 0.09, 'triangle', 0.13); this.tone(780 + combo * 60, 0.12, 'triangle', 0.1, 0, 0.06); break;
        case 'perfect': [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.14, 'triangle', 0.11, 0, i * 0.06)); break;
        case 'miss': this.tone(200, 0.25, 'sawtooth', 0.08, -90); break;
        case 'launch': this.tone(180, 0.3, 'sawtooth', 0.06, 500); this.noise(0.25, 0.06, 1500); break;
        case 'boom': this.noise(0.6, 0.25, 600); this.tone(90, 0.5, 'sine', 0.2, -50); break;
        case 'splash': this.noise(0.5, 0.12, 2200); break;
        case 'tick': this.tone(1200, 0.03, 'square', 0.03); break;
        case 'win': [392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.12, 0, i * 0.09)); break;
        case 'lose': [392, 330, 262].forEach((f, i) => this.tone(f, 0.25, 'sine', 0.1, 0, i * 0.12)); break;
        case 'clank': this.tone(320, 0.08, 'square', 0.06); this.noise(0.12, 0.08, 3000); break;
      }
    },
  });

  /* ---------- kayıt ---------- */
  const KEY = 'ivmetropol.save.v1';
  const Store = (MQ.Store = {
    data: null,
    load() {
      let d = null; try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
      if (!d || typeof d !== 'object') d = {};
      d.profiles = d.profiles || {}; d.settings = Object.assign({ sound: true, music: true, unlockAll: false }, d.settings || {});
      this.data = d; Sfx.on = !!d.settings.sound; if (MQ.Music) MQ.Music.on = !!d.settings.music; return d;
    },
    save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch (e) { /* gizli mod vb. */ } },
    profile() { const d = this.data; if (!d.current || !d.profiles[d.current]) return null; return d.profiles[d.current]; },
    newProfile(name) {
      name = String(name || '').trim().slice(0, 24) || 'Kaptan';
      const d = this.data; let n = name, i = 2; while (d.profiles[n] && n !== name) n = name + ' ' + i++;
      if (!d.profiles[n]) d.profiles[n] = { name: n, created: Date.now(), stages: {}, ach: [], stats: { maxCombo: 0, plays: 0, perfectRounds: 0, arenaBest: 0, arenaRuns: 0 } };
      d.current = n; this.save(); return d.profiles[n];
    },
    stage(gameId, li) { const p = this.profile(); return (p && p.stages[gameId + ':' + li]) || null; },
    totals(p) {
      p = p || this.profile(); if (!p) return { score: 0, stars: 0, stages: 0 };
      let score = 0, stars = 0, stages = 0;
      for (const k in p.stages) { const s = p.stages[k]; score += s.best || 0; stars += s.stars || 0; if (s.stars > 0) stages++; }
      return { score: score + (p.stats.arenaBest || 0), stars, stages };
    },
  });

  MQ.RANKS = [
    [0, 'Stajyer'], [8, 'Teknisyen'], [24, 'Mühendis'], [48, 'Kıdemli Mühendis'], [80, 'Baş Mühendis'], [110, 'İstasyon Komutanı'], [135, 'Hareketin Efendisi'],
  ];
  MQ.rankOf = (stars) => { let r = MQ.RANKS[0]; for (const x of MQ.RANKS) if (stars >= x[0]) r = x; const i = MQ.RANKS.indexOf(r); return { title: r[1], next: MQ.RANKS[i + 1] || null, min: r[0] }; };

  /* ---------- parametre kontrolü (kaydırıcı + kutu + ±) ---------- */
  function makeParam(host, o) {
    const id = 'p' + Math.random().toString(36).slice(2, 8);
    const d = o.decimals != null ? o.decimals : (String(o.step).split('.')[1] || '').length;
    const wrap = U.el('div', { class: 'param' });
    wrap.innerHTML = `<label for="${id}">${o.label}</label>
      <div class="prow"><button type="button" class="pbtn" aria-label="azalt">−</button>
      <input id="${id}" type="range" min="${o.min}" max="${o.max}" step="${o.step}" value="${o.value}">
      <button type="button" class="pbtn" aria-label="artır">+</button>
      <span class="pnumwrap"><input class="pnum" inputmode="decimal" aria-label="${U.esc(o.label)} değeri"><span class="punit">${o.unit || ''}</span></span></div>`;
    host.appendChild(wrap);
    const range = wrap.querySelector('input[type=range]'), num = wrap.querySelector('.pnum'), [minus, plus] = wrap.querySelectorAll('.pbtn');
    let val = o.value;
    const api = {
      el: wrap,
      get value() { return val; },
      set value(v) { set(v, false); },
      onChange: o.onChange || null,
      disable(b) { range.disabled = num.disabled = minus.disabled = plus.disabled = !!b; },
    };
    function set(v, fire = true) {
      if (!isFinite(v)) v = val;
      v = U.clamp(Math.round((v - o.min) / o.step) * o.step + o.min, o.min, o.max); v = U.round(v, d + 2);
      val = v; range.value = v; num.value = U.fmt(v, d).replace(/\./g, ''); if (fire && api.onChange) api.onChange(v);
    }
    range.addEventListener('input', () => set(parseFloat(range.value)));
    num.addEventListener('change', () => set(U.parse(num.value)));
    num.addEventListener('keydown', (e) => { if (e.key === 'Enter') { set(U.parse(num.value)); e.preventDefault(); } });
    let hold = null;
    const step = (s) => { set(val + s * o.step); Sfx.play('tick'); };
    [[minus, -1], [plus, 1]].forEach(([b, s]) => {
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); step(s); let n = 0; hold = setInterval(() => { n++; step(s * (n > 10 ? 5 : 1)); }, 110); });
      ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => clearInterval(hold)));
      b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); step(s); } });
    });
    set(o.value, false);
    return api;
  }

  /* ---------- oyun kabuğu ---------- */
  const W = 960, H = 540;
  MQ.Shell = function (opts) {
    // opts: {root, def, levelIndex, onFinish(result), onExit(), arena:{index,total,score}}
    const def = opts.def, level = def.levels[opts.levelIndex];
    MQ.setTheme(opts.theme || 'space'); if (opts.music) MQ.Music.play(opts.music);
    const root = opts.root;
    root.innerHTML = `
      <section class="gscreen screen enter" aria-label="${U.esc(def.title)}">
        <div class="ghud">
          <button class="btn sm ghost" data-act="exit" aria-label="Oyundan çık">✕</button>
          <div class="gtitle"><span class="gico">${def.icon}</span><span><b>${U.esc(def.title)}</b><small>${U.esc(level.name)}${opts.arena ? ` · Arena ${opts.arena.index + 1}/${opts.arena.total}` : ''}</small></span></div>
          <div class="gstats">
            <div class="gstat" data-k="round"><small>TUR</small><b>–</b></div>
            <div class="gstat" data-k="lives" hidden><small>CAN</small><b></b></div>
            <div class="gstat combo" data-k="combo"><small>KOMBO</small><b>×1</b></div>
            <div class="gstat score" data-k="score"><small>PUAN</small><b>0</b></div>
          </div>
          <button class="btn sm ghost" data-act="music" aria-label="Müzik aç/kapat" title="Müzik">${MQ.Music.on ? '🎵' : '🎵̸'}</button>
          <button class="btn sm ghost" data-act="sound" aria-label="Ses efektlerini aç/kapat" title="Efektler">${Sfx.on ? '🔊' : '🔇'}</button>
        </div>
        <div class="gstage"><canvas width="960" height="540" aria-label="oyun alanı"></canvas><div class="goverlay" hidden></div></div>
        <div class="gcontrols"></div>
      </section>`;
    const canvas = root.querySelector('canvas'), g = canvas.getContext('2d');
    const overlay = root.querySelector('.goverlay'), controls = root.querySelector('.gcontrols');
    const hud = (k) => root.querySelector(`.gstat[data-k=${k}] b`);
    let dpr = 1, scale = 1;
    function resize() {
      const r = canvas.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(320, Math.round(r.width)); canvas.width = Math.round(w * dpr); canvas.height = Math.round(w * 9 / 16 * dpr); scale = canvas.width / W;
    }
    const ro = new ResizeObserver(resize); ro.observe(canvas); resize();

    const st = { score: 0, combo: 0, maxCombo: 0, lives: null, round: 0, rounds: 0, hits: 0, misses: 0, perfects: 0 };
    const pops = [], parts = []; let shakeT = 0, shakeA = 0;
    const keys = new Set(); const pointer = { x: 0, y: 0, down: false };
    let drawErr = false, game = null, running = true, paused = true, started = false, raf = 0, last = 0, finished = false, onOverlayNext = null;

    const api = {
      W, H, g, level, levelIndex: opts.levelIndex, def, controls, keys, pointer, U, C, D, MQ,
      get paused() { return paused; },
      sfx: (n) => Sfx.play(n, st.combo),
      mult() { return st.combo >= 8 ? 2 : st.combo >= 5 ? 1.5 : st.combo >= 3 ? 1.25 : 1; },
      hit(base, x, y, label) {
        st.combo++; st.hits++; st.maxCombo = Math.max(st.maxCombo, st.combo);
        const pts = Math.round(base * api.mult()); st.score += pts; updHud();
        if (x != null) { api.pop(x, y, (label ? label + ' ' : '') + '+' + pts, C.green); api.burst(x, y, C.green, 14); }
        Sfx.play(base >= 95 ? 'perfect' : 'hit', st.combo); if (base >= 95) st.perfects++;
        return pts;
      },
      partial(base, x, y, label) { // puan alır ama kombo bozulur
        st.combo = 0; const pts = Math.round(base); st.score += pts; updHud();
        if (x != null) api.pop(x, y, (label ? label + ' ' : '') + '+' + pts, C.amber); Sfx.play('click'); return pts;
      },
      miss(x, y, label) { st.combo = 0; st.misses++; updHud(); if (x != null) api.pop(x, y, label || 'Iska!', C.red); Sfx.play('miss'); api.shake(6); },
      // 0..1 doğruluğa göre otomatik: ≥0.8 tam isabet (kombo), 0.25–0.8 kısmi, altı ıska
      grade(acc, x, y, max = 100) {
        if (acc >= 0.8) return api.hit(Math.round(max * acc), x, y, acc >= 0.97 ? 'MÜKEMMEL' : 'İSABET');
        if (acc >= 0.25) return api.partial(Math.round(max * acc * 0.8), x, y, 'YAKIN');
        api.miss(x, y, 'IŞKA'); return 0;
      },
      addScore(n) { st.score += Math.round(n); updHud(); },
      setRound(i, n) { st.round = i; st.rounds = n; hud('round').textContent = `${Math.min(i, n)}/${n}`; },
      setLives(n) { st.lives = n; const e = root.querySelector('.gstat[data-k=lives]'); e.hidden = n == null; if (n != null) hud('lives').textContent = '♥'.repeat(Math.max(0, n)) || '0'; },
      get lives() { return st.lives; },
      get score() { return st.score; },
      get combo() { return st.combo; },
      pop(x, y, text, color = C.ink, size = 22) { pops.push({ x, y, text, color, life: 1.2, size }); },
      burst(x, y, color = C.amber, n = 18, sp = 220) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = sp * (0.3 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.6 + Math.random() * 0.6, color, size: 2 + Math.random() * 3 }); } },
      shake(a = 8) { shakeA = Math.max(shakeA, a); shakeT = 0.35; },
      param: (o) => makeParam(controls, o),
      button(label, fn, o = {}) { const b = U.el('button', { class: 'btn ' + (o.primary ? 'primary' : '') + (o.cls ? ' ' + o.cls : ''), type: 'button' }, label); b.addEventListener('click', () => { if (paused && !o.always) return; Sfx.play('click'); fn(); }); (o.host || controls).appendChild(b); if (o.key) b.dataset.key = o.key; return b; },
      row(cls = '') { const r = U.el('div', { class: 'crow ' + cls }); controls.appendChild(r); return r; },
      note(html) { const n = U.el('div', { class: 'cnote' }, html); controls.appendChild(n); return n; },
      clearControls() { controls.innerHTML = ''; },
      feedback(o) {
        // o: {good, title, body, btn, onNext}
        paused = true; overlay.hidden = false; overlay.className = 'goverlay ' + (o.good === true ? 'good' : o.good === false ? 'bad' : 'info');
        overlay.innerHTML = `<div class="gocard" role="dialog" aria-live="polite">${o.kicker ? `<p class="kicker">${o.kicker}</p>` : ''}<h3>${o.title || ''}</h3><div class="gobody">${o.body || ''}</div><button class="btn primary" data-go>${o.btn || 'Devam'} <kbd>Enter</kbd></button></div>`;
        onOverlayNext = () => { overlay.hidden = true; overlay.innerHTML = ''; onOverlayNext = null; paused = false; Sfx.play('click'); if (o.onNext) o.onNext(); };
        overlay.querySelector('[data-go]').addEventListener('click', () => onOverlayNext && onOverlayNext());
        setTimeout(() => { const b = overlay.querySelector('[data-go]'); if (b) b.focus({ preventScroll: true }); }, 30);
      },
      finish(perf, extra = {}) {
        if (finished) return; finished = true; running = false; cancelAnimationFrame(raf);
        perf = U.clamp(perf || 0, 0, 1);
        const stars = perf >= 0.9 ? 3 : perf >= 0.7 ? 2 : perf >= 0.45 ? 1 : 0;
        cleanup();
        opts.onFinish({ gameId: def.id, levelIndex: opts.levelIndex, score: st.score, perf, stars, maxCombo: st.maxCombo, hits: st.hits, misses: st.misses, perfects: st.perfects, extra });
      },
    };

    function updHud() {
      hud('score').textContent = U.fmt(st.score, 0);
      const m = api.mult(); const cb = hud('combo'); cb.textContent = `${st.combo} · ×${String(m).replace('.', ',')}`;
      cb.parentElement.classList.toggle('hot', m > 1);
    }
    const evPos = (e) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
    canvas.addEventListener('pointerdown', (e) => { Sfx.ensure(); const p = evPos(e); Object.assign(pointer, p, { down: true }); canvas.setPointerCapture(e.pointerId); if (!paused && game && game.onPointerDown) game.onPointerDown(p); });
    canvas.addEventListener('pointermove', (e) => { const p = evPos(e); Object.assign(pointer, p); if (!paused && game && game.onPointerMove) game.onPointerMove(p); });
    const up = (e) => { const p = evPos(e); pointer.down = false; if (!paused && game && game.onPointerUp) game.onPointerUp(p); };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    function onKeyDown(e) {
      const tag = (e.target && e.target.tagName) || '';
      if (onOverlayNext && (e.key === 'Enter' || (e.key === ' ' && tag !== 'BUTTON'))) { e.preventDefault(); onOverlayNext(); return; }
      if (e.key === 'Escape') { exit(); return; }
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (paused) return;
      keys.add(e.key);
      if (game && game.onKey && game.onKey(e) === true) e.preventDefault();
      else { const b = Array.from(controls.querySelectorAll(`[data-key="${e.key === ' ' ? 'Space' : e.key}"]`)).find((x) => !x.disabled && !x.hidden && x.offsetParent !== null); if (b) { e.preventDefault(); b.click(); } }
      if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
    }
    function onKeyUp(e) { keys.delete(e.key); if (game && game.onKeyUp) game.onKeyUp(e); }
    window.addEventListener('keydown', onKeyDown); window.addEventListener('keyup', onKeyUp);
    root.querySelector('[data-act=exit]').addEventListener('click', exit);
    root.querySelector('[data-act=music]').addEventListener('click', (e) => { MQ.Music.toggle(!MQ.Music.on); Store.data.settings.music = MQ.Music.on; Store.save(); e.currentTarget.textContent = MQ.Music.on ? '🎵' : '🎵̸'; e.currentTarget.classList.toggle('off', !MQ.Music.on); });
    root.querySelector('[data-act=sound]').addEventListener('click', (e) => { Sfx.on = !Sfx.on; Store.data.settings.sound = Sfx.on; Store.save(); e.currentTarget.textContent = Sfx.on ? '🔊' : '🔇'; });

    function cleanup() { window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); ro.disconnect(); if (game && game.destroy) game.destroy(); }
    function exit() { if (finished) return; finished = true; running = false; cancelAnimationFrame(raf); cleanup(); opts.onExit(); }

    function frame(t) {
      if (!running) return;
      const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
      if (!paused && game && game.update) game.update(dt);
      g.setTransform(scale, 0, 0, scale, 0, 0);
      if (shakeT > 0) { shakeT -= dt; const a = shakeA * (shakeT / 0.35); g.translate((Math.random() - 0.5) * a, (Math.random() - 0.5) * a); }
      if (!started) { D.bg(g, W, H, '#0C1620', '#05080B'); D.stars(g, W, H, 90, 13); D.text(g, def.icon, W / 2, H / 2, { size: 120, align: 'center' }); }
      else if (game && game.draw) { try { game.draw(g); } catch (err) { if (!drawErr) { drawErr = true; console.error(err); } } }
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; g.globalAlpha = Math.min(1, p.life * 1.5); g.fillStyle = p.color; g.fillRect(p.x, p.y, p.size, p.size); }
      g.globalAlpha = 1;
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.life -= dt; if (p.life <= 0) { pops.splice(i, 1); continue; } p.y -= 40 * dt; g.globalAlpha = Math.min(1, p.life * 1.4); D.text(g, p.text, p.x, p.y, { size: p.size, color: p.color, align: 'center', weight: 700, font: 'display', shadow: true }); }
      g.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }

    MQ._api = api;
    game = def.create(api);
    updHud();
    // tanıtım
    const how = (def.howto || []).map((h) => `<li>${h}</li>`).join('');
    const lvl = level.brief ? `<p class="lvlbrief">${level.brief}</p>` : '';
    api.feedback({
      kicker: `${def.icon} ${U.esc(def.topic || '')}`, title: `${U.esc(def.title)} — ${U.esc(level.name)}`,
      body: `${lvl}<ul class="howto">${how}</ul>${def.formula ? `<div class="formula">${def.formula}</div>` : ''}`,
      btn: 'Başla',
      onNext: () => { started = true; if (game.start) game.start(); },
    });
    raf = requestAnimationFrame(frame);
    return api;
  };

  /* ---------- tur tabanlı oyunlar için ortak yardımcı ---------- */
  MQ.Rounds = function (api, n) {
    const r = { i: 0, n, accs: [], done: false };
    r.begin = () => { r.i++; api.setRound(r.i, n); };
    r.record = (acc) => { r.accs.push(U.clamp(acc, 0, 1)); };
    r.perf = () => r.accs.reduce((a, b) => a + b, 0) / n;
    r.last = () => r.i >= n;
    r.next = (startFn) => { if (r.last()) { r.done = true; api.finish(r.perf()); } else startFn(); };
    return r;
  };
})();

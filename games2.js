/* İVMETROPOL — oyunlar 2: Basınç Dalgıcı, Yük Gemisi, Grafik Sürücüsü, Enerji Treni */
(function () {
  'use strict';
  const MQ = window.MQ, U = MQ.U, C = MQ.C, D = MQ.D, G = MQ.G;
  const f = (v, d = 2) => U.fmt(v, d);

  // basılı tutulabilen ekran düğmesi
  function holdBtn(api, host, label, onDown, onUp, key) {
    const b = U.el('button', { class: 'btn hold', type: 'button', 'aria-label': label }, label);
    const dn = (e) => { e.preventDefault(); onDown(); }, upf = () => onUp();
    b.addEventListener('pointerdown', dn); ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, upf));
    host.appendChild(b); return b;
  }

  /* ================= BASINÇ DALGICI ================= */
  const FLUIDS = [
    { n: 'Su', d: 1000, c1: '#1E5F8C', c2: '#0A2236' },
    { n: 'Gaz yağı', d: 800, c1: '#7A6A2A', c2: '#2A230C' },
    { n: 'Gliserin', d: 1250, c1: '#4E6E7E', c2: '#1A2A33' },
  ];
  MQ.registerGame({
    id: 'diver', title: 'Basınç Dalgıcı', icon: '🤿', topic: 'Sıvı basıncı ve açık hava basıncı',
    formula: 'Sıvı basıncı: <b>P = h · d · g</b> &nbsp;·&nbsp; Toplam basınç = P₀ + h·d·g &nbsp;(P₀ ≈ 100 kPa, g = 10 m/s²)',
    howto: ['Görevde istenen basıncın oluştuğu derinliği hesapla.', 'Denizaltıyı <kbd>↑</kbd> <kbd>↓</kbd> tuşlarıyla, ekrandaki ▲▼ düğmeleriyle ya da sürükleyerek o derinliğe götür.', '<kbd>Space</kbd> veya “Numune Al” ile ölç. Mayınlara çarpma! Ne kadar isabetli ve hızlıysan o kadar puan.'],
    levels: [
      { name: 'Su altında', mode: 1, brief: 'Hep su (d = 1000 kg/m³). Her 1 m derinlik 10 kPa sıvı basıncı demektir.' },
      { name: 'Farklı sıvılar', mode: 2, brief: 'Tank her turda farklı sıvıyla dolu. Özkütleye dikkat!' },
      { name: 'Toplam basınç', mode: 3, brief: 'Hedef artık TOPLAM basınç: yüzeyde zaten 100 kPa açık hava basıncı var.' },
    ],
    create(api) {
      const L = api.level, R = MQ.Rounds(api, 5), top = 84, pxm = 10.8, Dmax = 40;
      let sub = { depth: 2, v: 0 }, fl = FLUIDS[0], targetH = 10, P = 100, tLeft = 30, active = false, mines = [], bubbles = [], up = false, down = false, drag = false, stun = 0, mark = null;
      function round() {
        R.begin(); fl = L.mode === 1 ? FLUIDS[0] : U.pick(FLUIDS);
        for (let k = 0; k < 50; k++) { targetH = U.randInt(6, 36); P = targetH * fl.d * G / 1000 + (L.mode === 3 ? 100 : 0); if (Number.isInteger(P * 10)) break; }
        sub = { depth: 2, v: 0 }; tLeft = 30; active = true; mark = null;
        mines = []; for (let i = 0; i < 3 + R.i; i++) mines.push({ x: U.rand(0, 960), y: top + U.rand(4, 38) * pxm, vx: U.rand(40, 90) * (Math.random() < 0.5 ? -1 : 1) });
        buildControls();
      }
      function buildControls() {
        api.clearControls(); const row = api.row();
        holdBtn(api, row, '▲ Yukarı', () => (up = true), () => (up = false));
        holdBtn(api, row, '▼ Aşağı', () => (down = true), () => (down = false));
        api.button('📍 Numune Al', sample, { host: row, primary: true, key: 'Space' });
      }
      function sample() {
        if (!active) return; active = false;
        const acc0 = U.accuracy(sub.depth, targetH, 0.25, 0.025), tf = tLeft / 30, acc = acc0 * (0.85 + 0.15 * tf);
        mark = sub.depth; R.record(acc);
        const y = top + sub.depth * pxm; api.grade(acc, 380, y - 40);
        const meas = sub.depth * fl.d * G / 1000 + (L.mode === 3 ? 100 : 0);
        api.feedback({
          good: acc >= 0.8, title: acc >= 0.8 ? 'Numune alındı!' : acc >= 0.25 ? 'Yaklaştın' : 'Yanlış derinlik',
          body: `Ölçülen ${L.mode === 3 ? 'toplam' : 'sıvı'} basınç: <b>${f(meas, 1)} kPa</b> (hedef ${f(P, 1)} kPa).<br>` +
            (L.mode === 3 ? `Sıvının oluşturduğu kısım: ${f(P, 1)} − 100 = ${f(P - 100, 1)} kPa.<br>` : '') +
            `h = P / (d·g) = ${f((L.mode === 3 ? P - 100 : P) * 1000, 0)} / (${f(fl.d, 0)} · 10) = <b>${f(targetH, 1)} m</b>. Sen ${f(sub.depth, 1)} m’deydin.`,
          onNext: () => R.next(round),
        });
      }
      return {
        start: round,
        onPointerDown(p) { if (p.y > top) drag = true; },
        onPointerUp() { drag = false; },
        update(dt) {
          for (const b of bubbles) { b.y -= b.v * dt; b.life -= dt; } bubbles = bubbles.filter((b) => b.life > 0 && b.y > top);
          for (const m of mines) { m.x += m.vx * dt; if (m.x < -30) m.x = 990; if (m.x > 990) m.x = -30; }
          if (!active) return;
          tLeft -= dt; if (tLeft <= 0) { tLeft = 0; sample(); return; }
          const k = api.keys; let dir = 0;
          if (k.has('ArrowUp') || k.has('w') || up) dir -= 1; if (k.has('ArrowDown') || k.has('s') || down) dir += 1;
          if (stun > 0) { stun -= dt; dir = 0; }
          if (drag && stun <= 0) { const td = U.clamp((api.pointer.y - top) / pxm, 0, Dmax); sub.v = U.clamp((td - sub.depth) * 3, -8, 8); }
          else { const tv = dir * 6; sub.v += (tv - sub.v) * Math.min(1, dt * (dir ? 3 : 6)); }
          sub.depth = U.clamp(sub.depth + sub.v * dt, 0, Dmax);
          if (Math.random() < 0.3) bubbles.push({ x: 350 + U.rand(-6, 6), y: top + sub.depth * pxm - 10, v: U.rand(30, 60), life: 2 });
          const sy = top + sub.depth * pxm;
          for (const m of mines) if (Math.hypot(m.x - 380, m.y - sy) < 34 && stun <= 0) { stun = 0.8; sub.depth = Math.max(0, sub.depth - 3); sub.v = -4; api.addScore(-15); api.pop(380, sy - 30, 'Mayın! −15', C.red); api.sfx('boom'); api.shake(10); api.burst(m.x, m.y, C.amber, 20); m.x = m.vx > 0 ? -60 : 1020; }
        },
        draw(g) {
          D.bg(g, 960, 540, '#13212E', '#0B141B');
          const gr = g.createLinearGradient(0, top, 0, 540); gr.addColorStop(0, fl.c1); gr.addColorStop(1, fl.c2); g.fillStyle = gr; g.fillRect(0, top, 960, 540 - top);
          g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x <= 960; x += 10) g.lineTo(x, top + Math.sin(x / 40 + performance.now() / 500) * 3); g.stroke();
          // derinlik cetveli
          for (let d = 0; d <= Dmax; d += 1) { const y = top + d * pxm; g.fillStyle = d % 5 ? 'rgba(255,255,255,.25)' : 'rgba(255,255,255,.7)'; g.fillRect(0, y, d % 5 ? 10 : 22, 1.5); if (d % 5 === 0) D.text(g, `${d} m`, 28, y, { size: 12, color: 'rgba(255,255,255,.75)', font: 'mono' }); }
          if (mark != null) { const y = top + mark * pxm; g.setLineDash([6, 6]); g.strokeStyle = C.amber; g.beginPath(); g.moveTo(60, y); g.lineTo(900, y); g.stroke(); const ty = top + targetH * pxm; g.strokeStyle = C.green; g.beginPath(); g.moveTo(60, ty); g.lineTo(900, ty); g.stroke(); g.setLineDash([]); D.text(g, `doğru derinlik ${f(targetH, 1)} m`, 890, ty - 10, { size: 13, color: C.green, align: 'right', font: 'mono' }); }
          for (const b of bubbles) { g.strokeStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(b.x, b.y, 3, 0, 7); g.stroke(); }
          for (const m of mines) { g.save(); g.translate(m.x, m.y); g.fillStyle = '#2B2F33'; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill(); g.strokeStyle = '#555'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); g.lineTo(Math.cos(a) * 20, Math.sin(a) * 20); g.stroke(); } g.fillStyle = (performance.now() / 300 | 0) % 2 ? C.red : '#611'; g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fill(); g.restore(); }
          // denizaltı
          const sy = top + sub.depth * pxm; g.save(); g.translate(380, sy); if (stun > 0) g.rotate(Math.sin(performance.now() / 40) * 0.1);
          g.fillStyle = C.amber; D.rrect(g, -42, -16, 84, 32, 16); g.fill(); g.fillStyle = '#C4822A'; g.fillRect(-10, -28, 22, 14); g.fillStyle = '#9FE7FF'; [-20, 0, 20].forEach((x) => { g.beginPath(); g.arc(x, 0, 6, 0, 7); g.fill(); });
          g.fillStyle = '#444'; g.fillRect(-52, -6, 10, 12); g.restore();
          D.readout(g, 440, sy - 22, 'DERİNLİK', `${f(sub.depth, 1)} m`, C.amber, 120);
          // görev paneli
          D.panel(g, 640, 10, 306, 66, { stroke: C.cyan });
          D.text(g, `GÖREV · ${fl.n} (d = ${f(fl.d, 0)} kg/m³)`, 654, 28, { size: 12, color: C.cyan, font: 'mono' });
          D.text(g, `${L.mode === 3 ? 'Toplam basınç' : 'Sıvı basıncı'} = ${f(P, 1)} kPa`, 654, 54, { size: 20, weight: 700, font: 'display' });
          D.text(g, `⏱ ${Math.ceil(tLeft)} s`, 610, 30, { size: 15, color: tLeft < 8 ? C.red : C.ink, font: 'mono', align: 'right' });
          if (L.mode === 3) D.text(g, 'Yüzeyde P₀ = 100 kPa', 610, 56, { size: 12, color: C.dim, align: 'right', font: 'mono' });
        },
      };
    },
  });

  /* ================= YÜK GEMİSİ (kaldırma kuvveti) ================= */
  const LIQ = [
    { n: 'Tatlı su', d: 1000, c: '#1E5F8C' },
    { n: 'Tuzlu göl', d: 1200, c: '#2F7C88' },
    { n: 'Titan’ın metan gölü', d: 450, c: '#6A4E2A' },
    { n: 'Gaz yağı tankı', d: 800, c: '#7A6A2A' },
  ];
  MQ.registerGame({
    id: 'barge', title: 'Yük Gemisi', icon: '🚢', topic: 'Kaldırma kuvveti ve yüzme koşulu',
    formula: 'Arşimet: <b>F<sub>k</sub> = V<sub>batan</sub> · d<sub>sıvı</sub> · g</b> &nbsp;·&nbsp; Yüzmek için toplam ağırlık ≤ tamamen batmış hâldeki kaldırma kuvveti → m<sub>toplam</sub> ≤ d · V',
    howto: ['Gemiye batmadan taşıyabileceği EN FAZLA yükü koy. Sandıklara tıklayarak seç/bırak.', 'Önce kapasiteyi hesapla: m<sub>en çok</sub> = d<sub>sıvı</sub> · V<sub>gemi</sub> − m<sub>gemi</sub>.', '“Limana Gönder” ile dene. Batarsan tur puanı sıfır! Kapasiteye ne kadar yakınsan o kadar puan.'],
    levels: [
      { name: 'Tatlı su limanı', mode: 1, brief: 'Geminin hacmi doğrudan verilir, sıvı hep su.' },
      { name: 'Galaksi limanları', mode: 2, brief: 'Farklı sıvılar ve kutu biçimli gövde: V = uzunluk × genişlik × yükseklik.' },
      { name: 'Özkütle ustası', mode: 3, brief: 'Sandıkların kütlesi yazmıyor: m = d · V ile sen hesapla.' },
    ],
    create(api) {
      const L = api.level, R = MQ.Rounds(api, 4), WL = 330;
      let liq, hull, crates = [], best = 0, cap = 0, phase = 'load', anim = 0, result = null;
      const sumSel = () => crates.reduce((s, c) => s + (c.on ? c.m : 0), 0);
      function round() {
        R.begin(); phase = 'load'; anim = 0; result = null;
        liq = L.mode === 1 ? LIQ[0] : U.pick(LIQ);
        for (let tries = 0; tries < 300; tries++) {
          const Lh = U.pick([4, 5, 6, 8]), Wh = U.pick([2, 2.5, 3]), Hh = U.pick([1, 1.2, 1.5, 2]); let V = Lh * Wh * Hh;
          if (L.mode === 1) { V = U.pick([4, 5, 6, 8, 10]); }
          const mh = U.pick([800, 1000, 1200, 1500]); cap = liq.d * V - mh; if (cap < 1500 || cap > 16000) continue;
          hull = { L: Lh, W: Wh, H: Hh, V, m: mh };
          const n = 7; crates = [];
          for (let i = 0; i < n; i++) {
            if (L.mode === 3) { const dv = U.pick([500, 800, 1200, 2000, 2500, 4000]), vv = U.pick([0.2, 0.25, 0.4, 0.5, 0.8, 1]); crates.push({ dv, vv, m: Math.round(dv * vv), on: false }); }
            else crates.push({ m: U.randInt(Math.max(2, cap / 900), Math.max(4, cap / 220)) * 100, on: false });
          }
          const tot = crates.reduce((s, c) => s + c.m, 0); if (tot <= cap * 1.2) continue;
          best = 0; for (let mask = 0; mask < 1 << n; mask++) { let s = 0; for (let i = 0; i < n; i++) if (mask & (1 << i)) s += crates[i].m; if (s <= cap && s > best) best = s; }
          if (best < cap * 0.75) continue;
          break;
        }
        api.clearControls(); const row = api.row();
        api.button('Hepsini Boşalt', () => crates.forEach((c) => (c.on = false)), { host: row });
        api.button('⚓ Limana Gönder', send, { host: row, primary: true, key: 'Enter' });
        api.note('Sandıklara tıkla ya da <kbd>1</kbd>–<kbd>7</kbd> tuşlarına bas.');
      }
      function send() {
        if (phase !== 'load') return; const m = sumSel(); if (!m) return;
        phase = 'sail'; anim = 0; const sinks = m + hull.m > liq.d * hull.V + 1e-6;
        const acc = sinks ? 0 : m / best;
        result = { m, sinks, acc }; api.sfx(sinks ? 'splash' : 'launch');
        setTimeout(() => {
          R.record(acc);
          if (sinks) api.miss(300, WL - 60, 'BATTI!'); else api.grade(acc, 300, WL - 80);
          const Fk = liq.d * hull.V * G;
          api.feedback({
            good: !sinks && acc >= 0.8, title: sinks ? 'Gemi battı! 🌊' : acc >= 0.999 ? 'Tam kapasite! 🏆' : 'Gemi yüzüyor',
            body: `${L.mode !== 1 ? `Hacim: V = ${f(hull.L, 1)} · ${f(hull.W, 1)} · ${f(hull.H, 1)} = <b>${f(hull.V, 2)} m³</b><br>` : ''}` +
              `Tamamen batınca kaldırma kuvveti: F = V·d·g = ${f(hull.V, 2)} · ${f(liq.d, 0)} · 10 = <b>${f(Fk, 0)} N</b> → en fazla toplam kütle ${f(liq.d * hull.V, 0)} kg.<br>` +
              `Yük kapasitesi: ${f(liq.d * hull.V, 0)} − ${f(hull.m, 0)} = <b>${f(cap, 0)} kg</b>. Sandıklarla ulaşılabilecek en iyi yük: <b>${f(best, 0)} kg</b>. Senin yükün: ${f(m, 0)} kg.`,
            onNext: () => R.next(round),
          });
        }, 1900);
      }
      function crateRect(i) { const col = i % 4, row = Math.floor(i / 4); return { x: 560 + col * 98, y: 120 + row * 118, w: 88, h: 100 }; }
      function toggle(i) { if (phase !== 'load' || !crates[i]) return; crates[i].on = !crates[i].on; api.sfx('clank'); }
      return {
        start: round,
        onKey(e) { const n = parseInt(e.key, 10); if (n >= 1 && n <= crates.length) { toggle(n - 1); return true; } },
        onPointerDown(p) { crates.forEach((c, i) => { const r = crateRect(i); if (p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h) toggle(i); }); },
        update(dt) { if (phase === 'sail') anim = Math.min(1, anim + dt / 1.8); },
        draw(g) {
          D.bg(g, 960, 540, '#16273A', '#0B141B'); D.stars(g, 960, WL, 40, 11);
          // iskele
          g.fillStyle = '#3A3026'; g.fillRect(540, WL - 8, 420, 16); for (let x = 560; x < 960; x += 60) g.fillRect(x, WL, 10, 210);
          // sıvı
          g.fillStyle = liq.c; g.globalAlpha = 0.85; g.fillRect(0, WL, 960, 540 - WL); g.globalAlpha = 1;
          // gemi
          const m = sumSel(), H = 70, Wd = 300, x0 = 90;
          let frac = hull.m / (liq.d * hull.V), xOff = 0, sinkY = 0;
          if (phase === 'sail' && result) { const tf = Math.min(1, (result.m + hull.m) / (liq.d * hull.V)); frac = U.lerp(frac, tf, Math.min(1, anim * 1.6)); if (result.sinks && anim > 0.6) sinkY = (anim - 0.6) * 400; else xOff = -anim * 20; }
          const yTop = WL - (1 - frac) * H + sinkY;
          g.save(); g.translate(x0 + xOff, yTop);
          g.fillStyle = '#5B6B76'; g.beginPath(); g.moveTo(0, 0); g.lineTo(Wd, 0); g.lineTo(Wd - 26, H); g.lineTo(26, H); g.closePath(); g.fill();
          g.fillStyle = '#C0392B'; g.fillRect(14, H * 0.55, Wd - 28, 6);
          let cx = 20; crates.forEach((c, i) => { if (!c.on) return; const w = 26 + Math.sqrt(c.m) * 0.55, h = 18 + Math.sqrt(c.m) * 0.35; if (cx + w < Wd - 10) D.crate(g, cx, -h, w, h, '#8A6A3E'); cx += w + 4; });
          g.restore();
          g.fillStyle = liq.c; g.globalAlpha = 0.45; g.fillRect(0, WL, 960, 540 - WL); g.globalAlpha = 1;
          g.strokeStyle = 'rgba(255,255,255,.3)'; g.beginPath(); for (let x = 0; x <= 960; x += 12) g.lineTo(x, WL + Math.sin(x / 30 + performance.now() / 400) * 2); g.stroke();
          // bilgi
          D.panel(g, 20, 16, 500, 94, { stroke: C.cyan });
          D.text(g, `SIVI: ${liq.n.toUpperCase()} · d = ${f(liq.d, 0)} kg/m³`, 36, 36, { size: 13, color: C.cyan, font: 'mono' });
          D.text(g, L.mode === 1 ? `Gemi: V = ${f(hull.V, 2)} m³ · m = ${f(hull.m, 0)} kg` : `Gemi: ${f(hull.L, 1)} m × ${f(hull.W, 1)} m × ${f(hull.H, 1)} m · m = ${f(hull.m, 0)} kg`, 36, 64, { size: 19, weight: 600, font: 'display' });
          D.text(g, `Yüklenen: ${f(m, 0)} kg`, 36, 92, { size: 16, color: C.amber, font: 'mono', weight: 600 });
          D.text(g, 'İSKELEDEKİ SANDIKLAR', 560, 100, { size: 12, color: C.dim, font: 'mono' });
          crates.forEach((c, i) => {
            const r = crateRect(i);
            D.crate(g, r.x, r.y, r.w, r.h - 22, c.on ? '#3D7A4F' : '#8A6A3E');
            if (L.mode === 3) { D.text(g, `${f(c.vv, 2)} m³`, r.x + r.w / 2, r.y + 26, { size: 14, align: 'center', weight: 700, color: '#fff', shadow: true, font: 'mono' }); D.text(g, `${f(c.dv, 0)} kg/m³`, r.x + r.w / 2, r.y + 52, { size: 12, align: 'center', weight: 700, color: '#fff', shadow: true, font: 'mono' }); }
            else D.text(g, `${f(c.m, 0)} kg`, r.x + r.w / 2, r.y + (r.h - 22) / 2, { size: 16, align: 'center', weight: 700, color: '#fff', shadow: true, font: 'mono' });
            D.text(g, `${i + 1}${c.on ? ' ✓ gemide' : ''}`, r.x + r.w / 2, r.y + r.h - 8, { size: 12, align: 'center', color: c.on ? C.green : C.dim, font: 'mono' });
          });
        },
      };
    },
  });

  /* ================= GRAFİK SÜRÜCÜSÜ ================= */
  MQ.registerGame({
    id: 'graphdrive', title: 'Grafik Sürücüsü', icon: '🏎️', topic: 'Hareket grafikleri: konum, hız, ivme',
    formula: 'x–t grafiğinin eğimi = <b>hız</b> &nbsp;·&nbsp; v–t grafiğinin eğimi = <b>ivme</b> &nbsp;·&nbsp; Yatay doğru → sabit (değişmeyen) nicelik',
    howto: ['Önce hedef grafiği (turuncu) incele ve stratejini kur.', 'Sürüş başlayınca aracın kontrol değerini <kbd>↑</kbd> <kbd>↓</kbd> ile, ▲▼ düğmeleriyle ya da sağdaki kaydırıcıyı sürükleyerek ayarla. Bıraktığında değer 0,5’in katına yuvarlanır.', 'Senin çizdiğin mavi eğri hedefe ne kadar yakınsa puan o kadar yüksek.'],
    levels: [
      { name: 'Konumu izle', mode: 1, brief: 'Sen HIZI kontrol ediyorsun; hedef bir KONUM–ZAMAN grafiği. Eğim = hız!' },
      { name: 'Hızı izle', mode: 2, brief: 'Sen İVMEYİ kontrol ediyorsun; hedef bir HIZ–ZAMAN grafiği. Eğim = ivme!' },
      { name: 'Eğrileri izle', mode: 3, brief: 'Sen HIZI kontrol ediyorsun ama konum grafiği eğri: sabit ivmeli bölümlerde hızı düzgünce değiştirmelisin.' },
    ],
    create(api) {
      const L = api.level, R = MQ.Rounds(api, 3), T = 12, box = { x: 90, y: 36, w: 760, h: 290 };
      const cMax = L.mode === 2 ? 3 : 4;
      let target = [], phase = 'preview', t = 0, ctrl = 0, val = 0, pos = 0, trace = [], count = 0, vMin = 0, vMax = 10, slideDrag = false, up = false, down = false, posRange = [0, 1];
      function tgtAt(tt) { // parçalı doğrusal / eğri hedef
        for (let i = 1; i < target.length; i++) if (tt <= target[i][0]) { const [a, va] = target[i - 1], [b, vb] = target[i]; return va + (vb - va) * (tt - a) / (b - a); }
        return target[target.length - 1][1];
      }
      function gen() {
        const nodes = U.pick([[0, 3, 6, 9, 12], [0, 4, 8, 12], [0, 2, 5, 8, 12], [0, 3, 7, 12]]);
        target = [];
        if (L.mode === 1) { let x = U.randInt(0, 4); target.push([0, x]); for (let i = 1; i < nodes.length; i++) { let s; do { s = U.pick([-2, -1, 0, 1, 1.5, 2, 3]); } while (x + s * (nodes[i] - nodes[i - 1]) < -2 || x + s * (nodes[i] - nodes[i - 1]) > 22); x += s * (nodes[i] - nodes[i - 1]); target.push([nodes[i], x]); } }
        else if (L.mode === 2) { let v = U.randInt(0, 3); target.push([0, v]); for (let i = 1; i < nodes.length; i++) { let a; do { a = U.pick([-2, -1, -0.5, 0, 0.5, 1, 2]); } while (v + a * (nodes[i] - nodes[i - 1]) < -3 || v + a * (nodes[i] - nodes[i - 1]) > 8); v += a * (nodes[i] - nodes[i - 1]); target.push([nodes[i], v]); } }
        else { // sabit ivme parçaları → eğri x(t), ince örnek
          let x = U.randInt(0, 3), v = U.pick([0, 1, 2]); const accs = nodes.slice(1).map(() => U.pick([-1, -0.5, 0, 0.5, 1])); target.push([0, x]);
          let ok = true; for (let tt = 0.25; tt <= T + 1e-9; tt += 0.25) { const seg = nodes.findIndex((n, i) => i > 0 && tt <= n + 1e-9) - 1; const a = accs[Math.max(0, seg)]; x += v * 0.25 + 0.5 * a * 0.0625; v += a * 0.25; if (Math.abs(v) > 3.6) ok = false; target.push([U.round(tt, 2), x]); }
          if (!ok) return gen();
        }
        const vals = target.map((p) => p[1]); vMin = Math.floor(Math.min(...vals, 0) - 1); vMax = Math.ceil(Math.max(...vals) + 2);
        if (L.mode === 2) { // araç konum aralığı
          let p = 0, mn = 0, mx = 0; for (let tt = 0; tt <= T; tt += 0.05) { p += tgtAt(tt) * 0.05; mn = Math.min(mn, p); mx = Math.max(mx, p); } posRange = [mn - 2, mx + 2];
        } else posRange = [vMin, vMax];
      }
      function round() {
        R.begin(); gen(); phase = 'preview'; t = 0; trace = []; ctrl = 0;
        val = target[0][1]; pos = L.mode === 2 ? 0 : val;
        if (L.mode !== 2) ctrl = 0; else ctrl = 0;
        api.clearControls(); const row = api.row();
        holdBtn(api, row, '▲', () => (up = true), () => { up = false; snap(); });
        holdBtn(api, row, '▼', () => (down = true), () => { down = false; snap(); });
        api.button('Sıfırla (0)', () => { ctrl = 0; }, { host: row, key: '0' });
        api.button('▶ Başla', () => { if (phase === 'preview') { phase = 'count'; count = 3; api.sfx('tick'); } }, { host: row, primary: true, key: 'Space' });
      }
      const snap = () => { ctrl = Math.round(ctrl * 2) / 2; };
      function evaluate() {
        let err = 0, n = 0; for (const [tt, v] of trace) { err += Math.abs(v - tgtAt(tt)); n++; }
        err /= Math.max(1, n); const range = Math.max(4, vMax - vMin);
        const tol = L.mode === 2 ? 0.16 * range : 0.12 * range; const acc = U.clamp(1 - err / tol, 0, 1);
        R.record(acc); api.grade(acc, 480, 180);
        api.feedback({
          good: acc >= 0.8, title: acc >= 0.9 ? 'Kusursuz sürüş!' : acc >= 0.6 ? 'İyi sürüş' : 'Grafikten saptın',
          body: `Ortalama sapma: <b>${f(err, 2)} ${L.mode === 2 ? 'm/s' : 'm'}</b> → isabet %${f(acc * 100, 0)}.<br>${L.mode === 2 ? 'İpucu: hız–zaman grafiğinde doğrunun eğimi ivmedir. Yatay bölümde ivme 0 olmalı.' : L.mode === 1 ? 'İpucu: konum–zaman grafiğinde her doğru parçasının eğimi o aralıktaki hızdır: v = Δx/Δt.' : 'İpucu: eğri yukarı kıvrılıyorsa hız artıyor (pozitif ivme), düzleşiyorsa hız sabit.'}`,
          onNext: () => R.next(round),
        });
      }
      function sliderY(v) { return box.y + box.h - ((v + cMax) / (2 * cMax)) * box.h; }
      return {
        start: round,
        onPointerDown(p) { if (p.x > 868 && p.y > box.y - 10 && p.y < box.y + box.h + 10) slideDrag = true; },
        onPointerUp() { if (slideDrag) snap(); slideDrag = false; },
        onKeyUp(e) { if (['ArrowUp', 'ArrowDown', 'w', 's'].includes(e.key)) snap(); },
        update(dt) {
          const k = api.keys; const rate = L.mode === 2 ? 4 : 5;
          if (k.has('ArrowUp') || k.has('w') || up) ctrl += rate * dt; if (k.has('ArrowDown') || k.has('s') || down) ctrl -= rate * dt;
          if (slideDrag) ctrl = ((box.y + box.h - api.pointer.y) / box.h) * 2 * cMax - cMax;
          ctrl = U.clamp(ctrl, -cMax, cMax);
          if (phase === 'count') { const c0 = Math.ceil(count); count -= dt; if (Math.ceil(count) !== c0 && count > 0) api.sfx('tick'); if (count <= 0) { phase = 'run'; t = 0; api.sfx('launch'); } }
          else if (phase === 'run') {
            const step = Math.min(dt, T - t);
            if (L.mode === 2) { val += ctrl * step; pos += val * step; } else { val += ctrl * step; pos = val; }
            t += step; trace.push([t, val]);
            if (t >= T - 1e-9) { phase = 'done'; evaluate(); }
          }
        },
        draw(g) {
          D.bg(g, 960, 540, '#0D1622', '#05080B');
          MQ.graphBox(g, box, { series: target, tMax: T, vMin, vMax, yLabel: L.mode === 2 ? 'v (m/s)' : 'x (m)', color: C.amber, yStep: (vMax - vMin) > 16 ? 2 : 1 });
          const X = (tt) => box.x + tt / T * box.w, Y = (v) => box.y + box.h - (v - vMin) / (vMax - vMin) * box.h;
          if (trace.length > 1) { g.save(); g.strokeStyle = C.cyan; g.lineWidth = 3; g.beginPath(); g.moveTo(X(0), Y(target[0][1])); trace.forEach(([tt, v]) => g.lineTo(X(tt), Y(v))); g.stroke(); g.restore(); }
          if (phase === 'run') { g.fillStyle = 'rgba(79,209,197,.25)'; g.fillRect(X(t), box.y, 2, box.h); }
          // kontrol kaydırıcı
          D.panel(g, 878, box.y - 6, 54, box.h + 12, { r: 8 });
          g.fillStyle = 'rgba(158,173,182,.3)'; g.fillRect(904, box.y, 2, box.h);
          for (let v = -cMax; v <= cMax; v++) { D.text(g, String(v), 924, sliderY(v), { size: 10, color: C.dim, font: 'mono' }); g.fillRect(898, sliderY(v), 14, 1); }
          g.fillStyle = C.cyan; D.rrect(g, 884, sliderY(ctrl) - 8, 42, 16, 6); g.fill();
          D.text(g, L.mode === 2 ? 'a' : 'v', 905, box.y - 18, { size: 13, color: C.cyan, align: 'center', font: 'mono' });
          // pist
          const ty = 440; D.panel(g, 40, ty - 40, 880, 100, { fill: 'rgba(17,26,32,.7)' });
          g.fillStyle = '#26323A'; g.fillRect(70, ty + 12, 820, 20); g.fillStyle = 'rgba(255,255,255,.4)'; for (let x = 80; x < 890; x += 40) g.fillRect(x, ty + 21, 20, 2);
          const px = 90 + (pos - posRange[0]) / (posRange[1] - posRange[0]) * 780;
          g.save(); g.translate(U.clamp(px, 80, 900), ty + 4); g.fillStyle = C.red; D.rrect(g, -26, -14, 52, 18, 6); g.fill(); g.fillStyle = '#FFD7D8'; g.fillRect(-6, -20, 18, 8); g.fillStyle = '#111'; g.beginPath(); g.arc(-15, 6, 7, 0, 7); g.arc(15, 6, 7, 0, 7); g.fill(); g.restore();
          D.text(g, L.mode === 2 ? `ivme a = ${f(ctrl, 1)} m/s²   ·   hız v = ${f(val, 1)} m/s` : `hız v = ${f(ctrl, 1)} m/s   ·   konum x = ${f(val, 1)} m`, 60, ty - 22, { size: 15, font: 'mono', color: C.cyan });
          D.text(g, `t = ${f(t, 1)} s`, 900, ty - 22, { size: 15, font: 'mono', align: 'right' });
          if (phase === 'preview') { D.panel(g, 290, 140, 380, 70, { stroke: C.amber }); D.text(g, 'Grafiği incele · hazırsan ▶ Başla (Space)', 480, 175, { size: 17, align: 'center', weight: 600, font: 'display' }); }
          if (phase === 'count') D.text(g, String(Math.ceil(count)), 480, 180, { size: 90, align: 'center', weight: 700, font: 'display', color: C.amber, shadow: true });
        },
      };
    },
  });

  /* ================= ENERJİ TRENİ (mekanik enerji) ================= */
  MQ.registerGame({
    id: 'coaster', title: 'Enerji Treni', icon: '🎢', topic: 'Mekanik enerjinin korunumu, kinetik ve potansiyel enerji',
    formula: 'm·g·h<sub>A</sub> = m·g·h<sub>B</sub> + ½·m·v<sub>B</sub>² + W<sub>sürtünme</sub> &nbsp;·&nbsp; g = 10 m/s²',
    howto: ['Vagonun başlangıç yüksekliğini (h<sub>A</sub>) ayarla.', '“Bırak” ile vagonu sal. B kapısındaki radar hızı (veya kinetik enerjiyi) ölçer.', 'Hedef değere ne kadar yakınsan o kadar çok puan. Yetersiz enerji → vagon geri kayar!'],
    levels: [
      { name: 'Sürtünmesiz ray', mode: 1, brief: 'Sürtünme yok: kaybedilen potansiyel enerji = kazanılan kinetik enerji.' },
      { name: 'Kinetik enerji', mode: 2, brief: 'Bazı turlarda hedef bir kinetik enerji değeri. Kütleye dikkat.' },
      { name: 'Sürtünmeli ray', mode: 3, brief: 'A ile B arasında sürtünme bir miktar enerjiyi ısıya dönüştürüyor.' },
    ],
    create(api) {
      const L = api.level, R = MQ.Rounds(api, 5), S = 7.6, gx0 = 40, gy = 492;
      let h0 = 20, hB = 5, task = null, cart = null, phase = 'set', param = null, gateRead = null, track = null;
      const X = (x) => gx0 + x * S, Y = (h) => gy - h * S;
      function buildTrack() { // yükseklik fonksiyonu
        const xg = hB > 0 ? 88 : 50;
        const hf = (x) => {
          if (x <= 8) return h0;
          if (x <= 40) return h0 * (0.5 + 0.5 * Math.cos(Math.PI * (x - 8) / 32));
          if (hB <= 0 || x <= 58) return 0;
          if (x <= 86) return hB * (0.5 - 0.5 * Math.cos(Math.PI * (x - 58) / 28));
          return hB;
        };
        // yay uzunluğu tablosu
        const sTab = []; let s = 0, prev = hf(0); for (let x = 0; x <= 116; x += 0.25) { const h = hf(x); s += Math.hypot(0.25, h - prev); prev = h; sTab.push(s); }
        return { hf, xg, sAt: (x) => sTab[Math.max(0, Math.min(sTab.length - 1, Math.round(x / 0.25)))], end: 116 };
      }
      function round() {
        R.begin(); phase = 'set'; gateRead = null; cart = null;
        const m = U.pick([40, 50, 60, 80, 100]);
        for (let k = 0; k < 100; k++) {
          hB = U.pick([0, 0, 4, 5, 6, 8, 10, 12]);
          const type = L.mode === 2 && Math.random() < 0.6 ? 'E' : 'v';
          const v = U.pick([6, 8, 10, 12, 14, 16]); const Wf = L.mode === 3 ? U.pick([500, 1000, 1500, 2000, 3000]) : 0;
          const E = type === 'E' ? m * G * U.pick([4, 5, 6, 8, 10, 12, 15]) : 0.5 * m * v * v;
          const need = hB + (E + Wf) / (m * G);
          if (need > 36 || need < 3) continue;
          task = { type, v: type === 'v' ? v : Math.sqrt(2 * E / m), E, m, Wf, hA: need };
          break;
        }
        h0 = 15; track = buildTrack();
        api.clearControls();
        param = api.param({ label: 'Başlangıç yüksekliği h<sub>A</sub>', min: 0, max: 40, step: 0.1, value: h0, unit: 'm', onChange: (v) => { if (phase === 'set') { h0 = v; track = buildTrack(); } } });
        api.dbg = { ans: task.hA, p: param };
        const row = api.row(); api.button('▶ Bırak', release, { host: row, primary: true, key: 'Enter' });
      }
      function release() {
        if (phase !== 'set') return; phase = 'run'; param.disable(true);
        h0 = param.value; track = buildTrack(); cart = { x: 6, dir: 1, v: 0, t: 0, back: 0 }; api.sfx('launch');
      }
      function energyV(x) { const x0 = 20, span = track.xg - x0; const wf = task.Wf * Math.max(0, (x - x0) / span); const Ek = task.m * G * (h0 - track.hf(x)) - wf; return Ek > 0 ? Math.sqrt(2 * Ek / task.m) : 0; }
      function finishRound(vg) {
        phase = 'done';
        let acc; if (vg == null) acc = 0; else if (task.type === 'E') acc = U.accuracy(0.5 * task.m * vg * vg, task.E, 0.3, 0.03); else acc = U.accuracy(vg, task.v, 0.25, 0.025);
        R.record(acc); if (vg == null) api.miss(X(track.xg), Y(hB) - 60, 'Geri kaydı!'); else api.grade(acc, X(track.xg), Y(hB) - 70);
        const body = `Gerekli başlangıç yüksekliği: <b>h<sub>A</sub> = ${f(task.hA, 2)} m</b> (sen ${f(h0, 1)} m seçtin).<br>` +
          `m·g·h<sub>A</sub> = m·g·h<sub>B</sub> + ${task.type === 'E' ? 'E<sub>k</sub>' : '½·m·v²'}${task.Wf ? ' + W<sub>s</sub>' : ''} → ${f(task.m * G, 0)}·h<sub>A</sub> = ${f(task.m * G * hB, 0)} + ${f(task.type === 'E' ? task.E : 0.5 * task.m * task.v * task.v, 0)}${task.Wf ? ' + ' + f(task.Wf, 0) : ''}` +
          (vg != null ? `<br>B’deki ölçüm: v = ${f(vg, 2)} m/s, E<sub>k</sub> = ${f(0.5 * task.m * vg * vg, 0)} J.` : '<br>Vagonun enerjisi B tepesine çıkmaya yetmedi.');
        setTimeout(() => api.feedback({ good: acc >= 0.8, title: acc >= 0.97 ? 'Tam isabet!' : acc >= 0.8 ? 'Çok iyi!' : vg == null ? 'Yetersiz enerji' : 'Hedefi kaçırdın', body, onNext: () => R.next(round) }), 500);
      }
      return {
        start: round,
        update(dt) {
          if (phase !== 'run' || !cart) return;
          for (let i = 0; i < 4; i++) {
            const sdt = dt * 1.6 / 4; const v = energyV(cart.x); cart.v = v;
            const slope = (track.hf(cart.x + 0.1) - track.hf(cart.x - 0.1)) / 0.2; const vx = v / Math.sqrt(1 + slope * slope);
            if (v < 0.05 && cart.dir > 0 && cart.x > 9) { if (gateRead != null) { finishRound(gateRead); return; } cart.dir = -1; }
            cart.x += cart.dir * Math.max(vx, cart.dir < 0 ? 1.5 : 0.8) * sdt;
            if (cart.dir > 0 && gateRead == null && cart.x >= track.xg) { gateRead = energyV(track.xg); api.sfx('tick'); }
            if (cart.dir < 0) { cart.back += sdt; if (cart.back > 1.2) { finishRound(null); return; } }
            if (cart.x >= track.end - 2) { finishRound(gateRead); return; }
          }
        },
        draw(g) {
          D.bg(g, 960, 540, '#121E2C', '#070B0F'); D.stars(g, 960, 300, 50, 5);
          // yükseklik ölçeği
          for (let h = 0; h <= 40; h += 5) { D.text(g, `${h}`, 18, Y(h), { size: 11, color: C.dim, font: 'mono' }); g.fillStyle = 'rgba(158,173,182,.12)'; g.fillRect(34, Y(h), 920, 1); }
          D.text(g, 'h (m)', 14, Y(40) - 16, { size: 11, color: C.cyan, font: 'mono' });
          // ray
          g.save(); g.strokeStyle = '#556770'; g.lineWidth = 2; for (let x = 0; x <= track.end; x += 4) { const h = track.hf(x); g.beginPath(); g.moveTo(X(x), Y(h)); g.lineTo(X(x), gy); g.stroke(); } g.restore();
          g.save(); g.strokeStyle = task.Wf ? '#C98B4B' : MQ.theme.light ? '#5E6E78' : '#CFD8DC'; g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= track.end; x += 0.5) { const h = track.hf(x); x ? g.lineTo(X(x), Y(h)) : g.moveTo(X(x), Y(h)); } g.stroke(); g.restore();
          g.fillStyle = '#1B262D'; g.fillRect(0, gy, 960, 540 - gy);
          // A ve B
          D.text(g, 'A', X(4), Y(h0) - 34, { size: 16, weight: 700, color: C.amber, align: 'center', font: 'display' });
          D.text(g, `h = ${f(h0, 1)} m`, X(4), Y(h0) - 16, { size: 12, color: C.amber, align: 'center', font: 'mono' });
          const gxp = X(track.xg), gyp = Y(hB);
          g.strokeStyle = C.cyan; g.lineWidth = 3; g.beginPath(); g.moveTo(gxp - 14, gyp - 2); g.lineTo(gxp - 14, gyp - 54); g.lineTo(gxp + 14, gyp - 54); g.lineTo(gxp + 14, gyp - 2); g.stroke();
          D.text(g, `B · h = ${f(hB, 0)} m`, gxp, gyp - 66, { size: 13, color: C.cyan, align: 'center', font: 'mono', weight: 600 });
          if (gateRead != null) D.text(g, `${f(gateRead, 2)} m/s`, gxp, gyp - 84, { size: 16, color: C.green, align: 'center', font: 'mono', weight: 700 });
          // vagon
          const cx = cart ? cart.x : 6, ch = track.hf(cx), sl = Math.atan2(-(track.hf(cx + 0.3) - track.hf(cx - 0.3)) * S, 0.6 * S);
          g.save(); g.translate(X(cx), Y(ch)); g.rotate(sl); g.fillStyle = C.red; D.rrect(g, -18, -24, 36, 18, 5); g.fill(); g.fillStyle = '#FFD166'; g.beginPath(); g.arc(-4, -28, 6, 0, 7); g.fill(); g.fillStyle = '#222'; g.beginPath(); g.arc(-11, -4, 5, 0, 7); g.arc(11, -4, 5, 0, 7); g.fill(); g.restore();
          // görev
          D.panel(g, 560, 14, 386, task.Wf ? 104 : 80, { stroke: C.amber });
          D.text(g, `GÖREV · vagon m = ${task.m} kg`, 576, 34, { size: 12, color: C.amber, font: 'mono' });
          D.text(g, task.type === 'E' ? `B’de kinetik enerji = ${f(task.E, 0)} J` : `B’den tam ${f(task.v, 0)} m/s ile geç`, 576, 62, { size: 21, weight: 700, font: 'display' });
          if (task.Wf) D.text(g, `A→B arası sürtünme kaybı: ${f(task.Wf, 0)} J`, 576, 94, { size: 15, color: '#E0A060', font: 'mono' });
          if (cart) D.readout(g, 20, 14, 'HIZ', `${f(cart.v, 1)} m/s`, C.cyan, 130);
        },
      };
    },
  });

  MQ.holdBtn = holdBtn;
})();

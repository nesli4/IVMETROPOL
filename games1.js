/* İVMETROPOL — oyunlar 1: Ayıklama, Vektör Pilotu, Bilgi Yarışı, Grafik Dedektifi */
(function () {
  'use strict';
  const MQ = window.MQ, U = MQ.U, C = MQ.C, D = MQ.D;
  const f = (v, d = 2) => U.fmt(v, d);

  /* ================= AYIKLAMA (Sorter) ================= */
  function makeSorter(id, title, icon, topic, levels) {
    MQ.registerGame({
      id, title, icon, topic, levels,
      howto: ['Kart yukarıdan düşer. Doğru kutuya göndermek için <kbd>←</kbd> <kbd>→</kbd> (3 kutuda <kbd>←</kbd> <kbd>↓</kbd> <kbd>→</kbd> veya <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd>) tuşlarına bas ya da kutuya dokun.', 'Hızlı karar = daha çok puan. Üst üste doğrular kombo çarpanını büyütür.', 'Kart yere düşerse ya da yanlış kutuya girerse bir can gider. 3 can hakkın var.'],
      create(api) {
        const L = api.level, pack = MQ.SORT[L.pack], nb = pack.bins.length;
        const items = U.shuffle(pack.items).slice(0, L.n);
        let idx = -1, card = null, lives = 3, correct = 0, fallT = L.fall, msg = '', msgT = 0; const review = [], counts = pack.bins.map(() => 0);
        const binW = 860 / nb, binX = (i) => 50 + i * binW, binTop = 420;
        api.setLives(3);
        function next() {
          idx++;
          if (idx >= items.length || lives <= 0) { api.finish(correct / items.length, { review }); return; }
          api.setRound(idx + 1, items.length);
          card = { text: items[idx][0], ans: items[idx][1], x: 480, y: -60, t: 0, dur: fallT, target: null, tx: 480, ty: 0, judged: false };
        }
        function choose(b) {
          if (!card || card.target != null) return;
          card.target = b; card.tx = binX(b) + binW / 2; card.ty = binTop + 40; card.sx = card.x; card.sy = card.y; card.k = 0;
          api.sfx('click');
        }
        function judge() {
          const c = card, ok = c.target === c.ans;
          if (ok) {
            correct++; counts[c.ans]++;
            const frac = 1 - U.clamp(c.t / c.dur, 0, 1);
            api.hit(Math.round(60 + 40 * frac), c.tx, binTop - 10);
            fallT = Math.max(L.fall * 0.55, fallT * 0.96);
          } else {
            lives--; api.setLives(lives);
            api.miss(c.tx, binTop - 10, c.target == null ? 'Düştü!' : 'Yanlış kutu');
            msg = pack.why(c.text, c.ans) + ` → ${pack.bins[c.ans]}`; msgT = 4;
            review.push({ q: c.text, a: pack.bins[c.ans], why: pack.why(c.text, c.ans) });
          }
          card = null; setTimeout(next, 350);
        }
        return {
          start: next,
          onKey(e) {
            const k = e.key; let b = null;
            if (nb === 2) { if (k === 'ArrowLeft' || k === '1' || k === 'a') b = 0; if (k === 'ArrowRight' || k === '2' || k === 'd') b = 1; }
            else { if (k === 'ArrowLeft' || k === '1' || k === 'a') b = 0; if (k === 'ArrowDown' || k === '2' || k === 's') b = 1; if (k === 'ArrowRight' || k === '3' || k === 'd') b = 2; }
            if (b != null) { choose(b); return true; }
          },
          onPointerDown(p) { if (p.y > 300) { const b = Math.floor((p.x - 50) / binW); if (b >= 0 && b < nb) choose(b); } },
          update(dt) {
            if (msgT > 0) msgT -= dt;
            if (!card) return;
            if (card.target == null) {
              card.t += dt; card.y = -60 + (binTop - 10 + 60) * (card.t / card.dur);
              if (card.t >= card.dur) { card.target = null; judge(); }
            } else {
              card.k = Math.min(1, card.k + dt * 4.5); const e = 1 - Math.pow(1 - card.k, 3);
              card.x = U.lerp(card.sx, card.tx, e); card.y = U.lerp(card.sy, card.ty, e);
              if (card.k >= 1) judge();
            }
          },
          draw(g) {
            D.bg(g, 960, 540, '#0B1620', '#06090C'); D.grid(g, 0, 0, 960, 540, 40);
            // konveyör ışıkları
            for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(79,209,197,${0.05 + 0.05 * Math.sin(performance.now() / 300 + i)})`; g.fillRect(470, i * 36, 20, 18); }
            // kutular
            pack.bins.forEach((name, i) => {
              const x = binX(i) + 8, w = binW - 16; const hot = card && card.target === i;
              g.save(); D.rrect(g, x, binTop, w, 100, 14); const gr = g.createLinearGradient(0, binTop, 0, binTop + 100);
              gr.addColorStop(0, hot ? 'rgba(242,163,58,.35)' : 'rgba(79,209,197,.16)'); gr.addColorStop(1, MQ.theme.light ? 'rgba(255,255,255,.95)' : 'rgba(10,16,20,.9)'); g.fillStyle = gr; g.fill();
              g.strokeStyle = hot ? C.amber : C.cyan; g.lineWidth = 2; g.stroke(); g.restore();
              D.text(g, name, x + w / 2, binTop + 36, { size: nb === 3 ? 21 : 26, align: 'center', weight: 700, font: 'display' });
              const keyLbl = nb === 2 ? ['←', '→'][i] : ['←', '↓', '→'][i];
              D.text(g, `${keyLbl}   ·   ${counts[i]} doğru`, x + w / 2, binTop + 70, { size: 14, align: 'center', color: C.dim, font: 'mono' });
            });
            // kart
            if (card) {
              const w = 300, lines = D.wrap(g, card.text, w - 30, 24, 600, 'display'), h = 34 + lines.length * 30;
              const x = card.x - w / 2, y = card.y - h / 2;
              g.save(); g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 16; D.rrect(g, x, y, w, h, 12); g.fillStyle = MQ.theme.light ? '#FFFFFF' : '#18252E'; g.fill(); g.restore();
              g.save(); D.rrect(g, x, y, w, h, 12); g.strokeStyle = C.amber; g.lineWidth = 2; g.stroke(); g.restore();
              lines.forEach((l, i) => D.text(g, l, card.x, y + 32 + i * 30, { size: 24, align: 'center', weight: 600, font: 'display' }));
              if (card.target == null) { const fr = 1 - card.t / card.dur; g.fillStyle = fr > 0.35 ? C.green : C.red; g.fillRect(x + 12, y + h - 7, (w - 24) * fr, 3); }
            }
            if (msgT > 0) { g.globalAlpha = Math.min(1, msgT); D.panel(g, 40, 18, 880, 46, { stroke: C.red }); D.text(g, msg, 480, 41, { size: 16, align: 'center', color: C.ink, max: 860 }); g.globalAlpha = 1; }
          },
        };
      },
    });
  }
  makeSorter('sort9', 'Nicelik Ayıklama', '🗂️', 'Temel/türetilmiş, skaler/vektörel nicelikler ve hareket türleri', [
    { name: 'Temel mi, türetilmiş mi?', pack: 'temel', n: 14, fall: 6.5, brief: 'SI’daki 7 temel niceliği ve birimini tanı; gerisi türetilmiştir.' },
    { name: 'Skaler mi, vektörel mi?', pack: 'skaler', n: 16, fall: 5.5, brief: 'Yönü olan nicelik vektöreldir.' },
    { name: 'Hareket türleri', pack: 'hareket', n: 15, fall: 5.2, brief: 'Öteleme, dönme ve titreşim hareketlerini ayır.' },
  ]);
  makeSorter('sort10', 'Enerji Ayıklama', '🔋', 'Enerji kaynakları, enerji biçimleri ve dönüşümler', [
    { name: 'Yenilenebilir mi?', pack: 'kaynak', n: 14, fall: 6.5, brief: 'Doğada kısa sürede yenilenen kaynakları ayır.' },
    { name: 'Enerji nerede saklı?', pack: 'depo', n: 15, fall: 5.8, brief: 'Hareket → kinetik, yükseklik → çekim potansiyel, şekil bozulması → esneklik potansiyel.' },
    { name: 'Enerji dönüşümleri', pack: 'donusum', n: 13, fall: 5.4, brief: 'Cihazın ana enerji dönüşümünü bul.' },
  ]);

  /* ================= VEKTÖR PİLOTU ================= */
  MQ.registerGame({
    id: 'vector', title: 'Vektör Pilotu', icon: '🧭', topic: 'Vektörlerin toplanması ve bileşenlere ayrılması',
    formula: 'Bileşke = vektörler uç uca eklenince <b>ilk vektörün başlangıcından son vektörün ucuna</b> çizilen vektör. &nbsp; sin 37° = 0,6 · cos 37° = 0,8',
    howto: ['Dronu hedefe (◎) götürecek vektör kartlarını seç. Kartlara tıkla ya da <kbd>1</kbd>–<kbd>6</kbd> tuşlarını kullan.', 'Rota uygulanmadan önce yol çizilmez: toplamı aklından yap!', '<kbd>Enter</kbd> ile rotayı uygula. İlk denemede bulursan tam puan.'],
    levels: [
      { name: 'Aynı doğrultuda', mode: 1, brief: 'Doğu (+) ve batı (−) yönlü vektörleri topla.' },
      { name: 'Düzlemde', mode: 2, brief: 'Kuzey–güney ve doğu–batı bileşenlerini ayrı ayrı topla. Çapraz kartlar 3-4-5 üçgenidir.' },
      { name: 'Açılı vektörler', mode: 3, brief: 'Kartlar yalnızca büyüklük ve açı olarak verilir. Önce bileşenlerine ayır: x = F·cos θ, y = F·sin θ.' },
    ],
    create(api) {
      const L = api.level, R = MQ.Rounds(api, 6);
      const O = { x: 300, y: 270 }, S = 36;
      let cards = [], sel = [], target = null, wrongs = 0, anim = null, trail = [], drone = { x: 0, y: 0 }, t0 = 0;
      const dirName = (x, y) => x > 0 ? 'doğu' : x < 0 ? 'batı' : y > 0 ? 'kuzey' : 'güney';
      function label(v) {
        const m = Math.round(Math.hypot(v.x, v.y));
        if (v.x === 0 || v.y === 0) return `${m} br ${dirName(v.x, v.y)}`;
        if (L.mode === 2) return `${m} br`;
        const ang = Math.round(Math.atan2(Math.abs(v.y), Math.abs(v.x)) * 180 / Math.PI);
        return `${m} br · ${v.x > 0 ? 'doğudan' : 'batıdan'} ${ang}° ${v.y > 0 ? 'kuzeye' : 'güneye'}`;
      }
      function gen() {
        for (let tries = 0; tries < 500; tries++) {
          let pool = [];
          if (L.mode === 1) { for (let i = 0; i < 5; i++) pool.push({ x: U.randInt(1, 6) * (Math.random() < 0.5 ? -1 : 1), y: 0 }); }
          else {
            const n = 6;
            while (pool.length < n) {
              const r = Math.random();
              if (L.mode === 2 && r < 0.55 || L.mode === 3 && r < 0.3) { const m = U.randInt(1, 5); const d = U.randInt(0, 3); pool.push([{ x: m, y: 0 }, { x: -m, y: 0 }, { x: 0, y: m }, { x: 0, y: -m }][d]); }
              else { const [a, b] = Math.random() < 0.5 ? [4, 3] : [3, 4]; pool.push({ x: a * (Math.random() < 0.5 ? -1 : 1), y: b * (Math.random() < 0.5 ? -1 : 1) }); }
            }
          }
          const k = U.randInt(2, L.mode === 1 ? 3 : 3); const idxs = U.shuffle(pool.map((_, i) => i)).slice(0, k);
          const t = idxs.reduce((s, i) => ({ x: s.x + pool[i].x, y: s.y + pool[i].y }), { x: 0, y: 0 });
          if ((t.x === 0 && t.y === 0) || Math.abs(t.x) > 7 || Math.abs(t.y) > 6) continue;
          if (pool.some((p) => p.x === t.x && p.y === t.y)) continue; // tek kartla çözülmesin
          return { pool, target: t };
        }
        return { pool: [{ x: 2, y: 0 }, { x: 3, y: 0 }, { x: -1, y: 0 }], target: { x: 5, y: 0 } };
      }
      function cardRect(i) { return { x: 612, y: 64 + i * 66, w: 330, h: 56 }; }
      function round() {
        R.begin(); const r = gen(); cards = r.pool; target = r.target; sel = []; wrongs = 0; trail = []; drone = { x: 0, y: 0 }; anim = null; t0 = performance.now();
        buildControls();
      }
      function buildControls() {
        api.clearControls(); const row = api.row();
        api.button('Temizle', () => { if (!anim) { sel = []; } }, { host: row, key: 'Backspace' });
        api.button('Rotayı Uygula ▶', launch, { host: row, primary: true, key: 'Enter' });
        api.note(L.mode === 3 ? 'İpucu: 5 br · 37° → bileşenler (4, 3); 53° → (3, 4).' : 'Kartları seçme sıran rotayı değiştirmez; toplam aynı kalır.');
      }
      function toggle(i) { if (anim || i >= cards.length) return; const j = sel.indexOf(i); if (j >= 0) sel.splice(j, 1); else sel.push(i); api.sfx('click'); }
      function launch() {
        if (anim || !sel.length) return;
        anim = { k: 0, seg: 0, segs: sel.map((i) => cards[i]) }; drone = { x: 0, y: 0 }; trail = [{ x: 0, y: 0 }]; api.sfx('launch');
      }
      function judge() {
        const ok = drone.x === target.x && drone.y === target.y;
        const sx = O.x + target.x * S, sy = O.y - target.y * S;
        if (ok) {
          const acc = [1, 0.6, 0.3][wrongs]; const time = (performance.now() - t0) / 1000;
          R.record(acc); if (wrongs === 0) api.hit(Math.round(85 + 15 * U.clamp(1 - time / 40, 0, 1)), sx, sy); else api.partial(100 * acc * 0.8, sx, sy, 'BULDUN');
          setTimeout(() => R.next(round), 700);
        } else {
          wrongs++; api.miss(O.x + drone.x * S, O.y - drone.y * S, `(${drone.x}, ${drone.y}) ≠ hedef`);
          if (wrongs >= 3) {
            R.record(0);
            api.feedback({ good: false, title: 'Rota bulunamadı', body: `Hedef konum <b>(${target.x}, ${target.y})</b>. Seçtiğin vektörlerin bileşkesi <b>(${drone.x}, ${drone.y})</b> oldu.<br>Doğu–batı bileşenlerini ve kuzey–güney bileşenlerini ayrı ayrı topla: hedefin x’i ${target.x}, y’si ${target.y} olmalı.`, onNext: () => R.next(round) });
          } else { anim = null; sel = []; }
        }
        if (ok || wrongs >= 3) anim = { done: true };
      }
      return {
        start: round,
        onKey(e) { const n = parseInt(e.key, 10); if (n >= 1 && n <= cards.length) { toggle(n - 1); return true; } },
        onPointerDown(p) { cards.forEach((c, i) => { const r = cardRect(i); if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) toggle(i); }); },
        update(dt) {
          if (!anim || anim.done) return;
          const seg = anim.segs[anim.seg]; anim.k += dt * 2.2;
          const base = trail[trail.length - 1];
          if (anim.k >= 1) { drone = { x: base.x + seg.x, y: base.y + seg.y }; trail.push({ ...drone }); anim.k = 0; anim.seg++; api.sfx('tick'); if (anim.seg >= anim.segs.length) judge(); }
          else drone = { x: base.x + seg.x * anim.k, y: base.y + seg.y * anim.k };
        },
        draw(g) {
          D.bg(g, 960, 540, '#0A1520', '#05080B'); D.stars(g, 960, 540, 60);
          // ızgara
          g.save(); g.strokeStyle = 'rgba(79,209,197,.12)'; g.lineWidth = 1; g.beginPath();
          for (let i = -7; i <= 7; i++) { g.moveTo(O.x + i * S + 0.5, O.y - 6 * S); g.lineTo(O.x + i * S + 0.5, O.y + 6 * S); }
          for (let j = -6; j <= 6; j++) { g.moveTo(O.x - 7 * S, O.y + j * S + 0.5); g.lineTo(O.x + 7 * S, O.y + j * S + 0.5); }
          g.stroke(); g.strokeStyle = 'rgba(79,209,197,.4)'; g.beginPath(); g.moveTo(O.x - 7 * S, O.y); g.lineTo(O.x + 7 * S, O.y); if (L.mode > 1) { g.moveTo(O.x, O.y - 6 * S); g.lineTo(O.x, O.y + 6 * S); } g.stroke(); g.restore();
          D.text(g, 'D', O.x + 7 * S + 12, O.y, { size: 13, color: C.dim, font: 'mono' }); D.text(g, 'B', O.x - 7 * S - 18, O.y, { size: 13, color: C.dim, font: 'mono' });
          if (L.mode > 1) { D.text(g, 'K', O.x, O.y - 6 * S - 12, { size: 13, color: C.dim, font: 'mono', align: 'center' }); D.text(g, 'G', O.x, O.y + 6 * S + 12, { size: 13, color: C.dim, font: 'mono', align: 'center' }); }
          // hedef
          if (target) {
            const tx = O.x + target.x * S, ty = O.y - target.y * S, pul = 1 + 0.12 * Math.sin(performance.now() / 200);
            g.save(); g.strokeStyle = C.amber; g.lineWidth = 3; g.beginPath(); g.arc(tx, ty, 14 * pul, 0, 7); g.stroke(); g.beginPath(); g.arc(tx, ty, 5, 0, 7); g.fillStyle = C.amber; g.fill(); g.restore();
          }
          // iz
          for (let i = 1; i < trail.length; i++) D.arrow(g, O.x + trail[i - 1].x * S, O.y - trail[i - 1].y * S, O.x + trail[i].x * S, O.y - trail[i].y * S, C.violet, 3, 12);
          if (anim && !anim.done && trail.length) { const b = trail[trail.length - 1]; D.arrow(g, O.x + b.x * S, O.y - b.y * S, O.x + drone.x * S, O.y - drone.y * S, C.violet, 3, 10); }
          if (trail.length > 1 && (!anim || anim.done || anim.seg >= anim.segs.length)) D.arrow(g, O.x, O.y, O.x + trail[trail.length - 1].x * S, O.y - trail[trail.length - 1].y * S, C.green, 4, 14);
          // dron
          const dx = O.x + drone.x * S, dy = O.y - drone.y * S;
          g.save(); g.translate(dx, dy); g.fillStyle = C.cyan; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2;
          const sp = performance.now() / 60; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); g.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); g.stroke(); g.beginPath(); g.ellipse(Math.cos(a) * 17, Math.sin(a) * 17, 6, 2, sp, 0, 7); g.stroke(); }
          g.restore();
          D.text(g, 'Hedef: ◎', 24, 24, { size: 14, color: C.amber, font: 'mono' });
          // kartlar
          D.text(g, 'VEKTÖR KARTLARI', 612, 40, { size: 12, color: C.dim, font: 'mono' });
          cards.forEach((c, i) => {
            const r = cardRect(i), on = sel.indexOf(i);
            D.panel(g, r.x, r.y, r.w, r.h, { stroke: on >= 0 ? C.amber : C.line2, fill: on >= 0 ? 'rgba(242,163,58,.14)' : 'rgba(17,26,32,.9)', lw: on >= 0 ? 2 : 1 });
            D.text(g, String(i + 1), r.x + 16, r.y + r.h / 2, { size: 13, color: C.dim, font: 'mono' });
            if (L.mode < 3) { // mini ok
              const cx = r.x + 58, cy = r.y + r.h / 2, k = 5.5; g.save(); g.strokeStyle = 'rgba(79,209,197,.15)'; for (let a = -4; a <= 4; a++) { g.beginPath(); g.moveTo(cx + a * k, cy - 22); g.lineTo(cx + a * k, cy + 22); g.stroke(); } for (let b = -4; b <= 4; b++) { g.beginPath(); g.moveTo(cx - 22, cy + b * k); g.lineTo(cx + 22, cy + b * k); g.stroke(); } g.restore();
              D.arrow(g, cx - c.x * k / 2, cy + c.y * k / 2, cx + c.x * k / 2, cy - c.y * k / 2, C.cyan, 2.5, 8);
            }
            D.text(g, label(c), r.x + (L.mode < 3 ? 96 : 40), r.y + r.h / 2, { size: L.mode === 3 ? 17 : 19, weight: 600, font: 'display' });
            if (on >= 0) D.text(g, `#${on + 1}`, r.x + r.w - 14, r.y + r.h / 2, { size: 14, color: C.amber, align: 'right', font: 'mono' });
          });
          D.text(g, `Deneme hakkı: ${3 - wrongs}`, 612, 64 + 6 * 66 + 14, { size: 14, color: wrongs ? C.red : C.dim, font: 'mono' });
        },
      };
    },
  });

  /* ================= SORU YARIŞI MOTORU ================= */
  function graphBox(g, box, o) {
    // o: {tMax, vMin, vMax, yLabel, xLabel, series:[[t,v]...], bars:[[t0,t1,a]], color, yStep}
    const { x, y, w, h } = box; const yStep = o.yStep || 1;
    const X = (t) => x + (t / o.tMax) * w, Y = (v) => y + h - ((v - o.vMin) / (o.vMax - o.vMin)) * h;
    D.panel(g, x - 46, y - 26, w + 70, h + 60, { fill: 'rgba(10,16,20,.9)' });
    g.save(); g.strokeStyle = 'rgba(158,173,182,.13)'; g.lineWidth = 1; g.beginPath();
    const xStep = o.xStep || (o.tMax > 12 ? 2 : 1);
    for (let t = 0; t <= o.tMax + 1e-9; t += xStep) { g.moveTo(X(t) + 0.5, y); g.lineTo(X(t) + 0.5, y + h); }
    for (let v = Math.ceil(o.vMin / yStep) * yStep; v <= o.vMax; v += yStep) { g.moveTo(x, Y(v) + 0.5); g.lineTo(x + w, Y(v) + 0.5); }
    g.stroke(); g.strokeStyle = C.dim; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x, y + h); g.moveTo(x, Y(Math.max(o.vMin, Math.min(0, o.vMax)))); g.lineTo(x + w + 10, Y(Math.max(o.vMin, Math.min(0, o.vMax)))); g.stroke(); g.restore();
    const lblStep = (o.vMax - o.vMin) / yStep > 12 ? yStep * 2 : yStep;
    for (let v = Math.ceil(o.vMin / lblStep) * lblStep; v <= o.vMax; v += lblStep) D.text(g, f(v, 1), x - 8, Y(v), { size: 12, align: 'right', color: C.dim, font: 'mono' });
    for (let t = 0; t <= o.tMax + 1e-9; t += xStep) D.text(g, f(t, 1), X(t), y + h + 14, { size: 12, align: 'center', color: C.dim, font: 'mono' });
    D.text(g, o.yLabel, x - 40, y - 14, { size: 13, color: C.cyan, font: 'mono', weight: 600 });
    D.text(g, o.xLabel || 't (s)', x + w + 20, y + h + 29, { size: 13, color: C.cyan, font: 'mono', align: 'right' });
    if (o.bars) { o.bars.forEach(([t0, t1, a]) => { g.fillStyle = 'rgba(168,139,255,.25)'; g.fillRect(X(t0), Math.min(Y(0), Y(a)), X(t1) - X(t0), Math.abs(Y(a) - Y(0))); g.strokeStyle = C.violet; g.lineWidth = 3; g.beginPath(); g.moveTo(X(t0), Y(a)); g.lineTo(X(t1), Y(a)); g.stroke(); }); }
    if (o.series) { g.save(); g.strokeStyle = o.color || C.amber; g.lineWidth = 3.5; g.lineJoin = 'round'; g.beginPath(); o.series.forEach(([t, v], i) => (i ? g.lineTo(X(t), Y(v)) : g.moveTo(X(t), Y(v)))); g.stroke(); g.fillStyle = o.color || C.amber; o.series.forEach(([t, v]) => { g.beginPath(); g.arc(X(t), Y(v), 3.5, 0, 7); g.fill(); }); g.restore(); }
    return { X, Y };
  }
  MQ.graphBox = graphBox;

  function QuizRunner(api, questions, timePer) {
    const n = questions.length; let i = -1, q = null, opts = [], tLeft = 0, answered = false, chosen = -1, correct = 0; const review = [];
    let btns = [], explainEl = null, nextBtn = null;
    function build() {
      api.clearControls();
      const grid = api.row('qgrid'); btns = [0, 1, 2, 3].map((k) => { const b = U.el('button', { class: 'qopt', type: 'button', 'data-key': String(k + 1) }); b.addEventListener('click', () => answer(k)); grid.appendChild(b); return b; });
      explainEl = api.note(''); explainEl.classList.add('qexplain'); explainEl.hidden = true;
      const r = api.row(); nextBtn = api.button('Sonraki ▶', next, { host: r, primary: true, key: 'Enter' }); nextBtn.hidden = true;
    }
    function next() {
      i++; if (i >= n) { api.finish(correct / n, { review }); return; }
      api.setRound(i + 1, n); q = questions[i];
      const order = U.shuffle([0, 1, 2, 3]); opts = order.map((k) => ({ text: q.a[k], ok: k === 0 }));
      btns.forEach((b, k) => { b.innerHTML = `<kbd>${k + 1}</kbd><span>${U.esc(opts[k].text)}</span>`; b.className = 'qopt'; b.disabled = false; });
      explainEl.hidden = true; nextBtn.hidden = true; tLeft = timePer; answered = false; chosen = -1;
    }
    function answer(k) {
      if (answered || !q) return; answered = true; chosen = k;
      const ok = k >= 0 && opts[k].ok;
      btns.forEach((b, j) => { b.disabled = true; if (opts[j].ok) b.classList.add('right'); else if (j === k) b.classList.add('wrong'); });
      if (ok) { correct++; api.hit(Math.round(50 + 50 * (tLeft / timePer)), 480, 120); }
      else { api.miss(480, 120, k < 0 ? 'Süre doldu!' : 'Yanlış'); review.push({ q: q.q, a: q.a[0], why: q.e }); }
      explainEl.innerHTML = `<b>${ok ? '✓ Doğru.' : '✗ Doğru cevap: ' + U.esc(q.a[0]) + '.'}</b> ${U.esc(q.e)}`; explainEl.hidden = false; nextBtn.hidden = false; nextBtn.focus({ preventScroll: true });
    }
    return {
      start() { build(); next(); },
      update(dt) { if (!answered && q) { tLeft -= dt; if (tLeft <= 0) { tLeft = 0; answer(-1); } } },
      get q() { return q; }, get tLeft() { return tLeft; }, get answered() { return answered; }, timePer,
    };
  }

  function quizQuestions(pack, n) {
    const pool = U.shuffle(pack.items.slice());
    const gens = []; (pack.gen || []).forEach((gfn) => { for (let k = 0; k < 2; k++) gens.push(gfn); });
    const out = []; const seen = new Set();
    const genQs = U.shuffle(gens).slice(0, Math.min(gens.length, Math.ceil(n / 3)));
    const cand = U.shuffle(pool.slice(0, n - genQs.length).concat(genQs.map((gf) => gf())));
    for (const q of cand) { if (new Set(q.a).size === 4 && !seen.has(q.q)) { seen.add(q.q); out.push(q); } }
    let k = n - genQs.length; while (out.length < n && k < pool.length) { const q = pool[k++]; if (!seen.has(q.q)) { seen.add(q.q); out.push(q); } }
    return out.slice(0, n);
  }

  function drawQuizFrame(g, run, title, accent) {
    D.bg(g, 960, 540, '#0B1520', '#05080B'); D.stars(g, 960, 540, 50, 3);
    const q = run.q; if (!q) return;
    const fr = run.tLeft / run.timePer;
    D.panel(g, 60, 34, 840, 12, { r: 6, fill: '#0E161B' });
    g.save(); D.rrect(g, 61, 35, 838 * fr, 10, 5); g.fillStyle = fr > 0.5 ? C.green : fr > 0.25 ? C.amber : C.red; g.fill(); g.restore();
    D.text(g, `${Math.ceil(run.tLeft)} s`, 900, 64, { size: 13, color: C.dim, align: 'right', font: 'mono' });
    D.text(g, title.toUpperCase(), 60, 64, { size: 12, color: accent, font: 'mono' });
    return fr;
  }

  function makeQuiz(id, packKey, icon, title) {
    const pack = MQ.QUIZ[packKey];
    MQ.registerGame({
      id, title, icon, topic: pack.title,
      howto: ['Soruyu oku, seçeneklerden birine tıkla veya <kbd>1</kbd>–<kbd>4</kbd> tuşlarına bas.', 'Ne kadar hızlı cevaplarsan o kadar çok puan. Doğru seriler kombo çarpanını büyütür.', 'Her cevaptan sonra kısa açıklamayı oku, <kbd>Enter</kbd> ile devam et.'],
      levels: [
        { name: 'Normal', time: 25, n: 10, brief: 'Soru başına 25 saniye.' },
        { name: 'Hızlı', time: 14, n: 12, brief: 'Soru başına 14 saniye.' },
        { name: 'Uzman', time: 9, n: 14, brief: 'Soru başına 9 saniye. Gerçek bir yıldırım turu!' },
      ],
      create(api) {
        const run = QuizRunner(api, quizQuestions(pack, api.level.n), api.level.time);
        return {
          start: run.start, update: run.update,
          draw(g) {
            if (drawQuizFrame(g, run, pack.title, C.cyan) == null) return;
            const q = run.q;
            D.panel(g, 60, 90, 840, 300, { fill: 'rgba(17,26,32,.88)' });
            D.text(g, `SORU`, 90, 122, { size: 12, color: C.amber, font: 'mono' });
            const lines = D.wrap(g, q.q, 760, 30, 600, 'display'); const size = lines.length > 5 ? 24 : 30;
            D.para(g, q.q, 480, 240, 760, { size, weight: 600, font: 'display', align: 'center', vcenter: true });
            // kombo alevi
            if (api.combo >= 3) D.text(g, '🔥'.repeat(Math.min(5, Math.floor(api.combo / 2))), 480, 430, { size: 30, align: 'center' });
          },
        };
      },
    });
  }
  makeQuiz('quiz9k', 'k9', '❓', 'Bilgi Yarışı: Kuvvet ve Hareket');
  makeQuiz('quiz9f', 'f9', '❓', 'Bilgi Yarışı: Akışkanlar');
  makeQuiz('quiz10e', 'e10', '❓', 'Bilgi Yarışı: Enerji');
  makeQuiz('quiz11', 'n11', '❓', 'Bilgi Yarışı: Newton ve Hareket');
  makeQuiz('quiz12t', 't12', '❓', 'Bilgi Yarışı: Tork ve Momentum');
  makeQuiz('quiz12y', 'y12', '❓', 'Bilgi Yarışı: Yay ve Verim');

  /* ================= GRAFİK DEDEKTİFİ ================= */
  function numOpts(c, cands, unit, d = 1) {
    const out = [c], seen = new Set([f(c, d)]);
    for (const x of cands.concat([c + 1, c - 1, c + 2, c * 2, -c, c / 2, c + 3, c - 2])) {
      const s = f(x, d); if (!isFinite(x) || seen.has(s)) continue; seen.add(s); out.push(x); if (out.length === 4) break;
    }
    return out.map((x) => `${f(x, d)} ${unit}`);
  }
  function area(series, t0, t1, abs) { // parçalı doğrusal grafiğin altındaki alan
    let A = 0;
    for (let i = 1; i < series.length; i++) {
      let [a, va] = series[i - 1], [b, vb] = series[i];
      if (b <= t0 || a >= t1) continue;
      const lerpV = (t) => va + (vb - va) * (t - a) / (b - a);
      const s = Math.max(a, t0), e = Math.min(b, t1); const v1 = lerpV(s), v2 = lerpV(e);
      if (abs && v1 * v2 < 0) { const tz = s + (e - s) * (v1 / (v1 - v2)); A += Math.abs(v1) * (tz - s) / 2 + Math.abs(v2) * (e - tz) / 2; }
      else A += abs ? Math.abs((v1 + v2) / 2 * (e - s)) : (v1 + v2) / 2 * (e - s);
    }
    return A;
  }
  function genGraphQ(kind) {
    const times = U.pick([[0, 2, 4, 6, 8], [0, 2, 4, 7, 10], [0, 3, 5, 8, 10], [0, 2, 5, 7, 10]]);
    const T = times[times.length - 1], segs = times.slice(1).map((t, i) => `${times[i]}–${t} s`);
    if (kind === 'x') {
      let x = U.pick([0, 0, 2, 4, -4]); const s = [[0, x]], slopes = [];
      for (let i = 1; i < times.length; i++) { const dt = times[i] - times[i - 1]; let sl; do { sl = U.pick([-3, -2, -1, 0, 0, 1, 2, 3]); } while (x + sl * dt > 20 || x + sl * dt < -10); slopes.push(sl); x += sl * dt; s.push([times[i], x]); }
      const vals = s.map((p) => p[1]); const vMin = Math.min(-2, Math.floor(Math.min(...vals) / 2) * 2 - 2), vMax = Math.max(4, Math.ceil(Math.max(...vals) / 2) * 2 + 2);
      const graph = { series: s, tMax: T, vMin, vMax, yLabel: 'x (m)', yStep: (vMax - vMin) > 20 ? 2 : 1 };
      const types = ['slope', 'disp', 'dist'];
      if (slopes.filter((v) => v === 0).length === 1) types.push('rest');
      const mx = Math.max(...slopes.map(Math.abs)); if (slopes.filter((v) => Math.abs(v) === mx).length === 1) types.push('fastest');
      if (slopes.filter((v) => v < 0).length === 1) types.push('neg');
      const ty = U.pick(types);
      if (ty === 'slope') { const k = U.randInt(0, slopes.length - 1); const dx = s[k + 1][1] - s[k][1]; return { graph, q: `Konum–zaman grafiğine göre cismin ${segs[k]} aralığındaki hızı kaç m/s’dir?`, a: numOpts(slopes[k], [s[k + 1][1], dx, -slopes[k], slopes[k] * 2], 'm/s'), e: `Konum–zaman grafiğinin eğimi hızı verir: v = Δx/Δt = ${f(dx, 1)} / ${times[k + 1] - times[k]} = ${f(slopes[k], 1)} m/s.` }; }
      if (ty === 'disp') { const d = s[s.length - 1][1] - s[0][1], dist = slopes.reduce((a, v, i) => a + Math.abs(v) * (times[i + 1] - times[i]), 0); return { graph, q: `0–${T} s aralığında cismin yer değiştirmesi kaç m’dir?`, a: numOpts(d, [dist, s[s.length - 1][1], -d], 'm'), e: `Yer değiştirme = son konum − ilk konum = ${f(s[s.length - 1][1], 1)} − (${f(s[0][1], 1)}) = ${f(d, 1)} m.` }; }
      if (ty === 'dist') { const d = s[s.length - 1][1] - s[0][1], dist = slopes.reduce((a, v, i) => a + Math.abs(v) * (times[i + 1] - times[i]), 0); return { graph, q: `0–${T} s aralığında cismin aldığı toplam yol kaç m’dir?`, a: numOpts(dist, [Math.abs(d), d, s[s.length - 1][1]], 'm'), e: `Alınan yol her aralıktaki |Δx| değerlerinin toplamıdır: ${slopes.map((v, i) => Math.abs(v * (times[i + 1] - times[i]))).join(' + ')} = ${f(dist, 1)} m.` }; }
      const pickSeg = (pred) => slopes.findIndex(pred);
      if (ty === 'rest') { const k = pickSeg((v) => v === 0); return { graph, q: 'Cisim hangi zaman aralığında durgundur?', a: [segs[k], ...segs.filter((_, i) => i !== k)].slice(0, 4), e: `Konum değişmiyorsa (yatay doğru) cisim durgundur: ${segs[k]}.` }; }
      if (ty === 'fastest') { const k = pickSeg((v) => Math.abs(v) === mx); return { graph, q: 'Cismin hızının büyüklüğü hangi aralıkta en büyüktür?', a: [segs[k], ...segs.filter((_, i) => i !== k)].slice(0, 4), e: `Eğimin büyüklüğü en fazla olan aralık: ${segs[k]} (|v| = ${mx} m/s).` }; }
      const k = pickSeg((v) => v < 0); return { graph, q: 'Cisim hangi aralıkta (−) yönde hareket etmektedir?', a: [segs[k], ...segs.filter((_, i) => i !== k)].slice(0, 4), e: `Konum azalıyorsa (eğim negatif) cisim (−) yönde hareket eder: ${segs[k]}.` };
    }
    if (kind === 'v') {
      const s = []; let v = U.pick([0, 2, 4, -2]); s.push([0, v]); const acc = [];
      for (let i = 1; i < times.length; i++) { const dt = times[i] - times[i - 1]; let nv; do { nv = U.randInt(-4, 8); } while ((nv - v) % dt !== 0 && Math.random() < 0.85); acc.push((nv - v) / dt); v = nv; s.push([times[i], v]); }
      const vals = s.map((p) => p[1]); const vMin = Math.min(-2, Math.min(...vals) - 1), vMax = Math.max(4, Math.max(...vals) + 1);
      const graph = { series: s, tMax: T, vMin, vMax, yLabel: 'v (m/s)' };
      const types = ['acc', 'disp'];
      if (vals.some((x) => x < 0) && vals.some((x) => x > 0)) types.push('dist');
      const flat = acc.map((a, i) => a === 0 && s[i][1] !== 0); if (flat.filter(Boolean).length === 1) types.push('const');
      const slow = acc.map((a, i) => (Math.abs(s[i + 1][1]) < Math.abs(s[i][1])) && s[i][1] * s[i + 1][1] >= 0); if (slow.filter(Boolean).length === 1) types.push('slow');
      const ty = U.pick(types);
      if (ty === 'acc') { const k = U.randInt(0, acc.length - 1); const dv = s[k + 1][1] - s[k][1]; return { graph, q: `Hız–zaman grafiğine göre ${segs[k]} aralığında cismin ivmesi kaç m/s²’dir?`, a: numOpts(acc[k], [s[k + 1][1], dv, -acc[k], s[k + 1][1] / (times[k + 1] - times[k])], 'm/s²', 2), e: `Hız–zaman grafiğinin eğimi ivmeyi verir: a = Δv/Δt = ${f(dv, 1)} / ${times[k + 1] - times[k]} = ${f(acc[k], 2)} m/s².` }; }
      if (ty === 'disp') { const k = U.randInt(1, s.length - 1); const t1 = times[k]; const A = area(s, 0, t1), Aabs = area(s, 0, t1, true); return { graph, q: `0–${t1} s aralığında cismin yer değiştirmesi kaç m’dir?`, a: numOpts(A, [Aabs, s[k][1] * t1, -A, A * 2], 'm'), e: `Hız–zaman grafiğinin altındaki alan yer değiştirmeyi verir (eksenin altı negatif): Δx = ${f(A, 1)} m.` }; }
      if (ty === 'dist') { const A = area(s, 0, T), Aabs = area(s, 0, T, true); return { graph, q: `0–${T} s aralığında cismin aldığı toplam yol kaç m’dir?`, a: numOpts(Aabs, [A, Math.abs(A), Aabs * 2], 'm'), e: `Alınan yol için eksenin altındaki alanlar da pozitif alınır: ${f(Aabs, 1)} m. (Yer değiştirme ise ${f(A, 1)} m.)` }; }
      if (ty === 'const') { const k = flat.indexOf(true); return { graph, q: 'Cisim hangi aralıkta sabit hızlı hareket yapmaktadır?', a: [segs[k], ...segs.filter((_, i) => i !== k)].slice(0, 4), e: `Hız değişmiyorsa (yatay doğru, v ≠ 0) hareket sabit hızlıdır: ${segs[k]}.` }; }
      const k = slow.indexOf(true); return { graph, q: 'Cisim hangi aralıkta yavaşlamaktadır?', a: [segs[k], ...segs.filter((_, i) => i !== k)].slice(0, 4), e: `Hızın büyüklüğü azalıyorsa cisim yavaşlar: ${segs[k]}.` };
    }
    // a–t grafiği
    const bars = []; const as = [];
    for (let i = 1; i < times.length; i++) { const a = U.pick([-2, -1, 0, 1, 2, 3]); as.push(a); bars.push([times[i - 1], times[i], a]); }
    const graph = { bars, tMax: T, vMin: -3, vMax: 4, yLabel: 'a (m/s²)' };
    const k = U.randInt(1, times.length - 1), t1 = times[k];
    const dv = bars.slice(0, k).reduce((acc2, [a0, a1, a]) => acc2 + a * (a1 - a0), 0);
    if (Math.random() < 0.5) return { graph, q: `İvme–zaman grafiğine göre 0–${t1} s aralığında cismin hızındaki değişim kaç m/s’dir?`, a: numOpts(dv, [-dv, dv * 2, as[k - 1] * t1], 'm/s'), e: `İvme–zaman grafiğinin altındaki alan hız değişimini verir: Δv = ${f(dv, 1)} m/s.` };
    const v0 = U.pick([0, 2, 5]); return { graph, q: `Cismin t = 0 anındaki hızı ${v0} m/s’dir. t = ${t1} s anındaki hızı kaç m/s’dir?`, a: numOpts(v0 + dv, [dv, v0 - dv, v0 + dv * 2], 'm/s'), e: `v = v₀ + Δv = ${v0} + (${f(dv, 1)}) = ${f(v0 + dv, 1)} m/s. Δv, a–t grafiğinin altındaki alandır.` };
  }
  MQ.registerGame({
    id: 'graphquiz', title: 'Grafik Dedektifi', icon: '🔎', topic: 'Konum–zaman, hız–zaman ve ivme–zaman grafiklerini yorumlama',
    formula: 'x–t eğimi = hız &nbsp;·&nbsp; v–t eğimi = ivme &nbsp;·&nbsp; v–t alanı = yer değiştirme &nbsp;·&nbsp; a–t alanı = hız değişimi',
    howto: ['Grafiği incele, soruyu cevapla. <kbd>1</kbd>–<kbd>4</kbd> ya da tıklama.', 'Her soru rastgele üretilir; tekrar oynadıkça yeni grafikler gelir.', 'Hızlı ve doğru cevap = yüksek puan.'],
    levels: [
      { name: 'Konum–zaman', kinds: ['x'], time: 35, n: 8, brief: 'Sabit hızlı hareket: eğim, yer değiştirme ve alınan yol.' },
      { name: 'Hız–zaman', kinds: ['v'], time: 35, n: 8, brief: 'Sabit ivmeli hareket: eğim = ivme, alan = yer değiştirme.' },
      { name: 'Karma (x, v, a)', kinds: ['x', 'v', 'a', 'v'], time: 28, n: 10, brief: 'Üç grafik türü karışık. İvme–zaman grafiğinin alanı hız değişimidir.' },
    ],
    create(api) {
      const L = api.level; const qs = [];
      while (qs.length < L.n) { const q = genGraphQ(U.pick(L.kinds)); if (new Set(q.a).size === 4) qs.push(q); }
      const run = QuizRunner(api, qs, L.time);
      return {
        start: run.start, update: run.update,
        draw(g) {
          if (drawQuizFrame(g, run, 'Grafik Dedektifi', C.violet) == null) return;
          const q = run.q; graphBox(g, { x: 110, y: 110, w: 440, h: 330 }, q.graph);
          D.panel(g, 620, 90, 300, 390, { fill: 'rgba(17,26,32,.9)' });
          D.text(g, 'SORU', 640, 116, { size: 12, color: C.amber, font: 'mono' });
          D.para(g, q.q, 640, 150, 262, { size: 21, weight: 600, font: 'display' });
        },
      };
    },
  });
})();

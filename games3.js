/* İVMETROPOL — oyunlar 3: Kargo Bırak, Atış Ustası, Newton Kızağı, Viraj Ustası */
(function () {
  'use strict';
  const MQ = window.MQ, U = MQ.U, C = MQ.C, D = MQ.D, G = MQ.G;
  const f = (v, d = 2) => U.fmt(v, d);
  const sky = (g) => D.bg(g, 960, 540);
  const cloud = (g, x, y, s) => { g.fillStyle = 'rgba(255,255,255,.08)'; [[0, 0, 26], [24, -8, 22], [46, 2, 20], [20, 8, 24]].forEach(([a, b, r]) => { g.beginPath(); g.arc(x + a * s, y + b * s, r * s, 0, 7); g.fill(); }); };

  /* ================= KARGO BIRAK (serbest düşme / yatay atış) ================= */
  MQ.registerGame({
    id: 'drop', title: 'Kargo Bırak', icon: '📦', topic: 'Serbest düşme ve yatay atış',
    formula: 'Düşme süresi: <b>t = √(2h / g)</b> &nbsp;·&nbsp; Yatayda: <b>x = v · t</b> (kargo, uçağın hızını korur!)',
    howto: ['Kargoyu doğru anda bırakıp hedefe düşür. <kbd>Space</kbd> ya da “BIRAK” düğmesi.', 'Ekranda yükseklik, hızlar ve hedefe olan yatay uzaklık canlı yazar. Bırakma uzaklığını önceden hesapla!', 'Hava direnci yok, g = 10 m/s².'],
    levels: [
      { name: 'Helikopterden', mode: 1, brief: 'Helikopter havada asılı duruyor; kamyon altına doğru geliyor. Kargo düz aşağı düşer, kamyon ise ilerlemeye devam eder.' },
      { name: 'Uçaktan', mode: 2, brief: 'Uçak yatay hızla gidiyor. Bırakılan kargo da aynı yatay hızla ilerler (eylemsizlik).' },
      { name: 'Hareketli hedef', mode: 3, brief: 'Uçak ve kamyon aynı yönde ilerliyor. Aradaki yatay mesafe, bağıl hızla kapanır.' },
    ],
    create(api) {
      const L = api.level, R = MQ.Rounds(api, 5), gy = 470;
      let s = null, phase = 'fly', t = 0, pkg = null, clouds = [], result = null;
      function round() {
        R.begin(); phase = 'fly'; t = 0; pkg = null; result = null;
        const h = U.pick([20, 45, 80, 125, 180]), tf = Math.sqrt(2 * h / G), lead = U.rand(3.5, 6);
        let v = 0, u = 0, carrier0 = 0, target0 = 0, W;
        if (L.mode === 1) { u = U.pick([5, 8, 10, 12, 15]); target0 = 0; carrier0 = u * (tf + lead) + 20; W = carrier0 + 50; }
        else if (L.mode === 2) { v = U.pick([20, 25, 30, 40, 50]); carrier0 = 10; target0 = carrier0 + v * (tf + lead); W = target0 + 60; }
        else { v = U.pick([40, 50, 60]); u = U.pick([10, 15, 20, 30]); carrier0 = 10; target0 = carrier0 + (v - u) * (tf + lead); W = target0 + u * (tf + lead + 3) + 60; }
        const sc = Math.min(900 / W, 380 / h);
        s = { h, tf, v, u, carrier0, target0, W, sc, lead, ox: 30 };
        clouds = Array.from({ length: 6 }, () => ({ x: U.rand(0, 960), y: U.rand(30, 260), s: U.rand(0.6, 1.4) }));
        api.clearControls(); const row = api.row(); api.button('📦 BIRAK', drop, { host: row, primary: true, key: 'Space' });
      }
      const carrierX = () => s.carrier0 + s.v * t;
      // mod 1: helikopter carrier0'da sabit; kamyon (hedef) 0'dan başlayıp sağa gider
      const truckX = () => (L.mode === 1 ? s.carrier0 - (s.u * (s.tf + s.lead) + 20) + s.u * t : s.target0 + s.u * t);
      const PX = (x) => s.ox + x * s.sc, PY = (h) => gy - h * s.sc;
      function drop() { if (phase !== 'fly') return; phase = 'fall'; pkg = { x: carrierX(), y: s.h, vx: s.v, vy: 0, t0: t, trail: [], gapAtDrop: L.mode === 1 ? s.carrier0 - truckX() : truckX() - carrierX() }; api.sfx('launch'); }
      function land() {
        phase = 'done'; const err = Math.abs(pkg.x - truckX());
        const acc = U.clamp(1 - (err - 2.5) / 35, 0, 1); R.record(acc);
        if (acc > 0) api.grade(acc, PX(pkg.x), gy - 50); else api.miss(PX(pkg.x), gy - 50, 'Iska!');
        api.burst(PX(pkg.x), gy, C.amber, 24); api.sfx('clank'); if (err < 3) api.shake(6);
        const gap = L.mode === 1 ? s.u * s.tf : L.mode === 2 ? s.v * s.tf : (s.v - s.u) * s.tf;
        const dropGap = pkg.gapAtDrop;
        setTimeout(() => api.feedback({
          good: acc >= 0.8, title: err < 3 ? 'Tam hedefe! 🎯' : acc >= 0.8 ? 'Hedefte!' : acc > 0 ? 'Biraz kaçtı' : 'Hedefi kaçırdın',
          body: `Düşme süresi: t = √(2·${s.h}/10) = <b>${f(s.tf, 2)} s</b>.<br>` +
            (L.mode === 1 ? `Bu sürede kamyon ${s.u} · ${f(s.tf, 2)} = <b>${f(gap, 1)} m</b> yol alır → kamyon ${f(gap, 1)} m uzaktayken bırakmalıydın.` :
              L.mode === 2 ? `Kargo yatayda ${s.v} m/s ile gider: x = ${s.v} · ${f(s.tf, 2)} = <b>${f(gap, 1)} m</b> önceden bırakmalıydın.` :
                `Aradaki mesafe bağıl hızla kapanır: (${s.v} − ${s.u}) · ${f(s.tf, 2)} = <b>${f(gap, 1)} m</b> geride bırakmalıydın.`) +
            `<br>Sen ${f(dropGap, 1)} m’de bıraktın; kargo hedefin ${f(err, 1)} m ${pkg.x > truckX() ? 'önüne' : 'gerisine'} düştü.`,
          onNext: () => R.next(round),
        }), 600);
      }
      return {
        start: round,
        update(dt) {
          for (const c of clouds) { c.x -= 12 * dt * c.s; if (c.x < -80) c.x = 1000; }
          if (phase === 'done') return;
          t += dt;
          if (phase === 'fly') {
            const gapNow = L.mode === 1 ? s.carrier0 - truckX() : truckX() - carrierX();
            if (gapNow < -40) { phase = 'done'; R.record(0); api.miss(480, 200, 'Bırakmadın!'); api.feedback({ good: false, title: 'Fırsat kaçtı', body: `Kargo bırakılmadı. Doğru bırakma mesafesi ${f(L.mode === 1 ? s.u * s.tf : L.mode === 2 ? s.v * s.tf : (s.v - s.u) * s.tf, 1)} m idi.`, onNext: () => R.next(round) }); }
          } else if (phase === 'fall') {
            pkg.vy += G * dt; pkg.x += pkg.vx * dt; pkg.y -= pkg.vy * dt; pkg.trail.push([pkg.x, pkg.y]);
            if (pkg.y <= 0) { const over = -pkg.y / Math.max(0.1, pkg.vy); pkg.x -= pkg.vx * over; pkg.y = 0; land(); }
          }
        },
        draw(g) {
          sky(g); for (const c of clouds) cloud(g, c.x, c.y, c.s);
          g.fillStyle = '#2E3B33'; g.fillRect(0, gy, 960, 540 - gy); g.fillStyle = '#3B4A3E'; g.fillRect(0, gy, 960, 5);
          // mesafe işaretleri
          const step = s.W > 600 ? 100 : s.W > 250 ? 50 : 20;
          for (let x = 0; x <= s.W; x += step) { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(PX(x), gy + 5, 1, 8); D.text(g, `${x}`, PX(x), gy + 22, { size: 10, color: '#C9D3D9', align: 'center', font: 'mono' }); }
          // hedef / kamyon
          const tx = PX(truckX());
          if (L.mode === 2) { g.strokeStyle = C.red; g.lineWidth = 3; [16, 9, 3].forEach((r) => { g.beginPath(); g.ellipse(tx, gy + 2, r * 1.6, r * 0.5, 0, 0, 7); g.stroke(); }); }
          else { g.save(); g.translate(tx, gy); g.fillStyle = '#C0392B'; g.fillRect(-26, -22, 38, 18); g.fillStyle = '#7F8C8D'; g.fillRect(12, -18, 14, 14); g.fillStyle = '#111'; g.beginPath(); g.arc(-16, -3, 5, 0, 7); g.arc(18, -3, 5, 0, 7); g.fill(); g.strokeStyle = C.amber; g.lineWidth = 2; g.strokeRect(-24, -21, 34, 16); g.restore(); }
          // taşıyıcı
          const cx = PX(phase === 'fly' || L.mode === 1 ? carrierX() : carrierX()), cy = PY(s.h);
          g.save(); g.translate(cx, cy);
          if (L.mode === 1) { g.fillStyle = '#5B7C99'; D.rrect(g, -24, -12, 48, 22, 10); g.fill(); g.fillRect(20, -4, 30, 5); g.strokeStyle = '#ccd'; g.lineWidth = 3; const a = performance.now() / 30; g.beginPath(); g.moveTo(-34 * Math.cos(a), -16); g.lineTo(34 * Math.cos(a), -16); g.stroke(); g.fillRect(-1, -16, 2, 5); }
          else { g.fillStyle = '#D0D7DD'; g.beginPath(); g.moveTo(-34, -4); g.lineTo(30, -6); g.lineTo(40, 0); g.lineTo(30, 6); g.lineTo(-34, 4); g.closePath(); g.fill(); g.fillStyle = '#9AA6AE'; g.beginPath(); g.moveTo(-4, 0); g.lineTo(-18, 22); g.lineTo(-8, 22); g.lineTo(8, 0); g.fill(); g.beginPath(); g.moveTo(-30, -2); g.lineTo(-38, -16); g.lineTo(-30, -16); g.lineTo(-22, -2); g.fill(); }
          g.restore();
          g.setLineDash([4, 6]); g.strokeStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(cx, cy + 10); g.lineTo(cx, gy); g.stroke(); g.setLineDash([]);
          // kargo
          if (pkg) { g.fillStyle = 'rgba(242,163,58,.5)'; pkg.trail.forEach(([x, y], i) => { if (i % 3 === 0) g.fillRect(PX(x) - 1, PY(y) - 1, 3, 3); }); D.crate(g, PX(pkg.x) - 9, PY(pkg.y) - 9, 18, 18, '#B9853F'); }
          // bilgi
          const gap = L.mode === 1 ? s.carrier0 - truckX() : truckX() - (pkg ? pkg.x : carrierX());
          D.panel(g, 14, 12, 470, 58, { stroke: C.cyan });
          D.text(g, `Yükseklik h = ${s.h} m   ·   ${L.mode === 1 ? `Kamyon hızı u = ${s.u} m/s` : L.mode === 2 ? `Uçak hızı v = ${s.v} m/s` : `Uçak v = ${s.v} m/s · Kamyon u = ${s.u} m/s`}`, 28, 30, { size: 14, color: C.cyan, font: 'mono' });
          D.text(g, `${L.mode === 1 ? 'Kamyonun helikopter altına uzaklığı' : 'Hedefe yatay uzaklık'}: ${f(Math.max(-99, gap), 1)} m`, 28, 54, { size: 18, weight: 700, font: 'display', color: phase === 'fly' ? C.ink : C.dim });
        },
      };
    },
  });

  /* ================= ATIŞ USTASI (eğik atış) ================= */
  MQ.registerGame({
    id: 'cannon', title: 'Atış Ustası', icon: '🎯', topic: 'Yatay ve eğik atış (iki boyutta sabit ivmeli hareket)',
    formula: 'Yatay atış: t = √(2h/g), x = v₀·t &nbsp;·&nbsp; Eğik atış: <b>R = v₀²·sin2θ / g</b>, h<sub>max</sub> = (v₀·sinθ)² / 2g &nbsp;·&nbsp; sin37° = 0,6 · sin53° = 0,8',
    howto: ['Topun ilk hızını (v₀) ayarla ve ateşle (<kbd>Enter</kbd>).', 'Hedefe olan uzaklık ve atış açısı ekranda yazıyor. Hava direnci yok.', 'Her hedef için tek atış hakkın var. İsabete yakınlığa göre puan alırsın.'],
    levels: [
      { name: 'Uçurumdan yatay atış', mode: 1, brief: 'Top yatay atılır: düşeyde serbest düşme, yatayda sabit hız.' },
      { name: 'Eğik atış', mode: 2, brief: 'Top yerden belli bir açıyla atılır. Menzil formülünü kullan.' },
      { name: 'Tepe noktası', mode: 3, brief: 'Balonu yörüngenin TEPE noktasında vur: tepe yüksekliği balonun yüksekliğine eşit olmalı.' },
    ],
    create(api) {
      const L = api.level, R = MQ.Rounds(api, 5), gy = 470;
      let s = null, ball = null, phase = 'aim', pv = null, trails = [];
      function round() {
        R.begin(); phase = 'aim'; ball = null;
        if (L.mode === 1) { const h = U.pick([20, 45, 80]), tf = Math.sqrt(2 * h / G), v = U.randInt(6, 24); s = { h, th: 0, d: v * tf, vReq: v }; }
        else if (L.mode === 2) { const th = U.pick([30, 37, 45, 53, 60]), v = U.randInt(12, 30); const d = v * v * Math.sin(2 * th * Math.PI / 180) / G; s = { h: 0, th, d, vReq: v }; }
        else { const th = U.pick([37, 45, 53, 60]), H = U.pick([5, 10, 15, 20, 30]); const v = Math.sqrt(2 * G * H) / Math.sin(th * Math.PI / 180); s = { h: 0, th, H, d: v * v * Math.sin(2 * th * Math.PI / 180) / (2 * G), vReq: v }; }
        const maxX = (L.mode === 3 ? s.d * 1.6 : s.d * 1.25) + 12, maxY = Math.max(s.h + 10, L.mode === 3 ? s.H * 1.4 : s.vReq * s.vReq * Math.pow(Math.sin(s.th * Math.PI / 180), 2) / (2 * G) * 1.6 + 6);
        s.sc = Math.min(860 / maxX, 400 / maxY); s.ox = 60; trails = trails.slice(-2);
        api.clearControls();
        pv = api.param({ label: 'İlk hız v₀', min: 0, max: 60, step: 0.1, value: 15, unit: 'm/s' });
        api.dbg = { ans: s.vReq, p: pv };
        const row = api.row(); api.button('💥 Ateş!', fire, { host: row, primary: true, key: 'Enter' });
      }
      const PX = (x) => s.ox + x * s.sc, PY = (y) => gy - y * s.sc;
      function fire() {
        if (phase !== 'aim') return; phase = 'fly'; const v = pv.value, a = s.th * Math.PI / 180;
        ball = { x: 0, y: s.h, vx: v * Math.cos(a), vy: v * Math.sin(a), trail: [], best: 1e9, v }; api.sfx('launch'); api.shake(4);
      }
      function done() {
        phase = 'done'; let acc, err;
        if (L.mode === 3) { err = ball.best; acc = U.clamp(1 - (err - 1.2) / (0.25 * s.H + 2), 0, 1); }
        else { err = Math.abs(ball.x - s.d); acc = U.clamp(1 - (err - 0.03 * s.d) / (0.2 * s.d), 0, 1); }
        R.record(acc); const hx = L.mode === 3 ? PX(s.d) : PX(ball.x), hy = L.mode === 3 ? PY(s.H) : gy - 40;
        if (acc > 0) { api.grade(acc, hx, hy - 30); api.burst(hx, hy, acc > 0.8 ? C.green : C.amber, 30); } else api.miss(hx, hy - 30, 'Iska!');
        api.sfx('boom'); trails.push(ball.trail);
        const sin = Math.sin(s.th * Math.PI / 180), sin2 = Math.sin(2 * s.th * Math.PI / 180);
        const body = L.mode === 1 ? `t = √(2·${s.h}/10) = ${f(Math.sqrt(2 * s.h / G), 2)} s → v₀ = x / t = ${f(s.d, 1)} / ${f(Math.sqrt(2 * s.h / G), 2)} = <b>${f(s.vReq, 2)} m/s</b>.`
          : L.mode === 2 ? `R = v₀²·sin2θ/g → v₀ = √(R·g / sin${2 * s.th}°) = √(${f(s.d, 1)}·10 / ${f(sin2, 3)}) = <b>${f(s.vReq, 2)} m/s</b>.`
            : `h<sub>max</sub> = (v₀·sinθ)²/2g → v₀ = √(2·g·h) / sinθ = √(2·10·${s.H}) / ${f(sin, 3)} = <b>${f(s.vReq, 2)} m/s</b>.`;
        setTimeout(() => api.feedback({ good: acc >= 0.8, title: acc >= 0.97 ? 'Tam isabet! 💥' : acc >= 0.8 ? 'Vurdun!' : acc > 0 ? 'Sıyırdı' : 'Iska', body: body + `<br>Senin atışın: v₀ = ${f(ball.v, 1)} m/s ${L.mode === 3 ? `(balona en yakın geçiş ${f(err, 1)} m)` : `(düştüğü yer ${f(ball.x, 1)} m, hedef ${f(s.d, 1)} m)`}.`, onNext: () => R.next(round) }), 500);
      }
      return {
        start: round,
        update(dt) {
          if (phase !== 'fly') return;
          for (let i = 0; i < 6; i++) {
            const st = dt * 1.4 / 6; ball.vy -= G * st; ball.x += ball.vx * st; ball.y += ball.vy * st; ball.trail.push([ball.x, ball.y]);
            if (L.mode === 3) { const dd = Math.hypot(ball.x - s.d, ball.y - s.H); ball.best = Math.min(ball.best, dd); if (dd < 1.2) { done(); return; } }
            if (ball.y <= 0 && ball.vy < 0) { ball.y = 0; done(); return; }
            if (ball.x * s.sc > 960) { done(); return; }
          }
        },
        draw(g) {
          sky(g); D.stars(g, 960, 300, 40, 9);
          g.fillStyle = '#2E3B33'; g.fillRect(0, gy, 960, 540 - gy);
          if (s.h > 0) { g.fillStyle = '#4A4037'; g.fillRect(0, PY(s.h), s.ox + 8, gy - PY(s.h)); D.text(g, `h = ${s.h} m`, 8, PY(s.h) + 18, { size: 12, color: C.ink, font: 'mono' }); }
          // ölçek
          const step = s.d > 120 ? 20 : s.d > 50 ? 10 : 5;
          for (let x = 0; x * s.sc < 900; x += step) { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(PX(x), gy, 1, 8); D.text(g, `${x}`, PX(x), gy + 20, { size: 10, color: '#C9D3D9', align: 'center', font: 'mono' }); }
          // hedef
          if (L.mode === 3) { const bx = PX(s.d), by = PY(s.H); g.strokeStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(bx, by + 18); g.lineTo(bx, gy); g.stroke(); g.fillStyle = C.pink; g.beginPath(); g.ellipse(bx, by, 13, 16, 0, 0, 7); g.fill(); D.text(g, `${s.H} m`, bx + 20, by, { size: 13, color: C.pink, font: 'mono' }); }
          else { const tx = PX(s.d); g.fillStyle = C.red; g.fillRect(tx - 2, gy - 40, 4, 40); g.beginPath(); g.moveTo(tx + 2, gy - 40); g.lineTo(tx + 26, gy - 32); g.lineTo(tx + 2, gy - 24); g.fill(); g.strokeStyle = C.amber; g.lineWidth = 2; g.beginPath(); g.ellipse(tx, gy + 2, 0.03 * s.d * s.sc + 6, 4, 0, 0, 7); g.stroke(); }
          // izler
          trails.forEach((tr, k) => { g.fillStyle = `rgba(158,173,182,${0.15 + k * 0.1})`; tr.forEach(([x, y], i) => { if (i % 4 === 0) g.fillRect(PX(x) - 1, PY(y) - 1, 2, 2); }); });
          if (ball) { g.fillStyle = 'rgba(242,163,58,.7)'; ball.trail.forEach(([x, y], i) => { if (i % 3 === 0) g.fillRect(PX(x) - 1.5, PY(y) - 1.5, 3, 3); }); g.fillStyle = '#ddd'; g.beginPath(); g.arc(PX(ball.x), PY(ball.y), 6, 0, 7); g.fill(); }
          // top
          const a = s.th * Math.PI / 180; g.save(); g.translate(s.ox, PY(s.h)); g.rotate(-a); g.fillStyle = '#5B6B76'; D.rrect(g, -6, -9, 44, 18, 6); g.fill(); g.restore();
          g.fillStyle = '#3A4650'; g.beginPath(); g.arc(s.ox, PY(s.h), 13, 0, 7); g.fill();
          if (s.th) { g.strokeStyle = C.amber; g.lineWidth = 1.5; g.beginPath(); g.arc(s.ox, PY(s.h), 40, -a, 0); g.stroke(); D.text(g, `${s.th}°`, s.ox + 46, PY(s.h) - 10, { size: 13, color: C.amber, font: 'mono' }); }
          D.panel(g, 520, 12, 426, 56, { stroke: C.amber });
          D.text(g, 'GÖREV', 536, 28, { size: 11, color: C.amber, font: 'mono' });
          D.text(g, L.mode === 1 ? `Yatay atış · hedef ${f(s.d, 1)} m ileride` : L.mode === 2 ? `θ = ${s.th}° · hedef ${f(s.d, 1)} m ileride` : `θ = ${s.th}° · balonu ${s.H} m yükseklikte tepe noktasında vur`, 536, 50, { size: 17, weight: 700, font: 'display', max: 400 });
        },
      };
    },
  });

  /* ================= NEWTON KIZAĞI (sürtünme) ================= */
  const SURF = [
    { n: 'Buz', mu: 0.05, ms: 0.1, c: '#9FD7F0' }, { n: 'Cilalı tahta', mu: 0.2, ms: 0.3, c: '#B98A55' },
    { n: 'Beton', mu: 0.4, ms: 0.6, c: '#8C8F91' }, { n: 'Kauçuk', mu: 0.8, ms: 1.0, c: '#3D3F44' },
  ];
  MQ.registerGame({
    id: 'sled', title: 'Newton Kızağı', icon: '🥌', topic: 'Newton yasaları, statik ve kinetik sürtünme',
    formula: 'Kinetik sürtünme: <b>f<sub>k</sub> = μ<sub>k</sub>·m·g</b> → yavaşlama a = μ<sub>k</sub>·g &nbsp;·&nbsp; Durma yolu: v₀² = 2·a·d &nbsp;·&nbsp; Harekete geçmek için F > μ<sub>s</sub>·m·g',
    howto: ['Kızağı (sandığı) hedef halkanın tam ortasında durdur.', 'Değeri ayarla ve <kbd>Enter</kbd> ile fırlat.', 'Yüzeyin sürtünme katsayısına dikkat et. Kütle her zaman önemli mi? Düşün!'],
    levels: [
      { name: 'Fırlatma hızı', mode: 1, brief: 'Kızağa bir ilk hız veriyorsun; sonra yalnızca kinetik sürtünme yavaşlatır.' },
      { name: 'İtme kuvveti', mode: 2, brief: 'Duran sandığı ilk 2 m boyunca sabit kuvvetle itiyorsun. Önce statik sürtünmeyi yenmen gerek!' },
      { name: 'İki yüzey', mode: 3, brief: 'Pist iki farklı yüzeyden oluşuyor. Sürtünmenin iki bölümdeki işini topla.' },
    ],
    create(api) {
      const L = api.level, R = MQ.Rounds(api, 5), LANE = 30, gy = 380, ox = 50, sc = 860 / (LANE + 1);
      let s = null, box = null, phase = 'set', pr = null;
      const PX = (x) => ox + x * sc;
      function muAt(x) { return s.split != null && x > s.split ? s.s2.mu : s.s1.mu; }
      function round() {
        R.begin(); phase = 'set'; box = null;
        const m = U.pick([2, 5, 10, 20, 50]);
        if (L.mode === 1) { const s1 = U.pick(SURF); let d, v; do { d = U.randInt(4, 26); v = Math.sqrt(2 * s1.mu * G * d); } while (v > 19); s = { m, s1, d, ans: v }; }
        else if (L.mode === 2) { const s1 = U.pick(SURF.slice(0, 3)); const Lp = 2; const d = U.randInt(5, 26); const F = s1.mu * m * G * d / Lp; s = { m, s1, d, Lp, ans: F, Fs: s1.ms * m * G }; if (F > 4000) return round2(); }
        else { const [s1, s2] = U.shuffle(SURF).slice(0, 2); const split = U.randInt(6, 14); let d, v; do { d = U.randInt(split + 3, 27); v = Math.sqrt(2 * G * (s1.mu * split + s2.mu * (d - split))); } while (v > 19); s = { m, s1, s2, split, d, ans: v }; }
        api.clearControls();
        pr = L.mode === 2 ? api.param({ label: 'İtme kuvveti F (ilk 2 m)', min: 0, max: 4000, step: 1, value: 50, unit: 'N' }) : api.param({ label: 'Fırlatma hızı v₀', min: 0, max: 20, step: 0.01, value: 5, unit: 'm/s' });
        api.dbg = { ans: s.ans, p: pr };
        const row = api.row(); api.button('▶ Fırlat', go, { host: row, primary: true, key: 'Enter' });
      }
      function round2() { R.i--; return round(); }
      function go() {
        if (phase !== 'set') return; phase = 'run'; const val = pr.value;
        if (L.mode === 2) {
          if (val <= s.Fs) { phase = 'stuck'; box = { x: 0, v: 0, push: true, stuckT: 0 }; api.sfx('clank'); return; }
          box = { x: 0, v: 0, push: true, F: val };
        } else box = { x: 0, v: val, push: false };
        api.sfx('launch');
      }
      function stop() {
        phase = 'done'; const e = Math.abs(box.x - s.d), acc = U.clamp(1 - (e - 0.2) / (0.22 * s.d + 0.8), 0, 1);
        R.record(acc); if (acc > 0) api.grade(acc, PX(box.x), gy - 80); else api.miss(PX(box.x), gy - 80, 'Uzak!');
        const g10 = G;
        const body = L.mode === 1 ? `a = μ·g = ${f(s.s1.mu, 2)}·10 = ${f(s.s1.mu * g10, 1)} m/s² → v₀ = √(2·a·d) = √(2·${f(s.s1.mu * g10, 1)}·${s.d}) = <b>${f(s.ans, 2)} m/s</b>. Kütle (${s.m} kg) sonucu etkilemez!`
          : L.mode === 2 ? `İş–enerji: F·${s.Lp} = μ·m·g·d → F = ${f(s.s1.mu, 2)}·${s.m}·10·${s.d} / ${s.Lp} = <b>${f(s.ans, 0)} N</b>. (Harekete başlamak için F > μ<sub>s</sub>·m·g = ${f(s.Fs, 0)} N olmalıydı.)`
            : `½·v₀² = g·(μ₁·${s.split} + μ₂·${s.d - s.split}) → v₀ = √(2·10·(${f(s.s1.mu, 2)}·${s.split} + ${f(s.s2.mu, 2)}·${s.d - s.split})) = <b>${f(s.ans, 2)} m/s</b>.`;
        setTimeout(() => api.feedback({ good: acc >= 0.8, title: e < 0.3 ? 'Merkezde! 🥌' : acc >= 0.8 ? 'Halkada!' : acc > 0 ? 'Yakın' : 'Halkanın dışında', body: body + `<br>Kızak ${f(box.x, 2)} m’de durdu (hedef ${s.d} m).`, onNext: () => R.next(round) }), 400);
      }
      return {
        start: round,
        update(dt) {
          if (phase === 'stuck') { box.stuckT += dt; if (box.stuckT > 1.2) { phase = 'done'; R.record(0); api.miss(PX(0) + 40, gy - 80, 'Kıpırdamadı!'); api.feedback({ good: false, title: 'Statik sürtünme yenilemedi', body: `Sandığı harekete geçirmek için F > μ<sub>s</sub>·m·g = ${f(s.s1.ms, 2)}·${s.m}·10 = <b>${f(s.Fs, 0)} N</b> gerekir. Gerekli kuvvet: ${f(s.ans, 0)} N.`, onNext: () => R.next(round) }); } return; }
          if (phase !== 'run') return;
          for (let i = 0; i < 8; i++) {
            const st = dt / 8; const mu = muAt(box.x);
            let a = -mu * G; if (box.push) { a += box.F / s.m; if (box.x >= s.Lp) box.push = false; }
            box.v += a * st; if (box.v <= 0 && !box.push) { box.v = 0; stop(); return; }
            box.x += box.v * st; if (box.x > LANE + 0.5) { box.x = LANE + 0.5; stop(); return; }
          }
        },
        draw(g) {
          D.bg(g, 960, 540, '#101B26', '#06090C'); D.stars(g, 960, 260, 50, 2);
          // pist
          const drawSurf = (x0, x1, sf) => { g.fillStyle = sf.c; g.fillRect(PX(x0), gy, PX(x1) - PX(x0), 26); D.text(g, `${sf.n} · μk = ${f(sf.mu, 2)}${L.mode === 2 ? ` · μs = ${f(sf.ms, 2)}` : ''}`, (PX(x0) + PX(x1)) / 2, gy + 48, { size: 14, align: 'center', color: C.ink, font: 'mono' }); };
          if (s.split != null) { drawSurf(0, s.split, s.s1); drawSurf(s.split, LANE + 1, s.s2); } else drawSurf(0, LANE + 1, s.s1);
          if (L.mode === 2) { g.fillStyle = 'rgba(242,163,58,.25)'; g.fillRect(PX(0), gy - 70, PX(s.Lp) - PX(0), 70); D.text(g, 'itme bölgesi (2 m)', PX(1), gy - 80, { size: 11, align: 'center', color: C.amber, font: 'mono' }); }
          for (let x = 0; x <= LANE; x += 2) { g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(PX(x), gy + 26, 1, 6); D.text(g, String(x), PX(x), gy + 74, { size: 10, align: 'center', color: C.dim, font: 'mono' }); }
          // halka
          const tx = PX(s.d); [[1.4, '#2563A8'], [0.9, '#E6EBEE'], [0.4, C.red]].forEach(([r, c]) => { g.fillStyle = c; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(tx, gy + 4, r * sc, 7, 0, 0, 7); g.fill(); }); g.globalAlpha = 1;
          D.text(g, `hedef ${s.d} m`, tx, gy - 104, { size: 13, align: 'center', color: C.amber, font: 'mono' }); g.fillStyle = C.amber; g.fillRect(tx - 1, gy - 92, 2, 90);
          // sandık
          const bx = PX(box ? box.x : 0); const sh = phase === 'stuck' ? Math.sin(performance.now() / 30) * 2 : 0;
          D.crate(g, bx - 22 + sh, gy - 44, 44, 44, '#8A6A3E', `${s.m}kg`);
          if (box && box.v > 0) D.arrow(g, bx + 24, gy - 22, bx + 24 + Math.min(120, box.v * 8), gy - 22, C.cyan, 3, 10);
          if (box && box.v > 0) D.arrow(g, bx - 24, gy - 6, bx - 24 - 40, gy - 6, C.red, 3, 10);
          if (box && box.push && box.F) D.arrow(g, bx - 90, gy - 30, bx - 26, gy - 30, C.amber, 4, 12);
          D.readout(g, 20, 16, 'HIZ', `${f(box ? box.v : 0, 2)} m/s`, C.cyan, 130);
          D.panel(g, 520, 12, 426, 56, { stroke: C.amber }); D.text(g, 'GÖREV', 536, 28, { size: 11, color: C.amber, font: 'mono' });
          D.text(g, `${s.m} kg’lık sandığı ${s.d} m’de durdur`, 536, 50, { size: 18, weight: 700, font: 'display' });
          D.text(g, 'mavi ok: hız · kırmızı ok: sürtünme', 170, 38, { size: 12, color: C.dim, font: 'mono' });
        },
      };
    },
  });

  /* ================= VİRAJ USTASI (çembersel hareket) ================= */
  const ROADS = [{ n: 'Kuru asfalt', mu: 0.8, c: '#3A3F44' }, { n: 'Islak asfalt', mu: 0.5, c: '#2D3A44' }, { n: 'Karlı yol', mu: 0.3, c: '#9AA9B3' }, { n: 'Buzlu yol', mu: 0.1, c: '#A8D8EA' }];
  MQ.registerGame({
    id: 'curve', title: 'Viraj Ustası', icon: '🏁', topic: 'Düzgün çembersel hareket ve merkezcil kuvvet',
    formula: 'Merkezcil kuvvet: <b>F = m·v²/r</b> &nbsp;·&nbsp; Sürtünme sağlayabildiği sürece: μ·m·g ≥ m·v²/r → <b>v<sub>max</sub> = √(μ·g·r)</b> &nbsp;·&nbsp; 1 m/s = 3,6 km/h',
    howto: ['Virajı savrulmadan alabileceğin EN YÜKSEK hızı seç.', 'Hız sınırın altında ne kadar yakınsan o kadar çok puan. Sınırı aşarsan savrulursun: tur puanı sıfır!', '<kbd>Enter</kbd> ile gaza bas.'],
    levels: [
      { name: 'Sürtünme sınırı', mode: 1, brief: 'Merkezcil kuvveti yalnızca tekerlek–yol sürtünmesi sağlıyor.' },
      { name: 'km/h ile', mode: 2, brief: 'Gösterge km/h cinsinden. Hesabı m/s ile yap, sonra 3,6 ile çarp.' },
      { name: 'Lastik sınırı', mode: 3, brief: 'Lastiklerin sağlayabileceği en büyük yanal kuvvet verilmiş: F = m·v²/r.' },
    ],
    create(api) {
      const L = api.level, R = MQ.Rounds(api, 5); const cx = 600, cy = 300, RP = 190;
      let s = null, phase = 'set', pr = null, car = null, skid = [];
      function round() {
        R.begin(); phase = 'set'; car = null; skid = [];
        const r = U.pick([20, 30, 45, 50, 80, 100, 125]), m = U.pick([800, 1000, 1200, 1500]);
        if (L.mode === 3) { const a = U.pick([4, 5, 6, 8]); s = { r, m, F: a * m, vmax: Math.sqrt(a * r), road: ROADS[0] }; }
        else { const road = U.pick(ROADS); s = { r, m, road, vmax: Math.sqrt(road.mu * G * r) }; }
        api.clearControls();
        pr = L.mode === 2 ? api.param({ label: 'Viraj giriş hızı', min: 0, max: 200, step: 1, value: 40, unit: 'km/h' }) : api.param({ label: 'Viraj giriş hızı', min: 0, max: 60, step: 0.1, value: 10, unit: 'm/s' });
        api.dbg = { ans: L.mode === 2 ? Math.floor(s.vmax * 3.6) : Math.floor(s.vmax * 10) / 10, p: pr };
        const row = api.row(); api.button('🏎️ Gaza bas', go, { host: row, primary: true, key: 'Enter' });
      }
      function go() {
        if (phase !== 'set') return; phase = 'run';
        const v = L.mode === 2 ? pr.value / 3.6 : pr.value; const ok = v <= s.vmax * 1.005;
        car = { v, ok, t: 0, x: cx - RP, y: 560, ang: -Math.PI / 2, mode: 'straight', th: Math.PI, crashed: false };
        api.sfx('launch');
      }
      function end() {
        phase = 'done'; const ratio = car.v / s.vmax; const acc = car.ok ? Math.pow(Math.min(1, ratio), 1.5) : 0;
        R.record(acc); if (car.ok) api.grade(acc, cx, cy); else api.miss(car.x, car.y - 30, 'Savruldun!');
        const vk = s.vmax * 3.6;
        const body = (L.mode === 3 ? `a<sub>max</sub> = F/m = ${f(s.F, 0)} / ${f(s.m, 0)} = ${f(s.F / s.m, 1)} m/s² → v<sub>max</sub> = √(a·r) = √(${f(s.F / s.m, 1)}·${s.r})`
          : `v<sub>max</sub> = √(μ·g·r) = √(${f(s.road.mu, 1)}·10·${s.r})`) + ` = <b>${f(s.vmax, 2)} m/s</b>${L.mode === 2 ? ` = <b>${f(vk, 0)} km/h</b>` : ''}.<br>` +
          `Senin hızın: ${L.mode === 2 ? f(car.v * 3.6, 0) + ' km/h' : f(car.v, 1) + ' m/s'} (sınırın %${f(ratio * 100, 0)}’i).${L.mode !== 3 ? ' Aracın kütlesi sonucu etkilemez: m her iki tarafta sadeleşir.' : ''}`;
        setTimeout(() => api.feedback({ good: acc >= 0.8, title: !car.ok ? 'Savruldun! 💥' : acc >= 0.9 ? 'Pilot gibi!' : acc >= 0.7 ? 'Güvenli ama yavaş' : 'Çok temkinli', body, onNext: () => R.next(round) }), 500);
      }
      return {
        start: round,
        update(dt) {
          if (phase !== 'run') return;
          const pxs = 90 + Math.min(car.v, 40) * 6; car.t += dt;
          if (car.mode === 'straight') { car.y -= pxs * dt; if (car.y <= cy) { car.y = cy; car.mode = car.ok ? 'arc' : 'slide'; car.slideV = { x: 0, y: -pxs }; api.sfx(car.ok ? 'tick' : 'miss'); } }
          else if (car.mode === 'arc') { car.th -= (pxs / RP) * dt; car.x = cx + RP * Math.cos(car.th); car.y = cy - RP * Math.sin(car.th); car.ang = Math.PI / 2 - car.th; if (car.th <= 0) { car.mode = 'exit'; } }
          else if (car.mode === 'exit') { car.y += pxs * dt; car.ang = Math.PI / 2; if (car.y > 600) end(); }
          else if (car.mode === 'slide') {
            // savrulma: teğet yönde devam eder (merkezcil kuvvet yetersiz)
            car.th = Math.max(car.th - (pxs / RP) * dt * 0.35, 0); const dirx = 0.35, diry = -1; car.x += dirx * pxs * dt * 0.2 - 0; car.y += diry * pxs * dt; car.ang += dt * 6;
            skid.push([car.x, car.y]); if ((Math.hypot(car.x - cx, car.y - cy) > RP + 44 || car.y < 30) && !car.crashed) { car.crashed = true; api.sfx('boom'); api.shake(14); api.burst(car.x, car.y, C.amber, 40); setTimeout(end, 400); }
          }
        },
        draw(g) {
          D.bg(g, 960, 540, '#16241A', '#0B140E');
          // yol
          g.save(); g.strokeStyle = s.road.c; g.lineWidth = 64; g.beginPath(); g.moveTo(cx - RP, 560); g.lineTo(cx - RP, cy); g.arc(cx, cy, RP, Math.PI, 0); g.lineTo(cx + RP, 560); g.stroke();
          g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; g.setLineDash([18, 14]); g.beginPath(); g.moveTo(cx - RP, 560); g.lineTo(cx - RP, cy); g.arc(cx, cy, RP, Math.PI, 0); g.lineTo(cx + RP, 560); g.stroke(); g.restore();
          g.strokeStyle = C.red; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, RP + 50, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
          // yarıçap
          g.setLineDash([4, 6]); g.strokeStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + RP * Math.cos(-2.3), cy + RP * Math.sin(-2.3)); g.stroke(); g.setLineDash([]);
          D.text(g, `r = ${s.r} m`, cx - 40, cy - 40, { size: 15, color: C.ink, font: 'mono' }); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx, cy, 3, 0, 7); g.fill();
          g.strokeStyle = 'rgba(242,163,58,.5)'; g.lineWidth = 3; skid.forEach(([x, y], i) => { if (i % 2 === 0) { g.fillStyle = 'rgba(20,20,20,.6)'; g.fillRect(x - 10, y, 4, 4); g.fillRect(x + 6, y, 4, 4); } });
          // araç
          const c = car || { x: cx - RP, y: 500, ang: -Math.PI / 2 };
          g.save(); g.translate(c.x, c.y); g.rotate(c.ang + Math.PI / 2); g.fillStyle = C.amber; D.rrect(g, -12, -22, 24, 44, 6); g.fill(); g.fillStyle = '#223'; g.fillRect(-9, -12, 18, 10); g.restore();
          if (car && car.mode === 'arc') { const ix = cx - car.x, iy = cy - car.y, n = Math.hypot(ix, iy); D.arrow(g, car.x, car.y, car.x + ix / n * 60, car.y + iy / n * 60, C.green, 3, 10); D.text(g, 'F merkezcil', car.x + ix / n * 70, car.y + iy / n * 70, { size: 11, color: C.green, font: 'mono' }); }
          D.panel(g, 16, 16, 340, L.mode === 3 ? 112 : 92, { stroke: C.cyan });
          D.text(g, 'VİRAJ BİLGİSİ', 32, 36, { size: 11, color: C.cyan, font: 'mono' });
          D.text(g, L.mode === 3 ? `Araç m = ${f(s.m, 0)} kg` : `${s.road.n} · μ = ${f(s.road.mu, 1)}`, 32, 62, { size: 19, weight: 700, font: 'display' });
          D.text(g, L.mode === 3 ? `Lastik sınırı F = ${f(s.F, 0)} N` : `Araç kütlesi: ${f(s.m, 0)} kg`, 32, 88, { size: 15, color: C.dim, font: 'mono' });
          if (L.mode === 3) D.text(g, `Yarıçap r = ${s.r} m`, 32, 110, { size: 15, color: C.dim, font: 'mono' });
          if (car) D.readout(g, 16, 440, 'HIZ', L.mode === 2 ? `${f(car.v * 3.6, 0)} km/h` : `${f(car.v, 1)} m/s`, car.ok ? C.green : C.red, 150);
        },
      };
    },
  });
})();

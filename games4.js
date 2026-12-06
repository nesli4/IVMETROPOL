/* İVMETROPOL — oyunlar 4: Tork Dengesi, Kenetlenme, Buz Patencisi, Yay Fırlatıcı */
(function () {
  'use strict';
  const MQ = window.MQ, U = MQ.U, C = MQ.C, D = MQ.D, G = MQ.G;
  const f = (v, d = 2) => U.fmt(v, d);

  /* ================= TORK DENGESİ ================= */
  MQ.registerGame({
    id: 'seesaw', title: 'Tork Dengesi', icon: '⚖️', topic: 'Tork, denge ve kütle merkezi',
    formula: 'Tork: <b>τ = F · d</b> (d: kuvvetin dönme eksenine dik uzaklığı) &nbsp;·&nbsp; Dönme dengesi: <b>Στ = 0</b> → saat yönündeki torklar = saat yönünün tersindeki torklar',
    howto: ['Mavi ağırlıkları tahtadaki çivilere yerleştirerek kolu dengele. Ağırlığa tıkla, sonra çiviye tıkla (ya da sürükle).', 'Yerleştirdiğin ağırlığa tekrar tıklarsan tepsiye döner. Kırmızı ağırlıklar sabittir.', '“Dengeyi Test Et” ile dene: 3 test hakkın var, ilk testte dengelersen tam puan.'],
    levels: [
      { name: 'Tek ağırlık', mode: 1, brief: 'Bir sabit ağırlık var, sen bir ağırlık yerleştiriyorsun. Destek tam ortada.' },
      { name: 'Çoklu ağırlık', mode: 2, brief: 'Birden çok ağırlık. Tepsideki her ağırlığı kullanmak zorunda değilsin.' },
      { name: 'Ağır tahta', mode: 3, brief: 'Destek ortada değil ve tahtanın kendi ağırlığı var: ağırlığı tahtanın ortasından (kütle merkezinden) etki eder.' },
    ],
    create(api) {
      const L = api.level, R = MQ.Rounds(api, 5), SC = 72, CX = 480, PY = 300;
      let p = 0, Wp = 0, fixed = [], inv = [], tests = 0, ang = 0, angT = 0, picked = null, drag = null, phase = 'place', sol = null;
      const pegX = (x) => CX + x * SC;
      const torque = () => fixed.concat(inv.filter((w) => w.x != null)).reduce((s, w) => s + w.w * (w.x - p), 0) + Wp * (0 - p);
      function gen() {
        for (let k = 0; k < 2000; k++) {
          p = L.mode === 3 ? U.pick([-2, -1, 1, 2]) : 0; Wp = L.mode === 3 ? U.pick([20, 40, 60, 80]) : 0;
          const pegs = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].filter((x) => x !== p);
          const nSol = L.mode === 2 ? 2 : 1, nFix = L.mode === 2 ? 2 : 1;
          const ps = U.shuffle(pegs); const solW = Array.from({ length: nSol }, () => U.pick([10, 20, 30, 40, 50]));
          const solPos = ps.slice(0, nSol), fixPos = ps.slice(nSol, nSol + nFix);
          let need = -(solW.reduce((s, w, i) => s + w * (solPos[i] - p), 0) + Wp * (0 - p));
          const fw = []; for (let i = 0; i < nFix - 1; i++) { const w = U.pick([10, 20, 30, 40]); fw.push(w); need -= w * (fixPos[i] - p); }
          const lastArm = fixPos[nFix - 1] - p; const wl = need / lastArm;
          if (!(wl >= 10 && wl <= 120 && Number.isInteger(wl / 5))) continue;
          fw.push(wl);
          fixed = fw.map((w, i) => ({ w, x: fixPos[i] }));
          inv = solW.map((w) => ({ w, x: null, sx: 0, sy: 0 }));
          if (L.mode === 2) inv.push({ w: U.pick([15, 25, 35]), x: null });
          inv = U.shuffle(inv); sol = solPos.map((x, i) => `${solW[i]} N → ${x > 0 ? 'sağ' : 'sol'} ${Math.abs(x)} m çivisi`);
          return;
        }
      }
      function trayPos(i) { return { x: 300 + i * 120, y: 470 }; }
      function round() {
        R.begin(); gen(); tests = 0; ang = 0; angT = 0; picked = null; phase = 'place';
        api.clearControls(); const row = api.row();
        api.button('Tepsiye Topla', () => { if (phase === 'place') inv.forEach((w) => (w.x = null)); }, { host: row });
        api.button('⚖️ Dengeyi Test Et', test, { host: row, primary: true, key: 'Enter' });
      }
      function occupied(x) { return fixed.some((w) => w.x === x) || inv.some((w) => w.x === x); }
      function test() {
        if (phase !== 'place' || !inv.some((w) => w.x != null)) return;
        tests++; const t = torque();
        if (t === 0) { phase = 'ok'; angT = 0; const acc = [1, 0.6, 0.3][tests - 1]; R.record(acc); api.grade(acc, CX, PY - 120); api.feedback({ good: true, title: 'Denge sağlandı! ⚖️', body: torqueText() + (tests > 1 ? `<br>${tests}. testte buldun.` : ''), onNext: () => R.next(round) }); }
        else {
          angT = U.clamp(t / 25, -1, 1) * 0.2; api.miss(CX, PY - 120, t > 0 ? 'Sağa yattı' : 'Sola yattı');
          if (tests >= 3) { phase = 'fail'; R.record(0); setTimeout(() => api.feedback({ good: false, title: 'Denge kurulamadı', body: torqueText() + `<br>Bir çözüm: ${sol.join(', ')}.`, onNext: () => R.next(round) }), 700); }
          else setTimeout(() => { if (phase === 'place') angT = 0; }, 1300);
        }
      }
      function torqueText() {
        const parts = fixed.concat(inv.filter((w) => w.x != null)).map((w) => `${w.w}·(${f(w.x - p, 0)})`);
        if (Wp) parts.push(`${Wp}·(${f(-p, 0)}) [tahta]`);
        return `Destek noktasına göre torklar (sağ +, sol −):<br><span class="mono">Στ = ${parts.join(' + ')} = <b>${f(torque(), 0)} N·m</b></span>`;
      }
      function hitInv(pt) { return inv.findIndex((w, i) => { const pos = w.x != null ? { x: pegX(w.x), y: PY - 26 } : trayPos(i); return Math.abs(pt.x - pos.x) < 30 && Math.abs(pt.y - pos.y) < 30; }); }
      function nearestPeg(pt) { let best = null, bd = 40; for (let x = -5; x <= 5; x++) { if (x === p) continue; const d = Math.hypot(pt.x - pegX(x), pt.y - (PY - 10)); if (d < bd) { bd = d; best = x; } } return best; }
      return {
        start: round,
        onPointerDown(pt) {
          if (phase !== 'place') return; const i = hitInv(pt);
          if (i >= 0) { drag = { i, moved: false, x: pt.x, y: pt.y }; return; }
          if (picked != null) { const x = nearestPeg(pt); if (x != null && !occupied(x)) { inv[picked].x = x; picked = null; api.sfx('clank'); } }
        },
        onPointerMove(pt) { if (drag) { if (Math.hypot(pt.x - drag.x, pt.y - drag.y) > 8) drag.moved = true; drag.cx = pt.x; drag.cy = pt.y; } },
        onPointerUp(pt) {
          if (!drag) return; const w = inv[drag.i];
          if (drag.moved) { const x = nearestPeg(pt); if (x != null && (!occupied(x) || w.x === x)) { w.x = x; api.sfx('clank'); } else w.x = null; picked = null; }
          else { if (w.x != null) { w.x = null; picked = null; } else picked = picked === drag.i ? null : drag.i; api.sfx('click'); }
          drag = null;
        },
        update(dt) { ang += (angT - ang) * Math.min(1, dt * 5); },
        draw(g) {
          D.bg(g, 960, 540, '#101C26', '#06090C'); D.stars(g, 960, 300, 50, 4);
          // destek
          const px = pegX(p); g.fillStyle = '#5B6B76'; g.beginPath(); g.moveTo(px, PY + 6); g.lineTo(px - 34, PY + 90); g.lineTo(px + 34, PY + 90); g.closePath(); g.fill();
          g.fillStyle = '#25313A'; g.fillRect(100, PY + 90, 760, 10);
          g.save(); g.translate(px, PY); g.rotate(ang); g.translate(-px, -PY);
          // tahta
          g.fillStyle = '#9C7748'; D.rrect(g, pegX(-5.4), PY - 8, 10.8 * SC, 16, 5); g.fill();
          if (Wp) { D.text(g, `tahta ağırlığı ${Wp} N`, CX, PY + 24, { size: 12, color: C.amber, align: 'center', font: 'mono' }); D.arrow(g, CX, PY, CX, PY + 60, C.amber, 3, 10); g.fillStyle = C.amber; g.beginPath(); g.arc(CX, PY, 4, 0, 7); g.fill(); }
          for (let x = -5; x <= 5; x++) {
            if (x === p) continue; const ex = pegX(x);
            g.fillStyle = picked != null && !occupied(x) ? C.amber : '#D8DEE2'; g.beginPath(); g.arc(ex, PY - 10, 4, 0, 7); g.fill();
            D.text(g, `${Math.abs(x - p)}`, ex, PY + 44, { size: 11, color: C.dim, align: 'center', font: 'mono' });
          }
          const drawW = (w, x, y, col) => { const s = 22 + Math.sqrt(w.w) * 2.2; g.fillStyle = col; D.rrect(g, x - s / 2, y - s / 2, s, s, 6); g.fill(); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x - 2, y - s / 2 - 10, 4, 10); D.text(g, `${w.w}N`, x, y, { size: 13, color: '#fff', weight: 700, align: 'center', font: 'mono', shadow: true }); };
          fixed.forEach((w) => drawW(w, pegX(w.x), PY - 30, '#B5413F'));
          inv.forEach((w, i) => { if (w.x != null && !(drag && drag.i === i && drag.moved)) drawW(w, pegX(w.x), PY - 30, '#2F6FB0'); });
          g.restore();
          D.text(g, 'eksene uzaklık (m)', CX, PY + 62, { size: 11, color: C.dim, align: 'center', font: 'mono' });
          // tepsi
          D.panel(g, 230, 430, 500, 84, { fill: 'rgba(17,26,32,.8)' }); D.text(g, 'TEPSİ', 246, 446, { size: 11, color: C.dim, font: 'mono' });
          inv.forEach((w, i) => { if (w.x == null && !(drag && drag.i === i && drag.moved)) { const tp = trayPos(i); drawW(w, tp.x, tp.y, picked === i ? C.amber : '#2F6FB0'); } });
          if (drag && drag.moved) drawW(inv[drag.i], drag.cx, drag.cy, C.amber);
          D.text(g, `Test hakkı: ${3 - tests}`, 900, 30, { size: 14, color: tests ? C.red : C.dim, align: 'right', font: 'mono' });
          if (phase === 'ok') D.text(g, 'DENGEDE ✓', CX, 70, { size: 34, color: C.green, align: 'center', weight: 700, font: 'display' });
        },
      };
    },
  });

  /* ================= KENETLENME (momentum ve itme) ================= */
  MQ.registerGame({
    id: 'dock', title: 'Kenetlenme', icon: '🛸', topic: 'İtme, momentum ve momentumun korunumu',
    formula: 'Momentum: <b>p = m·v</b> &nbsp;·&nbsp; Korunum: m₁v₁ + m₂v₂ = m₁v₁′ + m₂v₂′ &nbsp;·&nbsp; İtme: <b>F·Δt = Δp</b>',
    howto: ['Mekiğinin (A) değerini ayarla ve <kbd>Enter</kbd> ile gönder.', 'Sürtünme yok; sağa doğru hızlar (+), sola doğru hızlar (−).', 'Hedef değere ne kadar yakınsan o kadar puan.'],
    levels: [
      { name: 'Kenetlenme', mode: 1, brief: 'Çarpışınca kıskaçlar kilitlenir: iki araç birlikte hareket eder (tamamen esnek olmayan çarpışma).' },
      { name: 'Esnek çarpışma', mode: 2, brief: 'Tamponlar esnek: kinetik enerji de korunur. B başta duruyor. v<sub>B</sub>′ = 2·m<sub>A</sub>·v<sub>A</sub> / (m<sub>A</sub> + m<sub>B</sub>)' },
      { name: 'Güvenli durdurma', mode: 3, brief: 'Mekiği tamponla durduruyorsun. Tampon belli bir ortalama kuvvetten fazlasına dayanamaz; en kısa güvenli durma süresini bul.' },
    ],
    create(api) {
      const L = api.level, R = MQ.Rounds(api, 5), ty = 360;
      let s = null, phase = 'set', pr = null, A = null, B = null, t = 0, hitT = null, res = null;
      function round() {
        R.begin(); phase = 'set'; t = 0; hitT = null; res = null;
        for (let k = 0; k < 500; k++) {
          const mA = U.pick([1000, 2000, 3000, 4000]), mB = U.pick([1000, 2000, 3000, 5000, 6000]);
          if (L.mode === 1) { const vB = U.pick([0, 0, -1, -2, 1]); const vf = U.pick([0, 0.5, 1, 1.5, 2, 3]); const vA = ((mA + mB) * vf - mB * vB) / mA; if (vA < 0.5 || vA > 14 || (vf === 0 && vB === 0)) continue; s = { mA, mB, vB, vf, ans: vA }; break; }
          if (L.mode === 2) { const vBp = U.pick([1, 2, 3, 4, 5, 6]); const vA = vBp * (mA + mB) / (2 * mA); if (vA < 0.5 || vA > 14) continue; s = { mA, mB, vB: 0, vBp, ans: vA }; break; }
          { const m = U.pick([2000, 4000, 5000, 8000, 10000]), v = U.pick([2, 3, 4, 5, 6]), Fm = U.pick([2000, 4000, 5000, 8000, 10000]); const dt = m * v / Fm; if (dt < 0.5 || dt > 20) continue; s = { m, v, Fm, ans: dt }; break; }
        }
        api.clearControls();
        pr = L.mode === 3 ? api.param({ label: 'Durdurma süresi Δt', min: 0.1, max: 25, step: 0.01, value: 2, unit: 's' }) : api.param({ label: 'Mekik A’nın hızı v<sub>A</sub>', min: 0, max: 15, step: 0.01, value: 3, unit: 'm/s' });
        api.dbg = { ans: L.mode === 3 ? Math.ceil(s.ans * 100) / 100 : s.ans, p: pr };
        const row = api.row(); api.button(L.mode === 3 ? '🛡️ Durdur' : '🚀 Gönder', go, { host: row, primary: true, key: 'Enter' });
        A = { x: L.mode === 3 ? 160 : 230, v: 0 }; B = { x: L.mode === 3 ? 820 : 530, v: 0 };
      }
      function go() {
        if (phase !== 'set') return; phase = 'run'; api.sfx('launch');
        if (L.mode === 3) { const dt = pr.value; res = { dt, F: s.m * s.v / dt, broke: dt < s.ans * 0.995 }; A.v = s.v; }
        else { A.v = pr.value; B.v = s.vB; }
      }
      const SPX = 60; // ekranda 1 m/s ≈ 60 px/s
      function collide() {
        hitT = t; api.sfx('clank'); api.shake(5);
        const vA = A.v, vB = B.v, mA = s.mA, mB = s.mB;
        if (L.mode === 1) { const vf = (mA * vA + mB * vB) / (mA + mB); A.v = B.v = vf; res = { vf }; }
        else { const vA2 = (mA - mB) / (mA + mB) * vA, vB2 = 2 * mA / (mA + mB) * vA; A.v = vA2; B.v = vB2; res = { vA2, vB2 }; }
        setTimeout(finish, 1400);
      }
      function finish() {
        phase = 'done'; let acc, body;
        if (!res) {
          acc = 0; body = `Mekik A, B’ye yetişemedi. Gerekli hız: <b>v<sub>A</sub> = ${f(s.ans, 2)} m/s</b>.`;
        } else if (L.mode === 1) {
          const e = Math.abs(res.vf - s.vf); acc = U.clamp(1 - (e - 0.03) / 0.6, 0, 1);
          body = `Momentum korunur: m<sub>A</sub>·v<sub>A</sub> + m<sub>B</sub>·v<sub>B</sub> = (m<sub>A</sub> + m<sub>B</sub>)·v<br>${s.mA}·v<sub>A</sub> + ${s.mB}·(${f(s.vB, 1)}) = ${s.mA + s.mB}·${f(s.vf, 1)} → <b>v<sub>A</sub> = ${f(s.ans, 2)} m/s</b>.<br>Senin çarpışmandan sonra ortak hız: ${f(res.vf, 2)} m/s.`;
        } else if (L.mode === 2) {
          acc = U.accuracy(res.vB2, s.vBp, 0.25, 0.025);
          body = `Esnek çarpışmada (B duruyorken): v<sub>B</sub>′ = 2·m<sub>A</sub>·v<sub>A</sub>/(m<sub>A</sub>+m<sub>B</sub>) → v<sub>A</sub> = v<sub>B</sub>′·(m<sub>A</sub>+m<sub>B</sub>)/(2·m<sub>A</sub>) = ${s.vBp}·${s.mA + s.mB}/${2 * s.mA} = <b>${f(s.ans, 2)} m/s</b>.<br>Sonuç: v<sub>B</sub>′ = ${f(res.vB2, 2)} m/s, v<sub>A</sub>′ = ${f(res.vA2, 2)} m/s.`;
        } else {
          acc = res.broke ? 0 : Math.pow(s.ans / res.dt, 1.5);
          body = `Δp = m·v = ${s.m}·${s.v} = ${f(s.m * s.v, 0)} kg·m/s. F·Δt = Δp → Δt<sub>en az</sub> = Δp / F<sub>max</sub> = ${f(s.m * s.v, 0)} / ${f(s.Fm, 0)} = <b>${f(s.ans, 2)} s</b>.<br>Senin seçimin: Δt = ${f(res.dt, 2)} s → ortalama kuvvet ${f(res.F, 0)} N.`;
        }
        R.record(acc); if (acc > 0) api.grade(acc, 480, 200); else api.miss(480, 200, res && res.broke ? 'Tampon kırıldı!' : 'Iska');
        api.feedback({ good: acc >= 0.8, title: L.mode === 3 && res && res.broke ? 'Tampon kırıldı! 💥' : acc >= 0.97 ? 'Kusursuz kenetlenme!' : acc >= 0.8 ? 'Başarılı!' : 'Hedef kaçtı', body, onNext: () => R.next(round) });
      }
      return {
        start: round,
        update(dt) {
          if (phase !== 'run' || !s) return; t += dt;
          if (L.mode === 3) {
            const wallX = 820 - 40;
            if (hitT == null) { A.x += A.v * SPX * dt; if (A.x + 50 >= wallX) { hitT = t; api.sfx('clank'); } }
            else {
              const k = (t - hitT) / Math.min(2.5, Math.max(0.6, res.dt * 0.4)); // görsel süre
              if (res.broke) { if (k < 0.3) A.x += A.v * SPX * dt * 0.5; else if (!res.boom) { res.boom = true; api.sfx('boom'); api.shake(14); api.burst(wallX, ty - 20, C.red, 40); setTimeout(finish, 700); } }
              else { const vv = A.v * Math.max(0, 1 - k); A.x += vv * SPX * dt * 0.6; if (k >= 1 && !res.end) { res.end = true; setTimeout(finish, 500); } }
            }
            return;
          }
          A.x += A.v * SPX * dt; B.x += B.v * SPX * dt;
          if (hitT == null && (t > 20 || B.x > 1100)) { hitT = t; res = null; finish(); return; }
          if (hitT == null && A.x + 60 >= B.x - 60) { A.x = B.x - 120; collide(); }
          if (L.mode === 1 && hitT != null) A.x = B.x - 120;
        },
        draw(g) {
          D.bg(g, 960, 540, '#0B1520', '#04070A'); D.stars(g, 960, 540, 80, 6);
          g.fillStyle = 'rgba(79,209,197,.15)'; g.fillRect(0, ty + 34, 960, 3);
          const ship = (x, m, col, lbl, dir) => { const w = 60 + Math.sqrt(m) * 0.6; g.save(); g.translate(x, ty); g.fillStyle = col; D.rrect(g, -w / 2, -24, w, 48, 12); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(dir * (w / 2 - 14), -4, 7, 0, 7); g.fill(); g.fillStyle = '#556'; g.fillRect(dir > 0 ? w / 2 - 2 : -w / 2 - 8, -8, 10, 16); g.restore(); D.text(g, lbl, x, ty + 50, { size: 13, align: 'center', font: 'mono', color: C.ink }); };
          if (L.mode === 3) {
            const wallX = 780; g.fillStyle = '#3A4650'; g.fillRect(wallX + 40, ty - 90, 40, 140);
            const comp = hitT != null ? Math.max(0, wallX - (A.x + 50)) : 0; const sx = Math.min(wallX, A.x + 50);
            g.strokeStyle = res && res.boom ? C.red : C.amber; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 12; i++) { const xx = U.lerp(sx, wallX + 40, i / 12); g.lineTo(xx, ty + (i % 2 ? -12 : 12)); } g.stroke();
            ship(A.x, s.m, '#5B7C99', `${f(s.m, 0)} kg`, 1);
            D.readout(g, 20, 20, 'HIZ', `${f(hitT == null ? (phase === 'run' ? s.v : 0) : 0, 1)} m/s`, C.cyan, 120);
            D.panel(g, 360, 14, 586, 70, { stroke: C.amber }); D.text(g, 'GÖREV', 376, 32, { size: 11, color: C.amber, font: 'mono' });
            D.text(g, `${f(s.m, 0)} kg, ${s.v} m/s · tampon en çok ${f(s.Fm, 0)} N ortalama kuvvete dayanır`, 376, 58, { size: 16, weight: 700, font: 'display', max: 560 });
            return;
          }
          ship(A.x, s.mA, '#C9873A', `A · ${f(s.mA, 0)} kg`, 1);
          ship(B.x, s.mB, '#4E7FA8', `B · ${f(s.mB, 0)} kg`, -1);
          if (phase === 'set' && s.vB) D.arrow(g, B.x, ty - 44, B.x + s.vB * 30, ty - 44, C.cyan, 3, 10);
          if (phase === 'set') D.text(g, s.vB ? `v_B = ${f(s.vB, 1)} m/s` : 'v_B = 0', B.x, ty - 62, { size: 13, align: 'center', color: C.cyan, font: 'mono' });
          if (phase !== 'set') { D.text(g, `${f(A.v, 2)} m/s`, A.x, ty - 44, { size: 13, align: 'center', color: C.amber, font: 'mono' }); D.text(g, `${f(B.v, 2)} m/s`, B.x, ty - 44, { size: 13, align: 'center', color: C.cyan, font: 'mono' }); }
          D.panel(g, 360, 14, 586, 70, { stroke: C.amber }); D.text(g, 'GÖREV', 376, 32, { size: 11, color: C.amber, font: 'mono' });
          D.text(g, L.mode === 1 ? (s.vf === 0 ? 'Kenetlendikten sonra ikisi birlikte DURSUN' : `Kenetlendikten sonra ortak hız +${f(s.vf, 1)} m/s olsun`) : `Çarpışmadan sonra B, +${s.vBp} m/s ile ayrılsın`, 376, 58, { size: 18, weight: 700, font: 'display' });
        },
      };
    },
  });

  /* ================= BUZ PATENCİSİ (açısal momentum) ================= */
  MQ.registerGame({
    id: 'skater', title: 'Buz Patencisi', icon: '⛸️', topic: 'Eylemsizlik momenti ve açısal momentumun korunumu',
    formula: 'Açısal momentum: <b>L = I·ω</b> (dış tork yoksa sabit) &nbsp;·&nbsp; Noktasal kütle: <b>I = m·r²</b> &nbsp;·&nbsp; I₁·ω₁ = I₂·ω₂',
    howto: ['Patencinin kollarını açıp kapayarak hedef açısal hıza (ω) ulaş.', 'Değeri ayarlarken patencinin dönüşü canlı değişir ama sayı gösterilmez: hesabını yap!', '“Kilitle” ile ölçüm al. Süre azaldıkça bonus azalır.'],
    levels: [
      { name: 'L sabit', mode: 1, brief: 'Patencinin açısal momentumu L verildi. Eylemsizlik momentini (I) ayarla.' },
      { name: 'Başlangıç durumu', mode: 2, brief: 'Patencinin başlangıçtaki I ve ω değerleri verildi. Önce L’yi bul.' },
      { name: 'Dambıllar', mode: 3, brief: 'Patencinin elinde 2 kg’lık iki dambıl var. Kol uzunluğunu (r) ayarla: I = I<sub>gövde</sub> + 2·m·r².' },
    ],
    create(api) {
      const L = api.level, R = MQ.Rounds(api, 5), Ib = 1.2, md = 2;
      let s = null, pr = null, spin = 0, tLeft = 25, phase = 'set', meas = null;
      const Icur = () => (L.mode === 3 ? Ib + 2 * md * pr.value * pr.value : pr.value);
      function round() {
        R.begin(); phase = 'set'; tLeft = 25; meas = null;
        for (let k = 0; k < 500; k++) {
          if (L.mode === 1) { const Lm = U.pick([6, 8, 10, 12, 15, 18, 24]), w = U.pick([2, 3, 4, 5, 6, 8, 10]); const I = Lm / w; if (I < 0.6 || I > 7.5) continue; s = { Lm, w, ans: I }; break; }
          if (L.mode === 2) { const I0 = U.pick([2, 3, 4, 5, 6]), w0 = U.pick([1, 2, 3]), w = U.pick([2, 3, 4, 5, 6, 8, 10, 12]); const I = I0 * w0 / w; if (I < 0.6 || I > 7.5 || w === w0) continue; s = { I0, w0, Lm: I0 * w0, w, ans: I }; break; }
          { const Lm = U.pick([6, 8, 10, 12, 15, 20]), w = U.pick([2, 3, 4, 5, 6, 8]); const I = Lm / w; const r = Math.sqrt((I - Ib) / (2 * md)); if (!(r >= 0.25 && r <= 1.0)) continue; s = { Lm, w, ans: r, I }; break; }
        }
        api.clearControls();
        pr = L.mode === 3 ? api.param({ label: 'Kol uzunluğu r', min: 0.2, max: 1, step: 0.01, value: 0.6, unit: 'm' }) : api.param({ label: 'Eylemsizlik momenti I', min: 0.5, max: 8, step: 0.05, value: 3, unit: 'kg·m²' });
        api.dbg = { ans: s.ans, p: pr };
        const row = api.row(); api.button('🔒 Kilitle', lock, { host: row, primary: true, key: 'Enter' });
      }
      function lock() {
        if (phase !== 'set') return; phase = 'done'; const w = s.Lm / Icur(); meas = w;
        const acc = U.accuracy(w, s.w, 0.25, 0.02) * (0.85 + 0.15 * tLeft / 25); R.record(acc); api.grade(acc, 480, 120);
        const body = L.mode === 1 ? `ω = L / I → I = L / ω = ${s.Lm} / ${s.w} = <b>${f(s.ans, 2)} kg·m²</b>.`
          : L.mode === 2 ? `L = I₀·ω₀ = ${s.I0}·${s.w0} = ${s.Lm} kg·m²/s → I = L / ω = ${s.Lm} / ${s.w} = <b>${f(s.ans, 2)} kg·m²</b>.`
            : `Gerekli I = L/ω = ${s.Lm}/${s.w} = ${f(s.I, 2)} kg·m² → 2·m·r² = ${f(s.I, 2)} − ${f(Ib, 1)} → r = √(${f(s.I - Ib, 2)} / ${2 * md}) = <b>${f(s.ans, 2)} m</b>.`;
        api.feedback({ good: acc >= 0.8, title: acc >= 0.9 ? 'Mükemmel pirouette! ⛸️' : acc >= 0.6 ? 'Güzel dönüş' : 'Ritim kaçtı', body: body + `<br>Senin ayarınla ω = ${f(w, 2)} rad/s (hedef ${s.w} rad/s).`, onNext: () => R.next(round) });
      }
      return {
        start: round,
        update(dt) { if (!s || !pr) return; const w = s.Lm / Icur(); spin += w * dt; if (phase === 'set') { tLeft -= dt; if (tLeft <= 0) { tLeft = 0; lock(); } } },
        draw(g) {
          D.bg(g, 960, 540, '#0E1C2A', '#070D14');
          const cx = 360, cy = 290; g.fillStyle = 'rgba(170,215,240,.08)'; g.beginPath(); g.ellipse(cx, cy, 300, 230, 0, 0, 7); g.fill();
          for (let i = 0; i < 4; i++) { g.strokeStyle = `rgba(170,215,240,${0.05 + i * 0.02})`; g.beginPath(); g.arc(cx, cy, 60 + i * 50, spin * (0.1 + i * 0.05), spin * (0.1 + i * 0.05) + 2); g.stroke(); }
          if (!pr) return;
          const r = L.mode === 3 ? pr.value : Math.sqrt(Math.max(0, (pr.value - 0.5) / 7.5)); const armPx = 34 + r * 130;
          g.save(); g.translate(cx, cy); g.rotate(spin);
          g.strokeStyle = '#E8C5A0'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-armPx, 0); g.lineTo(armPx, 0); g.stroke();
          if (L.mode === 3) { g.fillStyle = '#556'; [-1, 1].forEach((sg) => { g.fillRect(sg * armPx - 9, -12, 18, 24); }); } else { g.fillStyle = '#E8C5A0'; [-1, 1].forEach((sg) => { g.beginPath(); g.arc(sg * armPx, 0, 7, 0, 7); g.fill(); }); }
          g.fillStyle = C.pink; g.beginPath(); g.ellipse(0, 0, 30, 22, 0, 0, 7); g.fill(); g.fillStyle = '#4A2E1E'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill();
          g.restore();
          D.panel(g, 640, 40, 300, L.mode === 2 ? 168 : 140, { stroke: C.cyan });
          D.text(g, 'GÖREV', 656, 60, { size: 11, color: C.cyan, font: 'mono' });
          D.text(g, `Hedef ω = ${s.w} rad/s`, 656, 90, { size: 22, weight: 700, font: 'display' });
          if (L.mode === 2) { D.text(g, `Başta: I₀ = ${s.I0} kg·m²`, 656, 124, { size: 15, font: 'mono' }); D.text(g, `       ω₀ = ${s.w0} rad/s`, 656, 148, { size: 15, font: 'mono' }); }
          else D.text(g, `L = ${s.Lm} kg·m²/s`, 656, 124, { size: 16, font: 'mono' });
          if (L.mode === 3) D.text(g, `I_gövde = ${f(Ib, 1)} · dambıl 2 × ${md} kg`, 656, 150, { size: 13, color: C.dim, font: 'mono' });
          D.text(g, `⏱ ${Math.ceil(tLeft)} s`, 656, L.mode === 2 ? 186 : 170, { size: 15, color: tLeft < 6 ? C.red : C.dim, font: 'mono' });
          if (meas != null) D.readout(g, 640, 230, 'ÖLÇÜLEN ω', `${f(meas, 2)} rad/s`, C.green, 200);
          D.text(g, L.mode === 3 ? `r = ${f(pr.value, 2)} m` : `I = ${f(pr.value, 2)} kg·m²`, cx, 510, { size: 16, align: 'center', color: C.amber, font: 'mono' });
        },
      };
    },
  });

  /* ================= YAY FIRLATICI ================= */
  MQ.registerGame({
    id: 'spring', title: 'Yay Fırlatıcı', icon: '🌀', topic: 'Yay sabiti, esneklik potansiyel enerjisi, sürtünme işi ve verim',
    formula: 'Hooke: <b>F = k·x</b> &nbsp;·&nbsp; Esneklik potansiyel enerjisi: <b>E = ½·k·x²</b> &nbsp;·&nbsp; Verim η = E<sub>yararlı</sub> / E<sub>verilen</sub> &nbsp;·&nbsp; g = 10 m/s²',
    howto: ['Yayı ne kadar sıkıştıracağını (x) ayarla ve <kbd>Enter</kbd> ile fırlat.', 'Top tam hedef halkanın hizasında durup geri düşmeli: tepe yüksekliği = halka yüksekliği.', 'Sıkışma mesafesinin yüksekliğe katkısını ihmal et.'],
    levels: [
      { name: 'Yay ve yükseklik', mode: 1, brief: '½·k·x² = m·g·h' },
      { name: 'Grafikten k', mode: 2, brief: 'Yay sabitini kuvvet–uzama grafiğinden bul: k = F / x (eğim).' },
      { name: 'Kayıplar', mode: 3, brief: 'Tüpte sürtünme var ya da fırlatıcının verimi %100 değil. Enerjinin hepsi yüksekliğe gitmez.' },
    ],
    create(api) {
      const L = api.level, R = MQ.Rounds(api, 5), base = 470, tubeX = 300;
      let s = null, pr = null, ball = null, phase = 'set', ppm = 36;
      function round() {
        R.begin(); phase = 'set'; ball = null;
        for (let k = 0; k < 800; k++) {
          const kk = U.pick([200, 400, 500, 800, 1000, 1600, 2000]), m = U.pick([0.1, 0.2, 0.25, 0.5]), h = U.randInt(1, 9);
          let Wf = 0, eta = 1; if (L.mode === 3) { if (Math.random() < 0.5) Wf = U.pick([0.5, 1, 2, 3]); else eta = U.pick([0.5, 0.6, 0.75, 0.8, 0.9]); }
          const E = (m * G * h + Wf) / eta; const x = Math.sqrt(2 * E / kk) * 100; if (x < 3 || x > 55) continue;
          const x0 = U.pick([5, 10, 20]);
          s = { k: kk, m, h, Wf, eta, ans: x, gx: x0, gF: kk * x0 / 100 }; break;
        }
        ppm = 400 / 10;
        api.clearControls();
        pr = api.param({ label: 'Sıkışma miktarı x', min: 0, max: 60, step: 0.1, value: 10, unit: 'cm' });
        api.dbg = { ans: s.ans, p: pr };
        const row = api.row(); api.button('🚀 Fırlat', fire, { host: row, primary: true, key: 'Enter' });
      }
      function fire() {
        if (phase !== 'set') return; phase = 'fly'; const x = pr.value / 100;
        const Eout = s.eta * 0.5 * s.k * x * x - s.Wf; const hmax = Math.max(0, Eout / (s.m * G));
        ball = { y: 0, v: Math.sqrt(2 * G * hmax), hmax, peak: false, t: 0, x }; api.sfx('launch');
      }
      function done() {
        phase = 'done'; const acc = U.accuracy(ball.hmax, s.h, 0.2, 0.02); R.record(acc);
        if (acc > 0) api.grade(acc, tubeX + 90, base - s.h * ppm); else api.miss(tubeX + 90, base - Math.min(10, ball.hmax) * ppm, 'Iska');
        const E = s.m * G * s.h;
        const body = (L.mode === 2 ? `Grafikten: k = F/x = ${f(s.gF, 0)} N / ${f(s.gx / 100, 2)} m = <b>${s.k} N/m</b>.<br>` : '') +
          (s.Wf ? `½·k·x² = m·g·h + W<sub>s</sub> = ${f(E, 2)} + ${f(s.Wf, 1)} = ${f(E + s.Wf, 2)} J` : s.eta < 1 ? `η·½·k·x² = m·g·h → ½·k·x² = ${f(E, 2)} / ${f(s.eta, 2)} = ${f(E / s.eta, 2)} J` : `½·k·x² = m·g·h = ${f(s.m, 2)}·10·${s.h} = ${f(E, 2)} J`) +
          ` → x = √(2E/k) = <b>${f(s.ans / 100, 3)} m = ${f(s.ans, 1)} cm</b>.<br>Senin topun ${f(ball.hmax, 2)} m’ye çıktı (hedef ${s.h} m).`;
        setTimeout(() => api.feedback({ good: acc >= 0.8, title: acc >= 0.97 ? 'Tam halkada! 🔔' : acc >= 0.8 ? 'Halkaya ulaştın' : ball.hmax > s.h ? 'Fazla güçlü' : 'Yetersiz enerji', body, onNext: () => R.next(round) }), 300);
      }
      return {
        start: round,
        update(dt) {
          if (phase !== 'fly') return; ball.t += dt;
          if (!ball.peak) { ball.v -= G * dt; ball.y += Math.max(0, ball.v) * dt + 0; if (ball.v <= 0) { ball.y = ball.hmax; ball.peak = true; ball.pt = ball.t; if (Math.abs(ball.hmax - s.h) < 0.25) { api.sfx('perfect'); api.burst(tubeX + 90, base - s.h * ppm, C.amber, 30); } } }
          else { ball.y = Math.max(0, ball.hmax - 0.5 * G * Math.pow(ball.t - ball.pt, 2)); if (ball.t - ball.pt > 0.35) { done(); } }
        },
        draw(g) {
          D.bg(g, 960, 540, '#121B26', '#06090C');
          for (let h = 0; h <= 10; h++) { const y = base - h * ppm; g.fillStyle = 'rgba(158,173,182,.15)'; g.fillRect(tubeX - 60, y, 260, 1); D.text(g, `${h} m`, tubeX - 70, y, { size: 11, color: C.dim, align: 'right', font: 'mono' }); }
          // tüp
          g.strokeStyle = 'rgba(79,209,197,.5)'; g.lineWidth = 3; g.strokeRect(tubeX + 70, base - 10.3 * ppm, 40, 10.3 * ppm + 40);
          if (s.Wf) { g.fillStyle = 'rgba(224,160,96,.12)'; g.fillRect(tubeX + 71, base - 10.3 * ppm, 38, 10.3 * ppm + 40); }
          // halka
          const hy = base - s.h * ppm; g.strokeStyle = C.amber; g.lineWidth = 4; g.beginPath(); g.ellipse(tubeX + 90, hy, 34, 8, 0, 0, 7); g.stroke(); D.text(g, `hedef ${s.h} m`, tubeX + 136, hy, { size: 13, color: C.amber, font: 'mono' });
          // yay
          const comp = phase === 'set' ? pr.value / 60 : 0; const sh = 40 * (1 - comp * 0.75), sy = base + 40;
          g.strokeStyle = '#C9D3D9'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 10; i++) { g.lineTo(tubeX + 90 + (i % 2 ? -14 : 14), sy - (sh * i) / 10); } g.stroke();
          const by = ball ? base - ball.y * ppm - 10 : sy - sh - 10;
          g.fillStyle = '#E6EBEE'; g.beginPath(); g.arc(tubeX + 90, Math.min(by, sy - sh - 10), 10, 0, 7); g.fill();
          if (ball && ball.peak) { g.setLineDash([4, 5]); g.strokeStyle = C.green; g.beginPath(); g.moveTo(tubeX + 40, base - ball.hmax * ppm); g.lineTo(tubeX + 150, base - ball.hmax * ppm); g.stroke(); g.setLineDash([]); D.text(g, `tepe ${f(ball.hmax, 2)} m`, tubeX + 30, base - ball.hmax * ppm, { size: 12, color: C.green, align: 'right', font: 'mono' }); }
          // bilgi paneli
          D.panel(g, 560, 30, 380, L.mode === 2 ? 300 : 150, { stroke: C.cyan });
          D.text(g, 'FIRLATICI', 576, 50, { size: 11, color: C.cyan, font: 'mono' });
          D.text(g, `Top kütlesi m = ${f(s.m, 2)} kg`, 576, 78, { size: 17, font: 'mono' });
          if (L.mode !== 2) D.text(g, `Yay sabiti k = ${s.k} N/m`, 576, 104, { size: 17, font: 'mono' });
          if (s.Wf) D.text(g, `Tüpte sürtünme işi: ${f(s.Wf, 1)} J`, 576, 130, { size: 16, color: '#E0A060', font: 'mono' });
          if (s.eta < 1) D.text(g, `Fırlatıcı verimi: %${f(s.eta * 100, 0)}`, 576, 130, { size: 16, color: '#E0A060', font: 'mono' });
          if (L.mode === 2) {
            const bx = { x: 620, y: 120, w: 280, h: 170 }; const fMax = s.gF * 2, xMax = s.gx * 2;
            MQ.graphBox(g, bx, { series: [[0, 0], [xMax, fMax]], tMax: xMax, vMin: 0, vMax: fMax, yLabel: 'F (N)', xLabel: 'x (cm)', color: C.violet, yStep: fMax / 4, xStep: xMax / 4 });
            const X = bx.x + (s.gx / xMax) * bx.w, Y = bx.y + bx.h - (s.gF / fMax) * bx.h;
            g.setLineDash([3, 4]); g.strokeStyle = C.amber; g.beginPath(); g.moveTo(X, bx.y + bx.h); g.lineTo(X, Y); g.lineTo(bx.x, Y); g.stroke(); g.setLineDash([]);
            g.fillStyle = C.amber; g.beginPath(); g.arc(X, Y, 5, 0, 7); g.fill(); D.text(g, `(${s.gx} cm, ${f(s.gF, 0)} N)`, X + 8, Y - 12, { size: 12, color: C.amber, font: 'mono' });
          }
          D.text(g, `x = ${f(pr ? pr.value : 0, 1)} cm`, tubeX + 90, base + 58, { size: 14, align: 'center', color: C.amber, font: 'mono' });
        },
      };
    },
  });
})();

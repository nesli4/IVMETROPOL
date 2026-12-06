/* İVMETROPOL — uygulama ekranları */
(function () {
  'use strict';
  const MQ = window.MQ, U = MQ.U, Store = MQ.Store, Sfx = MQ.Sfx;
  const main = document.getElementById('main');
  const esc = U.esc;
  Store.load();

  const sectorOf = (gid) => MQ.SECTORS.find((s) => s.games.includes(gid));
  const unlocked = (gid, li) => li === 0 || Store.data.settings.unlockAll || ((Store.stage(gid, li - 1) || {}).stars || 0) > 0;
  const starStr = (n, max = 3) => '<span class="stars">' + '★'.repeat(n) + '<i>' + '★'.repeat(max - n) + '</i></span>';
  const gameStars = (gid) => MQ.games[gid].levels.reduce((s, _, i) => s + ((Store.stage(gid, i) || {}).stars || 0), 0);
  const maxStars = () => MQ.SECTORS.reduce((s, sec) => s + sec.games.reduce((a, g) => a + MQ.games[g].levels.length * 3, 0), 0);

  function show(html, scr) { main.innerHTML = html; document.body.dataset.screen = scr; window.scrollTo(0, 0); const h = main.querySelector('h1,h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } updTop(); }
  function updTop() {
    const p = Store.profile(); const chip = document.getElementById('pchip');
    if (!p) { chip.hidden = true; return; } chip.hidden = false;
    const t = Store.totals(p); chip.innerHTML = `<span class="pc-name">${esc(p.name)}</span><span class="pc-st">★ ${t.stars}</span><span class="pc-sc">${U.fmt(t.score, 0)} p</span>`;
    document.getElementById('snd').textContent = Sfx.on ? '🔊' : '🔇';
    const mb = document.getElementById('mus'); mb.classList.toggle('off', !MQ.Music.on); mb.title = MQ.Music.on ? 'Müzik: açık' : 'Müzik: kapalı';
  }
  document.getElementById('mus').addEventListener('click', () => { Sfx.ensure(); MQ.Music.toggle(!MQ.Music.on); Store.data.settings.music = MQ.Music.on; Store.save(); updTop(); });
  // tarayıcılar sesi ilk dokunuştan sonra açar
  let primed = false; document.addEventListener('pointerdown', () => { if (primed) return; primed = true; Sfx.ensure(); const id = MQ.Music.cur || 'ode'; MQ.Music.cur = null; MQ.Music.play(id); }, true);
  const music = (id) => MQ.Music.play(id);
  document.getElementById('pchip').addEventListener('click', () => profiles());
  document.getElementById('snd').addEventListener('click', () => { Sfx.on = !Sfx.on; Store.data.settings.sound = Sfx.on; Store.save(); updTop(); });
  document.querySelector('.brand').addEventListener('click', () => (Store.profile() ? home() : profiles()));

  function toast(html) { const t = U.el('div', { class: 'toast', role: 'status' }, html); document.body.appendChild(t); setTimeout(() => t.classList.add('out'), 3200); setTimeout(() => t.remove(), 3800); }

  /* ---------- profil ---------- */
  function profiles() {
    const d = Store.data, names = Object.keys(d.profiles);
    const list = names.map((n) => { const t = Store.totals(d.profiles[n]); return `<button class="prow-btn" data-n="${esc(n)}"><b>${esc(n)}</b><span>${MQ.rankOf(t.stars).title} · ★ ${t.stars} · ${U.fmt(t.score, 0)} puan</span></button>`; }).join('');
    show(`<section class="screen enter narrow">
      <div class="hero-mini"><p class="kicker">İVMETROPOL · Hareketin Şehri</p><h1>Kim oynuyor?</h1><p class="lead">İlerlemen yalnızca bu cihazda saklanır. İnternete hiçbir veri gönderilmez.</p></div>
      <form class="panel newp" id="newp"><label for="pname">Yeni oyuncu adı</label><div class="row"><input id="pname" maxlength="24" autocomplete="off" placeholder="ör. Elif, 10-B Takımı"><button class="btn primary" type="submit">Başla</button></div></form>
      ${names.length ? `<h2 class="sub">Bu cihazdaki oyuncular</h2><div class="plist">${list}</div>` : ''}
    </section>`, 'profiles');
    main.querySelector('#newp').addEventListener('submit', (e) => { e.preventDefault(); Sfx.ensure(); Store.newProfile(main.querySelector('#pname').value); home(); });
    main.querySelectorAll('.prow-btn').forEach((b) => b.addEventListener('click', () => { Sfx.ensure(); Store.data.current = b.dataset.n; Store.save(); home(); }));
  }

  /* ---------- ana ekran ---------- */
  let gradeFilter = 0;
  function home() {
    const p = Store.profile(); if (!p) return profiles(); music('ode');
    const t = Store.totals(p), rk = MQ.rankOf(t.stars), ms = maxStars();
    const pct = rk.next ? Math.round(((t.stars - rk.min) / (rk.next[0] - rk.min)) * 100) : 100;
    const secs = MQ.SECTORS.filter((s) => !gradeFilter || s.grade === gradeFilter).map((s) => {
      const st = s.games.reduce((a, g) => a + gameStars(g), 0), mx = s.games.reduce((a, g) => a + MQ.games[g].levels.length * 3, 0);
      return `<button class="sector" data-s="${s.id}" style="--sc:${s.color}">
        <span class="sec-ic" aria-hidden="true">${s.icon}</span>
        <span class="sec-txt"><small>${esc(s.unit)}</small><b>${esc(s.name)}</b><em>${s.games.map((g) => MQ.games[g].icon).join(' ')} · ${s.games.length} oyun</em></span>
        <span class="sec-prog"><span style="width:${Math.round((st / mx) * 100)}%"></span></span><span class="sec-st">★ ${st}/${mx}</span></button>`;
    }).join('');
    show(`<section class="screen enter">
      <div class="hero">
        <div class="hero-art" aria-hidden="true">${heroArt()}</div>
        <div class="hero-copy">
          <p class="kicker">Türkiye Yüzyılı Maarif Modeli · 9–12. sınıf mekanik</p>
          <h1 class="wordmark">İVME<span>TROPOL</span><small>HAREKETİN ŞEHRİ</small></h1>
          <p class="tagline">Robot rehber NEVTO ile şehrin yedi mahallesini dolaş: laboratuvar, liman, vadi, otoyol, uzay üssü… Yedi bölge, ${Object.keys(MQ.games).length} farklı oyun, ${Object.values(MQ.games).reduce((a, g) => a + g.levels.length, 0)} görev. Fiziği bilen kazanır.</p>
          <div class="hero-actions"><button class="btn primary lg" id="go-arena">🏟️ Arena: 5 karışık görev</button><button class="btn lg" id="go-card">📄 Puan Kartım</button><button class="btn lg" id="go-ach">🏅 Başarımlar</button><button class="btn lg" id="go-lb">🏆 Sıralama</button></div>
        </div>
      </div>
      <div class="pcard panel">
        <div><p class="kicker">Oyuncu</p><h2>${esc(p.name)}</h2><p class="rank">${rk.title}</p></div>
        <div class="pstats"><div><b>${t.stars}</b><small>/ ${ms} yıldız</small></div><div><b>${U.fmt(t.score, 0)}</b><small>toplam puan</small></div><div><b>${p.ach.length}</b><small>/ ${MQ.ACH.length} başarım</small></div><div><b>${U.fmt(p.stats.arenaBest || 0, 0)}</b><small>arena rekoru</small></div></div>
        <div class="rankbar"><span style="width:${pct}%"></span></div><p class="small">${rk.next ? `Sonraki rütbe <b>${rk.next[1]}</b>: ${rk.next[0] - t.stars} yıldız kaldı` : 'En yüksek rütbedesin!'}</p>
      </div>
      <div class="sec-head"><h2 class="sub">Şehir haritası</h2><div class="chips" role="group" aria-label="Sınıf filtresi">${[0, 9, 10, 11, 12].map((g) => `<button class="chip" data-g="${g}" aria-pressed="${gradeFilter === g}">${g ? g + '. sınıf' : 'Tümü'}</button>`).join('')}</div></div>
      <div class="sectors">${secs}</div>
      <p class="foot-links"><button class="linkbtn" id="go-teach">👩‍🏫 Öğretmen paneli ve kazanım eşlemesi</button> · <button class="linkbtn" id="go-prof">Oyuncu değiştir</button></p>
    </section>`, 'home');
    main.querySelectorAll('.sector').forEach((b) => b.addEventListener('click', () => sector(b.dataset.s)));
    main.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => { gradeFilter = +b.dataset.g; home(); }));
    main.querySelector('#go-arena').addEventListener('click', arenaIntro);
    main.querySelector('#go-ach').addEventListener('click', achievements);
    main.querySelector('#go-card').addEventListener('click', () => scorecard(home));
    main.querySelector('#go-lb').addEventListener('click', leaderboard);
    main.querySelector('#go-teach').addEventListener('click', teacher);
    main.querySelector('#go-prof').addEventListener('click', profiles);
  }

  function heroArt() {
    let s = '<svg viewBox="0 0 600 360" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="hg" cx="70%" cy="40%" r="70%"><stop offset="0" stop-color="#1B3A4A"/><stop offset="1" stop-color="#070B0E"/></radialGradient></defs><rect width="600" height="360" fill="url(#hg)"/>';
    for (let i = 0; i < 70; i++) s += `<circle cx="${(i * 137) % 600}" cy="${(i * 71) % 360}" r="${i % 9 ? 0.8 : 1.6}" fill="#cfe" opacity="${0.2 + (i % 5) / 8}"/>`;
    s += '<g transform="translate(430 160)"><circle r="96" fill="none" stroke="#F2A33A" stroke-width="2" opacity=".5"/><circle r="70" fill="none" stroke="#4FD1C5" stroke-width="10" opacity=".35"/><ellipse rx="150" ry="34" fill="none" stroke="#4FD1C5" stroke-width="2" opacity=".5" transform="rotate(-18)"/><circle r="26" fill="#F2A33A"/><circle cx="-150" cy="40" r="6" fill="#F06A6E"/><path d="M-210 120 Q -60 -120 120 60" fill="none" stroke="#A88BFF" stroke-dasharray="6 7" stroke-width="2"/></g>';
    s += '<g stroke="#4FD1C5" stroke-width="2" opacity=".7"><line x1="80" y1="300" x2="200" y2="300"/><line x1="200" y1="300" x2="200" y2="210"/><line x1="80" y1="300" x2="200" y2="210" stroke="#F2A33A"/></g></svg>';
    return s;
  }

  /* ---------- sektör ---------- */
  function sector(sid) {
    const s = MQ.SECTORS.find((x) => x.id === sid); music(s.music);
    const cards = s.games.map((gid) => {
      const g = MQ.games[gid];
      const lv = g.levels.map((l, i) => { const st = Store.stage(gid, i), ok = unlocked(gid, i); return `<button class="lvl ${ok ? '' : 'locked'}" data-g="${gid}" data-l="${i}" ${ok ? '' : 'disabled aria-disabled="true"'}><span class="lvn">${ok ? i + 1 : '🔒'}</span><span class="lvt"><b>${esc(l.name)}</b>${st ? `${starStr(st.stars)}<small>en iyi ${U.fmt(st.best, 0)}</small>` : ok ? '<small>yeni</small>' : '<small>önceki seviyede 1 yıldız al</small>'}</span></button>`; }).join('');
      return `<article class="gcard panel" style="--sc:${s.color}"><header><span class="gc-ic">${g.icon}</span><div><h3>${esc(g.title)}</h3><p>${esc(g.topic)}</p></div><span class="gc-st">★ ${gameStars(gid)}/${g.levels.length * 3}</span></header><div class="lvls">${lv}</div></article>`;
    }).join('');
    show(`<section class="screen enter">
      <button class="btn sm ghost back" id="back">← Harita</button>
      <div class="sec-banner theme-${s.theme}" style="--sc:${s.color}"><span class="sb-ic">${s.icon}</span><div><p class="kicker">${esc(s.unit)}</p><h1>${esc(s.name)}</h1><p class="aria">${esc(s.story)}</p></div></div>
      <div class="gcards">${cards}</div>
    </section>`, 'sector');
    main.querySelector('#back').addEventListener('click', home);
    main.querySelectorAll('.lvl:not(.locked)').forEach((b) => b.addEventListener('click', () => play(b.dataset.g, +b.dataset.l, { back: () => sector(sid) })));
  }

  /* ---------- oyun ---------- */
  function play(gid, li, ctx) {
    document.body.dataset.screen = 'game';
    main.innerHTML = ''; window.scrollTo(0, 0);
    Sfx.ensure();
    MQ.Shell({
      root: main, def: MQ.games[gid], levelIndex: li, arena: ctx.arena || null, theme: sectorOf(gid).theme, music: ctx.arena ? 'mountain' : sectorOf(gid).music,
      onExit: () => (ctx.arena ? arenaAbort(ctx) : ctx.back()),
      onFinish: (r) => { const info = record(r, !!ctx.arena); if (ctx.arena) ctx.arena.onResult(r, info); else results(r, info, ctx); },
    });
  }

  function record(r, isArena) {
    const p = Store.profile(); const key = r.gameId + ':' + r.levelIndex;
    const prev = p.stages[key] || { best: 0, stars: 0, plays: 0 };
    const info = { newBest: r.score > prev.best, prevBest: prev.best, newStars: Math.max(0, r.stars - prev.stars) };
    p.stages[key] = { best: Math.max(prev.best, r.score), stars: Math.max(prev.stars, r.stars), plays: prev.plays + 1, perf: Math.max(prev.perf || 0, r.perf), last: Date.now() };
    p.stats.plays = (p.stats.plays || 0) + 1; p.stats.maxCombo = Math.max(p.stats.maxCombo || 0, r.maxCombo); p.stats.perfectRounds = (p.stats.perfectRounds || 0) + (r.perfects || 0);
    if (!isArena || true) checkAch(r);
    Store.save(); return info;
  }

  function checkAch(r, arenaScore) {
    const p = Store.profile(), have = new Set(p.ach), add = (id) => { if (!have.has(id)) { have.add(id); p.ach.push(id); const a = MQ.ACH.find((x) => x.id === id); toast(`<b>${a.icon} Başarım açıldı!</b><br>${esc(a.name)}`); Sfx.play('win'); } };
    if (r) {
      add('first'); if (r.stars === 3) add('three'); if (r.maxCombo >= 5) add('combo5'); if (r.maxCombo >= 10) add('combo10');
      if (r.stars === 3 && r.misses === 0) add('flawless');
    }
    const played = (gid) => MQ.games[gid].levels.some((_, i) => Store.stage(gid, i));
    if (MQ.SECTORS.every((s) => s.games.some(played))) add('explorer');
    [9, 10, 11, 12].forEach((gr) => { const gs = MQ.SECTORS.filter((s) => s.grade === gr).flatMap((s) => s.games); if (gs.every((g) => gameStars(g) > 0)) add('g' + gr); });
    if (Store.totals(p).stars >= 50) add('stars50'); if ((p.stats.plays || 0) >= 25) add('marathon');
    if (arenaScore != null) { add('arena'); if (arenaScore >= 3000) add('arena3k'); }
  }

  /* ---------- sonuç ---------- */
  function results(r, info, ctx) {
    const g = MQ.games[r.gameId], lv = g.levels[r.levelIndex], nextOk = r.levelIndex + 1 < g.levels.length && unlocked(r.gameId, r.levelIndex + 1);
    const msg = r.stars === 3 ? 'Kusursuz! İstasyon senin.' : r.stars === 2 ? 'Çok iyi! Bir yıldız daha mümkün.' : r.stars === 1 ? 'Geçtin! Şimdi daha yüksek puanı dene.' : 'Bu sefer olmadı. Açıklamaları oku ve tekrar dene!';
    const review = (r.extra && r.extra.review) || [];
    show(`<section class="screen enter narrow results">
      <p class="kicker">${g.icon} ${esc(g.title)} · ${esc(lv.name)}</p>
      <h1>${r.stars ? 'Görev tamamlandı' : 'Görev başarısız'}</h1>
      <div class="bigstars" aria-label="${r.stars} yıldız">${[0, 1, 2].map((i) => `<span class="${i < r.stars ? 'on' : ''}" style="animation-delay:${0.2 + i * 0.25}s">★</span>`).join('')}</div>
      <p class="lead">${msg}</p>
      <p class="grand">Genel toplam puanın: <b>${U.fmt(Store.totals().score, 0)}</b> · ${MQ.rankOf(Store.totals().stars).title}</p>
      <div class="rstats"><div><b>${U.fmt(r.score, 0)}</b><small>puan${info.newBest && info.prevBest ? ' · 🎉 yeni rekor' : ''}</small></div><div><b>%${U.fmt(r.perf * 100, 0)}</b><small>isabet</small></div><div><b>${r.maxCombo}</b><small>en uzun kombo</small></div><div><b>${U.fmt(Math.max(info.prevBest, r.score), 0)}</b><small>en iyi puanın</small></div></div>
      ${g.formula ? `<div class="formula panel"><p class="kicker">Bilgi kartı</p>${g.formula}</div>` : ''}
      ${review.length ? `<details class="review panel" ${r.stars < 2 ? 'open' : ''}><summary>Gözden geçir (${review.length} hata)</summary><ul>${review.slice(0, 12).map((x) => `<li><b>${esc(x.q)}</b><br>→ ${esc(x.a)}${x.why ? `<br><small>${esc(x.why)}</small>` : ''}</li>`).join('')}</ul></details>` : ''}
      <div class="row center"><button class="btn primary lg" id="again">↻ Tekrar oyna</button>${nextOk ? '<button class="btn lg" id="next">Sonraki seviye →</button>' : ''}<button class="btn lg" id="card">📄 Puan Kartım</button><button class="btn lg ghost" id="back">Bölgeye dön</button></div>
    </section>`, 'results');
    main.querySelector('#card').addEventListener('click', () => scorecard(ctx.back));
    if (r.stars) Sfx.play('win'); else Sfx.play('lose');
    if (r.stars === 3) confetti();
    main.querySelector('#again').addEventListener('click', () => play(r.gameId, r.levelIndex, ctx));
    if (nextOk) main.querySelector('#next').addEventListener('click', () => play(r.gameId, r.levelIndex + 1, ctx));
    main.querySelector('#back').addEventListener('click', ctx.back);
  }

  function confetti() {
    const c = U.el('canvas', { class: 'confetti', 'aria-hidden': 'true' }); document.body.appendChild(c); const g = c.getContext('2d');
    c.width = innerWidth; c.height = innerHeight; const cols = ['#F2A33A', '#4FD1C5', '#6BD68A', '#A88BFF', '#F27FB2'];
    const ps = Array.from({ length: 140 }, () => ({ x: Math.random() * c.width, y: -20 - Math.random() * 200, vx: (Math.random() - 0.5) * 120, vy: 80 + Math.random() * 200, r: Math.random() * 6, c: cols[(Math.random() * 5) | 0], a: Math.random() * 6 }));
    let last = performance.now(), T = 0; (function fr(t) { const dt = (t - last) / 1000; last = t; T += dt; g.clearRect(0, 0, c.width, c.height); ps.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.a += dt * 5; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-4, -2, 8, 4); g.restore(); }); if (T < 3.5) requestAnimationFrame(fr); else c.remove(); })(last);
  }

  /* ---------- arena ---------- */
  let arenaGrade = 0;
  function arenaIntro() {
    const p = Store.profile();
    show(`<section class="screen enter narrow">
      <button class="btn sm ghost back" id="back">← Harita</button>
      <p class="kicker">ARENA MODU</p><h1>5 karışık görev, tek skor</h1>
      <p class="lead">Rastgele seçilen beş görev arka arkaya gelir. Puanlar toplanır, her yıldız için +100 bonus eklenir. Sınıfça yarışmak için ideal: herkes aynı sınıf düzeyini seçsin, en yüksek arena skoru kazansın!</p>
      <div class="panel"><p class="kicker">Konu kapsamı</p><div class="chips" role="group">${[0, 9, 10, 11, 12].map((g) => `<button class="chip" data-g="${g}" aria-pressed="${arenaGrade === g}">${g ? g + '. sınıf' : 'Tüm sınıflar'}</button>`).join('')}</div>
      <p class="small">Arena rekorun: <b>${U.fmt(p.stats.arenaBest || 0, 0)}</b> · Oynanan arena: ${p.stats.arenaRuns || 0}</p></div>
      <div class="row"><button class="btn primary lg" id="start">🏟️ Arenaya gir</button></div>
    </section>`, 'arena');
    main.querySelector('#back').addEventListener('click', home);
    main.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => { arenaGrade = +b.dataset.g; arenaIntro(); }));
    main.querySelector('#start').addEventListener('click', arenaRun);
  }
  function arenaRun() {
    const pool = MQ.SECTORS.filter((s) => !arenaGrade || s.grade === arenaGrade).flatMap((s) => s.games);
    const picks = U.shuffle(pool).slice(0, 5); while (picks.length < 5) picks.push(U.pick(pool));
    const stages = picks.map((gid) => ({ gid, li: U.pick([0, 0, 1, 1, 2]) }));
    const A = { index: 0, total: 5, results: [], stages };
    A.onResult = (r) => { A.results.push(r); A.index++; if (A.index >= 5) arenaEnd(A); else arenaBetween(A); };
    arenaBetween(A);
  }
  function arenaBetween(A) {
    const st = A.stages[A.index], g = MQ.games[st.gid], sum = A.results.reduce((s, r) => s + r.score + r.stars * 100, 0);
    show(`<section class="screen enter narrow arena-step">
      <p class="kicker">ARENA · GÖREV ${A.index + 1}/5 · ara toplam ${U.fmt(sum, 0)}</p>
      <div class="arena-track">${A.stages.map((s, i) => `<span class="${i < A.index ? 'done' : i === A.index ? 'cur' : ''}">${MQ.games[s.gid].icon}</span>`).join('')}</div>
      <h1>${g.icon} ${esc(g.title)}</h1><p class="lead">${esc(g.levels[st.li].name)} · ${esc(g.topic)}</p>
      <div class="row center"><button class="btn primary lg" id="go">Göreve başla ▶</button></div></section>`, 'arena');
    const b = main.querySelector('#go'); b.focus(); b.addEventListener('click', () => play(st.gid, st.li, { arena: A, back: home }));
  }
  function arenaAbort(ctx) { home(); toast('Arena turu yarıda bırakıldı.'); }
  function arenaEnd(A) {
    const p = Store.profile(); const total = A.results.reduce((s, r) => s + r.score + r.stars * 100, 0);
    const rec = total > (p.stats.arenaBest || 0); p.stats.arenaBest = Math.max(p.stats.arenaBest || 0, total); p.stats.arenaRuns = (p.stats.arenaRuns || 0) + 1;
    checkAch(null, total); Store.save();
    show(`<section class="screen enter narrow results">
      <p class="kicker">ARENA SONUCU</p><h1>${U.fmt(total, 0)} puan</h1>${rec ? '<p class="badge">🏆 Yeni arena rekoru!</p>' : ''}
      <table class="tbl"><thead><tr><th>Görev</th><th>Yıldız</th><th>Puan</th><th>Bonus</th></tr></thead><tbody>${A.results.map((r) => { const g = MQ.games[r.gameId]; return `<tr><td>${g.icon} ${esc(g.title)} <small>${esc(g.levels[r.levelIndex].name)}</small></td><td>${starStr(r.stars)}</td><td>${U.fmt(r.score, 0)}</td><td>+${r.stars * 100}</td></tr>`; }).join('')}</tbody></table>
      <div class="row center"><button class="btn primary lg" id="again">🏟️ Yeni arena</button><button class="btn lg" id="lb">🏆 Sıralama</button><button class="btn lg" id="card">📄 Puan Kartım</button><button class="btn lg ghost" id="home">Harita</button></div></section>`, 'results');
    main.querySelector('#card').addEventListener('click', () => scorecard(home));
    Sfx.play('win'); if (rec) confetti();
    main.querySelector('#again').addEventListener('click', arenaRun); main.querySelector('#lb').addEventListener('click', leaderboard); main.querySelector('#home').addEventListener('click', home);
  }

  /* ---------- başarımlar / sıralama ---------- */
  function achievements() {
    const p = Store.profile(), have = new Set(p.ach);
    show(`<section class="screen enter">
      <button class="btn sm ghost back" id="back">← Harita</button><h1>Başarımlar <small>${have.size}/${MQ.ACH.length}</small></h1>
      <div class="achs">${MQ.ACH.map((a) => `<div class="ach ${have.has(a.id) ? 'on' : ''}"><span>${a.icon}</span><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></div>`).join('')}</div></section>`, 'ach');
    main.querySelector('#back').addEventListener('click', home);
  }
  function leaderboard() {
    const d = Store.data; const rows = Object.values(d.profiles).map((p) => ({ p, t: Store.totals(p) })).sort((a, b) => b.t.score - a.t.score);
    show(`<section class="screen enter narrow">
      <button class="btn sm ghost back" id="back">← Harita</button><h1>Sıralama</h1><p class="lead">Bu cihazda oynayan oyuncular. Toplam puan = her görevdeki en iyi puanların toplamı + arena rekoru.</p>
      <table class="tbl lb"><thead><tr><th>#</th><th>Oyuncu</th><th>Rütbe</th><th>★</th><th>Arena</th><th>Toplam</th></tr></thead><tbody>
      ${rows.map((r, i) => `<tr class="${r.p.name === d.current ? 'me' : ''}"><td>${i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}</td><td>${esc(r.p.name)}</td><td>${MQ.rankOf(r.t.stars).title}</td><td>${r.t.stars}</td><td>${U.fmt(r.p.stats.arenaBest || 0, 0)}</td><td><b>${U.fmt(r.t.score, 0)}</b></td></tr>`).join('')}</tbody></table></section>`, 'lb');
    main.querySelector('#back').addEventListener('click', home);
  }

  /* ---------- öğretmen paneli ---------- */
  function teacher() {
    const st = Store.data.settings;
    const rows = MQ.SECTORS.map((s) => s.games.map((gid, i) => { const g = MQ.games[gid]; return `<tr>${i === 0 ? `<td rowspan="${s.games.length}"><b>${esc(s.unit)}</b><br><small>${s.icon} ${esc(s.name)}</small></td>` : ''}<td>${g.icon} <b>${esc(g.title)}</b><br><small>${esc(g.topic)}</small></td><td><small>${g.levels.map((l) => esc(l.name)).join(' → ')}</small></td><td class="mono"><small>${(MQ.OUTCOMES[gid] || []).join(', ')}</small></td></tr>`; }).join('')).join('');
    show(`<section class="screen enter">
      <button class="btn sm ghost back" id="back">← Harita</button>
      <h1>Öğretmen paneli</h1>
      <p class="lead">İVMETROPOL, Türkiye Yüzyılı Maarif Modeli Fizik Dersi Öğretim Programı’ndaki mekanik ünitelerini kapsar: 9. sınıf Kuvvet ve Hareket ile Akışkanlar, 10. sınıf Kuvvet ve Hareket ile Enerji, 11. sınıf Kuvvet ve Hareket, 12. sınıf Kuvvet ve Hareket ile Enerji. Hesaplarda g = 10 m/s² kullanılır.</p>
      <div class="panel settings">
        <label class="tog"><input type="checkbox" id="unlock" ${st.unlockAll ? 'checked' : ''}> Tüm seviyeleri aç (derste doğrudan istenen seviyeye geçmek için)</label>
        <label class="tog"><input type="checkbox" id="sound" ${Sfx.on ? 'checked' : ''}> Ses efektleri</label>
        <div class="row"><button class="btn" id="csv">⬇ Bu cihazdaki sonuçları indir (CSV)</button><button class="btn ghost danger" id="reset">Tüm verileri sil</button></div>
        <p class="small" id="confirm"></p>
      </div>
      <h2 class="sub">Kazanım eşlemesi</h2>
      <div class="tblwrap"><table class="tbl map"><thead><tr><th>Ünite / Bölge</th><th>Oyun</th><th>Seviyeler</th><th>Öğrenme çıktıları</th></tr></thead><tbody>${rows}</tbody></table></div>
      <h2 class="sub">Derste kullanım önerileri</h2>
      <ul class="tips"><li><b>Giriş (5 dk):</b> Konuya başlamadan ilgili bölgedeki “Bilgi Yarışı”nın Normal seviyesi ile ön bilgileri yoklayın.</li><li><b>Pekiştirme (15 dk):</b> Konu anlatımından sonra simülasyon oyununu (ör. Atış Ustası, Enerji Treni) oynatın. Her turdan sonra gelen açıklama kartı çözüm yolunu gösterir.</li><li><b>Yarışma (10 dk):</b> Arena modunda sınıf düzeyi seçilerek 5 görevlik tur oynanır; sıralama ekranı tahtaya yansıtılabilir.</li><li><b>Ödev:</b> Öğrenciler her oyunda en az 2 yıldız hedefler; sonuçlar ortak bilgisayarda CSV olarak toplanabilir.</li></ul>
      <p class="small">Gizlilik: Oyun hiçbir sunucuya veri göndermez; ilerleme yalnızca tarayıcının yerel depolamasında (localStorage) tutulur. Sayfanın güvenlik ayarı dış bağlantıları engeller.</p>
    </section>`, 'teacher');
    main.querySelector('#back').addEventListener('click', home);
    main.querySelector('#unlock').addEventListener('change', (e) => { st.unlockAll = e.target.checked; Store.save(); });
    main.querySelector('#sound').addEventListener('change', (e) => { Sfx.on = e.target.checked; st.sound = Sfx.on; Store.save(); updTop(); });
    main.querySelector('#csv').addEventListener('click', exportCsv);
    let armed = false; main.querySelector('#reset').addEventListener('click', () => { if (!armed) { armed = true; main.querySelector('#confirm').textContent = 'Emin misin? Bütün oyuncuların ilerlemesi silinecek. Onaylamak için tekrar bas.'; return; } localStorage.removeItem('ivmetropol.save.v1'); Store.load(); profiles(); });
  }
  function exportCsv() {
    const lines = [['oyuncu', 'bolge', 'oyun', 'seviye', 'en_iyi_puan', 'yildiz', 'isabet_yuzde', 'oynama_sayisi'].join(';')];
    for (const p of Object.values(Store.data.profiles)) for (const k in p.stages) { const [gid, li] = k.split(':'); const g = MQ.games[gid]; if (!g) continue; const s = p.stages[k]; lines.push([p.name, sectorOf(gid).name, g.title, g.levels[li].name, s.best, s.stars, Math.round((s.perf || 0) * 100), s.plays].map((x) => `"${String(x).replace(/"/g, '""')}"`).join(';')); }
    const blob = new Blob(['﻿' + lines.join('\n')], { type: 'text/csv;charset=utf-8' }); const a = U.el('a', { href: URL.createObjectURL(blob), download: 'ivmetropol-sonuclar.csv' }); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }


  /* ---------- puan kartı (yazdırılabilir) ---------- */
  function scorecard(back) {
    const p = Store.profile(), t = Store.totals(p), rk = MQ.rankOf(t.stars), ms = maxStars();
    const note = Math.round((t.stars / ms) * 100);
    const letter = note >= 85 ? 'Pekiyi' : note >= 70 ? 'İyi' : note >= 55 ? 'Orta' : note >= 45 ? 'Geçer' : 'Geliştirilmeli';
    const rows = MQ.SECTORS.map((s) => {
      const st = s.games.reduce((a, g) => a + gameStars(g), 0), mx = s.games.reduce((a, g) => a + MQ.games[g].levels.length * 3, 0);
      const sc = s.games.reduce((a, g) => a + MQ.games[g].levels.reduce((b, _, i) => b + ((Store.stage(g, i) || {}).best || 0), 0), 0);
      const games = s.games.map((g) => { const best = MQ.games[g].levels.map((_, i) => (Store.stage(g, i) || {}).best || 0); return `${MQ.games[g].icon} ${esc(MQ.games[g].title)}: ${best.map((b) => U.fmt(b, 0)).join(' / ')}`; }).join('<br>');
      return `<tr><td><b>${s.icon} ${esc(s.name)}</b><br><small>${esc(s.unit)}</small></td><td><small>${games}</small></td><td>${st}/${mx}</td><td><b>${U.fmt(sc, 0)}</b></td><td><b>${Math.round((st / mx) * 100)}</b></td></tr>`;
    }).join('');
    const d = new Date();
    show(`<section class="screen enter scorecard">
      <div class="noprint"><button class="btn sm ghost back" id="back">← Geri</button></div>
      <div class="sc-head"><div><p class="kicker">İVMETROPOL · PUAN KARTI</p><h1>${esc(p.name)}</h1><p class="small">${d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })} · ${rk.title}</p></div>
        <div class="sc-total"><small>TOPLAM PUAN</small><b>${U.fmt(t.score, 0)}</b></div>
        <div class="sc-note"><small>NOT (100)</small><b>${note}</b><em>${letter}</em></div></div>
      <div class="sc-mini"><div><b>${t.stars}</b><small>/ ${ms} yıldız</small></div><div><b>${t.stages}</b><small>tamamlanan görev</small></div><div><b>${U.fmt(p.stats.arenaBest || 0, 0)}</b><small>arena rekoru</small></div><div><b>${p.stats.maxCombo || 0}</b><small>en uzun kombo</small></div><div><b>${p.ach.length}</b><small>başarım</small></div></div>
      <div class="tblwrap"><table class="tbl"><thead><tr><th>Bölge</th><th>Oyunlar · seviye 1 / 2 / 3 en iyi puan</th><th>★</th><th>Puan</th><th>Not</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="small">Not = kazanılan yıldız / toplam yıldız × 100. Toplam puan = her görevin en iyi puanı + arena rekoru.</p>
      <div class="row noprint"><button class="btn primary" id="print">🖨️ Yazdır / PDF olarak kaydet</button></div>
    </section>`, 'card');
    main.querySelector('#back').addEventListener('click', back || home);
    main.querySelector('#print').addEventListener('click', () => window.print());
  }

  // başlat
  if (Store.profile()) home(); else profiles();
  MQ.app = { home, sector, play, profiles, teacher, arenaIntro };
})();

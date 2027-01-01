// Tayyor HTML testlar: o'quvchi oynasi va admin yuklash oynasi. Ichidagi ko'prik: ht.js
async function htmlQuiz(t, mock) {
  const n = t.parts.reduce((s, p) => s + p.items.length, 0), items = t.parts.flatMap((p) => p.items), key = `quiz:${me.username}:${mock ? 'm' + mock + '-' : ''}${t.id}`, clock = examClock(key);
  const back = mock ? '#/mock/run/' + mock : t.skill === 'reading' && t.parts.length >= 3 ? '#/mock' : '#/practice/' + t.skill;
  app.innerHTML = `<div class="hx"><div class="hx-top"><a class="btn" href="${back}" aria-label="Chiqish">←<span class="hide-m"> Chiqish</span></a><b>${esc(t.title)}</b><span class="hx-say mute" role="status"></span><button class="primary" id="hsend">Topshirish</button></div>
    <div class="hx-f"><div class="loading"><span></span><span></span><span></span></div><iframe title="${esc(t.title)}" allow="autoplay; fullscreen" allowfullscreen src="/api/quizzes/${t.id}/page?lang=${window.LANG || 'uz'}${me.admin ? '&skin=2' : ''}"></iframe></div><div class="err"></div></div>`;
  document.body.classList.add('in-exam', 'in-html');
  const f = $('.hx iframe'), say = $('.hx-say'), btn = $('#hsend'), send = (m) => f.contentWindow?.postMessage({ tx: 1, ...m }, '*');
  let counted = null; const left = () => new Promise((r) => { const T = setTimeout(() => r(0), 2500); counted = (k) => { clearTimeout(T); counted = null; r(k == null ? 0 : Math.max(0, n - k)); }; send({ t: 'count' }); });
  let state = store.get(key), saved = false, ready = false, waiting = null;
  const submit = async (rows) => {
    rows = rows.filter((r) => items.some((x) => x.n === r.n)); // bitta passage bo'lsa, faqat o'sha savollar
    if (saved) return; saved = true; $('.hx')?.classList.remove('one'); btn.hidden = false; btn.disabled = true; say.textContent = 'Saqlanyapti...';
    const by = new Map(rows.map((r) => [r.n, r]));
    try {
      const r = await api(`quizzes/${t.id}/submit`, { answers: items.map((x) => String(by.get(x.n)?.given ?? '')), oks: items.map((x) => by.get(x.n)?.ok === true), seconds: clock.spent(), mock });
      store.del(key); store.del(key + ':hl'); clock.clear(); refreshMe();
      if (!btn.isConnected) return;
      if (t.only || mock) return (location.hash = mock ? '#/mock/run/' + mock : '#/result/' + r.id);
      const c = rows.filter((x) => x.ok).length;
      say.textContent = `Saqlandi: ${n} tadan ${c} tasi to'g'ri`; btn.disabled = false; btn.textContent = mock ? 'Keyingi bosqich' : "Natijani ko'rish"; btn.onclick = () => { location.hash = mock ? '#/mock/run/' + mock : '#/result/' + r.id; };
    } catch (x) { saved = false; btn.disabled = false; say.textContent = ''; $('.hx .err').textContent = x.message; waiting = rows; }
  };
  const onMsg = (e) => {
    const m = e.data; if (e.source !== f.contentWindow || !m?.tx) return;
    if (m.t === 'ready') { ready = true; btn.hidden = !m.parts && !m.keep && innerWidth > 820; $('.hx .loading')?.remove(); send({ t: 'enter', state: state?.s, hl: store.get(key + ':hl') }); clock.run(0); }
    if (m.t === 'bar') $('.hx')?.classList.add('one');
    if (m.t === 'hl' && !saved) store.set(key + ':hl', m.h);
    if (m.t === 'back') location.hash = back;
    if (m.t === 'word') saveWord(m, t.title, send);
    if (m.t === 'ask') btn.onclick();
    if (m.t === 'count' && counted) counted(m.n);
    if (m.t === 'state' && !saved) { state = { s: m.s }; store.set(key, state); }
    if (m.t === 'result') submit(m.rows);
  };
  addEventListener('message', onMsg);
  btn.onclick = async () => { if (waiting) return submit(waiting); if (!ready) return; const no = await left(); if (await ask(no ? `${no} ta savolga javob bermadingiz. Baribir topshirasizmi?` : 'Testni topshirasizmi?', 'Topshirish', 'Davom etish', true)) send({ t: 'submit' }); };
  f.onload = () => { $('.hx .loading')?.remove(); };
  cleanup = () => { removeEventListener('message', onMsg); clock.stop(); document.body.classList.remove('in-exam', 'in-html'); };
}


// Xatolar daftari, savol turlari tahlili, Mock exam va natija rasmi (sertifikat)

// ---------- Savol turlari: nom, maslahat ----------
const typeKey = (t) => String(t || 'Other').toLowerCase().replace(/\s+/g, ' ').trim();
const TYPE_TIPS = [
  [/not given/, "Savolni matndagi gap bilan solishtiring. Matnda bu haqda gap bo'lmasa, javob NOT GIVEN. Teskarisi aytilgan bo'lsa, FALSE yoki NO."],
  [/heading/, "Avval har bir paragrafning birinchi va oxirgi gapini o'qing, asosiy fikr ko'pincha o'sha yerda bo'ladi. Mayda narsalarga chalg'imang."],
  [/matching|match/, "Savoldagi so'zning o'zini emas, ma'nodoshini qidiring. Matnda aynan o'sha so'z kam uchraydi."],
  [/multiple|choice/, "Har bir variantni matndan tekshiring. Ba'zi variantlarda so'z matndagi bilan bir xil, lekin ma'nosi boshqa bo'ladi."],
  [/completion|gap|fill|note|summary|sentence|table|form|flow|diagram/, "Nechta so'z yozish mumkinligiga qarang (masalan, NO MORE THAN TWO WORDS). Bo'sh joyga ot kerakmi yoki fe'l, oldin shuni aniqlang."],
  [/map|plan/, "Audio boshlanishidan oldin xaritadagi kirish joyi va yo'nalishlarni belgilab oling: left, right, opposite, next to."],
  [/short answer|question/, "So'roq so'ziga qarang: who bo'lsa odam, when bo'lsa vaqt, how many bo'lsa son qidirasiz."],
];
const tipFor = (t) => (TYPE_TIPS.find(([re]) => re.test(typeKey(t))) || [0, "Xatolar daftaridan shu savollarni yana ishlab ko'ring va to'g'ri javobning izohini o'qing."])[1];

// Natijalarim sahifasidagi tahlil bloki
async function typeAnalysis(box, attempts) {
  if (!box) return;
  const agg = new Map();
  attempts.filter((a) => a.skill !== 'tkt').flatMap((a) => a.rows || []).forEach(([t, ok]) => {
    const k = typeKey(t), x = agg.get(k) || { name: t || 'Other', ok: 0, n: 0 };
    x.ok += ok ? 1 : 0; x.n++; agg.set(k, x);
  });
  if (!agg.size) return;
  const rows = [...agg.values()].map((x) => ({ ...x, pct: Math.round((x.ok / x.n) * 100) })).sort((a, b) => a.pct - b.pct);
  const level = (p) => (p >= 75 ? ['good', 'Kuchli'] : p >= 50 ? ['mid', "O'rtacha"] : ['weak', 'Zaif']);
  const weak = rows.find((x) => x.n >= 3 && x.pct < 70);
  const strong = rows.filter((x) => x.n >= 3 && x.pct >= 75).sort((a, b) => b.pct - a.pct)[0];
  box.innerHTML = `<div class="panel ta"><div class="row"><h3 style="margin:0">Qaysi savollarda qiynalyapsiz</h3><a class="link" href="#/mistakes">${ic('notebook', 15)} Xatolar daftari</a></div>
    <p class="mute small" style="margin:6px 0 12px">Hamma Reading va Listening testlaringiz bo'yicha. Eng qiyini tepada.</p>
    ${rows.map((x) => { const [c, l] = level(x.pct); return `<div class="trow2"><span class="tn">${esc(x.name)}${x.n < 3 ? ' <small class="mute">(hali kam ishlagansiz)</small>' : ''}</span>
      <span class="bar ${c}"><i style="width:${Math.max(x.pct, 3)}%"></i></span><b>${x.pct}%</b><small class="lvl ${c}">${l}</small><small class="mute cnt">${x.ok}/${x.n}</small></div>`; }).join('')}
    <div id="trec"></div></div>`;
  if (!weak) {
    if (strong) $('#trec').innerHTML = `<div class="tip good">${ic('check', 18)}<div><b>Ajoyib!</b> Hamma savollarda yaxshi ishlayapsiz. Eng zo'ri ${esc(strong.name)}: ${strong.pct}%.</div></div>`;
    return;
  }
  const quizzes = await api('quizzes').catch(() => []);
  const done = new Set(attempts.map((a) => a.title));
  const recs = quizzes.filter((t) => (t.types || []).some((y) => typeKey(y) === typeKey(weak.name)))
    .sort((a, b) => done.has(a.title) - done.has(b.title) || a.locked - b.locked).slice(0, 3);
  if (!$('#trec')) return;
  $('#trec').innerHTML = `<div class="tip">${ic('target', 20)}<div><b>Ko'proq ${esc(weak.name)} ustida ishlang: ${weak.pct}% to'g'ri</b>
    <p>${esc(tipFor(weak.name))}</p>
    <div class="cta"><a class="btn primary" href="#/mistakes" data-type="${esc(typeKey(weak.name))}">Shu xatolar ustida ishlash</a>
    ${recs.map((t) => `<a class="btn" href="${t.locked ? '#/practice/premium' : '#/quiz/' + t.id}">${ic(t.skill, 15)} ${esc(t.title)}${done.has(t.title) ? '' : ' <span class="badge">yangi</span>'}</a>`).join('')}</div></div></div>`;
  $$('#trec [data-type]').forEach((a) => (a.onclick = () => store.set('mfilter', a.dataset.type)));
}

// ---------- Xatolar daftari ----------
// "Mening natijalarim": bitta sahifa, uchta tab
const meTabs = (on) => `<h1 class="me-h">Mening natijalarim</h1><nav class="ptabs me-tabs">${[['progress', 'progress', 'Natijalar'], ['mistakes', 'notebook', 'Xatolar daftari'], ['leaderboard', 'trophy', 'Reyting']]
  .map(([k, i, n]) => `<a class="${k === on ? 'on' : ''}" href="#/${k}">${n}</a>`).join('')}</nav>`;

// Bosh sahifa: tugallanmagan ishlar
async function resumeBlock() {
  const box = $('#resume');
  if (!box || !me) return;
  const items = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      const pre = `quiz:${me.username}:`, m = k && k.startsWith(pre) && /^\d+$/.test(k.slice(pre.length)) ? [0, k.slice(pre.length)] : null;
      if (m && Object.values(store.get(k) || {}).some(Boolean)) items.push({ kind: 'quiz', id: +m[1] });
    }
  } catch {}
  const [quizzes, mocks] = await Promise.all([items.length ? api('quizzes').catch(() => []) : [], api('mocks').catch(() => ({ runs: [] }))]);
  const cards = [];
  (mocks.runs || []).filter((r) => r.next && track !== 'tkt').slice(0, 1).forEach((r) => cards.push(`<a class="resume" href="#/mock/run/${r.id}"><span><b>${esc(r.title)}</b><small class="mute">Mock exam, keyingi bosqich: ${SKILL_UZ[r.next]}</small></span><span class="btn primary">Davom ettirish</span></a>`));
  items.forEach((x) => { const t = quizzes.find((q) => q.id === x.id); if (t && (t.skill === 'tkt') === (track === 'tkt')) cards.push(`<a class="resume" href="#/quiz/${t.id}"><span><b>${esc(t.title)}</b><small class="mute">Oxiriga yetkazmagansiz, javoblaringiz saqlangan</small></span><span class="btn primary">Davom ettirish</span></a>`); });
  if (!box.isConnected || !cards.length) return;
  box.innerHTML = `<h2 class="sec" style="margin-top:0">Davom ettirish</h2>${cards.slice(0, 3).join('')}`;
}

// ---- umumiy statistika: savol turi, bo'lim va xato sababi
const near = (a, b) => { a = a.toLowerCase().trim(); b = b.toLowerCase().trim(); const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
const REASONS = { empty: ["Bo'sh qoldirilgan", "Vaqt yetmagan yoki javob topilmagan. Bilmasangiz ham biror javob yozing: imtihonda xato uchun ball ayrilmaydi."], plural: ["Birlik va ko'plik (-s)", "So'z to'g'ri, lekin oxiridagi -s xato. Bo'sh joy oldidagi a, an, many, two kabi so'zlarga qarang."], spell: ['Imlo xatosi', "Javobni topgansiz, lekin xato yozgansiz. Reading'da so'zni matndan harfma-harf ko'chiring."], ng: ["FALSE/NO va NOT GIVEN adashgan", "Matnda teskarisi aytilgan bo'lsa, FALSE yoki NO. Bu haqda umuman gap bo'lmasa, NOT GIVEN."], wrong: ["Noto'g'ri javob", "Savoldagi asosiy so'zning ma'nodoshini matndan toping va o'sha gapni oxirigacha o'qing."] };
const reasonOf = (x) => { const g = String(x.given || '').trim(), as = String(x.answer || '').split(/\s+\/\s+/); if (!g) return 'empty'; const G = g.toUpperCase(); if (as.some((a) => [G, a.toUpperCase()].includes('NOT GIVEN') && [G, a.toUpperCase()].some((v) => ['FALSE', 'NO'].includes(v)))) return 'ng'; if (g.length < 3 || x.options?.length) return 'wrong'; if (as.some((a) => a.toLowerCase() + 's' === g.toLowerCase() || g.toLowerCase() + 's' === a.toLowerCase())) return 'plural'; return as.some((a) => a.length > 3 && near(a, g) <= (a.length > 7 ? 2 : 1)) ? 'spell' : 'wrong'; };
function mkStats(list, types, filter, fixed) {
  const T = types.map(([k, n]) => ({ k, n, c: list.filter((x) => typeKey(x.type) === k).length })).sort((a, b) => b.c - a.c), top = T[0].c;
  const R = Object.keys(REASONS).map((k) => [k, list.filter((x) => reasonOf(x) === k).length]).filter((r) => r[1]).sort((a, b) => b[1] - a[1]), sk = ['reading', 'listening'].map((k) => [k, list.filter((x) => x.skill === k).length]).filter((x) => x[1]);
  const pct = (n) => Math.round((n / list.length) * 100);
  return `<section class="panel mks"><div class="mks-n" hidden><div><b>${list.length}</b><span>tuzatilmagan xato</span></div>${sk.length > 1 ? sk.map(([k, n]) => `<div><b>${n}</b><span>${SKILL_UZ[k]}'da</span></div>`).join('') : ''}<div><b class="good">${fixed}</b><span>tuzatilgan</span></div></div>
    <div class="mks-g"><div><h3>Xatolar qaysi savollarda</h3><div class="mkc${filter ? ' has' : ''}">${T.map((t) => `<button class="mkt${t.k === filter ? ' on' : ''}" data-f="${esc(t.k === filter ? '' : t.k)}" aria-pressed="${t.k === filter}" title="${esc(t.n)}: ${t.c} ta xato"><span class="mkb"><b>${pct(t.c) || '<1'}%</b><i style="height:${Math.max(3, (t.c / top) * 100)}%"></i></span><span class="mkl">${esc((track === 'tkt' && TK_SHORT[t.n]) || t.n).replace(/\//g, '/<wbr>')}</span><small>${t.c} ta</small></button>`).join('')}</div></div>
    <div><h3>Nima sababdan</h3>${R.map(([k, n]) => `<div class="mkr"><span>${REASONS[k][0]}</span><b>${pct(n) || '<1'}%</b><i><i style="width:${Math.max(2, pct(n))}%"></i></i></div>`).join('')}<p class="mk-adv">${esc(track === 'tkt' && R[0][0] === 'wrong' ? "Izohini o'qing, keyin shu mavzu atamalarini takrorlang." : REASONS[R[0][0]][1])}</p>${track === 'tkt' && !tkMod ? `<h3 class="mk-h3">Qaysi modulda</h3>${TKT_INFO.map(([k, n]) => [n, list.filter((x) => tkRowMod(x, [x.type]) === k).length]).filter((z) => z[1]).map(([n, c]) => `<div class="mkr"><span>${n}</span><b>${c} ta</b><i><i style="width:${Math.max(2, pct(c))}%"></i></i></div>`).join('')}` : ''}</div></div></section>`;
}
// daftar tepasi: bitta aniq ish. Eng ko'p uchraydigan savol turidan 3 ta xato tanlanadi
function mkHero(list, fixed) {
  const cnt = (x) => list.filter((y) => typeKey(y.type) === typeKey(x.type)).length, html = list.filter((x) => x.html), src = html.length ? html : list, G = [...src.reduce((m, x) => { const g = x.quiz + ':' + (x.html ? x.pi : 0); (m.get(g) || m.set(g, []).get(g)).push(x); return m; }, new Map()).values()];
  const g = G.sort((x, y) => Math.max(...y.map(cnt)) - Math.max(...x.map(cnt)) || y.length - x.length)[0], x = g[0], n = Math.min(3, g.length), all = list.length + fixed, pct = Math.round((fixed / all) * 100), top = [...list].sort((y, z) => cnt(z) - cnt(y))[0];
  return `<section class="mx mh">${sceneBg(5)}<div><h2>${list.length} ta xato tuzatishni kutyapti</h2><p>${top.type ? `Eng ko'pi ${esc(top.type)} savollarida. ` : ''}O'sha testning o'zida qayta ishlaysiz, to'g'ri topsangiz, daftardan o'chadi.</p>
    <div class="px-c"><a class="btn" ${x.html ? `href="#/fix/${x.quiz}/${x.pi}/3"` : `href="#/mistakes/practice" data-q="${x.quiz}"`}>${x.html ? `${n} ta xatoni hozir tuzatish` : 'Hozir tuzatish'}${ic('arrow', 18)}</a><span>${esc(mkName(x)[0])}</span></div></div>
    <div class="mh-r" role="img" aria-label="Tuzatilgan: ${fixed} / ${all}"><svg viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="60"/><circle class="v" cx="70" cy="70" r="60" pathLength="100" style="--f:${Math.max(fixed ? 2 : 0, pct)}"/></svg><div><b>${fixed}</b><small>/${all} tuzatildi</small></div></div></section>`;
}
let mkQuiz = 0; // eski (matnli) testlar uchun mashq qaysi testdan
const mkName = (x) => { const part = String(x.part || '').replace(/^(Passage|Part) \d:?\s*/, ''), sk = { reading: 'Reading', listening: 'Listening', tkt: 'TKT' }[x.skill] || ''; return x.np > 1 && x.html ? [part || x.title, `${sk} ${x.title}, ${x.skill === 'reading' ? 'Passage' : 'Part'} ${x.pi + 1}`] : [x.title, sk]; };
const mkItem = (x, k = 0, all = []) => `<div class="mk ${x.now == null ? '' : x.now ? 'is-ok' : 'is-no'}">${x.instr && all[k - 1]?.instr !== x.instr ? `<p class="mute small mk-in" lang="en">${rich(x.instr)}</p>` : ''}<p class="mk-q" lang="en"><b>${x.n}.</b> ${rich(x.q)}</p>
  <p class="${x.now ? 'good' : 'bad'}">${x.now != null ? 'Hozirgi javobingiz' : 'Sizning javobingiz'}: <b>${esc(x.now != null ? x.mine : x.given) || "bo'sh"}</b></p>
  ${x.now ? '' : `<p class="good">To'g'ri javob: <b>${esc(fullAns(x.answer, x.options))}</b></p>`}${x.explain ? `<p class="mute">${rich(x.explain)}</p>` : ''}${x.skill === 'tkt' ? tkRepBtn(x.quiz, x.idx) : ''}</div>`;
// xatolarni testning o'zida qayta ishlash
async function fixRun(id, pi, max) { // max: eng ko'p uchraydigan turdan boshlab shuncha xato
  const all = (await api('mistakes')).filter((x) => x.html), f = store.get('mfilter') || '', here = all.filter((x) => x.quiz === id && x.pi === pi);
  let list = here.filter((x) => !f || typeKey(x.type) === f); if (!list.length) list = here;
  if (!list.length) return location.replace('#/mistakes');
  if (max && list.length > max) { const cnt = (x) => all.filter((y) => typeKey(y.type) === typeKey(x.type)).length; list = [...list].sort((x, y) => cnt(y) - cnt(x) || x.n - y.n).slice(0, max).sort((x, y) => x.n - y.n); }
  const x0 = list[0], ns = list.map((x) => x.n), name = mkName(x0);
  app.innerHTML = `<div class="hx"><div class="hx-top"><a class="btn" href="#/mistakes" aria-label="Chiqish">←</a><b>${esc(name[0])}</b><button class="primary" id="hsend">Tekshirish</button></div>
    <p class="fixbar"><b>${list.length} ta xato</b><span>Sariq bilan ajratilgan savol${list.length > 1 ? 'lar' : ''}ga qayta javob bering: ${ns.join(', ')}</span></p>
    <div class="hx-f"><div class="loading"><span></span><span></span><span></span></div><iframe title="${esc(name[0])}" allow="autoplay; fullscreen" src="/api/quizzes/${id}/page?lang=${window.LANG || 'uz'}${x0.skill === 'reading' && x0.np === 3 ? '&only=' + (pi + 1) : ''}"></iframe></div><div class="err"></div></div>`;
  document.body.classList.add('in-exam', 'in-html');
  const fr = $('.hx iframe'), send = (m) => fr.contentWindow?.postMessage({ tx: 1, ...m }, '*'); let done = false;
  const finish = async (rows) => {
    if (done) return; done = true; const by = new Map(rows.map((r) => [r.n, r]));
    list.forEach((x) => { const r = by.get(x.n); x.now = r?.ok === true; x.mine = String(r?.given ?? ''); });
    const ok = list.filter((x) => x.now); let got = 0; try { got = (await api('mistakes/fix', { quiz: id, ok: ok.map((x) => x.idx) })).pts || 0; } catch (e) { done = false; $('.hx .err').textContent = e.message; return; }
    cleanup?.(); cleanup = null; scrollTo(0, 0);
    const rest = all.filter((x) => !(x.quiz === id && x.pi === pi)), nx = rest[0], left = here.length - ok.length;
    app.innerHTML = `<h1 class="me-h">${ok.length === list.length ? 'Hammasini topdingiz!' : `${list.length} tadan ${ok.length} tasini topdingiz`}</h1>
      <p class="mute">${ok.length ? "To'g'ri topganlaringiz daftardan o'chdi." : ''}${left ? ` ${left} tasi daftarda qoldi. Izohini o'qib, keyinroq yana urinib ko'ring.` : ''}</p>${got ? `<a class="rs-pts" href="#/leaderboard">${ic('trophy', 16)} +${got} ball</a>` : ''}
      <div class="cta">${left ? `<button class="btn${max ? ' primary' : ''}" id="again">${max ? `Yana ${Math.min(max, left)} ta xato` : 'Qolganini yana ishlash'}</button>` : ''}${nx ? `<a class="btn primary" href="#/fix/${nx.quiz}/${nx.pi}">Keyingi: ${esc(mkName(nx)[0])}</a>` : ''}<a class="btn" href="#/mistakes">Xatolar daftari</a></div>
      <section class="panel mkg">${[...list].sort((a, b) => a.now - b.now || a.n - b.n).map(mkItem).join('')}</section>`;
    if ($('#again')) $('#again').onclick = () => route();
  };
  const onMsg = (e) => { const m = e.data; if (e.source !== fr.contentWindow || !m?.tx) return;
    if (m.t === 'ready') { $('.hx .loading')?.remove(); send({ t: 'enter', fix: ns }); } if (m.t === 'bar') $('.hx')?.classList.add('one'); if (m.t === 'back') location.hash = '#/mistakes'; if (m.t === 'word') saveWord(m, name[0], send); if (m.t === 'ask') send({ t: 'submit' }); if (m.t === 'result') finish(m.rows); };
  addEventListener('message', onMsg); $('#hsend').onclick = () => send({ t: 'submit' });
  cleanup = () => { removeEventListener('message', onMsg); document.body.classList.remove('in-exam', 'in-html'); };
}

async function mistakesPage(mode) {
  if (!me) return signin();
  const [every, fixed] = await Promise.all([api('mistakes'), api('mistakes/fixed').catch(() => ({ n: 0 }))]);
  const tk = track === 'tkt', mine = every.filter((x) => (x.skill === 'tkt') === tk), inMod = (x, k) => !k || tkRowMod(x, [x.type]) === k; if (tk) tkInit((g) => mine.some((x) => inMod(x, g))); const list = tk ? mine.filter((x) => inMod(x, tkMod)) : mine;
  if (mode === 'practice') return mistakesPractice(list);
  let filter = store.get('mfilter') || '';
  if (filter && !list.some((x) => typeKey(x.type) === filter)) filter = '';
  const types = [...new Map(list.map((x) => [typeKey(x.type), x.type])).entries()];
  const draw = () => {
    const items = list.filter((x) => !filter || typeKey(x.type) === filter);
    const groups = [...items.reduce((m, x) => { const k = x.quiz + ':' + (x.html ? x.pi : 0); (m.get(k) || m.set(k, []).get(k)).push(x); return m; }, new Map()).values()];
    app.innerHTML = `${meTabs('mistakes')}${tk && mine.length ? tkModBar((k) => `${mine.filter((x) => inMod(x, k)).length} ta xato`) : ''}
      ${list.length ? `${mkHero(list, fixed.n)}${mkStats(list, types, filter, fixed.n)}
      ${filter ? `<div class="tip mk-tip">${ic('target', 18)}<div>${esc(tipFor(types.find((t) => t[0] === filter)?.[1]))}</div></div>` : ''}
      <h2 class="sec mk-sec">${filter ? esc(types.find((t) => t[0] === filter)[1]) + ', testlar bo\'yicha' : "Testlar bo'yicha"} <small class="mute">${groups.length} ta</small></h2>${items.some((x) => !x.given) ? '<p class="mute small mk-leg"><span class="mk-ns"><i>5</i></span> xato javob <span class="mk-ns"><i class="e">5</i></span> bo\'sh qoldirilgan</p>' : ''}
      ${groups.map((g) => { const x = g[0], name = mkName(x);
        return `<section class="panel mkg"><div class="mkg-h">${ib(x.skill === 'tkt' ? 'tkt' : x.skill)}<div><b>${esc(name[0])}</b><small class="mute">${esc(name[1])}</small></div>
          <a class="btn primary" ${x.html ? `href="#/fix/${x.quiz}/${x.pi}"` : `href="#/mistakes/practice" data-q="${x.quiz}"`}>Qayta ishlash</a></div>
          <details><summary>${x.total && x.html && !filter ? `${x.total} savoldan ` : ''}<b>${g.length} ta xato</b><span class="mk-ns">${g.map((y) => `<i class="${y.given ? '' : 'e'}">${y.n}</i>`).join('')}</span></summary>${g.map(mkItem).join('')}</details></section>`; }).join('')}`
      : tk && mine.length ? empty('check', `Module ${tkMod[1]} da xato yo'q`, "Bu moduldan test ishlasangiz, xatolaringiz shu yerda chiqadi.", `<a class="btn primary" href="#/tkt/${tkMod}">Testlarni ochish</a>`) : empty('check', "Xatolar daftari bo'sh", "Bitta test ishlang, xato qilgan savollaringiz shu yerda chiqadi.", go(track === 'tkt' ? 'tterms' : 'reading'))}`;
    $$('[data-q]').forEach((b) => (b.onclick = () => { mkQuiz = +b.dataset.q; }));
    $$('[data-km]').forEach((b) => (b.onclick = () => { tkPin(b.dataset.km); store.set('mfilter', ''); mistakesPage(); }));
    $$('[data-f]').forEach((b) => (b.onclick = () => { filter = b.dataset.f; store.set('mfilter', filter); draw(); }));
  };
  draw();
}

async function mistakesPractice(all) {
  const filter = store.get('mfilter') || '';
  const list = all.filter((x) => !x.html && (!mkQuiz || x.quiz === mkQuiz) && (!filter || typeKey(x.type) === filter));
  if (!list.length) return (location.hash = '#/mistakes');
  const quizCache = {};
  let i = 0, fixedN = 0;
  document.body.classList.add('in-exam');
  cleanup = () => document.body.classList.remove('in-exam');
  const draw = async () => {
    const x = list[i];
    if (!x) {
      app.innerHTML = `<div class="panel mk-done"><span class="tile">${ic('check', 28)}</span><h2>Tugatdingiz!</h2>
        <p>${fixedN} / ${list.length} ta savolni to'g'ri topdingiz${fixedN ? ", ular daftardan o'chdi" : ''}.</p>
        <div class="cta"><a class="btn primary" href="#/mistakes">Xatolar daftari</a><a class="btn" href="${track === 'tkt' ? '#/tkt' : '#/practice/reading'}">Yangi test ishlash</a></div></div>`;
      return;
    }
    const t = quizCache[x.quiz] ||= await api('quizzes/' + x.quiz).catch(() => null);
    const part = t?.parts?.[x.pi];
    const reading = x.skill === 'reading' && part?.text?.trim();
    const input = x.options?.length
      ? x.options.map((o) => `<label class="opt"><input type="radio" name="ans" value="${esc(o)}"> ${rich(o)}</label>`).join('')
      : `<input name="ans" autocomplete="off" spellcheck="false" placeholder="Javobingiz">`;
    app.innerHTML = `<div class="exam-top"><a class="btn" href="#/mistakes">← Chiqish</a><b>Xatolar ustida ishlash</b><span class="mute">${i + 1} / ${list.length}</span></div>
      <div class="mk-prog"><i style="width:${(i / list.length) * 100}%"></i></div>
      <div class="${reading ? 'split' : ''}">
        ${reading ? `<div class="panel passage"><h3>${esc(part.title)}</h3><div class="pre">${esc(part.text.trim())}</div></div>` : ''}
        <form class="panel mk-card" id="mf"><div class="mk-meta"><span class="badge">${esc(x.type)}</span><span class="mute">${esc(x.title)}, ${x.n}-savol</span></div>
          ${x.skill === 'listening' && t?.audio?.length ? `<p class="mute small">Audio (kerakli joyni topib tinglang):</p>${t.audio.map((a) => `<audio controls preload="none" src="/audio/${esc(a)}" style="width:100%"></audio>`).join('')}` : ''}
          ${x.instr ? `<p class="mk-in" lang="en">${rich(x.instr)}</p>` : ''}${x.text ? `<div class="tq-x" lang="en">${rich(x.text).replace(/\n/g, '<br>')}</div>` : ''}<p class="mk-q">${rich(x.q)}</p>${input}
          <p class="mute small">Oldingi javobingiz: <s>${esc(x.given) || '—'}</s></p>
          <div id="fb"></div>
          <div class="cta"><button class="primary" id="chk">Tekshirish</button><button type="button" id="skip">O'tkazib yuborish</button></div></form>
      </div>`;
    const form = $('#mf');
    form.querySelector('input[type=text], input:not([type])')?.focus();
    $('#skip').onclick = () => { i++; draw(); };
    form.onsubmit = async (e) => {
      e.preventDefault();
      const ans = new FormData(form).get('ans') || '';
      if (!ans) return ($('#fb').innerHTML = '<p class="err">Avval javob kiriting</p>');
      $('#chk').disabled = true;
      try {
        const r = await api('mistakes/check', { quiz: x.quiz, idx: x.idx, answer: ans });
        if (r.ok) fixedN++;
        $('#fb').innerHTML = `<div class="fb ${r.ok ? 'ok' : 'no'}">${ic(r.ok ? 'check' : 'x', 18)}<div><b>${r.ok ? "To'g'ri! Daftardan o'chirildi." : "Yana xato."}</b>
          ${r.ok ? '' : `<div>To'g'ri javob: <b>${esc(fullAns(r.answer, x.options))}</b></div>`}${r.explain ? `<div class="mute">${rich(r.explain)}</div>` : ''}</div></div>`;
        form.querySelectorAll('input').forEach((el) => (el.disabled = true));
        $('#chk').hidden = true;
        $('#skip').textContent = i === list.length - 1 ? 'Yakunlash' : 'Keyingi →';
        $('#skip').classList.add('primary');
      } catch (x2) { $('#fb').innerHTML = `<p class="err">${esc(x2.message)}</p>`; $('#chk').disabled = false; }
    };
  };
  await draw();
}

// ---------- Mock exam ----------
const SKILL_UZ = { listening: 'Listening', reading: 'Reading', writing: 'Writing' };
const stageHref = (s, run) => (s.skill === 'writing' ? `#/test/${s.test}/0/mock-${run}` : `#/quiz/${s.test}/mock-${run}`);

async function mockPage() {
  const [{ sets, runs }, all, mine] = await Promise.all([api('mocks'), api('quizzes'), me ? api('attempts').catch(() => []) : []]);
  if (asStudent()) [...all, ...sets].forEach((t) => { t.locked = !!t.premium; });
  const full = all.filter((t) => t.skill === 'reading' && t.parts.length >= FULL.reading), best = new Map();
  mine.filter((a) => a.skill === 'reading' && a.status === 'done' && a.band != null).forEach((a) => best.set(a.title, Math.max(best.get(a.title) ?? 0, a.band)));
  const list = [...sets].sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true })), of = (m) => runs.filter((r) => r.mock === m.id), names = [...new Set(sets.flatMap((m) => m.skills))].map((k) => SKILL_UZ[k]);
  const say = names.length > 1 ? names.slice(0, -1).join(', ') + ' va ' + names.at(-1) : 'Bo\'limlar';
  const bestOf = (m) => Math.max(0, ...of(m).filter((r) => r.finished && r.overall != null).map((r) => r.overall)), open0 = runs.find((r) => r.next), nextM = list.find((m) => !m.locked && !bestOf(m)) || list.find((m) => !m.locked), did = list.filter(bestOf).length, top = Math.max(0, ...list.map(bestOf));
  const M0 = nextM || list[0], sm = { listening: '30 daqiqa', reading: '60 daqiqa', writing: '60 daqiqa' };
  app.innerHTML = `${sets.length ? `<section class="mx">${sceneBg(6)}<div><h1>Mock exam</h1><p>${say} ketma-ket, imtihon kunidagidek. Oxirida umumiy bandingiz chiqadi.</p>
      <div class="px-c">${open0 ? `<a class="btn" href="#/mock/run/${open0.id}">Davom etish: ${esc(open0.title)}${ic('arrow', 18)}</a>` : nextM ? `<button type="button" class="btn" data-start="${nextM.id}">Boshlash: ${esc(nextM.title)}${ic('arrow', 18)}</button>` : `<a class="btn" href="#/practice/premium">Premium bilan ochish${ic('arrow', 18)}</a>`}</div>
      <dl><div><dt>ishladingiz</dt><dd>${did}<small>/${list.filter((m) => !m.locked).length || list.length}</small></dd></div>${top ? `<div><dt>eng yaxshi band</dt><dd>${top.toFixed(1)}</dd></div>` : `<div><dt>savol har birida</dt><dd>${M0.count}</dd></div>`}</dl></div>
      <ol class="mx-a" aria-hidden="true">${M0.skills.map((s, i) => `<li style="--i:${i}"><span>${ic(s, 24)}</span><b>${SKILL_UZ[s]}</b><small>${sm[s]}</small></li>`).join('')}<li class="end" style="--i:${M0.skills.length}"><span>${top ? top.toFixed(1) : '7.5'}</span><b>Umumiy band</b><small>${top ? 'eng yaxshisi' : 'namuna'}</small></li></ol></section>` : pHero('target', 'Mock exam', `${say} ketma-ket, imtihon kunidagidek. Oxirida umumiy bandingiz chiqadi.`)}
    ${adminView()}${sets.length && full.length ? '<div class="pfilters"><div class="seg"><button data-mt="set" class="on">To\'liq mock</button><button data-mt="full">Faqat Reading</button></div></div>' : ''}
    ${sets.length ? `<div class="mg" id="mset">${(() => { const card = (m) => { const open = of(m).find((r) => r.next), b = bestOf(m), no = /(\d+)\s*$/.exec(m.title)?.[1], lock = m.locked, st = lock ? 'Premium' : open ? 'Davom etish' : b ? 'Yana ishlash' : 'Boshlash', cls = `mg-i${b ? ' ok' : ''}${open ? ' run' : ''}${lock ? ' lk' : ''}${!open0 && m === nextM ? ' nx' : ''}`;
      const body = `<span class="mg-n">${no || ic('target', 26)}</span>${b ? `<span class="mg-b">${b.toFixed(1)}</span>` : lock ? `<span class="mg-k">${ic('lock', 15)}</span>` : ''}<span class="mg-t">${no ? '' : `<b>${esc(m.title)}</b>`}<small>${m.count} savol, ${m.min} daqiqa</small></span><span class="mg-s">${st}</span>`;
      return open ? `<a class="${cls}" href="#/mock/run/${open.id}" aria-label="${esc(m.title)}: ${st}">${body}</a>` : `<button type="button" class="${cls}" data-start="${m.id}" data-locked="${lock ? 1 : ''}" aria-label="${esc(m.title)}: ${st}">${body}</button>`; }, shut = list.filter((m) => m.locked); return list.filter((m) => !m.locked).map(card).join('') + (shut.length ? premWall(shut.length, 'mock exam', `<div class="mg">${shut.slice(0, 10).map(card).join('')}</div>`, 'wide') : ''); })()}</div>`
      : full.length ? '' : empty('target', "Hozircha mock exam yo'q", "Tayyorlanyapti. Hozircha testlarni alohida ishlab turing.", go('reading'))}
    ${full.length ? `<div class="tlist" id="mfull" ${sets.length ? 'hidden' : ''}>${(() => { const one = (t) => { const done = best.has(t.title);
      return testRow({ icon: 'reading', cls: `sk-reading${done ? ' isdone' : ''}`, title: 'Reading ' + t.title, sub: esc(t.parts.map((x) => x.replace(/^Passage \d:?\s*/, '')).filter((x) => x && !/^Question/.test(x)).join(', ')), cols: [`${t.count} savol`, '60 daqiqa'], res: done ? `Band <b>${best.get(t.title)}</b>` : '', premium: t.premium, lock: !me || t.locked, href: !me ? '#/signin' : t.locked ? '#/practice/premium' : '#/quiz/' + t.id, act: me && t.locked ? 'Ochish' : done ? 'Yana ishlash' : 'Boshlash' }); }, shut = full.filter((t) => t.locked); return full.filter((t) => !t.locked).map(one).join('') + (shut.length ? premWall(shut.length, 'Reading test', shut.slice(0, 5).map(one).join('')) : ''); })()}</div>` : ''}
    ${runs.length ? `<h2 class="sec">Topshirganlarim</h2>${runs.slice(0, 10).map((r) => `<a class="panel row" href="#/mock/run/${r.id}"><span><b>${esc(r.title)}</b><br><span class="mute">${new Date(r.created).toLocaleDateString('uz-UZ')}, ${r.stages.map((s) => `${SKILL_UZ[s.skill][0]}: ${s.band ?? '—'}`).join(', ')}</span></span>
      <b>${r.finished ? 'Band ' + (r.overall ?? '—') : r.waiting ? 'tekshirilmoqda' : 'Davom etish'}</b></a>`).join('')}` : ''}`;
  adminViewLive();
  $$('[data-mt]').forEach((b) => (b.onclick = () => { $$('[data-mt]').forEach((x) => x.classList.toggle('on', x === b)); $('#mset').hidden = b.dataset.mt !== 'set'; $('#mfull').hidden = b.dataset.mt === 'set'; }));
  $$('[data-start]').forEach((b) => (b.onclick = async () => {
    if (!me) return (location.hash = '#/signin');
    if (b.dataset.locked) return (location.hash = '#/practice/premium');
    if (!(await ask("Boshlaymizmi? Har bir bo'lim tugagach shu yerga qaytib, keyingisini boshlaysiz."))) return;
    b.disabled = true;
    try { const r = await api(`mocks/${b.dataset.start}/start`, {}); location.hash = '#/mock/run/' + r.id; }
    catch (x) { b.disabled = false; fail(x); }
  }));
}

async function mockRun(id) {
  if (!me) return signin();
  let timer, alive = true;
  cleanup = () => { alive = false; clearTimeout(timer); };
  const load = async () => {
    const v = await api('mock-runs/' + id);
    if (!alive) return;
    const next = v.stages.find((s) => !s.attempt);
    const steps = v.stages.map((s) => `<div class="mstep ${s.attempt ? (s.band != null ? 'done' : 'wait') : s === next ? 'now' : ''}">
      <span class="dot">${s.band != null ? ic('check', 16) : ic(s.skill, 16)}</span><div><b>${SKILL_UZ[s.skill]}</b><small class="mute">${esc(s.title)}</small></div>
      <span class="sb">${s.band != null ? s.band : s.attempt ? (s.status === 'pending' || s.status === 'new' ? 'tekshirilmoqda…' : 'baholanmadi') : ''}</span>
      ${s.attempt ? `<a class="link small" href="#/result/${s.attempt}">batafsil</a>` : ''}</div>`).join('');
    let main = '';
    if (next) main = `<div class="panel mnext"><span class="mute">Keyingi bosqich</span><h2>${ic(next.skill, 22)} ${SKILL_UZ[next.skill]}</h2><p class="mute">${next.min} daqiqa</p>
      <ul class="mute small"><li>Tinch joyga o'tiring, telefonni ovozsiz qiling.</li><li>Vaqt tugasa ham javoblaringiz yo'qolmaydi.</li>${next.skill === 'listening' ? '<li>Quloqchin taqing. Audioni imtihondagidek faqat bir marta eshiting.</li>' : ''}${next.skill === 'writing' ? "<li>Task 1 da kamida 150, Task 2 da kamida 250 so'z yozing.</li>" : ''}</ul>
      <a class="btn primary wide" href="${stageHref(next, v.id)}">${SKILL_UZ[next.skill]}ni boshlash</a></div>`;
    else if (v.waiting) main = `<div class="panel mnext"><div class="loading"><span></span><span></span><span></span></div><h3>Writing javobingiz tekshirilmoqda</h3><p class="mute">Odatda 1–2 daqiqa. Sahifa o'zi yangilanadi.</p></div>`;
    else main = `<div class="panel mres"><span class="mute">Umumiy band${v.stages.some((s) => s.band == null) ? ' (baholangan bo\'limlar bo\'yicha)' : ''}</span><div class="band big">${v.overall ?? '—'}</div>
      <p class="mute small">Bu taxminiy band, Speaking hisobga olinmagan. Rasmiy IELTS natijasi emas</p>
      <canvas id="cert" width="1080" height="1350"></canvas>
      <div class="cta" id="certbtns"><button class="primary" id="tg">${ic('send', 16)} Telegram'ga yuborish</button><button id="dl">Rasmni yuklab olish</button>${navigator.canShare ? '<button id="sh">Ulashish</button>' : ''}</div>
      <p class="mute small" id="certmsg">Story'ga qo'ying yoki do'stlaringizga yuboring.</p></div>`;
    app.innerHTML = `<a class="link" href="#/mock">← Mock exam</a><h2>${esc(v.title)}</h2><div class="msteps">${steps}</div>${main}`;
    if (v.finished && v.overall != null) certificate(v);
    if (v.waiting) timer = setTimeout(() => load().catch(fail), 5000);
  };
  await load();
}

// ---------- Natija rasmi ----------
async function certificate(v) {
  const cv = $('#cert');
  if (!cv) return;
  const c = cv.getContext('2d'), W = 1080, H = 1350, F = 'system-ui, "Segoe UI", Roboto, sans-serif';
  const rr = (x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };
  c.fillStyle = '#3d1a68'; c.fillRect(0, 0, W, H);
  // logo
  const logo = await new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = '/logo.png'; });
  c.save(); rr(78, 78, 100, 100, 22); c.fillStyle = '#fff'; c.fill(); if (logo) { c.clip(); c.drawImage(logo, 78, 78, 100, 100); } c.restore();
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.fillStyle = '#fff'; c.font = `800 38px ${F}`; c.fillText('Top Exams', 200, 122);
  c.font = `500 24px ${F}`; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText('IELTS tayyorlov platformasi', 200, 158);
  // sarlavha
  c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.8)'; c.font = `700 26px ${F}`;
  c.fillText('Mock exam natijasi', W / 2, 290);
  let name = String(v.name || '').replace(/^@/, '');
  c.fillStyle = '#fff'; c.font = `800 60px ${F}`;
  while (c.measureText(name).width > W - 160 && name.length > 3) name = name.slice(0, -2);
  c.fillText(name, W / 2, 370);
  // umumiy band doirasi
  const cx = W / 2, cy = 610, R = 175;
  c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fillStyle = 'rgba(255,255,255,.12)'; c.fill();
  c.lineWidth = 18; c.lineCap = 'round';
  c.beginPath(); c.arc(cx, cy, R - 9, 0, 7); c.strokeStyle = 'rgba(255,255,255,.18)'; c.stroke();
  c.beginPath(); c.arc(cx, cy, R - 9, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * v.overall) / 9); c.strokeStyle = '#fdb927'; c.stroke();
  c.fillStyle = '#fff'; c.font = `800 128px ${F}`; c.textBaseline = 'middle'; c.fillText(String(v.overall), cx, cy - 8);
  c.font = `700 26px ${F}`; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillText('Umumiy band', cx, cy + 80); c.textBaseline = 'alphabetic';
  // bo'limlar
  const st = v.stages, bw = 260, gap = 30, total = st.length * bw + (st.length - 1) * gap;
  st.forEach((s, i) => {
    const x = (W - total) / 2 + i * (bw + gap), y = 860;
    rr(x, y, bw, 170, 10); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill();
    c.fillStyle = '#552583'; c.font = `800 72px ${F}`; c.fillText(s.band != null ? String(s.band) : '—', x + bw / 2, y + 95);
    c.fillStyle = '#475569'; c.font = `700 26px ${F}`; c.fillText(SKILL_UZ[s.skill], x + bw / 2, y + 140);
  });
  c.fillStyle = 'rgba(255,255,255,.85)'; c.font = `600 28px ${F}`;
  const d = new Date(), MON = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  let title = v.title; while (c.measureText(title).width > W - 200 && title.length > 3) title = title.slice(0, -2);
  c.fillText(`${title}, ${d.getDate()}-${MON[d.getMonth()]}, ${d.getFullYear()}`, W / 2, 1100);
  // pastki qism
  rr(80, 1160, W - 160, 110, 10); c.fillStyle = 'rgba(255,255,255,.14)'; c.fill();
  c.fillStyle = '#fff'; c.font = `800 34px ${F}`; c.fillText('topexams.uz', W / 2, 1212);
  c.fillStyle = 'rgba(255,255,255,.7)'; c.font = `italic 500 21px Georgia, serif`; c.fillText("Taxminiy natija, rasmiy IELTS sertifikati emas.", W / 2, 1247);

  const blob = () => new Promise((res) => cv.toBlob(res, 'image/png'));
  const msg = (t) => ($('#certmsg').textContent = t);
  $('#dl').onclick = () => { const a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = 'top-exams-mock-natija.png'; a.click(); };
  if ($('#sh')) $('#sh').onclick = async () => {
    const f = new File([await blob()], 'top-exams-mock-natija.png', { type: 'image/png' });
    if (!navigator.canShare({ files: [f] })) return msg("Bu qurilmadan yuborib bo'lmadi, rasmni yuklab oling.");
    try { await navigator.share({ files: [f], text: `IELTS Mock exam: umumiy band ${v.overall}. topexams.uz` }); } catch {}
  };
  $('#tg').onclick = async (e) => {
    e.target.disabled = true; msg('Yuborilmoqda…');
    try {
      const r = await fetch(`/api/mock-runs/${v.id}/cert`, { method: 'POST', headers: { 'Content-Type': 'image/png' }, body: await blob() });
      const j = await r.json(); if (!r.ok) throw new Error(j.error);
      msg('Rasm botga yuborildi. Telegram\'dan do\'stlaringizga ulashsangiz bo\'ladi.');
    } catch (x) { msg(x.message); e.target.disabled = false; }
  };
}

// ---------- Admin: mock to'plamlari ----------

// ---------- Bosh sahifa paneli: bugungi reja, maqsad, yangi qo'shilganlar ----------
const BANDS = [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5];
const daysTo = (d) => Math.ceil((Date.parse(d + 'T00:00:00+05:00') - Date.now()) / 864e5);
const SKILL_COLOR = { listening: '#552583', reading: '#2f8a6e', writing: '#e9a50f', speaking: '#c9573a' };
const tabOfSection = (sec) => Object.entries(TAB_SECTION).find(([, v]) => v === sec)?.[0] || sec;

async function dashboard() {
  const box = $('#dash');
  if (!box || !me) return;
  const [h, attempts, p] = await Promise.all([api('home'), api('attempts'), api('plan')]);
  if (!box.isConnected) return;
  const done = attempts.filter((a) => a.status === 'done' && a.band != null);
  const current = done.length ? ieltsRoundC(done.slice(0, 5).reduce((n, a) => n + a.band, 0) / Math.min(done.length, 5)) : null;

  // Bugungi reja (haftalik rejaning bugungi kuni)
  const plan = dailyBlock(p);

  // Maqsad va imtihon sanasi
  let goal;
  if (me.goal) {
    const left = me.exam ? daysTo(me.exam) : null, pct = current ? Math.min(100, Math.round((current / me.goal) * 100)) : 0;
    goal = `<div class="panel goal"><div class="row"><h3>Maqsadim</h3><button class="link small" id="editGoal">O'zgartirish</button></div>
      <div class="gnums"><div><b>${me.goal.toFixed(1)}</b><small>maqsad band</small></div><div><b>${current != null ? current.toFixed(1) : '—'}</b><small>hozirgi daraja</small></div>
        <div><b>${left == null ? '—' : left > 0 ? left : left === 0 ? 'Bugun' : '✓'}</b><small>${left == null ? 'imtihon sanasi yo\'q' : left > 0 ? 'kun qoldi' : left === 0 ? 'imtihon kuni!' : 'imtihon o\'tdi'}</small></div></div>
      <div class="gbar"><i style="width:${pct}%"></i></div>
      <p class="mute small" style="margin:8px 0 0">${current == null ? "Bitta test ishlang, darajangizni aniqlaymiz." : current >= me.goal ? "Maqsadga yetdingiz! Endi balandroq maqsad qo'ysangiz ham bo'ladi" : `Maqsadgacha ${(me.goal - current).toFixed(1)} band. Xatolar daftari va zaif savol turlariga e'tibor bering.`}
      ${!me.exam || left < 0 ? ` <a href="#/idp">IELTS imtihon sanalarini ko'rish</a>` : ''}</p></div>`;
  } else {
    goal = `<form class="panel goal" id="goalForm"><h3>Maqsadingizni belgilang</h3><p class="mute small">Shunga qarab sizga reja tuzamiz.</p>
      <label>Maqsad band</label><div class="bandpick">${BANDS.map((b) => `<label><input type="radio" name="goal" value="${b}"${b === 6.5 ? ' checked' : ''}><span>${b.toFixed(1)}</span></label>`).join('')}</div>
      <label>Imtihon sanasi <span class="mute">(ixtiyoriy)</span></label><input type="date" name="exam" min="${new Date().toISOString().slice(0, 10)}">
      <button class="primary wide">Saqlash</button><div class="err"></div></form>`;
  }

  // Yangi qo'shilganlar
  const link = (r) => r.locked ? '#/practice/premium' : r.kind === 'quiz' ? '#/quiz/' + r.id : r.kind === 'test' ? '#/test/' + r.id : '#/practice/' + tabOfSection(r.section);
  const recent = h.recent.length ? `<h2 class="sec">Yangi qo'shilganlar</h2><div class="recent">${h.recent.map((r) => `<a class="rc" href="${link(r)}">${ib(r.kind === 'material' ? 'reading' : r.skill)}<span><b${r.locked ? ' class="bl"' : ''}>${esc(r.title)}</b><small class="mute">${r.kind === 'material' ? 'Material' : SKILL_UZ[r.skill] || { speaking: 'Speaking', tkt: 'TKT' }[r.skill] || r.skill}${r.created ? ', ' + new Date(r.created).toLocaleDateString('uz-UZ') : ''}</small></span>
      ${r.locked ? `<span class="badge gold">Premium</span>` : ''}</a>`).join('')}</div>` : '';

  const wr = $('#whrec'), ring = $('#whr'); if (wr) { wr.innerHTML = p.daily.all || p.days[0].exam ? recCard(p) : ''; wr.hidden = !wr.innerHTML; } // avval kunlik vazifa, tavsiya undan keyin
  if (ring) { // hozirgi band maqsadga nisbatan
    const g = me.goal, f = current == null ? 0 : Math.min(1, current / (g || 9));
    ring.innerHTML = `<svg viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="60"/><circle class="v" cx="70" cy="70" r="60" pathLength="100" style="--f:${Math.round(f * 100)}"/></svg><div><small>${current == null ? 'Bandingiz' : 'Hozir'}</small><b>${current == null ? '?' : current.toFixed(1)}</b><small>${g ? `maqsad ${g.toFixed(1)}` : '<a href="#/" id="whgoal">maqsad qo\'yish</a>'}</small></div>`;
    const wg = $('#whgoal'); if (wg) wg.onclick = (e) => { e.preventDefault(); $('#goalForm')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  }
  box.innerHTML = `${wr ? '' : recCard(p)}${plan}<div class="dash1">${goal}</div>`; bindRec(p); dailyLive(p);
  const feats = $('#feats'); if (feats && done.length < 3) feats.innerHTML = featuresGrid();
  const rbox = $('#recent'); if (rbox) rbox.innerHTML = recent;

  const gf = $('#goalForm');
  if (gf) gf.onsubmit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(gf));
    try { await api('profile', d); await refreshMe(); dashboard(); } catch (x) { gf.querySelector('.err').textContent = x.message; }
  };
  const eg = $('#editGoal');
  if (eg) eg.onclick = async () => { const g = me.goal; me.goal = null; try { await dashboard(); } finally { me.goal = g; } const f = $('#goalForm'); if (f) { const cur = await api('me'); f.querySelector(`[value="${cur.user.goal}"]`)?.click(); if (cur.user.exam) f.exam.value = cur.user.exam; } };
  if (store.get('editgoal')) { store.set('editgoal', 0); if (eg) await eg.onclick(); $('#goalForm')?.scrollIntoView({ block: 'center' }); }
}
const ieltsRoundC = (x) => Math.round(x * 2) / 2;

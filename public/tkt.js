// TKT bo'limi: imtihon tanlash (IELTS yoki TKT), TKT bosh sahifasi, atamalar lug'ati
let track = (() => { try { return /tkt/.test(localStorage.getItem('track')) ? 'tkt' : 'ielts'; } catch { return 'ielts'; } })();
document.body.dataset.track = track;
const TRACK_PAGES = { tkt: 'tkt', 'tkt-reg': 'tkt', practice: 'ielts', mock: 'ielts', idp: 'ielts', bc: 'ielts', typing: 'ielts', plan: 'ielts', about: 'ielts', test: 'ielts' };
function setTrack(t, save = true) {
  track = t === 'tkt' ? 'tkt' : 'ielts';
  document.body.dataset.track = track;
  document.querySelectorAll('[data-trk]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.trk === track));
  if (!save) return;
  store.set('track', track);
  if (me && me.track !== track) { me.track = track; api('track', { track }).catch(() => {}); }
}
// Kirganda: hisobda saqlangan tanlov qurilmadagidan ustun
function syncTrack() { if (me?.track && me.track !== track) setTrack(me.track); else setTrack(track, !!me && !me.track && store.get('track') != null); }
document.querySelectorAll('[data-trk]').forEach((b) => (b.onclick = () => { setTrack(b.dataset.trk); if (location.hash.length < 3) route(); else location.hash = '#/'; }));

const TKT_INFO = [
  ['m1', 'Module 1', "Til va til o'rgatish asoslari", "Grammatika, leksika va fonetika atamalari, o'quvchining xususiyatlari, dars yondashuvlari"],
  ['m2', 'Module 2', 'Dars rejalash va resurslar', "Dars maqsadi va bosqichlari, baholash turlari, darslik va qo'shimcha materiallar tanlash"],
  ['m3', 'Module 3', "O'quv jarayonini boshqarish", "O'qituvchining sinfdagi nutqi, sinfni boshqarish, o'quvchi xatolari bilan ishlash"],
];
const trackCards = () => `<div class="pick"><a href="#/practice" data-pick="ielts">${ib('practice')}<span><b>IELTS</b><small>To'rt bo'lim, mock imtihon, band va shaxsiy reja</small></span>${ic('arrow', 18)}</a>
  <a href="#/" data-pick="tkt">${ib('tkt')}<span><b>TKT</b><small>O'qituvchilar uchun: uchta modul, atamalar va testlar</small></span>${ic('arrow', 18)}</a></div>`;
const bindPick = () => $$('[data-pick]').forEach((a) => (a.onclick = (e) => { setTrack(a.dataset.pick); if (a.dataset.pick === 'tkt') { e.preventDefault(); if (location.hash.length < 3) route(); else location.hash = '#/'; } }));

const tktMod = (title) => (TKT_MODS.find(([, , re]) => re.test(title)) || [''])[0];
const TKT_TOPICS = { m1: ['Grammar', 'Lexis', 'Phonology', 'Functions and discourse', 'Language skills', 'How people learn', 'Teaching methods'], m2: ['Lesson aims and plans', 'Lesson stages and activities', 'Assessment', 'Resources and materials'], m3: ['Classroom language', 'Classroom management', 'Mistakes and feedback'] };
// baholash va xato turlari Module 1 testlarida ham so'raladi, o'sha atamalar u yerda ham ko'rinadi
const TKT_ALSO = { m1: ['Assessment', 'Mistakes and feedback'] };
// savol turi -> shu turga kerakli atamalar mavzusi
const TK_TERMS = { Grammatika: 'Grammar', Leksika: 'Lexis', 'Nutq funksiyalari': 'Functions and discourse', Fonetika: 'Phonology', "Til ko'nikmalari": 'Language skills', 'Xato turlari': 'Mistakes and feedback', "Til o'rganish jarayoni": 'How people learn', "O'qitish usullari va mashqlar": 'Teaching methods', 'Baholash turlari': 'Assessment', 'Dars maqsadlari': 'Lesson aims and plans', 'Dars rejasi va bosqichlari': 'Lesson stages and activities', 'Baholash topshiriqlari': 'Assessment', "Lug'at va ma'lumotnomalar": 'Resources and materials', 'Darslik bilan ishlash': 'Resources and materials', "Qo'shimcha material va vositalar": 'Resources and materials', "O'qituvchi nutqi": 'Classroom language', "O'quvchi nutqi funksiyalari": 'Functions and discourse', "O'quvchi xatolari": 'Mistakes and feedback', 'Sinfni boshqarish': 'Classroom management', "O'qituvchi rollari": 'Classroom management', Guruhlash: 'Classroom management', 'Tuzatish va fikr bildirish': 'Mistakes and feedback' };
const tkTermUrl = (x) => '#/topic/' + encodeURIComponent('TKT: ' + x), tkBack = (n) => { const m = store.get('tktmod'); return m && TKT_ALSO[m]?.includes(tkName(n)) ? m : tkModOf(n); };
const TKT_SKIN = { m1: '#1f5fae', m2: '#17705a', m3: '#b0356f' };
const tkName = (n) => n.replace(/^TKT: /, ''), tkModOf = (n) => Object.keys(TKT_TOPICS).find((m) => TKT_TOPICS[m].includes(tkName(n))) || 'm1';
const TK_TYPE = { m1: ['Grammatika', 'Leksika', 'Nutq funksiyalari', 'Fonetika', "Til ko'nikmalari", 'Xato turlari', "Til o'rganish jarayoni", "O'qitish usullari va mashqlar", 'Baholash turlari'], m2: ['Dars maqsadlari', 'Dars rejasi va bosqichlari', 'Baholash topshiriqlari', "Lug'at va ma'lumotnomalar", 'Darslik bilan ishlash', "Qo'shimcha material va vositalar"], m3: ["O'qituvchi nutqi", "O'quvchi nutqi funksiyalari", "O'quvchi xatolari", 'Sinfni boshqarish', "O'qituvchi rollari", 'Guruhlash', 'Tuzatish va fikr bildirish'] };
const tkRowMod = (a, r) => tktMod(a.title) || Object.keys(TK_TYPE).find((m) => TK_TYPE[m].includes(r[0])) || '';
const tkPct = (l) => { const r = l.flatMap((a) => a.rows || []); return r.length ? Math.round((r.filter((x) => x[1]).length / r.length) * 100) : null; };
// hamma TKT sahifalari uchun bitta joydan: testlar, natijalar, atama mavzulari
async function tktData() {
  const [all, mine, tm] = await Promise.all([api('quizzes'), me ? api('attempts').catch(() => []) : [], api('colloc?track=tkt&lite=1').catch(() => ({ topics: [] }))]);
  const tests = all.filter((t) => t.skill === 'tkt'), done = mine.filter((a) => a.skill === 'tkt' && a.rows).sort((x, y) => y.created - x.created), did = new Set(done.map((a) => a.title));
  const mods = TKT_INFO.map(([k, n, h, d]) => { const tp = tm.topics.filter((t) => tkModOf(t.name) === k || TKT_ALSO[k]?.includes(tkName(t.name))).sort((x, y) => (tkModOf(x.name) !== k) - (tkModOf(y.name) !== k)), ts = tests.filter((t) => tktMod(t.title) === k), dn = ts.filter((t) => did.has(t.title)).length;
    const lv = tp.reduce((x, t) => x + t.lv * 3, 0), st = tp.reduce((x, t) => x + t.stars, 0);
    return { k, n, h, d, topics: tp, tests: ts, done: dn, pct: tkPct(done.filter((a) => tktMod(a.title) === k)), terms: tp.reduce((x, t) => x + t.n, 0), stars: st, max: lv, prog: Math.round(((lv ? st / lv : 0) + (ts.length ? dn / ts.length : 0)) / (ts.length ? 2 : 1) * 100) }; });
  return { tests, done, did, mods, topics: tm.topics, today: tm.today || 0 };
}
const tkTopicCard = (t) => { const k = tkModOf(t.name), max = t.lv * 3; return `<button type="button" data-t="${esc(t.name)}" style="--c:${TKT_SKIN[k]}"><b data-raw>${esc(tkName(t.name))}</b><span>${t.uz ? `<em data-raw>${esc(t.uz)}</em>` : ''}${t.n} ta atama</span><i class="ct-b"><i style="width:${max ? Math.max(t.stars ? 4 : 0, (t.stars / max) * 100) : 0}%"></i></i><small>★ ${t.stars}/${max}</small></button>`; };
const bindTopics = () => $$('#app [data-t]').forEach((b) => (b.onclick = () => { location.hash = '#/topic/' + encodeURIComponent(b.dataset.t); }));
const tkSwitch = `<div class="hr-trk" role="group" aria-label="Imtihonni tanlang"><button type="button" id="tkielts" aria-pressed="false">IELTS</button><button type="button" class="on" aria-pressed="true">TKT</button></div>`;
const tkModCards = (mods) => `<div class="tkm">${mods.map((m) => `<a href="#/tkt/${m.k}" style="--c:${TKT_SKIN[m.k]}"><span class="tkm-n" aria-hidden="true">${m.k[1]}</span><div><small>${m.n}</small><b>${m.h}</b><p>${m.d}</p></div><div class="tkm-f"><i class="ct-b"><i style="width:${m.prog}%"></i></i><span>${m.terms} ta atama${m.tests.length ? `, ${m.tests.length} ta test` : ''}</span><strong>${m.prog}%</strong></div></a>`).join('')}</div>`;
// imtihon sanasi: hisobga bog'lab saqlanadi, boshqa qurilmada ham chiqadi
const tkKey = () => `tktexam:${me?.username}:`, tkDays = (d) => Math.round((Date.parse(d) - Date.parse(new Date().toLocaleDateString('sv'))) / 864e5);
async function tktHome() {
  const D = await tktData(), { tests, done, did, mods, topics } = D;
  const flash = [['elicit', "javobni o'quvchidan chiqarib olish"], ['realia', 'sinfga olib kelingan haqiqiy buyumlar'], ['scanning', "matndan aniq ma'lumotni qidirish"], ['rapport', "o'qituvchi va o'quvchi orasidagi iliq munosabat"]];
  const deck = `<div class="cx-a" aria-hidden="true">${flash.map(([t, u], k, a) => `<div style="--i:${k};--n:${a.length}"><b lang="en" data-raw>${t}</b><span data-raw>${u}</span></div>`).join('')}</div>`;
  const pref = me ? store.get('tktmod') : null, first = (l) => l.find((m) => m.k === pref) || l[0], ord = pref ? [first(mods), ...mods.filter((m) => m.k !== pref)] : mods;
  const nt = ord.flatMap((m) => m.topics).find((t) => !t.boss) || topics[0], lvl = tests.find((t) => t.kind === 'level' && !did.size), nx = lvl || ord.flatMap((m) => [...m.tests].sort((a, b) => (a.kind === 'mock') - (b.kind === 'mock') || tkNo(a) - tkNo(b))).find((t) => !did.has(t.title) && !t.locked), day0 = new Date().setHours(0, 0, 0, 0), tested = done.some((a) => a.created >= day0), wrong = done.some((a) => a.rows.some((x) => !x[1]));
  const ex = me ? store.get(tkKey()) : null, left = ex?.date ? tkDays(ex.date) : null, rest = tests.filter((t) => !did.has(t.title)).length, perDay = left > 0 && rest ? Math.max(1, Math.ceil(rest / left)) : 0;
  const tasks = me ? [lvl && { i: 'tkt', t: 'Darajangizni aniqlang', s: '30 ta savol, qaysi moduldan boshlashni bilasiz', h: '#/quiz/' + lvl.id }, nt && { ok: D.today >= 10, i: 'words', t: `10 ta atama o'rganing`, s: `${tkName(nt.name)}: ${Math.min(10, D.today)}/10 bajarildi`, h: '#/topic/' + encodeURIComponent(nt.name) }, nx && !lvl && { ok: tested, i: 'tkt', t: perDay > 1 ? `${perDay} ta test ishlang` : 'Bitta test ishlang', s: esc(nx.title), h: '#/quiz/' + nx.id }, wrong && { i: 'notebook', t: 'Eski xatolaringizni qaytaring', s: 'Xatolar daftaridan', h: '#/mistakes' }].filter(Boolean) : [];
  app.innerHTML = `<section class="mx cx tk">${sceneBg(6)}<div>${tkSwitch}<h1>${me ? `Salom, ${esc(me.username)}!` : "TKT'ga modullar bo'yicha tayyorlaning"}</h1>
      <p>${me ? (left > 0 ? `Imtihonga ${left} kun qoldi.` : left === 0 ? 'Imtihon bugun, omad!' : "Atamalarni o'yin bilan yodlang, keyin modul testlarini ishlang.") : "Teaching Knowledge Test ingliz tili o'qituvchilari uchun. Atamalarni o'yin bilan yodlaysiz, har modulni alohida ishlaysiz."}</p>
      <div class="px-c">${me ? (nt ? `<a class="btn" href="#/topic/${encodeURIComponent(nt.name)}">${nt.stars ? 'Davom ettirish' : "Atamalardan boshlash"}${ic('arrow', 18)}</a>` : '') : `<a class="btn" href="#/signin">Bepul boshlash${ic('arrow', 18)}</a>`}</div>
      <dl><div><dt>atama</dt><dd>${topics.reduce((n, t) => n + t.n, 0)}</dd></div><div><dt>test</dt><dd>${me && tests.length ? `${did.size}<small>/${tests.length}</small>` : tests.length || '…'}</dd></div><div><dt>modul</dt><dd>3</dd></div></dl></div>${deck}</section>
    ${tasks.length ? `<section class="tkd"><header><h2 class="sec">Bugungi reja</h2><label>${ic('clock', 17)}<span>${ex?.date ? 'Imtihon' : 'Imtihon sanasi'}</span><input type="date" id="tkdate" value="${esc(ex?.date || '')}" min="${new Date().toLocaleDateString('sv')}"></label></header><ol>${tasks.map((x, k) => `<li class="${x.ok ? 'ok' : ''}"><a href="${x.h}"><i>${x.ok ? ic('check', 20) : k + 1}</i><span><b>${x.t}</b><small>${x.s}</small></span>${ic('arrow', 18)}</a></li>`).join('')}</ol></section>` : ''}
    <div id="resume"></div>
    <h2 class="sec">Modullar</h2>${tkModCards(mods)}
    <h2 class="sec">Foydali bo'limlar</h2><div class="cmodes">${[['words', "Atamalar lug'ati", "Mavzular bo'yicha, o'yin bilan", '#/tkt/terms'], ['notebook', 'Xatolar daftari', "Xato savollarni qayta ishlaysiz", '#/mistakes'], ['progress', 'Natijalarim', "Har modul bo'yicha foizingiz", '#/progress']].map(([i, t, d, h]) => `<a class="cmode" href="${h}">${ic(i, 24)}<span><b>${t}</b><small>${d}</small></span></a>`).join('')}</div>
    <section class="regs one"><h2 class="sec">Imtihonga ro'yxatdan o'tish</h2><a class="banner" href="#/tkt-reg"><span class="logos rg-tkt">TKT</span><span class="rg-t"><b>TKT'ga ro'yxatdan o'tish</b><small>Saytdan yoki botdan ro'yxatdan o'tasiz. Modullarni bittalab topshirsa ham bo'ladi</small></span><span class="rg-go">Ro'yxatdan o'tish</span></a></section>`;
  $('#tkielts').onclick = () => document.querySelector('.trk [data-trk=ielts]').click();
  if ($('#tkdate')) $('#tkdate').onchange = (e) => { e.target.value ? store.set(tkKey(), { date: e.target.value }) : store.del(tkKey()); tktHome(); };
  if (me) resumeBlock();
}
// Bitta modul: tepada tavsiya, ostida ikki bo'lim — testlar va atamalar
async function tktModule(k) {
  const D = await tktData(), m = D.mods.find((x) => x.k === k), list = [...m.tests].sort(tkOrder), plain = list.filter((t) => t.kind !== 'mock'), mocks = list.filter((t) => t.kind === 'mock');
  const nt = m.topics.find((t) => !t.boss) || m.topics[0], nx = plain.find((t) => !D.did.has(t.title) && !t.locked) || mocks.find((t) => !D.did.has(t.title) && !t.locked), half = me && list.find((t) => Object.values(store.get(`quiz:${me.username}:${t.id}`) || {}).some(Boolean));
  const G = []; for (let i = 0; i < plain.length; i += 10) G.push(plain.slice(i, i + 10)); const groups = G.map((g) => [g.length > 1 ? `${tkNo(g[0])}–${tkNo(g.at(-1))}` : String(tkNo(g[0])), g]); if (mocks.length) groups.push(['Mock', mocks]);
  let tab = tktModule.tab?.[k] || (m.done || half ? 'tests' : 'terms'), gi = Math.max(0, groups.findIndex(([, g]) => g.includes(half || nx)));
  if (me) store.set('tktmod', k);
  const draw = () => {
    (tktModule.tab ||= {})[k] = tab; const T = tab === 'tests', go1 = T ? (half ? ['#/quiz/' + half.id, `Davom ettirish: ${half.title.replace(/^Module \d: /, '')}`] : nx ? ['#/quiz/' + nx.id, `${m.done ? 'Navbatdagi' : 'Boshlash'}: ${nx.title.replace(/^Module \d: /, '')}`] : null) : nt ? ['#/topic/' + encodeURIComponent(nt.name), `${nt.step ? 'Davom ettirish' : 'Boshlash'}: ${tkName(nt.name)}${nt.boss ? '' : nt.step < nt.lv ? `, ${nt.step + 1}-bosqich` : ', yakuniy sinov'}`] : null;
    app.innerHTML = `<a class="link" href="#/">← TKT</a><section class="mx tp tkh">${sceneBg(6)}<div><h1>${m.n}</h1><p class="tp-u">${m.h}</p>
      <div class="tp-s">${m.tests.length ? `<div><b>${m.done}<small>/${m.tests.length}</small></b><span>test</span></div>` : ''}<div><b>${m.stars}<small>/${m.max}</small></b><span>yulduz</span></div><div><b>${m.pct == null ? '—' : m.pct + '%'}</b><span>to'g'ri javob</span></div></div>
      <div class="px-c">${go1 ? `<a class="btn" href="${go1[0]}">${esc(go1[1])}${ic('arrow', 18)}</a>` : ''}</div></div></section>
      <nav class="tt" role="tablist">${[['terms', `Atamalar (${m.terms})`], ['tests', `Testlar (${m.tests.length})`]].map(([x, n]) => `<button type="button" role="tab" aria-selected="${x === tab}" data-tt="${x}">${n}</button>`).join('')}</nav>
      ${T ? (groups.length ? `${groups.length > 1 ? `<nav class="ts tkg" aria-label="Testlar guruhi">${groups.map(([n, g], i) => { const d = g.filter((t) => D.did.has(t.title)).length; return `<button type="button" data-gi="${i}" aria-pressed="${i === gi}">${d === g.length ? ic('check', 15) : ''}${n}<i>${d}/${g.length}</i></button>`; }).join('')}</nav>` : ''}<div class="tlist" id="grid">${tktRows(groups[gi][1], D.done)}</div>` : empty('cap', 'Testlar tez orada', "Testlarni joylayapmiz. Hozircha atamalarni o'rganib turing."))
        : `<p class="mute tkh-p">${m.stars || m.done ? "Mavzuni tanlang. Har birida o'yin va so'zlar ro'yxati bor." : "Testdan oldin shu atamalar bilan tanishib chiqing. Bilsangiz, to'g'ridan-to'g'ri testga o'ting."}</p><div class="ct">${m.topics.map(tkTopicCard).join('')}</div>`}`;
    bindTopics(); $$('[data-tt]').forEach((x) => (x.onclick = () => { tab = x.dataset.tt; const y = scrollY; draw(); scrollTo(0, y); })); $$('[data-gi]').forEach((x) => (x.onclick = () => { gi = +x.dataset.gi; const y = scrollY; draw(); scrollTo(0, y); }));
  };
  draw();
}
const tkNo = (t) => +(/(\d+)$/.exec(t.title)?.[1] || 0), tkOrder = (a, b) => (a.kind === 'level' ? -1 : b.kind === 'level' ? 1 : 0) || tktMod(a.title).localeCompare(tktMod(b.title)) || (b.kind === 'mock') - (a.kind === 'mock') || tkNo(a) - tkNo(b) || a.id - b.id;
const tktRow = (t, r) => { return testRow({ icon: t.kind === 'mock' ? 'target' : t.kind === 'level' ? 'progress' : 'tkt', cls: `sk-tkt${r ? ' isdone' : ''}${t.kind === 'mock' ? ' tk-mock' : ''}`, title: t.title, sub: t.kind === 'level' ? '3 modul' : t.kind === 'mock' ? "To'liq sinov" : '', cols: [`${t.count} savol`, `${t.count} daqiqa`], res: r ? `<b>${r.correct}</b> / ${r.total}` : '', premium: t.premium, lock: !me || t.locked, href: !me ? '#/signin' : t.locked ? '#/practice/premium' : '#/quiz/' + t.id, act: me && t.locked ? 'Ochish' : r ? 'Yana ishlash' : 'Boshlash' }); };
const tktRows = (list, done) => { const best = new Map(); done.forEach((a) => { const r = { correct: a.rows.filter((x) => x[1]).length, total: a.rows.length }; if (!best.has(a.title) || best.get(a.title).correct < r.correct) best.set(a.title, r); });
  return [...list].sort(tkOrder).map((t) => tktRow(t, best.get(t.title))).join(''); };
// natijadan keyin: shu moduldagi navbatdagi test
async function tktNext(box, a) {
  const D = await tktData(), m = D.mods.find((x) => x.k === tktMod(a.snapshot.title)) || D.mods.map((x) => ({ x, p: tkPct([{ rows: a.result.rows.filter((r) => tkRowMod({ title: '' }, [r.type]) === x.k).map((r) => [r.type, r.ok]) }]) ?? 101 })).sort((x, y) => x.p - y.p)[0].x, n = [...m.tests].sort(tkOrder).find((t) => !D.did.has(t.title) && t.kind !== 'mock' && !t.locked); if (!box.isConnected) return;
  // eng ko'p xato qilingan mavzular: o'sha atamalarga havola
  const by = new Map(); a.result.rows.forEach((r) => { const z = TK_TERMS[r.type]; if (!z) return; const v = by.get(z) || [0, 0]; v[0] += r.ok ? 1 : 0; v[1]++; by.set(z, v); });
  const weak = [...by].filter(([, v]) => v[1] - v[0] >= 2 && v[0] / v[1] < 0.75).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1]).slice(0, 3);
  box.innerHTML = `${weak.length ? `<section class="tkd"><h2 class="sec">Shu atamalarni takrorlang</h2><ol>${weak.map(([z, v]) => `<li class="bad"><a href="${tkTermUrl(z)}"><i>${Math.round((v[0] / v[1]) * 100)}%</i><span><b lang="en">${z}</b><small>${v[1]} savoldan ${v[1] - v[0]} tasi xato</small></span>${ic('arrow', 18)}</a></li>`).join('')}</ol></section>` : ''}<section class="tkd"><h2 class="sec">Endi nima qilamiz</h2><ol>${n ? `<li><a href="#/quiz/${n.id}"><i>1</i><span><b>${esc(n.title)}</b><small>Navbatdagi test</small></span>${ic('arrow', 18)}</a></li>` : ''}<li><a href="#/tkt/${m.k}"><i>${n ? 2 : 1}</i><span><b>${m.n} atamalari</b><small>${m.h}</small></span>${ic('arrow', 18)}</a></li></ol></section>`;
}
// Natijalar: har modul bo'yicha foiz
function tktStats(list) {
  const rows = (f) => list.filter((a) => a.rows && f(a)).flatMap((a) => a.rows), all = rows(() => true); if (!all.length) return '';
  const ring = (p, c) => `<div class="mh-r sm"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" pathLength="100"/><circle class="v" cx="60" cy="60" r="52" pathLength="100" style="--f:${p || 0};stroke:${c}"/></svg><div><b>${p == null ? '—' : p + '%'}</b></div></div>`;
  const by = TKT_INFO.map(([k, n, h]) => { const r = list.flatMap((a) => (a.rows || []).filter((x) => tkRowMod(a, x) === k)); return { k, n, h, t: r.length, p: r.length ? Math.round((r.filter((x) => x[1]).length / r.length) * 100) : null }; }), low = by.filter((x) => x.p != null).sort((x, y) => x.p - y.p)[0];
  const ty = new Map(); all.forEach(([t, ok]) => { if (!t || t === 'Other') return; const x = ty.get(t) || [0, 0]; x[0] += ok ? 1 : 0; x[1]++; ty.set(t, x); }); const top = [...ty].filter(([, x]) => x[1] > 2).map(([t, x]) => [t, Math.round((x[0] / x[1]) * 100), x]).sort((a, b) => a[1] - b[1]).slice(0, 8);
  return `<section class="mx tk tkr">${sceneBg(5)}<div><h2>Modullar bo'yicha natijangiz</h2><p>${low && low.p < 70 ? `${low.n} ustida ko'proq ishlang: to'g'ri javoblar ${low.p}%.` : 'Yaxshi ketyapsiz, shu tarzda davom eting.'}</p>${low ? `<div class="px-c"><a class="btn" href="#/tkt/${low.k}">${low.n}${ic('arrow', 18)}</a></div>` : ''}</div>
    <div class="tkr-r">${by.map((x) => `<a href="#/tkt/${x.k}">${ring(x.p, { m1: '#8fc0ff', m2: '#6fe0b4', m3: '#ff9fc6' }[x.k])}<b>${x.n}</b><small>${x.t ? `${x.t} ta savol` : 'ishlanmagan'}</small></a>`).join('')}</div></section>
    ${top.length > 1 ? `<div class="panel ta"><h3>Savol turlari</h3>${top.map(([t, p, x]) => `<div class="tk-row"><span><b>${esc(t)}</b>${TK_TERMS[t] && p < 75 ? `<small><a href="${tkTermUrl(TK_TERMS[t])}">Atamalarini takrorlash</a></small>` : ''}</span><span class="lw-bar"><i style="width:${p}%"></i></span><b>${p}%</b><small>${x[0]}/${x[1]}</small></div>`).join('')}</div>` : ''}`;
}

// Atamalar: mavzular va hammasi bo'ylab qidiruv
async function tktTerms() {
  const d = await api('colloc?track=tkt'), mod = store.get('tkgr') || '';
  const row = (x) => `<details class="citem"><summary><span class="cbox b${x.box}"></span><b lang="en" data-raw>${esc(x.phrase)}</b><span class="mute" data-raw>${esc(x.uz || '')}</span></summary><ul>${exHtml(x)}</ul></details>`, known = d.items.filter((x) => x.box >= 3).length, due = d.items.filter((x) => x.seen && x.due <= Date.now() && x.box < 5), pool = due.length ? due : d.items.filter((x) => !x.seen);
  app.innerHTML = `${tktTabs('terms')}<section class="mx cx tk">${sceneBg(6)}<div><h1>Atamalar lug'ati</h1><p>TKT'da so'raladigan atamalar: o'zbekcha izohi, misoli va o'yini bilan.</p><div class="px-c"><button type="button" class="btn" id="tkgo">${due.length ? `${Math.min(10, due.length)} ta atamani takrorlash` : 'Bugungi 10 ta atama'}${ic('arrow', 18)}</button></div>
      <dl><div><dt>yodlandi</dt><dd>${known}<small>/${d.total}</small></dd></div><div><dt>mavzu</dt><dd>${d.topics.length}</dd></div></dl></div>
      <div class="cx-a" aria-hidden="true">${d.items.filter((_, i) => i % 41 === 3).slice(0, 4).map((x, k, a) => `<div style="--i:${k};--n:${a.length}"><b lang="en" data-raw>${esc(x.phrase)}</b><span data-raw>${esc(x.uz)}</span></div>`).join('')}</div></section>
    <div class="cs"><label>${ic('search', 20)}<input id="cfind" type="search" autocomplete="off" placeholder="Atama yoki izohini qidiring"></label></div><div class="clist" id="clist" hidden></div>
    <div id="cmain"><nav class="ts" aria-label="Modullar">${[['', 'Hammasi'], ...TKT_INFO].map(([k, n]) => `<button type="button" data-g="${k}" aria-pressed="${k === mod}">${n}</button>`).join('')}</nav>
      ${TKT_INFO.map(([k, n, h]) => `<section data-gr="${k}"><h2 class="sec">${n}: ${h}</h2><div class="ct">${d.topics.filter((t) => tkModOf(t.name) === k).map(tkTopicCard).join('')}</div></section>`).join('')}</div>`;
  bindTopics(); const show = (g) => { store.set('tkgr', g); $$('#app [data-g]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.g === g)); $$('#app [data-gr]').forEach((x) => (x.hidden = !!g && x.dataset.gr !== g)); }; show(mod); $$('#app [data-g]').forEach((b) => (b.onclick = () => show(b.dataset.g)));
  $('#tkgo').onclick = () => { if (!me) return (location.hash = '#/signin'); collocCards(pool.length ? pool : d.items, 10); };
  const f = $('#cfind'); f.oninput = () => { const v = f.value.trim().toLowerCase(), on = v.length > 1; $('#clist').hidden = !on; $('#cmain').hidden = on; if (on) $('#clist').innerHTML = d.items.filter((x) => (x.phrase + ' ' + x.uz).toLowerCase().includes(v)).slice(0, 40).map(row).join('') || `<p class="mute cno">Hech narsa topilmadi. Boshqa so'z yozib ko'ring.</p>`; };
}
const tktTabs = (on) => `<nav class="ptabs" aria-label="TKT bo'limlari">${[['tests', 'Testlar', '#/tkt'], ['terms', 'Atamalar', '#/tkt/terms'], ['reg', "Ro'yxatdan o'tish", '#/tkt-reg']].map(([k, n, h]) => `<a href="${h}" class="${k === on ? 'on' : ''}">${n}</a>`).join('')}</nav>`;

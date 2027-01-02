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
const tkModCards = (mods) => `<div class="tkm">${mods.map((m) => `<a href="#/tkt/${m.k}" style="--c:${TKT_SKIN[m.k]}"><span class="tkm-n" aria-hidden="true">${m.k[1]}</span><div><small>${m.n}</small><b>${m.h}</b><p>${m.d}</p></div><div class="tkm-f"><i class="ct-b"><i style="width:${m.prog}%"></i></i><span>${m.tests.length ? `${m.tests.length} ta test, ` : ''}${m.terms} ta atama</span><strong>${m.prog}%</strong></div></a>`).join('')}</div>`;
// birinchi (yoki navbatdagi) test: katta karta, ikki rejim darrov tanlanadi
const tkHero = (t, n, k) => { const m = tktMod(t.title), no = tkNo(t), go = me && Object.values(store.get(`quiz:${me.username}:${t.id}`) || {}).filter(Boolean).length, url = (x) => (me ? `#/quiz/${t.id}${x ? '/' + x : ''}` : '#/signin');
  return `<section class="tkb" style="--c:${TKT_SKIN[m] || '#552583'}"><div class="tkb-n" aria-hidden="true">${no || ic('progress', 60)}</div><div><small>${go ? 'Yarim qolgan test' : n ? 'Navbatdagi test' : 'Birinchi test'}</small><h2>${esc(k ? t.title.replace(/^Module \d: /, '') : t.title)}</h2><p>${go ? `${t.count} ta savoldan ${go} tasiga javob bergansiz` : `${t.count} ta savol, har biriga izoh bor`}</p>
    <div class="tkb-b">${go ? `<a class="y" href="${url()}">Davom ettirish${ic('arrow', 18)}</a>` : `<a class="y" href="${url('study')}">Mashq qilib ishlash${ic('arrow', 18)}</a><a href="${url('exam')}">${ic('clock', 18)}Imtihondagidek</a>`}</div></div></section>`; };
// testlar: raqamli katakchalar, ishlangani foizi bilan
const tkTiles = (list, done, nx) => { const best = new Map(); done.forEach((a) => { const p = Math.round((a.rows.filter((x) => x[1]).length / a.rows.length) * 100); if (!(best.get(a.title) >= p)) best.set(a.title, p); });
  return `<div class="tkq">${list.map((t) => { const p = best.get(t.title), h = me && p == null && Object.values(store.get(`quiz:${me.username}:${t.id}`) || {}).some(Boolean); return `<a href="${!me ? '#/signin' : t.locked ? '#/practice/premium' : '#/quiz/' + t.id}" class="${p != null ? (p >= 70 ? 'g' : 'm') : h ? 'h' : t === nx ? 'n' : ''}" aria-label="${esc(t.title)}${p != null ? `, ${p}%` : ''}"><b>${tkNo(t)}</b><small>${t.locked ? ic('lock', 14) : p != null ? p + '%' : h ? 'yarim' : t === nx ? 'boshlang' : 'yangi'}</small></a>`; }).join('')}</div>`; };
// 5 ta savollik sinov: kirmasdan, javobi darrov chiqadi
async function tkTry(box) {
  const Q = await api('tkt/sample').catch(() => []); if (!box?.isConnected || Q.length < 3) return; let i = 0, ok = 0;
  const draw = () => {
    const x = Q[i]; if (!x) { const p = ok / Q.length; box.innerHTML = `<section class="tky end"><b class="tky-r">${ok}<small>/${Q.length}</small></b><h2>${p === 1 ? 'Hammasini topdingiz!' : p >= 0.6 ? 'Yaxshi boshladingiz' : "Hali o'rganadigan joyi bor"}</h2><p>${p >= 0.6 ? "Endi to'liq testda o'zingizni sinab ko'ring." : 'Xavotir olmang: testlarda har savolning izohi bor, ishlab o\'rganasiz.'}</p><div class="tkb-b"><a class="y" href="${me ? '#/tkt' : '#/signin'}">${me ? 'Testlarga o\'tish' : 'Bepul kirib, testni boshlash'}${ic('arrow', 18)}</a><button type="button" id="tkre">Qaytadan</button></div></section>`; $('#tkre').onclick = () => { i = ok = 0; draw(); }; if (p === 1) confetti(box.firstChild, 50, 30, 50); return; }
    box.innerHTML = `<section class="tky"><header><b>O'zingizni sinab ko'ring</b><span>${i + 1} / ${Q.length}</span></header><div class="tky-p"><i style="width:${(i / Q.length) * 100}%"></i></div><small>Module ${x.m}, ${esc(x.type)}</small><p class="tky-i" lang="en">${rich(x.instr)}</p><h3 lang="en">${rich(x.q)}</h3><div class="tz-o">${x.options.map((o) => `<label data-o="${esc(o)}" tabindex="0" role="button"><u>${esc(o[0])}</u><span lang="en">${rich(o.slice(3))}</span></label>`).join('')}</div><div class="tky-e" role="status"></div></section>`;
    const pick = (b) => { if (b.parentElement.classList.contains('done')) return; b.parentElement.classList.add('done', 'tz'); const good = b.dataset.o === x.answer; ok += good; $$('.tky [data-o]').forEach((y) => { if (y.dataset.o === x.answer) y.classList.add('right'); else if (y === b) y.classList.add('wrong'); }); buzz(good); $('.tky-e').innerHTML = `<p><b>${good ? "To'g'ri!" : "Xato."}</b> <span lang="en">${rich(x.explain || '')}</span></p><button type="button" class="primary" id="tkn">${i === Q.length - 1 ? "Natijani ko'rish" : 'Keyingi savol'}</button>`; $('#tkn').onclick = () => { i++; draw(); }; $('.tky-p i').style.width = ((i + 1) / Q.length) * 100 + '%'; };
    $$('.tky [data-o]').forEach((b) => { b.onclick = () => pick(b); b.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(b); } }; });
  };
  draw();
}
// imtihon sanasi: hisobga bog'lab saqlanadi, boshqa qurilmada ham chiqadi
const tkKey = () => `tktexam:${me?.username}:`, tkDays = (d) => Math.round((Date.parse(d) - Date.parse(new Date().toLocaleDateString('sv'))) / 864e5);
async function tktHome() {
  const [D, now] = await Promise.all([tktData(), me ? api('tkt/today').catch(() => null) : null]), { tests, done, did, mods, topics } = D;
  const flash = [['elicit', "javobni o'quvchidan chiqarib olish"], ['realia', 'sinfga olib kelingan haqiqiy buyumlar'], ['scanning', "matndan aniq ma'lumotni qidirish"], ['rapport', "o'qituvchi va o'quvchi orasidagi iliq munosabat"]];
  const deck = `<div class="cx-a" aria-hidden="true">${flash.map(([t, u], k, a) => `<div style="--i:${k};--n:${a.length}"><b lang="en" data-raw>${t}</b><span data-raw>${u}</span></div>`).join('')}</div>`;
  const pref = me ? store.get(tkKey())?.mod || store.get('tktmod') : null, first = (l) => l.find((m) => m.k === pref) || l[0], ord = pref ? [first(mods), ...mods.filter((m) => m.k !== pref)] : mods;
  const nt = ord.flatMap((m) => m.topics).find((t) => !t.boss) || topics[0], lvl = tests.find((t) => t.kind === 'level' && !did.size), nx = lvl || ord.flatMap((m) => [...m.tests].sort(tkOrder)).find((t) => !did.has(t.title) && !t.locked), day0 = new Date().setHours(0, 0, 0, 0), tested = done.some((a) => a.created >= day0), wrong = done.some((a) => a.rows.some((x) => !x[1]));
  const ex = me ? store.get(tkKey()) : null, left = ex?.date ? tkDays(ex.date) : null, exm = ex?.mod || '', rest = tests.filter((t) => !did.has(t.title) && (!exm || tktMod(t.title) === exm)).length, perDay = left > 0 && rest ? Math.max(1, Math.ceil(rest / left)) : 0;
  const tasks = me ? [lvl && { i: 'tkt', t: 'Darajangizni aniqlang', s: '30 ta savol, qaysi moduldan boshlashni bilasiz', h: '#/quiz/' + lvl.id }, nx && !lvl && { ok: now ? now.tests >= Math.max(1, perDay) : tested, i: 'tkt', t: perDay > 1 ? `${perDay} ta test ishlang` : 'Bitta test ishlang', s: esc(nx.title), h: '#/quiz/' + nx.id }, did.size && { ok: now?.practice >= 10, i: 'target', t: now?.weak[0] ? 'Zaif mavzulardan 15 ta savol' : '10 ta savollik mavzu mashqi', s: now?.weak[0] ? `${esc(now.weak[0].type)}: hozircha ${now.weak[0].pct}%` : '5–7 daqiqa', h: now?.weak[0] ? tkDrill('') : '#/tkt/mashq' }, nt && { ok: D.today >= 10, i: 'words', t: `10 ta atama o'rganing`, s: `${tkName(nt.name)}: ${Math.min(10, D.today)}/10 bajarildi`, h: '#/topic/' + encodeURIComponent(nt.name) }, wrong && { ok: now?.fixed >= 5, i: 'notebook', t: 'Eski xatolaringizni qaytaring', s: now?.fixed ? `Bugun ${now.fixed} ta xato tuzatdingiz` : 'Xatolar daftaridan 5 ta', h: '#/mistakes' }].filter(Boolean) : [];
  app.innerHTML = `<section class="mx cx tk">${sceneBg(6)}<div>${tkSwitch}<h1>${me ? `Salom, ${esc(me.username)}!` : "TKT'ga modullar bo'yicha tayyorlaning"}</h1>
      <p>${me ? (left > 0 ? `Imtihonga ${left} kun qoldi.` : left === 0 ? 'Imtihon bugun, omad!' : "Test ishlang, xatolaringizdan o'rganing. Har savolning izohi bor.") : "Teaching Knowledge Test ingliz tili o'qituvchilari uchun. 93 ta to'liq test, har savolga izoh. Hammasi bepul."}</p>
      <div class="px-c">${me ? (nx ? `<a class="btn" href="#/quiz/${nx.id}">${lvl ? 'Darajani aniqlash' : done.length ? 'Navbatdagi test' : 'Birinchi testni boshlash'}${ic('arrow', 18)}</a>` : nt ? `<a class="btn" href="#/topic/${encodeURIComponent(nt.name)}">Atamalarni takrorlash${ic('arrow', 18)}</a>` : '') : `<a class="btn" href="#/signin">Bepul boshlash${ic('arrow', 18)}</a>`}</div>
      <dl><div><dt>test</dt><dd>${me && tests.length ? `${did.size}<small>/${tests.length}</small>` : tests.length || '…'}</dd></div><div><dt>atama</dt><dd>${topics.reduce((n, t) => n + t.n, 0)}</dd></div><div><dt>modul</dt><dd>3</dd></div></dl></div>${deck}</section>
    ${tasks.length ? `<section class="tkd"><header><h2 class="sec">Bugungi reja</h2><label>${ic('clock', 17)}<span>${ex?.date ? 'Imtihon' : 'Imtihon sanasi'}</span><input type="date" id="tkdate" value="${esc(ex?.date || '')}" min="${new Date().toLocaleDateString('sv')}">${ex?.date ? `<select id="tkexm" aria-label="Qaysi modul"><option value="">Uch modul</option>${TKT_INFO.map(([k, n]) => `<option value="${k}" ${k === exm ? 'selected' : ''}>${n}</option>`).join('')}</select>` : ''}</label></header><ol>${tasks.map((x, k) => `<li class="${x.ok ? 'ok' : ''}"><a href="${x.h}"><i>${x.ok ? ic('check', 20) : k + 1}</i><span><b>${x.t}</b><small>${x.s}</small></span>${ic('arrow', 18)}</a></li>`).join('')}</ol></section>` : ''}
    <div id="resume"></div>${done.length ? '' : '<div id="tktry"></div>'}
    <h2 class="sec">Modullar</h2>${tkModCards(mods)}
    <h2 class="sec">Foydali bo'limlar</h2><div class="cmodes">${[['target', "Mavzu bo'yicha mashq", '10 ta savol, 5–7 daqiqa', '#/tkt/mashq'], ['words', "Atamalar lug'ati", "Mavzular bo'yicha, o'yin bilan", '#/tkt/terms'], ['notebook', 'Xatolar daftari', "Xato savollarni qayta ishlaysiz", '#/mistakes'], ['progress', 'Natijalarim', "Har modul bo'yicha foizingiz", '#/progress']].map(([i, t, d, h]) => `<a class="cmode" href="${h}">${ic(i, 24)}<span><b>${t}</b><small>${d}</small></span></a>`).join('')}</div>
    <section class="regs one"><h2 class="sec">Imtihonga ro'yxatdan o'tish</h2><a class="banner" href="#/tkt-reg"><span class="logos rg-tkt">TKT</span><span class="rg-t"><b>TKT'ga ro'yxatdan o'tish</b><small>Saytdan yoki botdan ro'yxatdan o'tasiz. Modullarni bittalab topshirsa ham bo'ladi</small></span><span class="rg-go">Ro'yxatdan o'tish</span></a></section>`;
  if ($('#tktry')) tkTry($('#tktry'));
  $('#tkielts').onclick = () => document.querySelector('.trk [data-trk=ielts]').click();
  if ($('#tkdate')) $('#tkdate').onchange = (e) => { e.target.value ? store.set(tkKey(), { date: e.target.value, mod: exm }) : store.del(tkKey()); tktHome(); };
  if ($('#tkexm')) $('#tkexm').onchange = (e) => { store.set(tkKey(), { date: ex.date, mod: e.target.value }); tktHome(); };
  if (me) resumeBlock();
}
// Bitta modul: tepada tavsiya, ostida ikki bo'lim — testlar va atamalar
async function tktModule(k) {
  const D = await tktData(), m = D.mods.find((x) => x.k === k), list = [...m.tests].sort(tkOrder), plain = list;
  const nt = m.topics.find((t) => !t.boss) || m.topics[0], nx = plain.find((t) => !D.did.has(t.title) && !t.locked), half = me && list.find((t) => Object.values(store.get(`quiz:${me.username}:${t.id}`) || {}).some(Boolean));
  const G = []; for (let i = 0; i < plain.length; i += 10) G.push(plain.slice(i, i + 10)); if (G.length > 1 && G.at(-1).length < 5) G.at(-2).push(...G.pop()); const groups = G.map((g) => [g.length > 1 ? `${tkNo(g[0])}–${tkNo(g.at(-1))}` : String(tkNo(g[0])), g]);
  let tab = tktModule.tab?.[k] || (m.tests.length ? 'tests' : 'terms'), gi = Math.max(0, groups.findIndex(([, g]) => g.includes(half || nx)));
  if (me) store.set('tktmod', k);
  const draw = () => {
    (tktModule.tab ||= {})[k] = tab; const T = tab === 'tests', go1 = T ? (half ? ['#/quiz/' + half.id, `Davom ettirish: ${half.title.replace(/^Module \d: /, '')}`] : nx ? ['#/quiz/' + nx.id, `${m.done ? 'Navbatdagi' : 'Boshlash'}: ${nx.title.replace(/^Module \d: /, '')}`] : null) : nt ? ['#/topic/' + encodeURIComponent(nt.name), `${nt.step ? 'Davom ettirish' : 'Boshlash'}: ${tkName(nt.name)}${nt.boss ? '' : nt.step < nt.lv ? `, ${nt.step + 1}-bosqich` : ', yakuniy sinov'}`] : null;
    app.innerHTML = `<a class="link" href="#/">← TKT</a><section class="mx tp tkh">${sceneBg(6)}<div><h1>${m.n}</h1><p class="tp-u">${m.h}</p>
      <div class="tp-s">${m.tests.length ? `<div><b>${m.done}<small>/${m.tests.length}</small></b><span>test</span></div>` : ''}<div><b>${m.stars}<small>/${m.max}</small></b><span>yulduz</span></div><div><b>${m.pct == null ? '—' : m.pct + '%'}</b><span>to'g'ri javob</span></div></div>
      ${m.tests.length ? `<a class="tkh-s" href="#/tkt/mashq/${k}">${ic('target', 18)}Mavzu mashqi</a>` : ''}${m.done ? `<button type="button" class="tkh-s" id="tkstat">${ic('progress', 18)}Modul statistikasi</button>` : ''}${go1 && !T ? `<div class="px-c"><a class="btn" href="${go1[0]}">${esc(go1[1])}${ic('arrow', 18)}</a></div>` : ''}</div></section>
      <nav class="tt" role="tablist">${[['tests', `Testlar (${m.tests.length})`], ['terms', `Atamalar (${m.terms})`]].map(([x, n]) => `<button type="button" role="tab" aria-selected="${x === tab}" data-tt="${x}">${n}</button>`).join('')}</nav>
      ${T ? (groups.length ? `${half || nx ? tkHero(half || nx, m.done, 1) : ''}${groups.length > 1 ? `<nav class="ts tkg" aria-label="Testlar guruhi">${groups.map(([n, g], i) => { const d = g.filter((t) => D.did.has(t.title)).length; return `<button type="button" data-gi="${i}" aria-pressed="${i === gi}">${d === g.length ? ic('check', 15) : ''}${n}<i>${d}/${g.length}</i></button>`; }).join('')}</nav>` : ''}${tkTiles(groups[gi][1], D.done, nx)}<p class="mute tkh-p">${m.done ? 'Katakdagi foiz eng yaxshi natijangiz.' : "Mashq rejimida vaqt cheklanmaydi, javobi va izohi darrov chiqadi."}</p>` : empty('cap', 'Testlar tez orada', "Testlarni joylayapmiz. Hozircha atamalarni o'rganib turing."))
        : `<p class="mute tkh-p">${m.stars || m.done ? "Mavzuni tanlang. Har birida o'yin va so'zlar ro'yxati bor." : "Testda qiynalgan mavzuingizni shu yerda o'yin bilan mustahkamlang."}</p><div class="ct">${m.topics.map(tkTopicCard).join('')}</div>`}`;
    if ($('#tkstat')) $('#tkstat').onclick = () => { tkMod = k; location.hash = '#/progress'; };
    bindTopics(); $$('[data-tt]').forEach((x) => (x.onclick = () => { tab = x.dataset.tt; const y = scrollY; draw(); scrollTo(0, y); })); $$('[data-gi]').forEach((x) => (x.onclick = () => { gi = +x.dataset.gi; const y = scrollY; draw(); scrollTo(0, y); }));
  };
  draw();
}
const tkNo = (t) => +(/(\d+)$/.exec(t.title)?.[1] || 0), tkOrder = (a, b) => (a.kind === 'level' ? -1 : b.kind === 'level' ? 1 : 0) || tktMod(a.title).localeCompare(tktMod(b.title)) || tkNo(a) - tkNo(b) || a.id - b.id;
const tktRow = (t, r) => { return testRow({ icon: t.kind === 'level' ? 'progress' : 'tkt', cls: `sk-tkt${r ? ' isdone' : ''}`, title: t.title, sub: '', cols: [`${t.count} savol`, `${t.count} daqiqa`], res: r ? `<b>${r.correct}</b> / ${r.total}` : '', premium: t.premium, lock: !me || t.locked, href: !me ? '#/signin' : t.locked ? '#/practice/premium' : '#/quiz/' + t.id, act: me && t.locked ? 'Ochish' : r ? 'Yana ishlash' : 'Boshlash' }); };
const tktRows = (list, done) => { const best = new Map(); done.forEach((a) => { const r = { correct: a.rows.filter((x) => x[1]).length, total: a.rows.length }; if (!best.has(a.title) || best.get(a.title).correct < r.correct) best.set(a.title, r); });
  return [...list].sort(tkOrder).map((t) => tktRow(t, best.get(t.title))).join(''); };
// natijadan keyin: shu moduldagi navbatdagi test
async function tktNext(box, a) {
  const D = await tktData(), m = D.mods.find((x) => x.k === tktMod(a.snapshot.title)) || D.mods.map((x) => ({ x, p: tkPct([{ rows: a.result.rows.filter((r) => tkRowMod({ title: '' }, [r.type]) === x.k).map((r) => [r.type, r.ok]) }]) ?? 101 })).sort((x, y) => x.p - y.p)[0].x, n = [...m.tests].sort(tkOrder).find((t) => !D.did.has(t.title) && !t.locked); if (!box.isConnected) return;
  // eng ko'p xato qilingan mavzular: o'sha atamalarga havola
  const by = new Map(); a.result.rows.forEach((r) => { const z = TK_TERMS[r.type]; if (!z) return; const v = by.get(z) || [0, 0]; v[0] += r.ok ? 1 : 0; v[1]++; by.set(z, v); });
  const ty = new Map(); a.result.rows.forEach((r) => { if (!r.type || r.type === 'Other') return; const v = ty.get(r.type) || [0, 0]; v[0] += r.ok ? 1 : 0; v[1]++; ty.set(r.type, v); }); const low = [...ty].filter(([, v]) => v[1] - v[0] >= 2 && v[0] / v[1] < 0.75).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1])[0];
  const weak = [...by].filter(([, v]) => v[1] - v[0] >= 2 && v[0] / v[1] < 0.75).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1]).slice(0, 3);
  box.innerHTML = `${weak.length ? `<section class="tkd"><h2 class="sec">Shu atamalarni takrorlang</h2><ol>${weak.map(([z, v]) => `<li class="bad"><a href="${tkTermUrl(z)}"><i>${Math.round((v[0] / v[1]) * 100)}%</i><span><b lang="en">${z}</b><small>${v[1]} savoldan ${v[1] - v[0]} tasi xato</small></span>${ic('arrow', 18)}</a></li>`).join('')}</ol></section>` : ''}<section class="tkd"><h2 class="sec">Endi nima qilamiz</h2><ol>${low ? `<li><a href="${esc(tkDrill(low[0]))}"><i>${ic('target', 20)}</i><span><b>${esc(low[0])}: 10 ta savol</b><small>Bu testda ${low[1][1]} tadan ${low[1][1] - low[1][0]} tasi xato bo'ldi</small></span>${ic('arrow', 18)}</a></li>` : ''}${n ? `<li><a href="#/quiz/${n.id}"><i>1</i><span><b>${esc(n.title)}</b><small>Navbatdagi test</small></span>${ic('arrow', 18)}</a></li>` : ''}<li><a href="#/tkt/${m.k}"><i>${n ? 2 : 1}</i><span><b>${m.n} atamalari</b><small>${m.h}</small></span>${ic('arrow', 18)}</a></li></ol></section>`;
}
// Natijalar: har modul bo'yicha foiz
const TK_LINE = { m1: '#8fc0ff', m2: '#6fe0b4', m3: '#ff9fc6', '': '#fdc741' };
// grafik ostiga sig'adigan qisqa nomlar
const TK_SHORT = { 'Nutq funksiyalari': 'Funksiyalar', "Til ko'nikmalari": "Ko'nikma", 'Xato turlari': 'Xato turi', "Til o'rganish jarayoni": "O'rganish", "O'qitish usullari va mashqlar": 'Usullar', 'Baholash turlari': 'Baholash', 'Dars maqsadlari': 'Maqsadlar', 'Dars rejasi va bosqichlari': 'Dars rejasi', 'Baholash topshiriqlari': 'Baholash', "Lug'at va ma'lumotnomalar": "Lug'atlar", 'Darslik bilan ishlash': 'Darslik', "Qo'shimcha material va vositalar": 'Vositalar', "O'qituvchi nutqi": "O'qituvchi", "O'quvchi nutqi funksiyalari": "O'quvchi", "O'quvchi xatolari": 'Xatolar', 'Sinfni boshqarish': 'Boshqaruv', "O'qituvchi rollari": 'Rollar', 'Tuzatish va fikr bildirish': 'Tuzatish' };
// umumiy yoki bitta modul statistikasi: tepadagi tugmalar bilan almashadi
let tkMod = '';
const tkModBar = (n) => `<nav class="ts tkg tkm-b" aria-label="Modul bo'yicha">${[['', 'Umumiy'], ...TKT_INFO].map(([k, t]) => `<button type="button" data-km="${k}" aria-pressed="${k === tkMod}">${t}<i>${n(k)}</i></button>`).join('')}</nav>`;
function tktProgress(box, list) {
  const draw = () => {
    const own = tkMod ? list.filter((a) => tktMod(a.title) === tkMod) : list;
    box.innerHTML = tkModBar((k) => `${new Set(list.filter((a) => a.rows && (!k || tktMod(a.title) === k)).map((a) => a.title)).size} ta test`) + tktStats(own, tkMod);
    $$('[data-km]', box).forEach((b) => (b.onclick = () => { tkMod = b.dataset.km; draw(); }));
    $$('.al-l [data-m]').forEach((a) => (a.hidden = !!tkMod && a.dataset.m !== tkMod)); const h = $('#allh'); if (h) h.hidden = !own.length;
    bindWin(box, list); const c = $('.tks .mkc', box); if (c) c.scrollLeft = c.scrollWidth;
    if (tkMod && $('#tkmap')) { const k = tkMod; tktData().then((D) => { const m = D.mods.find((x) => x.k === k), el = $('#tkmap'); if (!el || k !== tkMod) return; el.innerHTML = `<h3>Testlar xaritasi<small>${m.done}/${m.tests.length} ishlangan</small></h3>${tkTiles([...m.tests].sort(tkOrder), D.done)}`; }).catch(() => {}); }
  };
  draw();
}
function tktStats(list, mod = '') {
  const done = list.filter((a) => a.status === 'done' && a.rows?.length).sort((p, q) => p.created - q.created).map((a) => ({ a, m: tktMod(a.title), p: tkPct([a]), ok: a.rows.filter((x) => x[1]).length, n: a.rows.length })), last = done.slice(-5), now = last.length ? Math.round(last.reduce((n, x) => n + x.p, 0) / last.length) : null;
  const ex = store.get(tkKey()), left = ex?.date ? tkDays(ex.date) : null, dif = done.length > 1 ? done.at(-1).p - done.at(-2).p : 0;
  const say = now == null ? (mod ? `Module ${mod[1]} dan hali test ishlamagansiz.` : "Bitta test ishlang, natijangiz grafikda chiqa boshlaydi.") : done.length === 1 ? 'Birinchi natija bor. Yana ishlasangiz, grafikda o\'sishingiz ko\'rinadi.' : dif > 0 ? `Oxirgi test avvalgisidan ${dif}% yuqori.` : dif < 0 ? `Oxirgi test avvalgisidan ${-dif}% past.` : 'Oxirgi ikki natija bir xil.';
  const top = `<div class="gx-n"><div class="gx-b"><small>${last.length > 1 ? `Oxirgi ${last.length} test o'rtachasi` : 'Hozirgi natija'}</small><b>${now == null ? '?' : now + '%'}</b></div><div><small>Ishlangan</small><b>${new Set(done.map((x) => x.a.title)).size} ta</b></div><div><small>Eng yaxshi</small><b>${done.length ? Math.max(...done.map((x) => x.p)) + '%' : '—'}</b></div><div><small>Imtihongacha</small><b>${left != null && left >= 0 ? `${left} kun` : '<a href="#/">sana kiritish</a>'}</b></div></div><p>${say}</p>`;
  if (!done.length) return `<section class="gx">${sceneBg(5)}${top}<div class="px-c"><a class="btn" href="#/tkt${mod ? '/' + mod : ''}">Birinchi testni boshlash${ic('arrow', 18)}</a></div></section>${mod ? '<section class="panel tks" id="tkmap"></section>' : ''}`;
  const mob = innerWidth < 640, W = mob ? 340 : 760, H = mob ? 210 : 230, L = 34, Rr = 14, T = 18, B = 28, one = done.length === 1, x = (i) => (one ? (L + W - Rr) / 2 : L + 14 + (i / (done.length - 1)) * (W - L - Rr - 28)), y = (p) => T + (1 - p / 100) * (H - T - B);
  const MON = ['yan', 'fev', 'mar', 'apr', 'may', 'iyun', 'iyul', 'avg', 'sen', 'okt', 'noy', 'dek'], fmt = (t) => { const d = new Date(t); return `${d.getDate()}-${MON[d.getMonth()]}`; };
  const grid = [0, 25, 50, 75, 100].map((p) => `<line x1="${L}" x2="${W - Rr}" y1="${y(p)}" y2="${y(p)}" class="g"/><text x="${L - 7}" y="${y(p) + 4}" text-anchor="end">${p}</text>`).join(''), ks = ['m1', 'm2', 'm3', ''].filter((k) => done.some((d) => d.m === k)), nm = (k) => (k ? 'Module ' + k[1] : 'Daraja testi');
  const lines = ks.map((k) => { const p = done.map((d, i) => [x(i), y(d.p), d]).filter((q) => q[2].m === k); return `${p.length > 1 ? `<polyline pathLength="1" stroke="${TK_LINE[k]}" points="${p.map((q) => q[0] + ',' + q[1]).join(' ')}"/>` : ''}${p.map(([px, py, d], i) => `<a href="#/result/${d.a.id}" aria-label="${esc(d.a.title)}: ${d.ok}/${d.n}"><circle style="--i:${i}" cx="${px}" cy="${py}" r="${i === p.length - 1 ? 7 : done.length > 30 ? 3 : 4.5}" fill="${TK_LINE[k]}"><title>${esc(d.a.title)}: ${d.ok}/${d.n}, ${d.p}%</title></circle></a>`).join('')}`; }).join('');
  const leg = ks.map((k) => { const p = done.filter((d) => d.m === k).map((d) => d.p), c = p.at(-1) - p[0]; return `<span><i style="background:${TK_LINE[k]}"></i>${nm(k)} <b>${p.at(-1)}%</b>${c ? `<small>${c > 0 ? '+' : '−'}${Math.abs(c)}</small>` : ''}</span>`; }).join('');
  // oxirgi testlar ustunlarda: nechta topgani
  const cols = done.slice(mod ? -40 : -12), bars = `<section class="panel tks"><h3>Har testda nechta topdingiz</h3><div class="mkc">${cols.map((d) => `<a class="mkt" href="#/result/${d.a.id}" title="${esc(d.a.title)}: ${d.ok}/${d.n}"><span class="mkb"><b>${d.ok}</b><i class="${d.p >= 75 ? 'good' : d.p >= 50 ? 'mid' : 'weak'}" style="height:${Math.max(3, d.p)}%"></i></span><span class="mkl">${mod ? `Test ${tkNo({ title: d.a.title })}` : d.m ? `M${d.m[1]}, T${tkNo({ title: d.a.title })}` : 'Daraja'}</span><small>/${d.n}</small></a>`).join('')}</div></section>`;
  // modullar: halqa
  const ring = (p, c) => `<div class="mh-r sm"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" pathLength="100"/><circle class="v" cx="60" cy="60" r="52" pathLength="100" style="--f:${p || 0};stroke:${c}"/></svg><div><b>${p == null ? '—' : p + '%'}</b></div></div>`;
  const by = TKT_INFO.map(([k, n]) => { const r = list.flatMap((a) => (a.rows || []).filter((z) => tkRowMod(a, z) === k)); return { k, n, t: r.length, ok: r.filter((z) => z[1]).length }; }).map((z) => ({ ...z, p: z.t ? Math.round((z.ok / z.t) * 100) : null }));
  const rings = `<section class="panel tks"><h3>Modullar bo'yicha</h3><div class="tkr-r">${by.map((z) => `<a href="#/tkt/${z.k}">${ring(z.p, TKT_SKIN[z.k])}<b>${z.n}</b><small>${z.t ? `${z.ok}/${z.t}` : 'ishlanmagan'}</small></a>`).join('')}</div></section>`;
  // savol turlari: eng qiyini tepada
  const ty = new Map(); done.forEach((d) => d.a.rows.forEach(([t, ok]) => { if (!t || t === 'Other') return; const z = ty.get(t) || [0, 0]; z[0] += ok ? 1 : 0; z[1]++; ty.set(t, z); }));
  const rows = [...ty].map(([t, z]) => ({ t, ok: z[0], n: z[1], p: Math.round((z[0] / z[1]) * 100) })).sort((p, q) => p.p - q.p), shown = rows.filter((z) => z.n >= 3), lvl = (p) => (p >= 75 ? ['good', 'Kuchli'] : p >= 50 ? ['mid', "O'rtacha"] : ['weak', 'Zaif']);
  return `<section class="gx">${sceneBg(5)}${top}<div class="gx-l">${leg}</div><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Natijalar o'sish grafigi">${grid}<text x="${one ? x(0) : L}" y="${H - 6}"${one ? ' text-anchor="middle"' : ''}>${fmt(done[0].a.created)}</text>${one ? '' : `<text x="${W - Rr}" y="${H - 6}" text-anchor="end">${fmt(done.at(-1).a.created)}</text>`}${lines}</svg></section>
    ${tkReady(list, mod)}
    ${mod ? `${bars}<section class="panel tks" id="tkmap"></section>` : `<div class="g2">${bars}${rings}</div>`}
    ${shown.length > 2 ? `<div class="panel ta"><div class="row"><h3 style="margin:0">Qaysi savollarda qiynalyapsiz</h3><a class="link" href="#/mistakes">${ic('notebook', 15)} Xatolar daftari</a></div><p class="mute small" style="margin:6px 0 12px">${mod ? `Module ${mod[1]} testlaringiz bo'yicha. Eng qiyini tepada.` : "Hamma TKT testlaringiz bo'yicha. Eng qiyini tepada."}</p>${shown.map((z, i) => { const [c, l] = lvl(z.p); return `<div class="trow2"><span class="tn">${esc(z.t)}${z.p < 75 && i < 5 ? `<span class="tk-gs"><a class="tk-go" href="${esc(tkDrill(z.t))}">10 ta savol</a>${TK_TERMS[z.t] ? `<a class="tk-go" href="${tkTermUrl(TK_TERMS[z.t])}">Atamalari</a>` : ''}</span>` : ''}</span><span class="bar ${c}"><i style="width:${Math.max(z.p, 3)}%"></i></span><b>${z.p}%</b><small class="lvl ${c}">${l}</small><small class="mute cnt">${z.ok}/${z.n}</small></div>`; }).join('')}</div>` : ''}`;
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
      ${TKT_INFO.map(([k, n, h]) => `<section data-gr="${k}"><h2 class="sec">${n}: <span>${h}</span></h2><div class="ct">${d.topics.filter((t) => tkModOf(t.name) === k).map(tkTopicCard).join('')}</div></section>`).join('')}</div>`;
  bindTopics(); const show = (g) => { store.set('tkgr', g); $$('#app [data-g]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.g === g)); $$('#app [data-gr]').forEach((x) => (x.hidden = !!g && x.dataset.gr !== g)); }; show(mod); $$('#app [data-g]').forEach((b) => (b.onclick = () => show(b.dataset.g)));
  $('#tkgo').onclick = () => { if (!me) return (location.hash = '#/signin'); collocCards(pool.length ? pool : d.items, 10); };
  const f = $('#cfind'); f.oninput = () => { const v = f.value.trim().toLowerCase(), on = v.length > 1; $('#clist').hidden = !on; $('#cmain').hidden = on; if (on) $('#clist').innerHTML = d.items.filter((x) => (x.phrase + ' ' + x.uz).toLowerCase().includes(v)).slice(0, 40).map(row).join('') || `<p class="mute cno">Hech narsa topilmadi. Boshqa so'z yozib ko'ring.</p>`; };
}
const tktTabs = (on) => `<nav class="ptabs" aria-label="TKT bo'limlari">${[['tests', 'Testlar', '#/tkt'], ['drill', 'Mashq', '#/tkt/mashq'], ['terms', 'Atamalar', '#/tkt/terms'], ['reg', "Ro'yxatdan o'tish", '#/tkt-reg']].map(([k, n, h]) => `<a href="${h}" class="${k === on ? 'on' : ''}">${n}</a>`).join('')}</nav>`;

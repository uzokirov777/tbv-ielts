// Bosh sahifa, Reading/Listening/Speaking, lug'at, study plan, Speaking Club
const SKILLS = [['listening', '🎧', 'Listening'], ['reading', '📖', 'Reading'], ['writing', '✍️', 'Writing'], ['speaking', '🗣', 'Speaking'],
  ['free-articles', '📰', 'Articles'], ['podcasts', '🎙', 'Podcast'], ['words', '🔤', 'Academic words'], ['lessons', '🎓', 'Lessons'], ['premium', '⭐', 'Premium']];
const ICONS = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  practice: '<path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>',
  plan: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  club: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  words: '<path d="m3 16 4-11 4 11M4.5 12h5M14 9h6l-6 7h6"/>',
  premium: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  progress: '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
  idp: '<path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2l9 5H3z"/>',
  admin: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  listening: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
  reading: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
  writing: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  speaking: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4"/>',
  'free-articles': '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9h4"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8z"/>',
  podcasts: '<circle cx="12" cy="11" r="1"/><path d="M11 17a1 1 0 0 1 2 0l.5 5h-3z"/><path d="M8.5 14.5a5 5 0 1 1 7 0M5.6 17.4a9 9 0 1 1 12.8 0"/>',
  lessons: '<path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  cap: '<path d="M22 9 12 4 2 9l10 5 10-5Z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/><path d="M22 9v6"/>',
  tkt: '<path d="M22 9 12 4 2 9l10 5 10-5Z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/><path d="M22 9v6"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  crown: '<path d="m2 4 3 12h14l3-12-6 7-4-7-4 7z"/><path d="M5 20h14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  contrast: '<circle cx="12" cy="12" r="10"/><path d="M12 2a10 10 0 0 1 0 20z" fill="currentColor"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><path d="M4 22v-7"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  notebook: '<path d="M2 6h4M2 10h4M2 14h4M2 18h4"/><rect width="16" height="20" x="4" y="2" rx="2"/><path d="M9.5 8h5M9.5 12H16M9.5 16H14"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
};
const ic = (n, s = 18) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const href = (k) => '#/' + (k === 'writing' ? 'practice' : k === 'words' ? 'vocabulary' : k === 'club' ? 'club' : 'practice/' + k);
const TABS = [['cd-tests', 'CD IELTS Tests', 'practice'], ['collocations', 'Collocations', 'words'], ['books', 'TBV Books', 'reading'],
  ['writing-questions', 'Real Exam Writing', 'writing'], ['shadowing', 'Shadowing', 'speaking'], ['articles', 'Article Challenge', 'free-articles'], ['stop-repeat-write', 'Stop-Repeat-Write', 'listening'], ['bonus', 'Bonus', 'premium']];
const TAB_SECTION = { 'stop-repeat-write': 'listening' }; // material bo'lim kaliti
const TAB_DESC = { 'cd-tests': '400+ CDI formatidagi test: haqiqiy imtihon formatida mashq', collocations: "Eng kerakli iboralar tayyor o'zbekcha tarjimasi bilan",
  books: 'Collocations in Use I va II: 12 mavzu, 740+ ibora', 'writing-questions': "Real imtihon savollari. Taymer va so'z hisoblagich bilan yozing", shadowing: 'Shadowing marafoni: talaffuz va intonatsiya · 30 kun',
  articles: '42-Day Article Challenge: New Scientist maqolalari, har kuni 1 ta', 'stop-repeat-write': 'Listening Challenge: Stop – Repeat – Write · 27 kun', bonus: "Qo'shimcha materiallar" };
const empty = (icon, title, text) => `<div class="empty"><span class="tile sm">${ic(icon, 18)}</span><b>${title}</b><span>${text}</span></div>`;
// Tariflar serverdan keladi (/api/me → plans): [{d: kun (0 = doimiy), p: so'm}]
window.PLANS = [{ d: 0, p: 49000 }];
const som = (n) => Number(n || 0).toLocaleString('ru-RU').replace(/\s/g, ' ');
const planName = (d) => !d ? 'Doimiy' : d === 365 ? '12 oy' : d % 30 === 0 ? `${d / 30} oy` : `${d} kun`;
const priceShort = () => PLANS.length === 1 ? `${som(PLANS[0].p)} so'm` : `${som(Math.min(...PLANS.map((x) => x.p)))} so'mdan`;
const priceLine = () => PLANS.length === 1 ? `${planName(PLANS[0].d)} — ${som(PLANS[0].p)} so'm` : `${som(Math.min(...PLANS.map((x) => x.p)))} so'mdan`;
const planSub = () => PLANS.every((x) => !x.d) ? "Bir marta to'lov · doimiy foydalanish" : `${PLANS.map((x) => planName(x.d)).join(' / ')} obuna · barcha materiallar`;
const daysLeft = (until) => Math.max(0, Math.ceil((until - Date.now()) / 864e5));
const untilText = (until) => until > 4e12 ? 'doimiy' : new Date(until).toLocaleDateString('uz-UZ') + ' gacha';
const CONTACT = 'https://t.me/murojaat_u';
const REVIEWS = 'https://t.me/topic_based_vocabulary/2488';
const PERKS = [
  ['words', "Collocations + o'zbekcha tarjima", 'Eng kerakli iboralar tayyor tarjimasi bilan'],
  ['practice', '400+ CDI formatidagi test', 'Haqiqiy imtihon formatida mashq qiling'],
  ['listening', 'Listening Challenge', 'Stop – Repeat – Write · 27 kun'],
  ['reading', 'Collocations in Use I', '12 mavzu · 500+ ibora · real kontekst'],
  ['reading', 'Collocations in Use II', '12 mavzu · 240+ ibora · amaliy mashqlar'],
  ['free-articles', '42-Day Article Challenge', 'New Scientist maqolalari · har kuni 1 ta'],
  ['speaking', 'Shadowing marafoni', 'Talaffuz va intonatsiya · 30 kun'],
];
const premiumBanner = () => `<a class="plock" href="${me ? '#/practice/premium' : '#/signin'}"><span class="tile sm locked">${ic('lock', 17)}</span><span><b>Bu bo'lim materiallari Premium a'zolar uchun</b><small>${me ? "Ochish uchun Premium sahifasiga o'ting" : 'Avval tizimga kiring'}</small></span><span class="go">${me ? 'Batafsil' : 'Kirish'} ${ic('arrow', 15)}</span></a>`;
const skillTabs = () => '';
const tabHero = (k, extra = '') => { const t = TABS.find((x) => x[0] === k); return `<div class="hero hero-sm"><span class="tile">${ic(t[2], 26)}</span><div><h1>${SECTIONS.find((s) => s[0] === (TAB_SECTION[k] || k))?.[2] || t[1]}</h1><p>${TAB_DESC[k]}</p>${extra}</div></div>`; };
async function materialsBlock(section) {
  if (!me) return premiumBanner();
  if (!me.premium) return premiumBanner();
  const items = (await api('materials')).filter((m) => m.section === section);
  return items.map((m) => `<div class="panel"><h3 style="margin-top:0">${esc(m.title)}</h3>${mediaOf(m)}</div>`).join('') || empty('reading', "Hozircha material yo'q", "Yangi materiallar tez orada qo'shiladi.");
}
async function sectionPage(k) {
  if (k === 'collocations') return collocPage();
  const t = PRACTICE_TABS.find((x) => x[0] === k) || TABS.find((x) => x[0] === k);
  const n = window.COUNTS?.[TAB_SECTION[k] || k];
  app.innerHTML = practiceTabs(k) + pHero(t[2], SECTIONS.find((s) => s[0] === (TAB_SECTION[k] || k))?.[2] || t[1], TAB_DESC[k], n ? `${n} ta material` : null) + '<div id="mat"></div>';
  const html = await materialsBlock(TAB_SECTION[k] || k);
  if (!$('#mat')) return;
  $('#mat').innerHTML = html;
  const items = $$('#mat > .panel');
  if (items.length > 4) {
    $('#mat').insertAdjacentHTML('beforebegin', `<div class="tools"><input id="mfind" placeholder="Material qidirish"><span class="mute">${items.length} ta material</span></div>`);
    $('#mfind').oninput = (e) => items.forEach((p) => (p.hidden = !p.textContent.toLowerCase().includes(e.target.value.toLowerCase())));
  }
}
const META = { listening: ['4 part', '40 savol', '30 daqiqa'], reading: ['3 passage', '40 savol', '60 daqiqa'], writing: ['2 task', '60 daqiqa', 'Taymer'], speaking: ['3 part', 'Savol-javob', 'Real savollar'] };
const DESC = { listening: 'Haqiqiy audio testlar, darhol natija', reading: 'Imtihon formatidagi matnlar va band', writing: 'Real imtihon savollari, taymer va so\'z hisoblagich', speaking: 'Imtihon savollari, Part 1–3' };
const skillHero = (k, extra = '') => `<div class="hero hero-sm"><span class="tile">${ic(k, 26)}</span><div><h1>${SKILLS.find((x) => x[0] === k)[2]}</h1><p>${DESC[k]}</p>${extra}</div></div>`;

const MATERIAL_TABS = ['collocations', 'books', 'shadowing', 'articles', 'stop-repeat-write', 'bonus'];
// Mashq bo'limi: yuqoridagi tablar (testlar + materiallar bitta qatorda)
const PRACTICE_TABS = [['listening', 'Listening', 'listening'], ['reading', 'Reading', 'reading'], ['writing', 'Writing', 'writing'], ['speaking', 'Speaking', 'speaking'],
  ['articles', 'Articles', 'free-articles'], ['shadowing', 'Shadowing', 'speaking'], ['stop-repeat-write', 'Stop-Repeat', 'listening'], ['books', 'Books', 'reading'], ['bonus', 'Bonus', 'premium']];
const practiceTabs = (k) => `<nav class="ptabs" aria-label="Mashq bo'limlari">${PRACTICE_TABS.map(([key, n, i]) => {
  const sec = TAB_SECTION[key] || key, soon = MATERIAL_TABS.includes(key) && window.COUNTS && !me?.admin && !COUNTS[sec];
  return `<a href="#/practice/${key}" title="${(TABS.find((t) => t[0] === key) || [, n])[1]}" class="${key === k ? 'on' : ''}${soon ? ' soon' : ''}"${soon ? ' title="Tez orada qo\'shiladi"' : ''}>${ic(i, 16)} ${n}</a>`; }).join('')}</nav>`;
const pHero = (icon, title, desc, count) => `<div class="phero"><span class="tile">${ic(icon, 28)}</span><div><h1>${title}</h1><p>${desc}</p>${count != null ? `<small>${count}</small>` : ''}</div></div>`;
const FULL = { listening: 4, reading: 3, speaking: 3 };
const MINS = { listening: 30, reading: 60, speaking: 14 };
const partNo = (t) => +((t.parts.join(' ').match(/(?:part|passage|section)\s*(\d)/i) || [])[1] || 0);
const tf = { find: '', kind: 'all', status: 'all', sort: 'rec' };
// ---------- TKT exam: Cambridge Teaching Knowledge Test (Module 1, 2, 3, CLIL, YL)
const TKT_MODS = [['m1', 'Module 1', /module\s*1|\bm1\b/i], ['m2', 'Module 2', /module\s*2|\bm2\b/i], ['m3', 'Module 3', /module\s*3|\bm3\b/i], ['clil', 'CLIL', /clil/i], ['yl', 'Young Learners', /young|\byl\b/i], ['kal', 'KAL', /\bkal\b|knowledge about language/i]];
const tkf = { find: '', mod: 'all', status: 'all' };
async function tktPage() {
  const [all, mine] = await Promise.all([api('quizzes'), me ? api('attempts').catch(() => []) : []]);
  const best = new Map();
  mine.filter((a) => a.skill === 'tkt' && a.status === 'done' && a.rows).forEach((a) => { const r = { correct: a.rows.filter((x) => x[1]).length, total: a.rows.length }; if (!best.has(a.title) || best.get(a.title).correct < r.correct) best.set(a.title, r); });
  const list = all.filter((t) => t.skill === 'tkt').map((t, i) => ({ ...t, i, mod: (TKT_MODS.find(([, , re]) => re.test(t.title)) || [''])[0] }));
  const mods = TKT_MODS.filter(([k]) => list.some((t) => t.mod === k));
  if (!mods.some(([k]) => k === tkf.mod)) tkf.mod = 'all';
  app.innerHTML = `<div class="pfilters"><label class="psearch">${ic('search', 16)}<input id="find" placeholder="Test nomi bo'yicha qidirish" value="${esc(tkf.find)}"></label>
      ${mods.length ? `<div class="seg">${[['all', 'Hammasi'], ...mods].map(([k, n]) => `<button data-mod="${k}">${n}</button>`).join('')}</div>` : ''}
      <span class="grow"></span>
      ${me && list.length ? `<div class="seg">${[['all', 'Hammasi'], ['todo', 'Ishlanmagan'], ['done', 'Ishlangan']].map(([k, n]) => `<button data-st="${k}">${n}</button>`).join('')}</div>` : ''}</div>
    ${pHero('cap', 'TKT exam', "Cambridge Teaching Knowledge Test: o'qituvchilar uchun. Module 1, 2, 3 bo'yicha real formatdagi testlar", `${list.length} ta test`)}
    <div class="grid" id="grid"></div>`;
  const draw = () => {
    $$('[data-mod]').forEach((x) => x.classList.toggle('on', x.dataset.mod === tkf.mod));
    $$('[data-st]').forEach((x) => x.classList.toggle('on', x.dataset.st === tkf.status));
    const rows = list.filter((t) => t.title.toLowerCase().includes(tkf.find.toLowerCase()) && (tkf.mod === 'all' || t.mod === tkf.mod)
      && (tkf.status === 'all' || (tkf.status === 'done') === best.has(t.title))).sort((a, b) => (!!a.locked - !!b.locked) || a.i - b.i);
    $('#grid').innerHTML = rows.map((t) => { const lock = !me || t.locked, r = best.get(t.title);
      return `<div class="card tcard sk-tkt${r ? ' isdone' : ''}"><div class="card-head"><span class="tile sm${lock ? ' locked' : ''}">${ic(lock ? 'lock' : 'cap', 17)}</span><span class="grow"></span>
        ${r ? `<span class="badge done">${ic('check', 12)} ${r.correct}/${r.total}</span>` : ''}${t.premium ? '<span class="badge gold">Premium</span>' : '<span class="badge free">Bepul</span>'}${t.mod ? `<span class="chip">${TKT_MODS.find(([k]) => k === t.mod)[1]}</span>` : ''}</div>
        <h3>${esc(t.title)}</h3><div class="meta">${ic('clock', 13)} ${t.count} daqiqa · ${t.count} savol</div>
        <a class="btn go" href="${!me ? '#/signin' : t.locked ? '#/practice/premium' : '#/quiz/' + t.id}">${!me ? 'Boshlash uchun kiring' : t.locked ? `${ic('lock', 14)} Premium bilan ochiladi` : r ? 'Qayta ishlash' : 'Boshlash'}</a></div>`; }).join('')
      || (list.length ? empty('search', 'Test topilmadi', "Boshqa filtrni tanlang yoki qidiruvni o'zgartiring.") : empty('cap', 'Tez orada', "TKT testlari yaqin orada qo'shiladi."));
  };
  $('#find').oninput = (e) => { tkf.find = e.target.value; draw(); };
  $$('[data-mod]').forEach((x) => (x.onclick = () => { tkf.mod = x.dataset.mod; draw(); }));
  $$('[data-st]').forEach((x) => (x.onclick = () => { tkf.status = x.dataset.st; draw(); }));
  $('#grid').addEventListener('click', (e) => { if (e.target.closest('a[href^="#/quiz/"]')) window.QSKILL = 'tkt'; });
  draw();
}

async function skillTests(skill) {
  window.QSKILL = '';
  const [all, mine] = await Promise.all([api('quizzes'), me ? api('attempts').catch(() => []) : []]);
  const best = new Map();
  mine.filter((a) => a.status === 'done' && a.band != null).forEach((a) => best.set(a.title, Math.max(best.get(a.title) ?? 0, a.band)));
  const list = all.filter((t) => t.skill === skill).map((t, i) => ({ ...t, i, full: t.parts.length >= FULL[skill], pn: t.parts.length >= FULL[skill] ? 0 : partNo(t) }));
  const parts = [...new Set(list.filter((t) => !t.full && t.pn).map((t) => t.pn))].sort();
  const kinds = [['all', 'Hammasi'], ['full', 'Full test'], ...parts.map((n) => ['p' + n, (skill === 'reading' ? 'Passage ' : 'Part ') + n])];
  if (!kinds.some((k) => k[0] === tf.kind)) tf.kind = 'all';
  const [, , name] = SKILLS.find((x) => x[0] === skill);
  app.innerHTML = `${practiceTabs(skill)}
    <div class="pfilters"><label class="psearch">${ic('search', 16)}<input id="find" placeholder="Test nomi bo'yicha qidirish" value="${esc(tf.find)}"></label>
      ${list.length ? `<div class="seg">${kinds.map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('')}</div>` : ''}
      <span class="grow"></span>
      ${me && list.length ? `<div class="seg">${[['all', 'Hammasi'], ['todo', 'Ishlanmagan'], ['done', 'Ishlangan']].map(([k, n]) => `<button data-st="${k}">${n}</button>`).join('')}</div>` : ''}
      ${list.length ? `<select id="sort"><option value="rec">Tavsiya etilgan</option><option value="new">Yangilari</option><option value="free">Bepullari avval</option></select>` : ''}</div>
    ${pHero(skill, name, DESC[skill], `${list.length} ta test`)}
    <div class="grid" id="grid"></div><div id="mat"></div>`;
  const draw = () => {
    $$('[data-k]').forEach((x) => x.classList.toggle('on', x.dataset.k === tf.kind));
    $$('[data-st]').forEach((x) => x.classList.toggle('on', x.dataset.st === tf.status));
    let rows = list.filter((t) => t.title.toLowerCase().includes(tf.find.toLowerCase())
      && (tf.kind === 'all' || (tf.kind === 'full' ? t.full : !t.full && 'p' + t.pn === tf.kind))
      && (tf.status === 'all' || (tf.status === 'done') === best.has(t.title)));
    rows = tf.sort === 'new' ? [...rows].sort((a, b) => b.i - a.i) : tf.sort === 'free' ? [...rows].sort((a, b) => a.premium - b.premium || a.i - b.i)
      : [...rows].sort((a, b) => (!!a.locked - !!b.locked) || (best.has(a.title) - best.has(b.title)) || a.i - b.i);
    $('#grid').innerHTML = rows.map((t) => { const lock = !me || t.locked, done = best.has(t.title);
      return `<div class="card tcard sk-${skill}${done ? ' isdone' : ''}"><div class="card-head"><span class="tile sm${lock ? ' locked' : ''}">${ic(lock ? 'lock' : skill, 17)}</span><span class="grow"></span>
        ${done ? `<span class="badge done">${ic('check', 12)} Band ${best.get(t.title)}</span>` : ''}${t.premium ? '<span class="badge gold">Premium</span>' : '<span class="badge free">Bepul</span>'}<span class="chip">${t.full ? 'Full test' : t.pn ? (skill === 'reading' ? 'Passage ' : 'Part ') + t.pn : 'Qism'}</span></div>
        <h3>${esc(t.title)}</h3><div class="meta">${ic('clock', 13)} ${t.full ? MINS[skill] + ' daqiqa · ' : ''}${t.count} savol · ${t.parts.length} qism</div>
        <a class="btn go" href="${!me ? '#/signin' : t.locked ? '#/practice/premium' : '#/quiz/' + t.id}">${!me ? 'Boshlash uchun kiring' : t.locked ? `${ic('lock', 14)} Premium bilan ochiladi` : done ? 'Qayta ishlash' : 'Boshlash'}</a></div>`; }).join('')
      || (list.length ? empty('search', 'Test topilmadi', "Boshqa filtrni tanlang yoki qidiruvni o'zgartiring.") : empty(skill, 'Tez orada', `${name} testlari yaqin orada qo'shiladi.`));
  };
  $('#find').oninput = (e) => { tf.find = e.target.value; draw(); };
  $$('[data-k]').forEach((x) => (x.onclick = () => { tf.kind = x.dataset.k; draw(); }));
  $$('[data-st]').forEach((x) => (x.onclick = () => { tf.status = x.dataset.st; draw(); }));
  if ($('#sort')) { $('#sort').value = tf.sort; $('#sort').onchange = (e) => { tf.sort = e.target.value; draw(); }; }
  draw();
  if (skill === 'speaking') return;
  if (!me?.premium) return;
  const html = await materialsBlock('cd-tests');
  if ($('#mat') && !html.includes('class="empty"')) $('#mat').innerHTML = (me?.premium ? `<h2 class="sec" style="margin-top:28px">Qo'shimcha fayllar</h2>` : '<div style="margin-top:24px"></div>') + html;
}
const sectionCards = (keys = TABS.map((t) => t[0])) => `<div class="sections">${keys.map((k) => { const [, n, i] = TABS.find((t) => t[0] === k);
  return `<a class="section" href="#/practice/${k}"><span class="tile sm">${ic(i, 18)}</span><span><b>${n}</b><small>${TAB_DESC[k]}</small></span>${ic('arrow', 16)}</a>`; }).join('')}</div>`;
// telefon: Materiallar sahifasi (pastki menyudan)
function materialsPage() {
  app.innerHTML = `<div class="hero hero-sm"><span class="tile">${ic('reading', 24)}</span><div><h1>Materiallar</h1><p>TBV Premium materiallari</p></div></div>${sectionCards(MATERIAL_TABS)}`;
}

// Bosh sahifa: platformadagi ishlab turgan imkoniyatlar
const FEATURES = [
  ['practice', 'CD IELTS testlar', "Haqiqiy kompyuter formatida Reading va Listening: taymer, highlight, savol navigatori", '#/practice/reading'],
  ['writing', 'Writing mashqi', "Real exam savollari, taymer va so'z hisoblagich", '#/practice/writing'],
  ['target', 'Mock exam', "Listening → Reading → Writing ketma-ket, umumiy band va natija rasmi", '#/mock'],
  ['notebook', 'Xatolar daftari', "Xato qilgan savollar avtomatik yig'iladi — qayta ishlab, o'chirasiz", '#/mistakes'],
  ['progress', 'Shaxsiy tahlil', "Band o'sish grafigi va savol turlari bo'yicha kuchli/zaif tomonlar", '#/progress'],
  ['trophy', 'Streak va reyting', "Har kunlik mashq seriyasi va haftalik g'oliblar ro'yxati", '#/leaderboard'],
  ['idp', "IELTS ro'yxatdan o'tish", "IDP imtihon sanalari va British Council — bir joyda", '#/idp'],
  ['send', 'Telegram bot', "Natijalar, eslatmalar va kunlik ibora — @tb_vbot", 'https://t.me/tb_vbot'],
];
const premiumMini = () => `<a class="pmini" href="#/practice/premium">${ic('premium', 18)}<span><b>TBV Premium · ${priceLine()}</b><small>${planSub()}</small></span><span class="go">Batafsil ${ic('arrow', 15)}</span></a>`;
const featuresGrid = () => `<h2 class="sec">Platformada nimalar bor</h2><div class="feats">${FEATURES.map(([i, t, d, h]) =>
  `<a class="feat" href="${h}"${h.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}><span class="tile sm">${ic(i, 18)}</span><b>${t}</b><small>${d}</small></a>`).join('')}</div>`;

const idpBanner = () => `<a class="banner" href="#/idp"><span class="logos"><img src="${LOGO.idp}" alt="IDP"><img src="${LOGO.bc}" alt="British Council"></span><span><b>IELTS imtihoniga ro'yxatdan o'ting</b><small>Imtihon sanalari va ro'yxatdan o'tish bo'yicha yordam</small></span>${ic('arrow', 20)}</a><a class="banner banner2" href="#/tkt-reg"><span class="tile">${ic('tkt', 26)}</span><span><b>TKT imtihoniga ro'yxatdan o'ting</b><small>Sayt yoki Telegram bot orqali</small></span>${ic('arrow', 20)}</a>`;
// Tanishtiruv sahifasi: kirgan foydalanuvchi ham ko'ra oladi
const aboutPage = () => landing(idpBanner());
async function home() {
  const idp = idpBanner();
  if (me) {
    // Kirgan o'quvchi: qisqa salom, keyin reja va maqsad
    const greet = `<div class="greet"><h1>Salom, ${esc(me.username)}!</h1>${me.premium ? `<span class="badge gold">${ic('premium', 12)} Premium</span>` : ''}</div>`;
    const dl = me.premium && !me.admin && me.until < 4e12 ? daysLeft(me.until) : 99;
    const expBox = dl <= 7 ? `<a class="expwarn" href="#/practice/premium">${ic('clock', 18)}<span><b>Premium ${dl ? `${dl} kundan keyin tugaydi` : 'bugun tugaydi'}</b><small>${new Date(me.until).toLocaleDateString('uz-UZ')} · uzaytirsangiz, yangi muddat ustiga qo'shiladi</small></span><span class="go">Uzaytirish ${ic('arrow', 15)}</span></a>` : '';
    app.innerHTML = `${greet}${expBox}<div id="dash"></div><div id="resume"></div><div id="feats"></div><div id="refbox"></div><div id="recent"></div>${idp}`;
    dashboard(); resumeBlock(); referralBlock($('#refbox'));
    return;
  }
  // Kirmagan mehmon: tanishtiruv (landing) sahifasi
  return landing(idp);
}
const FAQ = [
  ['Platforma bepulmi?', "Ha, ro'yxatdan o'tish va bir qator testlar bepul. Barcha testlar va TBV materiallari Premium a'zolar uchun ochiq."],
  ['Testlar haqiqiy imtihonga o\'xshaydimi?', "Reading va Listening kompyuterdagi IELTS (CD IELTS) formatida: taymer, matnni belgilash (highlight), izoh, savollar navigatori, shrift kattaligi va kontrast."],
  ['Natija qanday hisoblanadi?', "Reading va Listening uchun to'g'ri javoblar soni IELTS band jadvali bo'yicha taxminiy bandga aylantiriladi. Har savol bo'yicha to'g'ri javob va izoh ko'rsatiladi."],
  ['Writing mashqi qanday ishlaydi?', "Real imtihon savoliga taymer bilan javob yozasiz, so'zlar soni sanab boriladi va javobingiz saqlanadi. Keyin uni qayta ochib ko'rishingiz mumkin. Rasmiy baho faqat IELTS imtihonida beriladi."],
  ['Telefonda ishlaydimi?', "Ha. Sayt telefonga moslashgan, Telegram ichida ham ochiladi: @tb_vbot botidagi tugma orqali."],
  ['Qanday ro\'yxatdan o\'taman?', "Telegram orqali bir tugma bilan yoki login-parol bilan. Natijalaringiz, streak va xatolar daftari saqlanib boradi."],
  ['TKT testlari ham bormi?', "Ha, o'qituvchilar uchun Cambridge TKT (Module 1, 2, 3) bo'yicha alohida bo'lim bor."],
];
const plus = (n) => (n >= 20 ? `${Math.floor(n / 10) * 10}+` : String(n));
async function landing(idp) {
  const [st, tms] = await Promise.all([api('stats').catch(() => ({})), api('testimonials').catch(() => [])]);
  const results = tms.filter((t) => t.kind === 'result'), reviews = tms.filter((t) => t.kind === 'review');
  const L = st.listening || 0, R = st.reading || 0, W = st.writing || 0, S = st.speaking || 0, T = st.tkt || 0, C = st.collocations || 0;
  const stats = [[st.users || 0, "o'quvchi"], [st.attempts || 0, 'ishlangan test'], [st.hours || 0, 'soat mashq'], [L + R + W + S + T + (st.materials || 0), 'test va material']].filter(([n]) => n >= 5);
  const skills = [
    ['listening', 'Listening', ['4 qism', '40 savol', '30 daqiqa'], L ? `${plus(L)} ta test` : 'Tez orada', '#/practice/listening'],
    ['reading', 'Reading', ['3 passage', '40 savol', '60 daqiqa'], R ? `${plus(R)} ta test` : 'Tez orada', '#/practice/reading'],
    ['writing', 'Writing', ['2 task', '60 daqiqa', 'Taymer'], W ? `${plus(W)} ta test` : 'Tez orada', '#/practice/writing'],
    ['speaking', 'Speaking', ['3 qism', 'Real savollar'], S ? `${plus(S)} ta test` : 'Tez orada', '#/practice/speaking'],
  ];
  const extra = [['tkt', 'TKT exam', "O'qituvchilar uchun: Module 1, 2, 3", T ? `${plus(T)} ta test` : 'Tez orada', '#/tkt'], ['words', 'Collocations', "Iboralar: kartochka va test", C ? `${plus(C)} ta ibora` : 'Tez orada', '#/practice/collocations']];
  const TOOLS = [['words', 'Collocations trener', "Iboralarni kartochka va mashq bilan yodlang"], ['free-articles', 'Article Challenge', "Har kuni bitta haqiqiy maqola"], ['speaking', 'Shadowing', "Talaffuz va intonatsiya marafoni"], ['listening', 'Stop-Repeat-Write', "Listening'ni so'zma-so'z kuchaytiring"],
    ['target', 'Mock exam', "L → R → W ketma-ket, umumiy band"], ['notebook', 'Xatolar daftari', "Xato savollar o'zi yig'iladi"], ['trophy', 'Streak va reyting', "Har kunlik seriya va haftalik g'oliblar"], ['send', 'Telegram bot', "Natija va eslatmalar: @tb_vbot"]];
  const plan = [['Listening', 6.0, 7.0, '#552583'], ['Reading', 5.5, 7.0, '#2f8a6e'], ['Writing', 5.5, 6.5, '#e9a50f'], ['Speaking', 6.0, 7.0, '#c9573a']];
  const types = [['True/False/Not Given', 78], ['Multiple choice', 71], ['Note completion', 64], ['Sentence completion', 58], ['Matching information', 52], ['Matching features', 45]];
  app.innerHTML = `
  <section class="land-hero">
    <div class="lh-text">
      <span class="lh-eyebrow">${ic('premium', 13)} IELTS · TKT · Telegram Mini App</span>
      <h1>Orzuingizdagi <em>IELTS balini</em> oling</h1>
      <p>Kompyuterdagi IELTS kabi testlar, TKT exam, Collocations, Mock exam va Topic Based Vocabulary materiallari: hammasi bir joyda, o'zbek tilida.</p>
      <div class="cta"><a class="btn primary lg" href="#/signin">Bepul boshlash ${ic('arrow', 16)}</a><a class="btn lg" href="#/signin">${ic('target', 16)} Shaxsiy reja</a></div>
      <div class="lh-trust"><span>${ic('check', 14)} Telegram orqali 1 tugmada kirish</span><span>${ic('check', 14)} Bepul testlar bor</span><span>${ic('check', 14)} Telefonda ham qulay</span></div>
    </div>
    <div class="lh-shot" aria-hidden="true">
      <div class="ms-top"><b>Reading · Passage 1</b><span class="ms-tools"><i>A−</i><i>A+</i></span><span class="ms-timer">54:12</span><span class="ms-btn">Topshirish</span></div>
      <div class="ms-body">
        <div class="ms-pass"><b>The history of glass</b><p>Glass has been made for over <mark>4,000 years</mark>, yet its basic recipe has changed surprisingly little…</p><i></i><i></i><i class="s"></i><i></i><i class="s"></i></div>
        <div class="ms-qs"><small>Questions 1–5 · TRUE / FALSE / NOT GIVEN</small>
          <div class="ms-q"><b>1</b> Glass was first produced in Egypt.</div><div class="ms-opt on">TRUE</div><div class="ms-opt">FALSE</div><div class="ms-opt">NOT GIVEN</div>
          <div class="ms-q"><b>2</b> The recipe has changed a lot.</div></div>
      </div>
      <div class="ms-nav">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((n) => `<i class="${n < 2 ? 'd' : n === 2 ? 'c' : ''}">${n}</i>`).join('')}</div>
      <div class="lh-badge">${ic('check', 14)} Band 7.5</div>
    </div>
  </section>
  ${stats.length ? `<div class="land-stats"><span class="live"><i></i> TBV platformasida hozir</span>${stats.map(([n, t]) => `<div data-rv><b data-count="${n}">${plus(n)}</b><span>${t}</span></div>`).join('')}</div>` : ''}
  ${idp}

  <h2 class="sec land-h">Hammasi bir joyda</h2><p class="land-sub">IELTS'ning har bir bo'limiga bitta platformada tayyorlaning.</p>
  <div class="land-skills">${skills.map(([i, n, spec, cnt, h], k) => `<a class="lskill lt-${i}" href="${h}" data-rv><span class="lsk-num">${k + 1}</span><span class="tile">${ic(i, 22)}</span><b>${n}</b>
    <div class="lsk-spec">${spec.map((x) => `<span>${x}</span>`).join('')}</div><span class="lsk-cnt">${cnt}</span><span class="lsk-go">Ko'rish ${ic('arrow', 14)}</span></a>`).join('')}</div>
  <div class="land-extra">${extra.map(([i, n, d, cnt, h]) => `<a class="lextra lt-${i}" href="${h}" data-rv><span class="tile">${ic(i, 20)}</span><span><b>${n}</b><small>${d}</small></span><span class="lsk-cnt">${cnt}</span></a>`).join('')}</div>

  <section class="land-plan" data-rv>
    <div class="lpl-text"><span class="lh-eyebrow dark">${ic('target', 13)} BEPUL SHAXSIY REJA</span><h2>Maqsad bandingizni belgilang, reja o'zi tuziladi</h2>
      <p>Maqsad va imtihon sanasini kiritasiz. Platforma har kuni qaysi test va mashqni bajarishni ko'rsatadi, natijalaringizga qarab hozirgi darajangizni hisoblaydi.</p>
      <a class="btn primary lg" href="#/signin">Rejamni tuzish ${ic('arrow', 16)}</a></div>
    <div class="lpl-card"><small class="demo">Namuna</small>
      ${plan.map(([n, a, b, c]) => `<div class="lpl-row"><span>${n}</span><span class="lpl-bar"><i style="left:${(a - 4) * 20}%;width:${(b - a) * 20}%;background:${c}"></i></span><b>${a.toFixed(1)} → ${b.toFixed(1)}</b></div>`).join('')}
      <div class="lpl-week">${['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'].map((d, i) => `<span class="${i < 3 ? 'done' : i === 3 ? 'now' : ''}">${d}</span>`).join('')}</div>
      <div class="lpl-est"><span>Imtihon kuni taxmini</span><b>7.0 – 7.5</b></div></div>
  </section>

  <section class="land-real" data-rv>
    <div><span class="lh-eyebrow dark">${ic('practice', 13)} TEST OYNASI</span><h2>Haqiqiy imtihon bilan bir xil</h2><p>Test oynasi kompyuterdagi IELTS kabi ishlaydi. Shu muhitda mashq qilsangiz, imtihonda vaqtingiz interfeysni o'rganishga ketmaydi.</p>
      <a class="btn lg" href="#/practice/reading" style="margin-top:16px">Bepul testni ochish ${ic('arrow', 16)}</a></div>
    <ul>${[['clock', 'Taymer', "Vaqt oz qolganda ogohlantiradi"], ['writing', 'Highlight va izoh', "Matnni belgilab, yoniga izoh yozing"], ['flag', 'Savolni belgilash', "Keyin qaytish uchun bayroqcha qo'ying"], ['practice', 'Savollar navigatori', "Qaysi savol javobsiz qolgani ko'rinib turadi"], ['contrast', 'Shrift va kontrast', "Ko'zingizga qulay o'lcham tanlang"], ['check', 'Darhol natija', "Band, to'g'ri javoblar va izohlar"]]
      .map(([i, t, d]) => `<li><span class="tile sm">${ic(i, 17)}</span><span><b>${t}</b><small>${d}</small></span></li>`).join('')}</ul>
  </section>

  <section class="land-weak" data-rv>
    <div class="lw-text"><span class="lh-eyebrow dark">${ic('progress', 13)} KUCHLI VA ZAIF TOMONLAR</span><h2>Ball qayerda yo'qolayotganini ko'ring</h2>
      <p>Har bir testdan keyin savollar turi bo'yicha aniqligingiz hisoblanadi. Qaysi turga ko'proq mashq kerakligini platforma o'zi ko'rsatadi, xato savollar esa xatolar daftariga tushadi.</p></div>
    <div class="lw-card"><small class="demo">Namuna</small>
      ${types.map(([n, p]) => `<div class="lw-row"><span>${n}</span><span class="lw-bar"><i style="width:${p}%;background:${p >= 70 ? '#2f8a6e' : p >= 55 ? '#e9a50f' : '#c9573a'}"></i></span><b>${p}%</b></div>`).join('')}
      <div class="lw-tags"><span class="bad">Ko'proq mashq kerak: <b>Matching features · 45%</b></span><span class="good">Eng kuchli: <b>True/False/Not Given · 78%</b></span></div></div>
  </section>

  ${resultsBlock(results)}${reviewsBlock(reviews)}
  <h2 class="sec land-h">Faqat IELTS emas</h2><p class="land-sub">Topic Based Vocabulary vositalari bilan umumiy ingliz tilingizni ham kuchaytiring.</p>
  <div class="feats">${TOOLS.map(([i, t, d]) => `<div class="feat" data-rv><span class="tile sm">${ic(i, 18)}</span><b>${t}</b><small>${d}</small></div>`).join('')}</div>

  <section class="land-prem" data-rv>
    <div class="lp-head"><span class="badge gold">${ic('premium', 12)} PREMIUM</span><h2>Premium bilan hammasi ochiq</h2><p>Barcha testlar va Topic Based Vocabulary'ning mualliflik materiallari.</p><a class="btn lg" href="#/practice/premium">Batafsil ${ic('arrow', 16)}</a></div>
    <div class="lp-list">${PERKS.map(([i, t, d]) => `<div><span class="tile sm">${ic(i, 16)}</span><span><b>${t}</b><small>${d}</small></span></div>`).join('')}</div>
  </section>

  <h2 class="sec land-h">Ko'p beriladigan savollar</h2>
  <div class="land-faq">${FAQ.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}${ic('arrow', 16)}</summary><p>${a}</p></details>`).join('')}</div>

  <section class="land-final" data-rv><h2>Bugun birinchi testni ishlab ko'ring</h2><p>Ro'yxatdan o'tish bepul. Bir necha daqiqada darajangizni bilib olasiz.</p>
    <div class="cta"><a class="btn primary lg" href="#/signin">Bepul boshlash ${ic('arrow', 16)}</a><a class="btn lg" href="https://t.me/tb_vbot" target="_blank" rel="noopener">${ic('send', 16)} Telegram'da ochish</a></div></section>`;
  landAnimate();
}
// ---------- o'quvchilar natijalari va fikrlari (admin qo'shadi)
const BK = { L: 'Listening', R: 'Reading', W: 'Writing', S: 'Speaking' };
const initials = (n) => n.split(/\s+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase();
const fmtB = (b) => (b == null ? '' : Number(b).toFixed(1));
function resultCard(t) {
  const bands = t.bands ? Object.entries(t.bands) : [];
  return `<article class="rcard">${t.image ? `<button type="button" class="rc-img" data-img="/uploads/${esc(t.image)}"><img src="/uploads/${esc(t.image)}" alt="${esc(t.name)} sertifikati" loading="lazy"><span>${ic('search', 14)}</span></button>` : `<div class="rc-cover"><small>IELTS · OVERALL</small><b>${fmtB(t.overall)}</b><span>${ic('trophy', 14)} TBV o'quvchisi</span></div>`}
    <div class="rc-body"><div class="rc-head"><span class="av">${esc(initials(t.name))}</span><b>${esc(t.name)}</b><span class="rc-ov"><small>OVERALL</small>${fmtB(t.overall)}</span></div>
    ${bands.length ? `<div class="rc-bands">${bands.map(([k, [a, b]]) => `<span title="${BK[k]}"><i>${k}</i>${a != null ? `${fmtB(a)} › ` : ''}<b>${fmtB(b)}</b></span>`).join('')}</div>` : ''}
    ${t.quote ? `<p class="rc-q">“${esc(t.quote)}”</p>` : ''}</div></article>`;
}
function marquee(cards, cls, speed) {
  if (!cards.length) return '';
  const many = cards.length >= 3; // kam bo'lsa aylantirmaymiz
  return `<div class="mq ${cls}${many ? '' : ' static'}" style="--dur:${Math.max(20, cards.length * speed)}s"><div class="mq-track">${cards.join('')}${many ? cards.join('').replace(/<article /g, '<article aria-hidden="true" ') : ''}</div></div>`;
}
function resultsBlock(list) {
  if (!list.length) return '';
  const top = Math.max(...list.map((t) => t.overall || 0));
  return `<h2 class="sec land-h" data-rv>O'quvchilarimiz natijalari</h2><p class="land-sub" data-rv>Haqiqiy IELTS sertifikatlari${top ? `: eng yuqorisi <b>${fmtB(top)}</b>` : ''}.</p>${marquee(list.map(resultCard), 'mq-res', 7)}`;
}
function reviewsBlock(list) {
  if (!list.length) return '';
  const card = (t) => `<article class="vcard"><p>${esc(t.quote)}</p><div><span class="av">${esc(initials(t.name))}</span><b>${esc(t.name)}</b></div></article>`;
  const half = list.length >= 6 ? Math.ceil(list.length / 2) : list.length, a = list.slice(0, half).map(card), b = list.slice(half).map(card);
  return `<h2 class="sec land-h" data-rv>O'quvchilar fikri</h2>${marquee(a, 'mq-rev', 8)}${b.length ? marquee(b, 'mq-rev rev2', 8) : ''}`;
}
// animatsiyalar: ekranga chiqqanda paydo bo'lish, raqamlar sanog'i, test oynasi qiyaligi, rasm kattalashtirish
function landAnimate() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const els = $$('[data-rv]');
  if (reduce || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); }
  else {
    const show = (el) => { if (el.classList.contains('in')) return; el.classList.add('in'); io.unobserve(el); el.querySelectorAll('[data-count]').forEach(countUp); };
    // ko'ringan blok va undan yuqoridagi hamma bloklar ochiladi (tez pastga tushilganda bo'sh joy qolmasin)
    const io = new IntersectionObserver((xs) => xs.forEach((x) => { if (!x.isIntersecting) return; const k = els.indexOf(x.target); els.slice(0, k + 1).forEach(show); }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach((e, i) => { e.style.setProperty('--d', (i % 4) * 70 + 'ms'); io.observe(e); });
  }
  function countUp(el) {
    if (reduce || el.dataset.done) return; el.dataset.done = 1;
    const to = +el.dataset.count || 0, shown = plus(to), t0 = performance.now(), dur = 1400;
    const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = k < 1 ? String(Math.round(to * e)) : shown; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  $$('.land-stats [data-count]').forEach((b) => { if (b.closest('.in')) countUp(b); });
  const shot = $('.lh-shot'), hero = $('.land-hero');
  if (shot && hero && !reduce && matchMedia('(pointer:fine)').matches) {
    hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      shot.style.transform = `perspective(1200px) rotateY(${-6 + x * 8}deg) rotateX(${2 - y * 6}deg)`; });
    hero.addEventListener('pointerleave', () => { shot.style.transform = ''; });
  }
  $$('[data-img]').forEach((b) => (b.onclick = () => {
    const box = document.createElement('div'); box.className = 'lightbox'; box.innerHTML = `<img src="${b.dataset.img}" alt=""><button type="button" aria-label="Yopish">${ic('x', 20)}</button>`;
    box.onclick = () => box.remove(); document.body.appendChild(box);
  }));
}
async function referralBlock(box) {
  if (!box || !me || !window.BOT) return;
  const r = await api('referral').catch(() => null);
  if (!r?.link || r.off) return;
  const left = Math.max(r.goal - r.count, 0);
  box.innerHTML = `<div class="ref"><span class="tile sm">${ic('club', 18)}</span>
    <div><b>Do'stlaringizni taklif qiling</b><span class="mute">${me.premium ? `Taklif qilganlar: ${r.count}` : left ? `Yana ${left} ta do'stingiz qo'shilsa, Premium bepul! (${r.count}/${r.goal})` : 'Sovg\'a Premium yoqildi!'}</span>
      <span class="bar"><i style="width:${Math.min(100, (r.count / r.goal) * 100)}%"></i></span></div>
    <button id="refcopy">Havolani nusxalash</button></div>`;
  $('#refcopy').onclick = async () => { try { await navigator.clipboard.writeText(r.link); $('#refcopy').textContent = 'Nusxa olindi ✓'; } catch { prompt('Havola:', r.link); } };
}
const DOW = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
function streakCard(onBoard) {
  if (!me) return '';
  const s = me.streak || 0, week = me.week || [];
  const dots = week.map((on, i) => { const d = new Date(Date.now() - (6 - i) * 864e5); return `<span class="sd${on ? ' on' : ''}${i === 6 ? ' now' : ''}"><i>${on ? ic('check', 12) : ''}</i>${DOW[d.getDay()]}</span>`; }).join('');
  const msg = me.today ? `Bugungi mashq bajarildi. Ertaga davom eting!` : s ? `Bugun bitta test ishlang — streak ${s + 1} kunga chiqadi!` : `Har kuni bitta test ishlang va streak yig'ing.`;
  return `<div class="streak${me.today ? ' done' : ''}"><div class="flame">${ic('flame', 30)}<b>${s}</b></div>
    <div class="sinfo"><b>${s ? `${s} kunlik streak` : 'Streak boshlang'}</b><span class="mute">${msg}${me.best > 1 ? ` · Rekord: ${me.best} kun` : ''}</span><div class="sdots">${dots}</div></div>
    ${me.today ? (onBoard ? '' : `<a class="btn" href="#/leaderboard">${ic('trophy', 16)} Reyting</a>`) : `<a class="btn primary" href="#/practice/reading">Test ishlash</a>`}</div>`;
}
const fmtT = (s) => { s = s || 0; const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h} soat ${m} daq` : `${m} daq`; };
function timeCard() {
  if (!me?.time) return '';
  const t = me.time, mx = Math.max(...t.days, 600);
  const bars = t.days.map((v, i) => { const d = new Date(Date.now() - (6 - i) * 864e5); return `<span class="tb${i === 6 ? ' now' : ''}" title="${fmtT(v)}"><i style="height:${Math.max(4, (v / mx) * 100)}%"></i><em>${DOW[d.getDay()]}</em></span>`; }).join('');
  return `<div class="timecard"><div class="tc-num">${ic('clock', 22)}<div><b>${fmtT(t.today)}</b><span class="mute">bugun mashq qildingiz</span></div></div>
    <div class="tc-bars">${bars}</div>
    <div class="tc-sum"><div><b>${fmtT(t.week)}</b><span class="mute">bu hafta</span></div><div><b>${fmtT(t.total)}</b><span class="mute">jami</span></div></div></div>`;
}
async function myStats() {
  const box = $('#mystats');
  if (!box || !me) return;
  const [all] = await Promise.all([api('attempts'), refreshMe()]);
  const list = all.filter((x) => x.status === 'done' && x.band != null);
  if (!box.isConnected) return;
  const best = list.length ? Math.max(...list.map((x) => x.band)) : 0, last = list[0];
  box.innerHTML = streakCard() + (list.length ? `<h2 class="sec">Sizning natijalaringiz</h2><div class="stats">
    <div><b>${list.length}</b><span>ishlangan test</span></div><div><b>${last.band}</b><span>oxirgi band · ${esc(last.title)}</span></div><div><b>${best}</b><span>eng yaxshi band</span></div></div>` : '');
}
let lbMode = 'tests';
async function leaderboardPage() {
  const [r] = await Promise.all([api('leaderboard'), me && refreshMe()]);
  const left = Math.max(0, r.ends - Date.now()), dd = Math.floor(left / 864e5), hh = Math.floor((left % 864e5) / 36e5);
  const medal = (x) => `<span class="rk r${x.rank}">${x.rank <= 3 ? ['🥇', '🥈', '🥉'][x.rank - 1] : x.rank}</span><span class="nm">${esc(x.name)}${x.me ? ' <span class="badge">Siz</span>' : ''}</span>`;
  const row = (x) => `<div class="lb-row${x.me ? ' me' : ''}">${medal(x)}<span class="vals"><b>${x.n}</b> test${x.avg ? ` · <b>${x.avg}</b> o'rtacha` : ''}</span></div>`;
  const trow = (x) => `<div class="lb-row${x.me ? ' me' : ''}">${medal(x)}<span class="vals">${ic('clock', 13)} <b>${fmtT(x.sec)}</b></span></div>`;
  const draw = () => {
    const T = lbMode === 'time', d = T ? r.time : r, rw = T ? trow : row;
    const mineOut = d.me && d.me.rank > 10 ? `<div class="lb-sep">…</div>${rw(d.me)}` : '';
    app.innerHTML = `${me ? meTabs('leaderboard') : `<h1>Haftalik reyting</h1>`}
    <div class="tabs lb-mode">${[['tests', 'practice', 'Eng ko\'p test'], ['time', 'clock', 'Eng ko\'p vaqt']].map(([k, i, n]) => `<button data-m="${k}" class="${lbMode === k ? 'on' : ''}">${ic(i, 15)} ${n}</button>`).join('')}</div>
    <p class="mute">${T ? "Saytda faol mashq qilgan vaqtingiz hisoblanadi: test, writing, collocations, materiallar. Sahifa shunchaki ochiq tursa, vaqt yozilmaydi." : "Eng ko'p test ishlaganlar yuqorida, teng bo'lsa — o'rtacha band."} Har dushanba yangilanadi, g'oliblar @topic_based_vocabulary kanalida e'lon qilinadi.</p>
    ${T && me ? timeCard() : ''}
    <div class="panel lb"><div class="row"><h3 style="margin:0">Bu hafta</h3><span class="mute small">${ic('clock', 14)} Tugashiga ${dd} kun ${hh} soat · ${d.total} ishtirokchi</span></div>
      ${d.top.length ? d.top.map(rw).join('') + mineOut : `<p class="mute">${T ? "Bu hafta hali hech kim mashq qilmadi." : "Bu hafta hali hech kim test ishlamadi."} Birinchi bo'ling!</p>`}
      ${me && !d.me ? `<p class="mute small">${T ? "Kamida 1 daqiqa mashq qilsangiz ro'yxatga tushasiz." : "Bitta test ishlasangiz ro'yxatga tushasiz."}</p>` : ''}
      ${!me ? `<p class="mute small"><a href="#/signin">Kiring</a> va reytingda qatnashing.</p>` : ''}
      <a class="btn primary wide" href="#/practice/reading" style="margin-top:12px">Mashq qilish ${ic('arrow', 16)}</a></div>
    ${d.last.length ? `<div class="panel"><h3>O'tgan hafta g'oliblari</h3>${d.last.map(rw).join('')}</div>` : ''}`;
    $$('[data-m]').forEach((b) => (b.onclick = () => { lbMode = b.dataset.m; draw(); }));
  };
  draw();
}

async function cdTests(skill) {
  const [list, mine] = await Promise.all([api('quizzes'), me ? api('attempts').catch(() => []) : []]);
  const best = new Map();
  mine.filter((a) => a.status === 'done' && a.band != null).forEach((a) => best.set(a.title, Math.max(best.get(a.title) ?? 0, a.band)));
  app.innerHTML = `${skillTabs('cd-tests')}${tabHero('cd-tests')}
    <div class="quick"><a href="#/mock"><span class="tile sm">${ic('target', 18)}</span><span><b>Mock exam</b><small class="mute">Listening → Reading → Writing, umumiy band</small></span>${ic('arrow', 16)}</a>
      <a href="#/mistakes"><span class="tile sm">${ic('notebook', 18)}</span><span><b>Xatolar daftari</b><small class="mute">Xato qilgan savollaringizni qayta ishlang</small></span>${ic('arrow', 16)}</a></div>
    <div class="tools"><input id="find" placeholder="Test nomi bo'yicha qidirish">
      <div class="tabs">${[['', 'Hammasi'], ['listening', 'Listening'], ['reading', 'Reading'], ['speaking', 'Speaking']].map(([k, n]) => `<button data-s="${k}">${k ? ic(k, 15) : ''} ${n}</button>`).join('')}</div></div>
    <div class="grid" id="grid"></div><h2 class="sec" style="margin-top:28px">Fayllar</h2><div id="mat"></div>`;
  const draw = () => {
    $$('[data-s]').forEach((x) => x.classList.toggle('on', x.dataset.s === skill));
    $('#grid').innerHTML = list.filter((t) => (!skill || t.skill === skill) && t.title.toLowerCase().includes($('#find').value.toLowerCase()))
      .map((t) => `<div class="card sk-${t.skill}"><div class="card-head"><span class="tile sm">${ic(t.skill)}</span><span class="badge">${t.count} savol</span>${best.has(t.title) ? `<span class="badge done">${ic('check', 12)} Band ${best.get(t.title)}</span>` : ''}${t.premium ? '<span class="badge gold">Premium</span>' : ''}</div><h3>${esc(t.title)}</h3>
        <div class="meta">${t.skill[0].toUpperCase() + t.skill.slice(1)} · ${t.parts.length} qism</div>${t.parts.map((p) => `<div class="mute">${esc(p)}</div>`).join('')}
        <a class="btn go" href="${!me ? '#/signin' : t.locked ? '#/practice/premium' : '#/quiz/' + t.id}">${!me ? 'Boshlash uchun kiring' : t.locked ? 'Premium uchun' : 'Boshlash'}</a></div>`).join('') || empty('practice', 'Test topilmadi', "Boshqa filtrni tanlang yoki qidiruvni o'zgartiring.");
  };
  $('#find').oninput = draw;
  $$('[data-s]').forEach((x) => (x.onclick = () => { skill = x.dataset.s; draw(); }));
  draw();
  const html = await materialsBlock('cd-tests');
  if ($('#mat')) $('#mat').innerHTML = html;
}

async function openSection(section) {
  if (section === 'lessons' && !me?.premium) return (app.innerHTML = `${skillTabs(section)}<div class="panel">Darslar faqat Premium a'zolar uchun. <a class="btn" href="#/practice/premium">Premium</a></div>`);
  if (!me && section !== 'idp') return signin();
  const items = (await api('materials')).filter((m) => m.section === section);
  app.innerHTML = (section === 'idp' ? `<div class="hero hero-sm"><span class="tile">${ic('idp', 26)}</span><div><h1>IELTS'ga ro'yxatdan o'tish</h1><p>Imtihon sanalari va yordam</p></div></div>` : skillTabs(section)) + (items.map((m) => `<div class="panel"><h3 style="margin-top:0">${esc(m.title)}</h3>${mediaOf(m)}</div>`).join('') || '<p class="mute">Hozircha material yo\'q.</p>');
}

// Belgilash menyusi: mousedown/touchstart bilan yopiladi (click emas)
function highlighter(root) {
  const pop = document.createElement('div');
  pop.className = 'pop'; pop.hidden = true;
  pop.innerHTML = '<button type="button" data-a="mark">Belgilash</button>';
  document.body.append(pop);
  let range;
  const open = () => setTimeout(() => {
    const sel = getSelection();
    if (!sel.rangeCount || sel.isCollapsed || !root.contains(sel.anchorNode) || !root.contains(sel.focusNode)) return;
    range = sel.getRangeAt(0).cloneRange();
    const r = range.getBoundingClientRect();
    pop.hidden = false;
    pop.style.left = Math.max(8, r.left) + 'px'; pop.style.top = Math.max(8, r.top - 50) + 'px';
  }, 10);
  const away = (e) => { if (!pop.contains(e.target)) pop.hidden = true; };
  root.addEventListener('mouseup', open); root.addEventListener('touchend', open);
  document.addEventListener('mousedown', away); document.addEventListener('touchstart', away);
  pop.onmousedown = (e) => e.preventDefault();
  pop.onclick = async (e) => {
    const a = e.target.dataset.a, text = range.toString().trim();
    if (a === 'mark') { try { const m = document.createElement('mark'); m.append(range.extractContents()); range.insertNode(m); } catch {} }
    if (a === 'word' && text) await api('words', { word: text.slice(0, 100) });
    pop.hidden = true; getSelection().removeAllRanges();
  };
  return () => { pop.remove(); document.removeEventListener('mousedown', away); document.removeEventListener('touchstart', away); };
}

async function quiz(id, arg) {
  const mock = /^mock-(\d+)$/.exec(arg || '')?.[1];
  const t = await api('quizzes/' + id);
  if (t.skill === 'speaking') return speaking(t);
  let n = 0, curPart = 0;
  const qPart = [];
  const field = (x) => {
    if (x.note) return `<p><i>${esc(x.note)}</i></p>`;
    const i = n++;
    qPart[i] = curPart;
    return `<div class="q" id="q${i}"><p><b>${i + (t.start || 1)}.</b> ${esc(x.q)}<button type="button" class="flag" data-flag="${i}" title="Keyinroq qaytish uchun belgilash" aria-label="Belgilash">${ic('flag', 15)}</button></p>${x.options.length
      ? x.options.map((o) => `<label class="opt"><input type="radio" name="a${i}" value="${esc(o)}"> ${esc(o)}</label>`).join('')
      : `<input name="a${i}" autocomplete="off" spellcheck="false" placeholder="Javob">`}</div>`;
  };
  const tkt = t.skill === 'tkt';
  const body = t.parts.map((p, pi) => ({ text: `<h3>${esc(p.title)}</h3><div class="pre">${esc(p.text.trim())}</div>`, qs: `<h3>${esc(p.title)}</h3>${tkt && p.text.trim() ? `<div class="pre tkt-ins">${esc(p.text.trim())}</div>` : ''}${(curPart = pi, p.items.map(field).join(''))}`, pi }));
  const listening = t.skill === 'listening' || tkt; // TKT: matnsiz, faqat savollar
  app.innerHTML = `<div class="exam-top"><a class="btn" href="${mock ? '#/mock/run/' + mock : tkt ? '#/tkt' : '#/practice/' + t.skill}">←<span class="hide-m"> Chiqish</span></a><b>${mock ? '<span class="badge">Mock</span> ' : ''}${esc(t.title)}</b>${examTools()}<span class="timer"></span><button class="primary" id="submit">Topshirish</button></div>
    ${listening ? '' : `<div class="mswitch"><button type="button" data-v="text" class="on">${ic('reading', 15)} Matn</button><button type="button" data-v="qs">${ic('practice', 15)} Savollar</button></div>`}
    <div class="err"></div>${(t.audio || []).map((a, i) => `<div class="panel">Audio ${i + 1}<audio controls preload="metadata" src="/audio/${esc(a)}" style="width:100%"></audio></div>`).join('')}
    <form id="form" class="view-text">${t.parts.length > 1 ? `<div class="tabs">${t.parts.map((p, i) => `<button type="button" data-p="${i}">${tkt ? esc(p.title) : 'Part ' + (i + 1)}</button>`).join('')}</div>` : ''}
    ${body.map((b) => `<div data-body="${b.pi}" class="${listening ? '' : 'split'}">${listening ? `<div class="panel">${b.qs}</div>` : `<div class="panel passage">${b.text}</div><div class="panel">${b.qs}</div>`}</div>`).join('')}</form>
    <div class="qnav"><span class="qcount"></span><div class="qnums">${qPart.map((_, i) => `<button type="button" data-q="${i}">${i + (t.start || 1)}</button>`).join('')}</div></div>`;
  document.body.classList.add('in-exam');
  const show = (i) => { $$('[data-body]').forEach((x) => (x.hidden = +x.dataset.body !== i)); $$('[data-p]').forEach((x) => x.classList.toggle('on', +x.dataset.p === i)); };
  $$('[data-p]').forEach((b) => (b.onclick = () => show(+b.dataset.p)));
  show(0);
  const start = Date.now(), limit = (tkt ? Math.max(10, qPart.length) : listening ? 32 : 20 * t.parts.length) * 60;
  const tick = () => { const left = Math.max(limit - Math.round((Date.now() - start) / 1000), 0); $('.timer').textContent = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'); $('.timer').classList.toggle('over', left <= 60); $('.timer').classList.toggle('warn', left > 60 && left <= 300); };
  const timer = setInterval(tick, 1000); tick();
  const stopMarks = highlighter($('#form'));
  const key = `quiz:${me.username}:${id}`;
  const saved = store.get(key) || {};
  const form = $('#form');
  Object.entries(saved).forEach(([k, v]) => { const el = form.elements[k]; if (!el) return; if (el.length !== undefined && !el.tagName) [...el].forEach((r) => (r.checked = r.value === v)); else el.value = v; });
  const refresh = () => {
    const data = new FormData(form); let done = 0;
    $$('[data-q]').forEach((b) => { const has = !!data.get('a' + b.dataset.q); b.classList.toggle('done', has); done += has; });
    $('.qcount').textContent = `${done} / ${n} javob`;
    store.set(key, Object.fromEntries(data));
  };
  form.addEventListener('input', refresh); form.addEventListener('change', refresh);
  // mobil: Matn | Savollar
  const view = (v) => { form.classList.toggle('view-text', v === 'text'); form.classList.toggle('view-qs', v === 'qs'); $$('.mswitch button').forEach((x) => x.classList.toggle('on', x.dataset.v === v)); };
  $$('.mswitch button').forEach((b) => (b.onclick = () => { view(b.dataset.v); scrollTo(0, 0); }));
  // savolni belgilash
  const fkey = key + ':flags', flags = new Set(store.get(fkey) || []);
  const drawFlags = () => { $$('[data-flag]').forEach((b) => { const on = flags.has(+b.dataset.flag); b.classList.toggle('on', on); $('#q' + b.dataset.flag).classList.toggle('flagged', on); }); $$('[data-q]').forEach((b) => b.classList.toggle('flag', flags.has(+b.dataset.q))); };
  $$('[data-flag]').forEach((b) => (b.onclick = () => { const i = +b.dataset.flag; flags.has(i) ? flags.delete(i) : flags.add(i); store.set(fkey, [...flags]); drawFlags(); TG?.HapticFeedback?.selectionChanged(); }));
  drawFlags();
  form.addEventListener('focusin', (e) => { const q = e.target.closest('.q'); if (!q) return; const i = q.id.slice(1); $$('[data-q]').forEach((b) => b.classList.toggle('cur', b.dataset.q === i)); });
  $$('[data-q]').forEach((b) => (b.onclick = () => { view('qs'); show(qPart[+b.dataset.q]); $('#q' + b.dataset.q).scrollIntoView({ behavior: 'smooth', block: 'center' }); }));
  refresh();
  const offTools = bindExamTools(), offMain = tgMain('Topshirish', () => $('#submit').click());
  cleanup = () => { clearInterval(timer); stopMarks(); offTools(); offMain(); document.body.classList.remove('in-exam'); };
  $('#form').onsubmit = (e) => e.preventDefault();
  $('#submit').onclick = async (e) => {
    const data = new FormData($('#form'));
    const answers = Array.from({ length: n }, (_, i) => data.get('a' + i) || '');
    const empty = answers.filter((a) => !a).length;
    if (!(await ask((empty ? `${empty} ta savol javobsiz.` : 'Barcha savollarga javob berdingiz.') + (flags.size ? ` ${flags.size} ta savol belgilangan.` : '') + ' Topshirasizmi?', 'Topshirish'))) return;
    e.target.disabled = true;
    try { const r = await api(`quizzes/${id}/submit`, { answers, seconds: Math.round((Date.now() - start) / 1000), mock }); store.del(key); store.del(fkey); TG?.HapticFeedback?.notificationOccurred('success'); location.hash = mock ? '#/mock/run/' + mock : '#/result/' + r.id; }
    catch (x) { $('.err').textContent = x.message; e.target.disabled = false; }
  };
}

function speaking(t) {
  const qs = t.parts.flatMap((p) => p.items.map((i) => ({ part: p.title, q: i.q })));
  const answers = qs.map(() => '');
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  let i = 0, rec = null;
  const stop = () => { rec?.stop(); rec = null; };
  document.body.classList.add('in-exam');
  cleanup = () => { stop(); window.speechSynthesis?.cancel(); document.body.classList.remove('in-exam'); };
  const draw = () => {
    stop();
    app.innerHTML = `<div class="exam-top"><a class="btn" href="#/practice/speaking">← Chiqish</a><b>${esc(t.title)}</b><span>${i + 1} / ${qs.length}</span></div>
      <div class="panel"><div class="mute">${esc(qs[i].part)}</div><h2>${esc(qs[i].q)}</h2><button id="say">🔊 Savolni eshitish</button> <button class="primary" id="mic">🎙 Gapirishni boshlash</button>
      <p class="mute">${Rec ? "Gapirganingiz matnga aylanadi (Chrome/Edge). Kerak bo'lsa tuzating." : 'Bu brauzer ovozni matnga aylantira olmaydi: Chrome ishlating yoki javobni yozing.'}</p>
      <textarea rows="7" id="ans">${esc(answers[i])}</textarea></div>
      <div class="err"></div><button id="prev" ${i ? '' : 'hidden'}>← Oldingi</button> <button class="primary" id="next">${i === qs.length - 1 ? 'Topshirish' : 'Keyingi →'}</button>`;
    $('#ans').oninput = (e) => (answers[i] = e.target.value);
    $('#say').onclick = () => { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(qs[i].q); u.lang = 'en-GB'; speechSynthesis.speak(u); };
    $('#mic').onclick = (e) => {
      if (rec) { stop(); e.target.textContent = '🎙 Davom etish'; return; }
      if (!Rec) return;
      const base = answers[i], n = i;
      rec = new Rec(); rec.lang = 'en-US'; rec.continuous = true; rec.interimResults = true;
      rec.onresult = (ev) => { answers[n] = (base + ' ' + [...ev.results].map((r) => r[0].transcript).join(' ')).trim(); if (n === i) $('#ans').value = answers[n]; };
      rec.onerror = (ev) => ($('.err').textContent = 'Mikrofon xatosi: ' + ev.error);
      rec.onend = () => { rec = null; if (n === i && $('#mic')) $('#mic').textContent = '🎙 Davom etish'; };
      rec.start(); e.target.textContent = "⏹ To'xtatish";
    };
    $('#prev').onclick = () => { i--; draw(); };
    $('#next').onclick = async (e) => {
      if (i < qs.length - 1) { i++; return draw(); }
      if (!(await ask('Javoblarni topshirasizmi?'))) return;
      stop(); e.target.disabled = true;
      try { const r = await api(`quizzes/${t.id}/submit`, { answers }); await refreshMe(); location.hash = '#/result/' + r.id; }
      catch (x) { $('.err').textContent = x.message; e.target.disabled = false; }
    };
  };
  draw();
}

// ---------- Lug'at ----------
async function vocabulary() {
  if (!me) return signin();
  const { words: list, sets } = await api('words');
  const due = list.filter((w) => w.due <= Date.now());
  app.innerHTML = `<div class="hero hero-sm"><span class="tile">${ic('words', 26)}</span><div><h1>Vocabulary</h1><p>Shaxsiy lug'at, takrorlash kartalari va akademik so'z to'plamlari</p></div></div>
    <div class="panel"><div class="row"><b>${list.length} ta so'z · ${due.length} tasi takrorlashga tayyor</b><button class="primary" id="review" ${due.length ? '' : 'disabled'}>Takrorlash</button></div></div>
    <div id="card"></div>
    <form class="panel"><input name="word" placeholder="Yangi so'z" required style="margin-bottom:8px"><input name="meaning" placeholder="Tarjimasi"><button class="primary wide">Qo'shish</button></form>
    ${sets.length ? `<h3>Akademik to'plamlar</h3><div class="grid">${sets.map((s) => `<div class="card"><h3>${esc(s.title)}</h3><div class="mute">${s.count} ta so'z</div><button data-set="${s.id}">Lug'atimga qo'shish</button></div>`).join('')}</div>` : ''}
    <h3>Mening so'zlarim</h3>${list.map((w) => `<div class="panel row"><span><b>${esc(w.word)}</b> — ${esc(w.meaning || '')}</span><button data-del="${w.id}">✕</button></div>`).join('')}`;
  $('form').onsubmit = async (e) => { e.preventDefault(); await api('words', Object.fromEntries(new FormData(e.target))); vocabulary(); };
  $$('[data-set]').forEach((b) => (b.onclick = async () => { await api(`sets/${b.dataset.set}/add`, {}); vocabulary(); }));
  $$('[data-del]').forEach((b) => (b.onclick = async () => { await api(`words/${b.dataset.del}/delete`, {}); vocabulary(); }));
  const card = (i) => {
    const w = due[i];
    if (!w) return vocabulary();
    $('#card').innerHTML = `<div class="panel" style="text-align:center"><h2>${esc(w.word)}</h2><p id="m" hidden>${esc(w.meaning || "(tarjima yo'q)")}</p><button id="flip">Javobni ko'rsatish</button> <button data-k="0">Bilmadim</button> <button class="primary" data-k="1">Bildim</button></div>`;
    $('#flip').onclick = () => ($('#m').hidden = false);
    $$('[data-k]').forEach((b) => (b.onclick = async () => { await api(`words/${w.id}/review`, { known: b.dataset.k === '1' }); card(i + 1); }));
  };
  $('#review').onclick = () => card(0);
}

// ---------- Study plan ----------
function plan() {
  const saved = store.get('plan') || { listening: 5.5, reading: 5.5, writing: 5, speaking: 5.5, target: 7, date: '' };
  const bands = Array.from({ length: 11 }, (_, i) => 4 + i * 0.5);
  const sel = (k, label) => `<label>${label}</label><select name="${k}">${bands.map((b) => `<option ${b === +saved[k] ? 'selected' : ''}>${b}</option>`).join('')}</select>`;
  app.innerHTML = `<h2>📅 Study plan</h2><form class="panel">${sel('listening', 'Listening')}${sel('reading', 'Reading')}${sel('writing', 'Writing')}${sel('speaking', 'Speaking')}${sel('target', 'Maqsad')}
    <label>Imtihon sanasi (ixtiyoriy)</label><input type="date" name="date" value="${esc(saved.date)}"><button class="primary wide">Reja tuzish</button></form><div id="out"></div>`;
  $('form').onsubmit = (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    store.set('plan', d);
    const skills = ['listening', 'reading', 'writing', 'speaking'];
    const weak = [...skills].sort((a, b) => d[a] - d[b]);
    const order = [weak[0], weak[1], weak[2], weak[0], weak[3], weak[1]];
    const task = { listening: '1 ta Listening test + xatolar tahlili', reading: '1 ta Reading test + yangi so\'zlarni lug\'atga', writing: '1 ta Writing task yozish', speaking: 'Speaking Part 1–3 + Speaking Club' };
    const days = d.date ? Math.ceil((new Date(d.date) - Date.now()) / 864e5) : null;
    $('#out').innerHTML = `<div class="panel">${days > 0 ? `<b>Imtihongacha ${days} kun.</b> ` : ''}Eng zaif tomoningiz: <b>${weak[0]}</b>.
      ${['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'].map((n, i) => `<div class="fix"><b>${n}</b><br>${task[order[i]]} · 15 daqiqa lug'at</div>`).join('')}<div class="fix"><b>Yakshanba</b><br>Dam olish yoki to'liq mock</div></div>`;
  };
}

// ---------- Speaking Club ----------
async function club() {
  if (!me) return signin();
  const list = await api('partners');
  const mine = list.find((p) => p.mine);
  app.innerHTML = `<h2>🤝 Speaking Club</h2><p class="mute">Sherik topish uchun e'lon qoldiring. E'lon 7 kun turadi, Telegram username'ingiz kirgan foydalanuvchilarga ko'rinadi.</p>
    <form class="panel"><input name="telegram" placeholder="Telegram username" value="${esc(mine?.telegram)}" required><label>Darajangiz</label><select name="level">${['5.0', '5.5', '6.0', '6.5', '7.0', '7.5+'].map((x) => `<option ${x === mine?.level ? 'selected' : ''}>${x}</option>`).join('')}</select>
    <label>Qachon gaplasha olasiz?</label><input name="note" value="${esc(mine?.note)}"><button class="primary wide">E'lon berish</button>${mine ? '<button type="button" class="wide" id="rm">E\'lonimni o\'chirish</button>' : ''}<div class="err"></div></form>
    ${list.filter((p) => !p.mine).map((p) => `<div class="panel row"><span><b>${esc(p.username)}</b> · ${esc(p.level)}<br><span class="mute">${esc(p.note)}</span></span><a class="btn" target="_blank" rel="noopener" href="https://t.me/${esc(p.telegram)}">Yozish</a></div>`).join('') || '<p class="mute">Hozircha boshqa e\'lon yo\'q.</p>'}`;
  $('form').onsubmit = async (e) => { e.preventDefault(); try { await api('partners', Object.fromEntries(new FormData(e.target))); club(); } catch (x) { $('.err').textContent = x.message; } };
  if (mine) $('#rm').onclick = async () => { await api('partners', { remove: true }); club(); };
}

// ---------- Admin: R/L/S testlari va so'z to'plamlari ----------
const EXAMPLE = `=== Part 1: Passage title
Passage matni shu yerda...
---
@ True/False/Not Given
1) Birinchi savol = TRUE
@ Multiple choice
2) Ikkinchi savol
A) variant
B) variant
= B
@ Sentence completion
3) Lights are ___ after midnight. = dimmed | turned down`;

async function adminQuizzes() {
  const list = await api('quizzes');
  app.innerHTML = `${adminTabs('quizzes')}<h2>Reading / Listening / Speaking / TKT testi</h2>
    <form class="panel" id="quizForm"><label>Tur</label><select name="skill"><option value="reading">Reading</option><option value="listening">Listening</option><option value="speaking">Speaking</option><option value="tkt">TKT exam</option></select>
      <label>Nomi</label><input name="title" required>
      <label>Listening audio (MP3/M4A/OGG, bir nechta bo'lishi mumkin)</label><input type="file" name="audio" multiple accept=".mp3,.m4a,.ogg">
      <label>Test matni. Speaking uchun: '=== Part 1' dan keyin har qatorga bitta savol.</label><textarea name="source" rows="14" required placeholder="${esc(EXAMPLE)}"></textarea>
      <label><input type="checkbox" name="real_exam" style="width:auto"> Real Exam</label><label><input type="checkbox" name="premium" style="width:auto"> Faqat Premium</label>
      <button class="primary">Qo'shish</button><div class="err"></div></form>
    ${list.map((t) => `<div class="panel row"><span>${esc(t.title)} <span class="mute">${esc(t.skill)} · ${t.count} savol</span></span><button data-del="${t.id}">O'chirish</button></div>`).join('')}
    <div id="mockAdmin"></div>
    <h2>Akademik so'z to'plami</h2><form class="panel" id="setForm"><input name="title" placeholder="To'plam nomi" required><label>Har qatorda: word - tarjima</label><textarea name="source" rows="6" required></textarea><button class="primary wide">Qo'shish</button></form>`;
  $('#quizForm').onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target, data = Object.fromEntries(new FormData(f)), button = e.submitter;
    button.disabled = true;
    try {
      const audio = [];
      for (const file of data.skill === 'listening' ? [...f.audio.files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })) : []) {
        const r = await fetch('/api/admin/audio?name=' + encodeURIComponent(file.name), { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: file });
        const j = await r.json(); if (!r.ok) throw new Error(j.error); audio.push(j.file);
      }
      await api('admin/quizzes', { ...data, audio }); await adminQuizzes();
    } catch (x) { $('#quizForm .err').textContent = x.message; button.disabled = false; }
  };
  adminMocks($('#mockAdmin'));
  $('#setForm').onsubmit = async (e) => { e.preventDefault(); await api('admin/sets', Object.fromEntries(new FormData(e.target))); e.target.reset(); alert("To'plam qo'shildi"); };
  $$('[data-del]').forEach((b) => (b.onclick = async () => { if ((await ask("O'chirilsinmi?"))) { await api(`admin/quizzes/${b.dataset.del}/delete`, {}); await adminQuizzes(); } }));
}

document.querySelectorAll('[data-ic]').forEach((e) => e.insertAdjacentHTML('afterbegin', ic(e.dataset.ic)));

// ---------- TKT'ga ro'yxatdan o'tish ----------
const TKT_REG = { web: 'https://edu-action.uk/?pr=Reg_TKTCopy', tg: 'https://t.me/tktregbot?start=pr=Reg_TKTCopy' };
function tktRegPage() {
  app.innerHTML = `<div class="hero hero-sm"><span class="tile">${ic('tkt', 26)}</span><div><h1>TKT'ga ro'yxatdan o'tish</h1><p>Cambridge TKT imtihoniga yoziling: sayt yoki Telegram bot orqali</p></div></div>
    <div class="reg">
      <div class="panel regcard"><h3>Sayt orqali</h3><p class="mute">Ro'yxatdan o'tish sahifasida imtihon sanasi va markazni tanlang.</p>
        <a class="btn primary" href="${TKT_REG.web}" target="_blank" rel="noopener">Saytga o'tish ${ic('arrow', 16)}</a></div>
      <div class="panel regcard"><h3>Telegram bot orqali</h3><p class="mute">Botda bir necha savolga javob berib, ro'yxatdan o'ting.</p>
        <a class="btn primary" id="tktbot" href="${TKT_REG.tg}" target="_blank" rel="noopener">Botni ochish ${ic('arrow', 16)}</a></div>
    </div>
    <p class="mute">Ro'yxatdan o'tishda muammo bo'lsa, <a href="https://t.me/murojaat_u" target="_blank" rel="noopener">@murojaat_u</a> ga yozing.</p>`;
  const tg = window.Telegram?.WebApp;
  if (tg?.openTelegramLink) $('#tktbot').onclick = (e) => { e.preventDefault(); tg.openTelegramLink(TKT_REG.tg); };
}

// ---------- IELTS'ga ro'yxatdan o'tish va imtihon sanalari ----------
const LOGO = { idp: '/logo-idp.png', bc: '/logo-bc.png', ielts: '/logo-ielts.png' };
const PROVIDERS = {
  idp: { name: 'IDP IELTS', url: 'https://bxsearch.ielts.idp.com/rpt/partner/ab97b3de-b52d-4224-969e-88c05fdda87e' },
  bc: { name: 'British Council', url: 'https://affiliates-britishcouncil.org/?a=413&c=180&p=r&s1=' },
};
const CITIES = ['Tashkent', 'Samarkand', 'Namangan', 'Fergana', 'Urgench', 'Andijan', 'Bukhara', 'Jizzakh', 'Navoi', 'Termez', 'Nukus', 'Karshi'];
const SLOT_NAME = { morning: 'Ertalab', afternoon: 'Kunduzi', evening: 'Kechqurun' };
const MONTHS = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

async function examPage() {
  const { dates, updated } = await api('dates');
  let prov = 'idp', city = store.get('exam:city') || 'Tashkent', slot = '', shift = 0, picked = '';
  app.innerHTML = `<div class="hero hero-sm"><img class="orglogo big" src="${LOGO.ielts}" alt="IELTS"><div><h1>IELTS'ga ro'yxatdan o'tish</h1><p>Biz orqali ro'yxatdan o'ting: IDP yoki British Council</p></div></div>
    <div class="reg">${Object.entries(PROVIDERS).map(([k, p]) => `<div class="panel regcard"><img class="orglogo" src="${LOGO[k]}" alt="${p.name}">
      <p class="mute">${k === 'idp' ? 'IDP IELTS rasmiy bron sahifasi orqali sana va markazni tanlang.' : 'British Council sahifasi orqali imtihonga yoziling.'}</p>
      <a class="btn primary" href="${p.url}" target="_blank" rel="noopener">${p.name} orqali ro'yxatdan o'tish ${ic('arrow', 16)}</a></div>`).join('')}</div>
    <h2 class="sec">Imtihon sanalari</h2>
    <div class="tools"><div class="tabs">${Object.entries(PROVIDERS).map(([k, p]) => `<button data-p="${k}">${p.name}</button>`).join('')}</div>
      <select id="city">${CITIES.map((c) => `<option ${c === city ? 'selected' : ''}>${c}</option>`).join('')}</select>
      <div class="tabs">${[['', 'Hammasi'], ...Object.entries(SLOT_NAME)].map(([k, n]) => `<button data-slot="${k}">${n}</button>`).join('')}</div></div>
    <div class="panel"><div class="row"><button id="prev" aria-label="Oldingi">←</button><b id="range"></b><button id="next" aria-label="Keyingi">→</button></div><div class="cals" id="cals"></div><div id="day"></div></div>
    <p class="mute">${updated ? 'Yangilangan: ' + new Date(updated).toLocaleString('uz-UZ') + '. ' : ''}Aniq sana va joylarni ro'yxatdan o'tish sahifasida tekshiring.</p>`;
  const draw = () => {
    $$('[data-p]').forEach((b) => b.classList.toggle('on', b.dataset.p === prov));
    $$('[data-slot]').forEach((b) => b.classList.toggle('on', b.dataset.slot === slot));
    const open = {};
    dates.filter((d) => d.provider === prov && d.city === city).forEach((d) => {
      const s = d.slots.split(',').filter((x) => !slot || x === slot);
      if (s.length) open[d.day] = s;
    });
    const now = new Date(), today = ymd(now);
    const months = [0, 1].map((i) => new Date(now.getFullYear(), now.getMonth() + shift + i, 1));
    $('#range').textContent = months.map((m) => `${MONTHS[m.getMonth()]} ${m.getFullYear()}`).join(' – ');
    $('#prev').disabled = shift <= 0;
    $('#cals').innerHTML = months.map((m) => {
      const lead = (m.getDay() + 6) % 7, len = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
      const cells = Array.from({ length: lead }, () => '<span></span>').concat(Array.from({ length: len }, (_, i) => {
        const day = ymd(new Date(m.getFullYear(), m.getMonth(), i + 1));
        const ok = open[day] && day >= today;
        return ok ? `<button class="d on${picked === day ? ' pick' : ''}" data-day="${day}">${i + 1}</button>` : `<span class="d${day < today ? ' past' : ''}">${i + 1}</span>`;
      }));
      return `<div class="cal"><b>${MONTHS[m.getMonth()]} ${m.getFullYear()}</b><div class="wk">${['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'].map((d) => `<span>${d}</span>`).join('')}${cells.join('')}</div></div>`;
    }).join('');
    $$('[data-day]').forEach((b) => (b.onclick = () => { picked = b.dataset.day; draw(); }));
    const p = PROVIDERS[prov];
    $('#day').innerHTML = picked && open[picked]
      ? `<div class="pickinfo"><b>${+picked.slice(8)} ${MONTHS[+picked.slice(5, 7) - 1]}, ${esc(city)}</b> · ${open[picked].map((x) => SLOT_NAME[x]).join(', ')}<a class="btn primary" href="${p.url}" target="_blank" rel="noopener">Ro'yxatdan o'tish ${ic('arrow', 16)}</a></div>`
      : `<p class="mute">${Object.keys(open).length ? "Ro'yxatdan o'tish uchun belgilangan kunni tanlang." : "Bu shahar uchun hozircha sana kiritilmagan."}</p>`;
  };
  $$('[data-p]').forEach((b) => (b.onclick = () => { prov = b.dataset.p; picked = ''; draw(); }));
  $$('[data-slot]').forEach((b) => (b.onclick = () => { slot = b.dataset.slot; picked = ''; draw(); }));
  $('#city').onchange = (e) => { city = e.target.value; store.set('exam:city', city); picked = ''; draw(); };
  $('#prev').onclick = () => { shift = Math.max(0, shift - 1); draw(); };
  $('#next').onclick = () => { shift = Math.min(10, shift + 1); draw(); };
  draw();
}

async function adminDates() {
  const { dates } = await api('dates');
  app.innerHTML = `${adminTabs('dates')}<h2>Imtihon sanalarini kiritish</h2>
    <form class="panel"><label>Tashkilot</label><select name="provider"><option value="idp">IDP IELTS</option><option value="bc">British Council</option></select>
      <label>Shahar</label><select name="city">${CITIES.map((c) => `<option>${c}</option>`).join('')}</select>
      <label>Har qatorda bitta sana. Vaqtlarni yozmasangiz, uchalasi ham bo'sh deb olinadi.</label>
      <textarea name="source" rows="7" required placeholder="2026-12-16 morning afternoon evening&#10;2026-12-17 morning&#10;2026-12-18"></textarea>
      <button class="primary wide">Saqlash</button><div class="err"></div></form>
    <h2>Kiritilgan sanalar (${dates.length})</h2>
    ${dates.map((d) => `<div class="panel row"><span><b>${esc(d.day)}</b> · ${esc(d.city)} · ${d.provider === 'idp' ? 'IDP' : 'British Council'}<br><span class="mute">${d.slots.split(',').map((x) => SLOT_NAME[x]).join(', ')}</span></span><button data-del="${d.id}">O'chirish</button></div>`).join('')}`;
  const sel = $('[name=city]');
  sel.value = store.get('admin:city') || 'Tashkent';
  sel.onchange = () => store.set('admin:city', sel.value);
  $('form').onsubmit = async (e) => {
    e.preventDefault();
    try { await api('admin/dates', Object.fromEntries(new FormData(e.target))); await adminDates(); }
    catch (x) { $('.err').textContent = x.message; }
  };
  $$('[data-del]').forEach((b) => (b.onclick = async () => { await api(`admin/dates/${b.dataset.del}/delete`, {}); await adminDates(); }));
}

// kam kerak bo'ladigan fayllar (admin, QR kod) kerak bo'lganda yuklanadi; manzillari index.html'da
const lazy = (k) => (lazy[k] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = window.LZ[k]; s.onload = ok; s.onerror = () => { lazy[k] = null; no(new Error("Internet uzildi, qayta urinib ko'ring")); }; document.head.append(s); }));
// Bosh sahifa, Reading/Listening/Speaking, lug'at, study plan, Speaking Club
const SKILLS = [['listening', '🎧', 'Listening'], ['reading', '📖', 'Reading'], ['writing', '✍️', 'Writing'], ['speaking', '🗣', 'Speaking'],
  ['free-articles', '📰', 'Articles'], ['podcasts', '🎙', 'Podcast'], ['words', '🔤', 'Academic words'], ['lessons', '🎓', 'Lessons'], ['premium', '⭐', 'Premium']];
const ICONS = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  home: '<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  practice: '<path d="M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2z"/><path d="M22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z"/>',
  plan: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  club: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  heart: '<path d="M12 21s-8-5.3-8-11.500A4.6 4.6 0 0 1 12 6.500a4.6 4.6 0 0 1 8 3C20 15.7 12 21 12 21z"/>',
  star: '<path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.5 1.2 6.400L12 17.300l-5.7 3.1 1.2-6.400L2.8 9.500l6.4-.8z"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  mute: '<path d="M11 5 6 9H3v6h3l5 4zM22 9l-6 6M16 9l6 6"/>',
  sound: '<path d="M11 5 6 9H3v6h3l5 4zM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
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
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  shuffle: '<path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>',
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
const ib = (n) => `<span class="ib ib-${n}">${ic(n, 20)}</span>`; // ramkadagi belgi katagi
const href = (k) => '#/' + (k === 'writing' ? 'practice/writing' : k === 'words' ? 'words' : k === 'club' ? 'club' : 'practice/' + k);
const TABS = [['cd-tests', 'CD IELTS Tests', 'practice'], ['collocations', 'Collocations', 'words'], ['books', 'TBV Books', 'reading'],
  ['writing-questions', 'Writing savollari', 'writing'], ['shadowing', 'Shadowing', 'speaking'], ['articles', 'Article Challenge', 'free-articles'], ['stop-repeat-write', 'Stop-Repeat-Write', 'listening'], ['bonus', 'Bonus', 'premium']];
const TAB_SECTION = { 'stop-repeat-write': 'listening' }; // material bo'lim kaliti
const TAB_DESC = { 'cd-tests': '400+ CDI formatidagi test: xuddi imtihondagidek', collocations: "IELTS'da ko'p uchraydigan iboralar, o'zbekcha tarjimasi bilan",
  books: 'Collocations in Use I va II: 12 mavzu, 740+ ibora', 'writing-questions': "IELTS'dagidek savollar. Vaqtni ham, so'zlarni ham sayt sanab turadi", shadowing: '30 kunlik shadowing: talaffuz va ohang uchun',
  articles: '42 kun, har kuni New Scientist\'dan bitta maqola', 'stop-repeat-write': '27 kunlik mashq: eshiting, takrorlang, yozing', bonus: "Qo'shimcha materiallar" };
const empty = (icon, title, text, act = '') => `<div class="empty"><b>${title}</b><span>${text}</span>${act ? `<div class="cta">${act}</div>` : ''}</div>`;
// bo'sh sahifada ham o'quvchi qiladigan ish bo'lsin
const CHAN = '<a class="btn" href="https://t.me/topic_based_vocabulary" target="_blank" rel="noopener">Kanalga o\'tish</a>';
const go = (k) => ({ tterms: '<a class="btn primary" href="#/tkt">TKT testlari</a><a class="btn" href="#/tkt/terms">Atamalar</a>', reading: '<a class="btn primary" href="#/practice/reading">Reading testlari</a>', tkt: '<a class="btn primary" href="#/tkt/terms">Atamalarni o\'rganish</a><a class="btn" href="#/tkt-reg">TKT ro\'yxatdan o\'tish</a>' + CHAN, soon: '<a class="btn primary" href="#/practice/reading">Reading testlari</a>' + CHAN, typing: '<a class="btn primary" href="#/typing">Typing trener</a>' + CHAN }[k]);
const few = (list) => (list.length < 6 ? ' few' : ''); // test kam bo'lsa, filtrlar ko'rsatilmaydi
// Tariflar serverdan keladi (/api/me → plans): [{d: kun (0 = doimiy), p: so'm}]
window.PLANS = [{ d: 0, p: 49000 }];
const som = (n) => Number(n || 0).toLocaleString('ru-RU').replace(/\s/g, ' ');
const planName = (d) => d === -1 ? 'TKT testlari' : !d ? 'Doimiy' : d === 365 ? '12 oy' : d % 30 === 0 ? `${d / 30} oy` : `${d} kun`;
const priceShort = () => PLANS.length === 1 ? `${som(PLANS[0].p)} so'm` : `${som(Math.min(...PLANS.map((x) => x.p)))} so'mdan`;
const priceLine = () => PLANS.length === 1 ? `${planName(PLANS[0].d)} — ${som(PLANS[0].p)} so'm` : `${som(Math.min(...PLANS.map((x) => x.p)))} so'mdan`;
const planSub = () => PLANS.every((x) => !x.d) ? "Bir marta to'lov, doimiy foydalanish" : `${PLANS.map((x) => planName(x.d)).join(' / ')} obuna, barcha materiallar`;
const daysLeft = (until) => Math.max(0, Math.ceil((until - Date.now()) / 864e5));
const untilText = (until) => until > 4e12 ? 'doimiy' : new Date(until).toLocaleDateString('uz-UZ') + ' gacha';
const CONTACT = 'https://t.me/murojaat_u';
const REVIEWS = 'https://t.me/topic_based_vocabulary/2488';
const PERKS = [
  ['cards', "Collocations + o'zbekcha tarjima", "Yod olish uchun tayyor, tarjimasi bilan"],
  ['tests', 'Hamma test va mocklar', "Premium testlar va keyin qo'shiladiganlari ham"],
  ['ears', 'Listening Challenge', '27 kun: eshiting, takrorlang, yozing'],
  ['book1', 'Collocations in Use I', '12 mavzu, 500 dan ortiq ibora'],
  ['book2', 'Collocations in Use II', 'Yana 240 dan ortiq ibora, mashqlari bilan'],
  ['paper', '42-Day Article Challenge', "Har kuni New Scientist'dan bitta maqola"],
  ['mic', 'Shadowing marafoni', '30 kun talaffuz va ohang ustida ishlaysiz'],
];
const premiumBanner = (n) => `<a class="plock" href="${me ? '#/practice/premium' : '#/signin'}">${ic('lock', 18)}<span><b>${n ? `${n} ta material Premium bilan ochiladi` : "Bu bo'lim Premium bilan ochiladi"}</b><small>${me ? "Obuna bo'lsangiz, hammasi shu yerda ochiladi" : 'Avval saytga kiring'}</small></span><span class="go">${me ? "Tariflarni ko'rish" : 'Kirish'}</span></a>`;
const skillTabs = () => '';
const tabHero = (k) => { const t = TABS.find((x) => x[0] === k); return pHero('', SECTIONS.find((s) => s[0] === (TAB_SECTION[k] || k))?.[2] || t[1], TAB_DESC[k]); };
// Material qatori: fayl ochiladi, audio shu yerda eshitiladi. Ochilgani "ko'rildi" deb belgilanadi, belgini qo'lda ham o'zgartirsa bo'ladi
const matKind = (m) => { const x = (m.name || '').split('.').pop().toLowerCase(); return !m.hasFile ? ['notebook', 'Matn'] : /^(mp3|m4a|ogg)$/.test(x) ? ['listening', 'Audio'] : x === 'mp4' ? ['practice', 'Video'] : /^(jpg|jpeg|png)$/.test(x) ? ['notebook', 'Rasm'] : ['reading', x.toUpperCase()]; };
const matBar = (n, all) => `<i><i style="width:${(n / all) * 100}%"></i></i><span><b>${n}/${all}</b> ko'rildi</span>`;
const matList = (items) => { const n = items.filter((m) => m.done).length, nx = items.find((m) => !m.done);
  return items.length ? `${items.length > 2 ? `<div class="mt-bar">${matBar(n, items.length)}</div>` : ''}<div class="mts">${items.map((m) => { const [i, k] = matKind(m), media = ['Audio', 'Video', 'Matn'].includes(k);
    return `<div class="mt${m.done ? ' ok' : ''}${m === nx && items.length > 2 ? ' now' : ''}" data-mt="${m.id}">${ib(i)}<div class="mt-n"><b data-raw>${esc(m.title)}</b><small>${k}</small></div>${media ? '' : `<a class="btn mt-o" href="/api/files/${m.id}" target="_blank" rel="noopener" data-file="${m.id}">${/^(DOCX|ZIP)$/.test(k) ? 'Yuklab olish' : 'Ochish'}</a>`}<button type="button" class="mt-c" aria-pressed="${!!m.done}" aria-label="Ko'rildi">${ic('check', 18)}</button>${media ? `<div class="mt-m">${mediaOf(m)}</div>` : ''}</div>`; }).join('')}</div>` : ''; };
const matSet = (el, on) => { if (el.classList.contains('ok') === on) return; el.classList.toggle('ok', on); el.querySelector('.mt-c').setAttribute('aria-pressed', on);
  const box = el.parentElement, all = [...box.children], bar = box.previousElementSibling; all.forEach((x) => x.classList.remove('now')); if (all.length > 2) all.find((x) => !x.classList.contains('ok'))?.classList.add('now');
  if (bar?.classList.contains('mt-bar')) bar.innerHTML = matBar(all.filter((x) => x.classList.contains('ok')).length, all.length);
  api(`materials/${el.dataset.mt}/done`, { on }).catch(() => {}); };
document.addEventListener('click', async (e) => {
  const c = e.target.closest?.('.mt-c'); if (c) { const el = c.closest('.mt'); return matSet(el, !el.classList.contains('ok')); }
  const a = e.target.closest?.('a[data-file]'); if (!a) return;
  if (a.closest('.mt')) matSet(a.closest('.mt'), true);
  if (!TG?.openLink) return; // oddiy brauzerda havola o'zi ochiladi
  e.preventDefault(); try { TG.openLink(location.origin + (await api(`files/${a.dataset.file}/link`, {})).url); } catch (x) { toastT(x.message); }
});
document.addEventListener('ended', (e) => { const el = e.target.closest?.('.mt'); if (el) matSet(el, true); }, true);
async function materialsBlock(section) {
  if (!me?.premium) return premiumBanner(window.COUNTS?.[section]);
  const items = (await api('materials')).filter((m) => m.section === section);
  return matList(items) || empty('reading', "Hozircha material yo'q", "Tayyorlanyapti, tez orada chiqadi.");
}
async function sectionPage(k) {
  if (k === 'collocations') return collocPage();
  const t = PRACTICE_TABS.find((x) => x[0] === k) || TABS.find((x) => x[0] === k);
  const n = window.COUNTS?.[TAB_SECTION[k] || k];
  app.innerHTML = practiceTabs(k) + pHero(PT_IC[k] || k, SECTIONS.find((s) => s[0] === (TAB_SECTION[k] || k))?.[2] || t[1], TAB_DESC[k], n ? `${n} ta material` : null) + '<div id="mat"></div>';
  const html = await materialsBlock(TAB_SECTION[k] || k);
  if (!$('#mat')) return;
  $('#mat').innerHTML = html;
  const items = $$('#mat .mt');
  if (items.length > 4) {
    $('#mat').insertAdjacentHTML('beforebegin', `<div class="tools"><input id="mfind" placeholder="Material qidirish"><span class="mute">${items.length} ta material</span></div>`);
    $('#mfind').oninput = (e) => items.forEach((p) => (p.hidden = !p.querySelector('b').textContent.toLowerCase().includes(e.target.value.trim().toLowerCase())));
  }
}
const META = { listening: ['4 part', '40 savol', '30 daqiqa'], reading: ['3 passage', '40 savol', '60 daqiqa'], writing: ['2 task', '60 daqiqa', 'Taymer'], speaking: ['3 part', 'Savol-javob', 'Mashq savollari'] };
const DESC = { listening: 'Audio bilan testlar, natijasi darrov chiqadi', reading: "Imtihondagidek matnlar, oxirida bandingizni ko'rasiz", writing: "IELTS'dagidek savollar", speaking: "Mashq savollari, Part 1–3" };
const skillHero = (k) => pHero('', SKILLS.find((x) => x[0] === k)[2], DESC[k]);

const MATERIAL_TABS = ['collocations', 'books', 'shadowing', 'articles', 'stop-repeat-write', 'bonus'];
// Mashq bo'limi: yuqoridagi tablar (testlar + materiallar bitta qatorda)
const PT_IC = { articles: 'free-articles', shadowing: 'speaking', 'stop-repeat-write': 'listening', books: 'reading', bonus: 'premium' };
const PRACTICE_TABS = [['listening', 'Listening', 'listening'], ['reading', 'Reading', 'reading'], ['writing', 'Writing', 'writing'], ['speaking', 'Speaking', 'speaking'],
  ['articles', 'Articles', 'free-articles'], ['shadowing', 'Shadowing', 'speaking'], ['stop-repeat-write', 'Stop-Repeat', 'listening'], ['books', 'Books', 'reading'], ['bonus', 'Bonus', 'premium']];
const practiceTabs = (k) => `<nav class="ptabs" aria-label="Mashq bo'limlari">${PRACTICE_TABS.map(([key, n, i]) => {
  const sec = TAB_SECTION[key] || key, soon = MATERIAL_TABS.includes(key) && window.COUNTS && !me?.admin && !COUNTS[sec];
  return `<a href="#/practice/${key}" title="${(TABS.find((t) => t[0] === key) || [, n])[1]}" class="${key === k ? 'on' : ''}${soon ? ' soon' : ''}"${soon ? ' title="Tez orada qo\'shiladi"' : ''}>${n}</a>`; }).join('')}</nav>`;
const pHero = (icon, title, desc, count) => `<header class="phead">${ICONS[icon] ? ib(icon) : ARTS[icon] ? arIc(icon) : ''}<div><h1>${title}</h1><p>${desc}</p></div>${count != null ? `<span class="pcount">${count}</span>` : ''}</header>`;
// Test ro'yxatidagi bitta qator
const testRow = ({ icon, cls, title, sub, cols, res, premium, lock, href, act, mark }) => `<div class="trw tcard ${cls}">${mark != null ? `<span class="ib tb">${mark}</span>` : ib(icon)}<div class="tr-n"><b>${esc(title)}</b>${sub ? `<small>${sub}</small>` : ''}</div>
  ${cols.map((c) => `<span class="tr-c">${c}</span>`).join('')}<span class="tr-r">${res}</span><span class="tr-p ${premium ? 'is-p' : ''}">${premium ? `${lock ? ic('lock', 13) : ''}Premium` : 'Bepul'}</span>
  <a class="btn go" href="${href}">${act}</a></div>`;
// Admin ro'yxatni standart holatda o'quvchi ko'zi bilan ko'radi (qulf va xira nomlar bilan), xohlasa hammasini ochadi
const asStudent = () => !!me?.admin && store.get('adminall') !== 1;
const adminView = () => (me?.admin ? `<p class="avw"><span>${asStudent() ? "O'quvchi shunday ko'radi" : 'Siz admin sifatida hammasini ko\'ryapsiz'}</span><button type="button" id="avb">${asStudent() ? 'Hammasini ochish' : "O'quvchi ko'rinishi"}</button></p>` : '');
const adminViewLive = () => { if ($('#avb')) $('#avb').onclick = () => { store.set('adminall', asStudent() ? 1 : 0); route(); }; };
// Premium devori: yopiq testlarning bir nechtasi xira ko'rinadi, ustida qulf va tugma
const lowPrice = () => { const p = (window.PLANS || []).filter((x) => x.d).map((x) => Math.round(x.p / (x.d === 365 ? 12 : x.d / 30) / 100) * 100); return p.length ? Math.min(...p) : 0; };
const premWall = (n, what, inner, cls = '') => `<section class="pw ${cls}"><div class="pw-b" aria-hidden="true" inert>${inner}</div><div class="pw-c"><span class="pw-i">${ic('lock', 26)}</span><h2>Yana ${n} ta ${what}</h2><p>Premium bilan hamma IELTS testi ochiladi${lowPrice() ? `, oyiga ${som(lowPrice())} so'mdan` : ''}.</p><a class="btn" href="#/practice/premium">Premium'ni ochish</a></div></section>`;
const FULL = { listening: 4, reading: 3, speaking: 3 };
const MINS = { listening: 30, reading: 60, speaking: 14 };
const partNo = (t) => +((t.parts.join(' ').match(/(?:part|passage|section)\s*(\d)/i) || [])[1] || 0);
const tf = { find: '', kind: 'all', status: 'all', sort: 'rec' };
// ---------- TKT exam: Cambridge Teaching Knowledge Test (Module 1, 2, 3, CLIL, YL)
const TKT_MODS = [['m1', 'Module 1', /module\s*1|\bm1\b/i], ['m2', 'Module 2', /module\s*2|\bm2\b/i], ['m3', 'Module 3', /module\s*3|\bm3\b/i], ['clil', 'CLIL', /clil/i], ['yl', 'Young Learners', /young|\byl\b/i], ['kal', 'KAL', /\bkal\b|knowledge about language/i]];
async function skillTests(skill) {
  if (tf.skill !== skill) Object.assign(tf, { skill, kind: 'all', find: '' });
  window.QSKILL = '';
  const [all, mine] = await Promise.all([api('quizzes'), me ? api('attempts').catch(() => []) : []]);
  if (asStudent()) all.forEach((t) => { t.locked = !!t.premium; });
  const best = new Map();
  mine.filter((a) => a.skill === skill && a.status === 'done' && a.band != null).forEach((a) => best.set(a.title, Math.max(best.get(a.title) ?? 0, a.band)));
  const list = all.filter((t) => t.skill === skill).map((t, i) => ({ ...t, i, full: t.parts.length >= FULL[skill], pn: t.parts.length >= FULL[skill] ? 0 : partNo(t) })).filter((t) => skill !== 'reading' || !t.full); // to'liq Reading testlari Mock exam sahifasida
  const parts = [...new Set(list.filter((t) => !t.full && t.pn).map((t) => t.pn))].sort();
  const kinds = [['all', 'Hammasi'], ...(list.some((t) => t.full) ? [['full', 'Full test']] : []), ...parts.map((n) => ['p' + n, (skill === 'reading' ? 'Passage ' : 'Part ') + n])];
  if (!kinds.some((k) => k[0] === tf.kind)) tf.kind = 'all';
  const [, , name] = SKILLS.find((x) => x[0] === skill);
  const openN = Math.max(1, list.filter((t) => !t.locked).length), mineN = list.filter((t) => !t.locked && best.has(t.title)).length;
  app.innerHTML = `${practiceTabs(skill)}
    ${pHero(skill, name, `<span class="hide-m">${DESC[skill]}</span>`, list.length ? `${list.length} ta ${skill === 'reading' ? 'passage' : 'test'}` : '')}
    ${adminView()}${list.length > 3 ? `<div class="pgx"><div class="pgx-t">${me ? `<b>${mineN}<small>/${openN}</small></b><span>${openN < list.length ? 'bepul ' : ''}${skill === 'reading' ? 'passage' : 'test'} ishladingiz</span><div class="pgx-b"><i style="width:${Math.max(1, (mineN / openN) * 100)}%"></i></div>` : `<b>${openN}</b><span>ta bepul ${skill === 'reading' ? 'passage' : 'test'} sizni kutyapti</span>`}</div><button type="button" class="btn" id="rnd">${ic('shuffle', 18)}Tasodifiy test</button></div>` : ''}
    <div class="pfilters${few(list)}"><label class="psearch">${ic('search', 16)}<input id="find" placeholder="Test qidirish" value="${esc(tf.find)}"></label>
      <button type="button" class="ffb" id="ffb" aria-expanded="false" aria-controls="ffx">${ic('filter', 18)}Filtr<i id="ffn" hidden></i></button>
      <div class="ffx" id="ffx">${list.length ? `<div class="seg" role="group" aria-label="Qism">${kinds.map(([k, n]) => `<button data-k="${k}">${n}</button>`).join('')}</div>` : ''}
      <span class="grow"></span>
      ${me && list.length ? `<div class="seg" role="group" aria-label="Holati">${[['all', 'Hammasi'], ['todo', 'Ishlanmagan'], ['done', 'Ishlangan']].map(([k, n]) => `<button data-st="${k}">${n}</button>`).join('')}</div>` : ''}
      ${list.length ? `<select id="sort" aria-label="Tartibi"><option value="rec">Tavsiya etilgan</option><option value="new">Yangilari</option><option value="free">Bepullari avval</option></select>` : ''}</div></div>
    <div class="tlist" id="grid"></div>${all.some((t) => t.skill === 'reading' && t.parts.length >= FULL.reading) && skill === 'reading' ? '<p class="mute fulln">Har bir passage alohida, 20 daqiqadan. 3 ta passage\'li to\'liq testlar <a href="#/mock">Mock exam</a> bo\'limida.</p>' : ''}<div id="mat"></div>`;
  const draw = () => {
    const on = (tf.kind !== 'all') + (tf.status !== 'all') + (tf.sort !== 'rec'); if ($('#ffn')) { $('#ffn').hidden = !on; $('#ffn').textContent = on; }
    $$('[data-k]').forEach((x) => x.classList.toggle('on', x.dataset.k === tf.kind));
    $$('[data-st]').forEach((x) => x.classList.toggle('on', x.dataset.st === tf.status));
    let rows = list.filter((t) => t.title.toLowerCase().includes(tf.find.toLowerCase())
      && (tf.kind === 'all' || (tf.kind === 'full' ? t.full : !t.full && 'p' + t.pn === tf.kind))
      && (tf.status === 'all' || (tf.status === 'done') === best.has(t.title)));
    rows = tf.sort === 'new' ? [...rows].sort((a, b) => b.i - a.i) : tf.sort === 'free' ? [...rows].sort((a, b) => a.premium - b.premium || a.i - b.i)
      : [...rows].sort((a, b) => (!!a.locked - !!b.locked) || (best.has(a.title) - best.has(b.title)) || a.i - b.i);
    const one = (t) => { const lock = !me || t.locked, done = best.has(t.title);
      return testRow({ icon: skill, cls: `sk-${skill}${done ? ' isdone' : ''}`, title: t.title, sub: t.full ? esc(t.parts.map((x) => x.replace(/^(Passage|Part) \d:?\s*/, '')).filter(Boolean).join(', ')) || 'Full test' : t.pn ? (skill === 'reading' ? 'Passage ' : 'Part ') + t.pn : 'Bitta qism', cols: [`${t.count} savol`, t.full ? `${MINS[skill]} daqiqa` : skill === 'reading' ? '20 daqiqa' : ''],
        mark: done ? best.get(t.title) : null, res: done ? 'Ishlangan' : '', premium: t.premium, lock, href: !me ? '#/signin' : t.locked ? '#/practice/premium' : '#/quiz/' + t.id, act: me && t.locked ? 'Ochish' : done ? 'Yana ishlash' : 'Boshlash' }); }, free = rows.filter((t) => !t.locked), shut = rows.filter((t) => t.locked);
    $('#grid').innerHTML = free.map(one).join('') + (shut.length ? premWall(shut.length, skill === 'reading' ? 'passage' : 'test', shut.slice(0, 7).map(one).join('')) : '')
      || (list.length ? empty('search', 'Test topilmadi', "Boshqa so'z yozib ko'ring yoki filtrni olib tashlang.") : empty(skill, 'Tez orada', `${name} testlari tayyorlanyapti. Chiqqanda kanalda yozamiz.`, go(skill === 'reading' ? 'typing' : 'soon')));
  };
  adminViewLive();
  if ($('#ffb')) $('#ffb').onclick = (e) => { const o = $('#ffx').classList.toggle('open'); e.currentTarget.setAttribute('aria-expanded', o); };
  if ($('#rnd')) $('#rnd').onclick = () => { // avval ishlanmaganlaridan
    if (!me) return (location.hash = '#/signin');
    const open = list.filter((t) => !t.locked), fresh = open.filter((t) => !best.has(t.title)), from = fresh.length ? fresh : open; if (!from.length) return;
    $('#rnd').classList.add('go'); const t = from[Math.floor(Math.random() * from.length)]; setTimeout(() => (location.hash = '#/quiz/' + t.id), 420);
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
  return `<a class="section" href="#/practice/${k}"><span class="tile sm">${ic(i, 18)}</span><span><b>${n}</b><small>${TAB_DESC[k]}</small></span></a>`; }).join('')}</div>`;
// telefon: Materiallar sahifasi (pastki menyudan)
function materialsPage() {
  app.innerHTML = `${pHero('', 'Materiallar', 'Top Exams Premium materiallari')}${sectionCards(MATERIAL_TABS)}`;
}

// Bosh sahifa: platformadagi ishlab turgan imkoniyatlar
const FEATURES = [
  ['practice', 'CD IELTS testlar', "Reading va Listening xuddi imtihon kompyuteridagidek", '#/practice/reading'],
  ['writing', 'Writing mashqi', "Savolga javobni vaqtga yozasiz", '#/practice/writing'],
  ['target', 'Mock exam', "Listening va Reading'ni ketma-ket topshirib, umumiy bandingizni bilasiz", '#/mock'],
  ['notebook', 'Xatolar daftari', "Xato qilgan savollaringiz yig'ilib boradi, ularni qayta ishlaysiz", '#/mistakes'],
  ['progress', 'Shaxsiy tahlil', "Bandingiz qanday o'syapti, qaysi savollarda qiynalyapsiz", '#/progress'],
  ['trophy', 'Streak va reyting', "Necha kun ketma-ket shug'ullandingiz va hafta peshqadamlari kim", '#/leaderboard'],
  ['idp', "IELTS ro'yxatdan o'tish", "IDP sanalari va 9 ta bepul xizmat", '#/idp'],
  ['send', 'Telegram bot', "Natija, eslatma va har kuni bitta ibora: @tb_vbot", 'https://t.me/tb_vbot'],
];
const premiumMini = () => `<a class="pmini" href="#/practice/premium">${ic('premium', 18)}<span><b>Top Exams Premium, ${priceLine()}</b><small>${planSub()}</small></span><span class="go">Batafsil</span></a>`;
const featuresGrid = () => `<h2 class="sec">Saytda nimalar bor</h2><div class="flinks">${FEATURES.map(([k, t, d, h]) =>
  `<a href="${h}"${h.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${ib(k)}<b>${t}</b><span>${d}</span></a>`).join('')}</div>`;

// IELTS'ga biz orqali yozilganlarga 3 oylik Premium bonusi
const bonusPrice = () => { const x = PLANS.find((p) => p.d === 90); return x ? `<s>${som(x.p)} so'm</s>` : ''; };
// Sovg'a sahnasi (bitta SVG): quti ichidan Premium materiallari chiqadi. ob: joyi va uchib chiqishi, fl: suzib turishi
const giftBook = (c, d, n, a, b, r) => `<path d="M0 0-15-9V163L0 172Z" fill="${d}"/><path d="M0 0-15-9H109L122 0Z" fill="#fffaf0"/><path d="M-10-6H113M-5-3H117" stroke="#d8c9b0" stroke-width="1.200"/><rect width="122" height="172" rx="3" fill="${c}"/><path d="M0 0H9V172H0Z" fill="#000" opacity=".12"/><path d="M9 0H122V172Z" fill="#fff" opacity=".1"/>
  <path d="M95-1h17v39l-8.500-7-8.500 7z" fill="#552583"/><text x="103.500" y="20" class="gs-r">${r}</text>
  <text x="17" y="44" class="gs-n">${n}</text><text x="17" y="66" class="gs-c">TOPIC-BASED</text><text x="17" y="81" class="gs-c">COLLOCATIONS</text><text x="17" y="96" class="gs-c">IN USE</text>
  <g class="gs-w"><rect x="17" y="112" width="45" height="23" rx="11.500" fill="#20142f"/><text x="39.500" y="127.500" fill="#fff">${a}</text></g><g class="gs-w w2"><rect x="44" y="133" width="66" height="23" rx="11.500" fill="#fff"/><text x="77" y="148.500" fill="#20142f">${b}</text></g><circle cx="55" cy="134" r="5.500" fill="#fdc741" stroke="#20142f" stroke-width="2"/>`;
const giftItem = (x, y, rot, i, body, k = 1) => `<g transform="translate(${x} ${y})"><g class="ob" style="--i:${i};--fx:${262 - x}px;--fy:${275 - y}px;--k:${k}"><g class="fl"><g transform="rotate(${rot})">${body}</g></g></g></g>`;
const giftStage = (items) => `<button type="button" class="bn-art" aria-label="Sovg'ani qayta ochish"><svg viewBox="0 0 530 372" class="gs" aria-hidden="true">
  <defs><linearGradient id="gsa" x2="0" y2="1"><stop stop-color="#ffd970"/><stop offset="1" stop-color="#f2ac17"/></linearGradient><linearGradient id="gsb" x2="1"><stop stop-color="#7b3fc0"/><stop offset=".5" stop-color="#a974e6"/><stop offset="1" stop-color="#6b33ac"/></linearGradient><radialGradient id="gsg"><stop stop-color="#fdc741" stop-opacity=".55"/><stop offset="1" stop-color="#fdc741" stop-opacity="0"/></radialGradient><pattern id="gsp" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="2.600" fill="#fff" opacity=".42"/></pattern></defs>
  <ellipse class="gs-gl" cx="265" cy="215" rx="245" ry="150" fill="url(#gsg)"/><ellipse cx="270" cy="360" rx="150" ry="9" fill="#1c0a33" opacity=".45"/>
  <path transform="translate(32)" d="M140 276 160 258H336L320 276Z" fill="#20142f"/>
  ${items}
  <g transform="translate(32)"><g class="gb"><path d="M140 276H320V360a5 5 0 0 1-5 5H145a5 5 0 0 1-5-5Z" fill="url(#gsa)"/><path d="M140 276H320V360a5 5 0 0 1-5 5H145a5 5 0 0 1-5-5Z" fill="url(#gsp)"/><path d="M320 276 336 258V343L318 364Z" fill="#c98708"/><path d="M140 276H320V286H140Z" fill="#8a5a00" opacity=".22"/><path d="M215 276H245V365H215Z" fill="url(#gsb)"/>
    <g class="gb-l"><path d="M131 254 153 235H347L329 254Z" fill="#ffe59b"/><path d="M329 254 347 235V258L329 280Z" fill="#c98708"/><path d="M131 254H329V276a4 4 0 0 1-4 4H135a4 4 0 0 1-4-4Z" fill="url(#gsa)"/><path d="M215 254H245V280H215Z" fill="url(#gsb)"/><path d="M215 254 233 235H263L245 254Z" fill="#8a4fd0"/>
      <path d="M238 240C214 196 166 198 172 222 177 243 218 244 238 240Z" fill="url(#gsb)"/><path d="M238 240C262 196 310 198 304 222 299 243 258 244 238 240Z" fill="url(#gsb)"/><path d="M234 238C214 216 188 210 186 221 185 231 212 238 234 238ZM242 238C262 216 288 210 290 221 291 231 264 238 242 238Z" fill="#4a1c80"/><path d="M234 242C222 252 208 256 199 268L212 269 216 280C224 266 234 256 240 246ZM242 242C254 252 268 256 277 268L264 269 260 280C252 266 242 256 236 246Z" fill="#8a4fd0"/><rect x="226" y="228" width="24" height="21" rx="8" fill="#b98af0"/></g></g></g>
  <g class="gs-sp" fill="#fff"><path d="M40 222l4 10 10 4-10 4-4 10-4-10-10-4 10-4z"/><path d="M262 22l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><path d="M392 250l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path d="M130 262l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/></g></svg></button>`;
const bonusStage = () => giftStage(`${giftItem(80, 122, -13, 2, `<g transform="translate(-58 -74)"><path d="M10 6H124V146H10Z" fill="#d9d0e6"/><path d="M0 0H116V146H0Z" fill="#fbf8ff"/><text x="10" y="24" class="gs-h">The Article</text><path d="M10 32H106M10 35H106" stroke="#20142f" stroke-width="1.200"/><rect x="10" y="43" width="52" height="42" fill="#1f7f67"/><path d="M10 85 27 64l11 12 8-8 16 17z" fill="#8fe0c6"/><circle cx="50" cy="54" r="5" fill="#fdc741"/><path d="M70 47H106M70 56H106M70 65H98M70 74H106M70 83H92M10 97H106M10 106H100M10 115H106" stroke="#a79bb8" stroke-width="3.500"/><rect x="10" y="123" width="56" height="18" rx="9" fill="#fdc741"/><text x="38" y="136" class="gs-t">42 kun</text></g>`, 1.5)}
  ${giftItem(456, 84, 11, 3, `<path d="M-43 24V2a43 43 0 0 1 86 0V24" fill="none" stroke="#c9a2f2" stroke-width="12" stroke-linecap="round"/><path d="M-43 0a43 43 0 0 1 20-34" fill="none" stroke="#efe0ff" stroke-width="4" stroke-linecap="round"/><rect x="-60" y="10" width="29" height="48" rx="13" fill="#f9875b"/><rect x="31" y="10" width="29" height="48" rx="13" fill="#f9875b"/><rect x="-37" y="15" width="11" height="38" rx="5.500" fill="#fff"/><rect x="26" y="15" width="11" height="38" rx="5.500" fill="#fff"/><g class="gs-v" fill="#fdc741"><rect x="-14" y="18" width="5" height="26" rx="2.500"/><rect x="-5" y="10" width="5" height="42" rx="2.500"/><rect x="4" y="16" width="5" height="30" rx="2.500"/><rect x="13" y="22" width="5" height="18" rx="2.500"/></g><path d="M50 58V69" stroke="#fff" stroke-width="2"/><rect x="21" y="69" width="58" height="20" rx="10" fill="#fff"/><text x="50" y="83" class="gs-t">30 kun</text>`, 1.8)}
  ${giftItem(452, 238, 9, 4, `<g transform="translate(-44 -52)"><rect width="92" height="112" rx="8" fill="#fff"/><path d="M0 8a8 8 0 0 1 8-8H84a8 8 0 0 1 8 8V19H0Z" fill="#c43d78"/><g fill="none" stroke="#e9def5" stroke-width="3.500" stroke-linecap="round"><path d="M16-5V9M31-5V9M46-5V9M61-5V9M76-5V9"/></g><path class="gs-ln" pathLength="1" d="M14 38c8-9 11 8 19 0s11 7 19-1 12 7 24 0" fill="none" stroke="#552583" stroke-width="3" stroke-linecap="round"/><path d="M14 56H74M14 69H60" stroke="#d6cbe3" stroke-width="3.500" stroke-linecap="round"/><rect x="14" y="83" width="54" height="18" rx="9" fill="#fdc741"/><text x="41" y="96" class="gs-t">27 kun</text></g><g transform="translate(46 -62) rotate(16)"><path d="M0 0H13V62L6.500 78 0 62Z" fill="#fdc741"/><path d="M0 62H13L6.500 78Z" fill="#ffe7c2"/><path d="M4 72H9L6.500 78Z" fill="#20142f"/><path d="M0 0H13V9H0Z" fill="#f9875b"/><path d="M4.500 9H8.500V62H4.500Z" fill="#fff" opacity=".4"/></g>`, 1.3)}
  ${giftItem(196, 156, -7, 0, `<g transform="translate(-51 -83) scale(.95)">${giftBook('#f9b757', '#c97f1c', '500+', 'make', 'progress', 'I')}</g>`, .8)}
  ${giftItem(329, 158, 7, 1, `<g transform="translate(-51 -83) scale(.95)">${giftBook('#b6f26a', '#74ad2c', '240+', 'take', 'action', 'II')}</g>`, 1)}`);
// TKT sovg'asi: qutidan uch modul kitobchasi, atama kartochkasi va javoblar varaqasi chiqadi
const tkBook = (n, c, d, t) => `<g transform="translate(-58 -82)"><path d="M0 0-13-8V156L0 164Z" fill="${d}"/><path d="M0 0-13-8H103L116 0Z" fill="#fffaf0"/><rect width="116" height="164" rx="4" fill="${c}"/><path d="M0 0H9V164H0Z" fill="#000" opacity=".16"/><path d="M9 0H116V164Z" fill="#fff" opacity=".07"/><text x="20" y="27" class="tg-k">TKT</text><text x="20" y="101" class="tg-n">${n}</text><text x="20" y="122" class="tg-m">MODULE ${n}</text><g class="gs-w"><rect x="18" y="131" width="76" height="23" rx="11.500" fill="#fdc741"/><text x="56" y="146.500" fill="#20142f">${t} ta test</text></g></g>`;
const tkStage = (c) => giftStage(`${giftItem(66, 256, -9, 3, `<g transform="translate(-54 -46)"><rect x="7" y="-8" width="108" height="92" rx="13" fill="#c9a2f2"/><rect width="108" height="92" rx="13" fill="#fff"/><text x="54" y="45" class="tg-a">Aa</text><path d="M28 56H80" stroke="#d9cdea" stroke-width="3.500" stroke-linecap="round"/><rect x="14" y="64" width="80" height="19" rx="9.500" fill="#fdc741"/><text x="54" y="77.500" class="gs-t">${c[3]} atama</text></g>`, 1.6)}
  ${giftItem(466, 244, 9, 4, `<g transform="translate(-46 -60)"><rect width="94" height="122" rx="9" fill="#fff"/>${['A', 'B', 'C'].map((x, i) => `<text x="${34 + i * 21}" y="18" class="gs-t">${x}</text>`).join('')}${[1, 0, 2, 1].map((v, i) => `<text x="13" y="${38 + i * 23}" class="gs-t">${i + 1}</text>${[0, 1, 2].map((k) => `<circle cx="${34 + k * 21}" cy="${34 + i * 23}" r="7" fill="none" stroke="#cbbfdb" stroke-width="2"/>`).join('')}<circle class="tg-d" style="--d:${i}" cx="${34 + v * 21}" cy="${34 + i * 23}" r="8" fill="#17705a"/>`).join('')}</g>`, 1.5)}
  ${giftItem(146, 124, -10, 1, tkBook(1, '#1f5fae', '#123f78', c[0]), 1)}${giftItem(388, 124, 10, 2, tkBook(3, '#b0356f', '#7c1f4b', c[2]), 1.1)}${giftItem(267, 112, 0, 0, tkBook(2, '#17805f', '#0d5540', c[1]), .7)}`);
// rangli qog'ozchalar: (x, y) nuqtadan sochiladi
function confetti(box, x = 50, y = 70, n = 34) {
  if (!box || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const w = document.createElement('span'); w.className = 'cf'; w.setAttribute('aria-hidden', 'true'); w.style.left = x + '%'; w.style.top = y + '%';
  const C = ['#fdc741', '#ffffff', '#b6f26a', '#c9a2f2', '#f9875b'];
  w.innerHTML = Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (Math.random() - .5) * 2.5, d = 110 + Math.random() * 190; return `<i style="--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d)}px;--ro:${Math.round(Math.random() * 900 - 450)}deg;--c:${C[i % 5]};--t:${(1.3 + Math.random() * .9).toFixed(2)}s"></i>`; }).join('');
  box.append(w); setTimeout(() => w.remove(), 2400);
}
// quti ko'ringanda ochiladi, bosilsa qayta ochiladi
function giftLive() {
  $$('.bn').forEach((bn) => {
    const s = bn.querySelector('.bn-art'); let t = 0;
    const open = () => { bn.classList.add('in'); clearTimeout(t); t = setTimeout(() => s.isConnected && confetti(s, 50, 72), 620); };
    if (matchMedia('(hover:hover)').matches) { bn.onpointermove = (e) => { const r = bn.getBoundingClientRect(); s.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5).toFixed(3)); s.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5).toFixed(3)); }; bn.onpointerleave = () => { s.style.setProperty('--mx', 0); s.style.setProperty('--my', 0); }; }
    s.onclick = () => { bn.classList.remove('in'); void s.offsetWidth; setTimeout(open, 60); };
    if (!('IntersectionObserver' in window)) return open();
    const o = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); open(); } }, { threshold: .45 }); o.observe(s);
  });
}
// boshqa tashkilot sahifasiga o'tish qatori (kartaning tepasida)
const provRow = (to) => `<a class="pv" href="#/${to}"><img src="${LOGO[to]}" alt="${PROVIDERS[to].name}"><span>orqali topshirish</span>${ic('arrow', 20)}</a>`;
const idpBanner = () => `<section class="bn-wrap"><h2 class="sec">Imtihonga ro'yxatdan o'tish</h2>
  ${provRow('bc')}<div class="bn"><div class="bn-l"><span class="bn-logos"><img src="${LOGO.idp}" alt="IDP"></span>
    <p class="bn-k">IDP'da IELTS'ga biz yoki bizning havolamiz orqali ro'yxatdan o'tsangiz</p><p class="bn-h"><b>3 oylik Premium</b> sovg'a</p><p class="bn-p">${bonusPrice()}<strong>0 so'm</strong></p>
    <p class="bn-k bn-k2">Bular ham bepul:</p>
    <ul class="bn-m">${['Sanani bepul ko\'chirish', 'IDP markazida bepul mock', "7+ uchun pul qaytarishda yordam"].map((t) => `<li>${ic('check', 16)}${t}</li>`).join('')}</ul>
    <a class="btn go-c" href="#/idp">Sanani tanlash<i>${ic('arrow', 17)}</i></a></div>${bonusStage()}</div></section>`;
const BONUS_IN = [['book1', 'Collocations in Use I', "12 mavzu, 500+ ibora"], ['book2', 'Collocations in Use II', '12 mavzu, 240+ ibora'], ['paper', 'Article Challenge', '42 kun, har kuni bitta maqola'], ['mic', 'Shadowing marafoni', '30 kun talaffuz va intonatsiya'], ['ears', 'Stop-Repeat-Write', '27 kun: tinglang, takrorlang, yozing']];
const bonusTop = (prov) => `<section class="bn bn-top"><div class="bn-l"><span class="bn-logos"><img src="${LOGO[prov]}" alt="${PROVIDERS[prov].name}"></span><p class="bn-k">${prov === 'bc' ? "British Council'da bizning havolamiz orqali ro'yxatdan o'tsangiz" : "IDP'da biz yoki bizning havolamiz orqali ro'yxatdan o'tsangiz"}</p><p class="bn-h"><b>3 oylik Premium</b> sovg'a</p><p class="bn-p">${bonusPrice()}<strong>0 so'm</strong></p>
    <ol class="bn-s"><li>${prov === 'bc' ? "Rasmiy saytda ro'yxatdan o'ting" : "Kunni tanlab, ro'yxatdan o'ting"}</li><li>Tasdiq xatini shu yerga yuklang</li><li>Premium'ni ochib beramiz</li></ol>${prov === 'bc' ? '' : '<a class="bn-more" href="#hp">Yana 8 ta bepul xizmat</a>'}</div>${bonusStage()}</section>`;
// IDP orqali yozilganlarga bepul xizmatlar: uch bosqich, har birida bitta katta va ikkita kichik karta
const HELP = [
  ["Ro'yxatdan o'tishda", ['move', "Sanani bepul ko'chirasiz", "Imtihonga 10 kun qolgan bo'lsa ham", "700 000 so'm"], ['reg', "Ro'yxatdan o'tkazib qo'yamiz", 'Xizmatimiz bepul'], ['seat', "Qo'shimcha joylar", "Joy tugagan bo'lsa ham qidiramiz"]],
  ['Tayyorgarlikda', ['mock', 'IDP markazida bepul mock', "Imtihon bo'ladigan joyning o'zida, kompyuterda"], ['tests', '400+ CDI test va kitoblar', 'Xuddi imtihondagidek'], ['crown', '3 oylik Premium', 'Top Exams saytida']],
  ['Imtihondan keyin', ['money', '7+ oldingizmi? Pulingizni qaytaring', 'Kompensatsiya olishda bepul yordam beramiz'], ['retake', 'One Skill Retake va EOR', 'Qayta topshirish va apellyatsiyada yordam'], ['cert', 'Sertifikat nusxasi', "Yo'qolsa, bir marta bepul olib beramiz"]],
];
const helpBlock = () => `<section class="hj"><h2>Ro'yxatdan sertifikatgacha yoningizdamiz</h2><p>IDP'da biz orqali ro'yxatdan o'tganlarga hammasi bepul.</p>
  <div class="hj-g">${HELP.map(([n, [k, t, d, s], ...l], i) => `<div class="hj-c c${i}"><h3>${n}</h3><div class="hj-b"><div><b>${t}</b>${s ? `<span class="hj-s"><s>${s}</s><strong>0 so'm</strong></span>` : ''}<small>${d}</small></div>${arBig(k)}</div>${l.map(([q, a, b]) => `<div class="hj-k" style="--t:${ARTS[q][0]}">${arBig(q)}<b>${a}</b><small>${b}</small></div>`).join('')}</div>`).join('')}</div>
  <div class="hj-a"><div><b>Qaysi kunni tanlashni bilmayapsizmi?</b><span>Yozing, joy bor sanalarni topib beramiz.</span></div><a class="btn" href="${CONTACT}" target="_blank" rel="noopener">${ic('send', 20)} @murojaat_u</a></div></section>`;
const helpLive = () => { const box = $('.hj'); if (box) onSee(box); };
// Tasdiqni yuklash oynasi
async function bonusClaim(prov = 'idp') {
  const box = $('#claim'); if (!box) return;
  const b = await api('bonus').catch(() => null); if (!b || !box.isConnected) return;
  const inside = `<ul class="bn-in">${BONUS_IN.map(([k, t, d]) => `<li>${arIc(k)}<span><b>${t}</b><small>${d}</small></span></li>`).join('')}</ul>`, st = b.mine?.status;
  const head = `<h2>Bonusni olish</h2>`;
  let body;
  if (!me) body = `<p>Ro'yxatdan o'tganingizdan keyin saytga kirib, tasdiq xatini yuboring.</p><a class="btn primary" href="#/signin">Kirish</a>`;
  else if (b.forever) body = `<p>Sizda Premium doimiy, bonusga hojat yo'q.</p>`;
  else if (st === 'approved') body = `<p class="bn-ok">${ic('check', 18)} Bonusingiz berildi. Imtihonda omad!</p>`;
  else if (st === 'pending') body = `<p class="bn-ok">${ic('clock', 18)} Tekshiryapmiz. Javobi shu yerda chiqadi, Telegram orqali kirgan bo'lsangiz, botdan ham xabar keladi.</p>`;
  else body = `${st === 'rejected' ? `<p class="bn-no">Oldingi rasm to'g'ri kelmadi${b.mine.note ? ': ' + esc(b.mine.note) : ''}. Tasdiq xatini qaytadan yuboring.</p>` : ''}<p>${prov === 'bc' ? "British Council'dan" : "IDP'dan"} kelgan tasdiq xatini skrinshot qilib yuklang.</p>
    <label class="bn-up"><input type="file" id="bnf" accept="image/png,image/jpeg,image/webp,application/pdf"><svg class="ic" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/></svg><span id="bnn">Skrinshotni tanlang</span></label><button class="btn primary" id="bns">Yuborish</button><div class="err" role="alert"></div>`;
  box.innerHTML = `<div>${head}${body}<p class="mute small">Bonus har kimga bir marta beriladi. Premium'ingiz bo'lsa, muddatiga 3 oy qo'shiladi. Savolingiz bo'lsa, yozing: <a href="${CONTACT}" target="_blank" rel="noopener">@murojaat_u</a></p></div><div><h3>Premium ichida</h3>${inside}</div>`;
  const f = $('#bnf'); if (!f) return;
  const err = (t) => (box.querySelector('.err').textContent = t), go = $('#bns');
  f.onchange = () => { err(''); $('#bnn').textContent = f.files[0]?.name || 'Skrinshotni tanlang'; f.parentElement.classList.toggle('has', !!f.files[0]); };
  go.onclick = async () => {
    const x = f.files[0]; if (!x) return err('Avval skrinshotni tanlang'); if (x.size > 8e6) return err('Fayl 8 MB dan katta. Kichikroq skrinshot yuboring.');
    go.disabled = true; err('');
    const r = await fetch('/api/payments?plan=bonus&ext=' + encodeURIComponent(x.name.split('.').pop()), { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: x }).catch(() => null);
    if (!r?.ok) { err((await r?.json().catch(() => ({})))?.error || "Yuborilmadi. Internetni tekshirib, yana bir urinib ko'ring."); go.disabled = false; return; }
    await bonusClaim(prov); confetti(box, 50, 30, 44);
  };
}
// Tanishtiruv sahifasi: kirgan foydalanuvchi ham ko'ra oladi
const aboutPage = () => landing(idpBanner());
async function home() { setTimeout(() => !$('.land-hero') && giftLive(), 0); setTimeout(drawInst, 0); setTimeout(drawInst, 1500);
  const idp = idpBanner();
  if (me) {
    // Kirgan o'quvchi: qisqa salom, keyin reja va maqsad
    const wk = me.week || [], DW = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'], sk = me.streak || 0;
    const greet = `<section class="wh"><div class="hr-bg" aria-hidden="true"><i></i><i></i><i></i>${Array.from({ length: 6 }, (_, i) => `<b style="--x:${8 + i * 16}%;--s:${[12, 18, 9, 15, 10, 20][i]}px;--t:${13 + (i * 5) % 9}s;--w:${-(i * 3.1).toFixed(1)}s"></b>`).join('')}</div>
      <div class="wh-in"><div class="hr-trk" role="group" aria-label="Imtihonni tanlang"><button type="button" class="on" aria-pressed="true">IELTS</button><button type="button" id="whtkt" aria-pressed="false">TKT</button></div>
      <div class="wh-t"><h1>Salom, ${esc(me.username)}!</h1>${me.premium ? `<span class="lb-prem">${ic('premium', 12)}Premium</span>` : ''}<p>${me.today ? 'Bugungisi bajarildi, ertaga ham kiring!' : sk ? `Bugun ham bitta test ishlasangiz, ${sk + 1} kun bo'ladi.` : 'Bugundan boshlang, bitta test kifoya.'}</p>
        <div class="wh-w">${wk.map((on, i) => `<span class="${on ? 'on' : ''}${i === 6 ? ' now' : ''}"><i style="--i:${i}">${on ? ic('check', 16) : ''}</i>${DW[new Date(Date.now() - (6 - i) * 864e5).getDay()]}</span>`).join('')}</div></div>
      <div class="wh-r" id="whr"></div><div class="wh-c" id="whrec"></div></div></section>`;
    const dl = me.premium && !me.admin && me.until < 4e12 ? daysLeft(me.until) : 99;
    const expBox = dl <= 7 ? `<a class="expwarn" href="#/practice/premium">${ic('clock', 18)}<span><b>Premium ${dl ? `${dl} kundan keyin tugaydi` : 'bugun tugaydi'}</b><small>${new Date(me.until).toLocaleDateString('uz-UZ')}, uzaytirsangiz, yangi kunlar qo'shiladi</small></span><span class="go">Uzaytirish</span></a>` : '';
    app.innerHTML = `${greet}${expBox}<div id="dash"></div><div id="inst"></div><div id="resume"></div><div id="feats"></div><div id="refbox"></div><div id="recent"></div>${idp}`;
    $('#whtkt').onclick = () => document.querySelector('.trk [data-trk=tkt]').click();
    dashboard(); resumeBlock(); referralBlock($('#refbox'));
    return;
  }
  // Kirmagan mehmon: tanishtiruv (landing) sahifasi
  return landing(idp);
}
const FAQ = [
  ['Sayt bepulmi?', "Ha, saytga kirish va testlarning bir qismi bepul. Qolgani Premium bilan ochiladi."],
  ['Testlar haqiqiy imtihonga o\'xshaydimi?', "Ha. Reading va Listening kompyuterda topshiriladigan IELTS'ga o'xshaydi: vaqt yurib turadi, matnni belgilab, yoniga izoh yozsangiz bo'ladi."],
  ['Band qanday chiqadi?', "Nechta to'g'ri topganingizga qarab, IELTS jadvali bo'yicha taxminiy band chiqadi. Har bir savolning to'g'ri javobi ham ko'rinadi."],
  ['Writing mashqi qanday ishlaydi?', "Savolni tanlab, vaqtga yozasiz. Sayt so'zlarni sanaydi va yozganingizni saqlab qo'yadi. Writing'ga band qo'yilmaydi."],
  ['Telefonda ishlaydimi?', "Ha, bemalol. Telegram'ning o'zida ham ochiladi: @tb_vbot ga kirib, tugmani bosing."],
  ['Qanday ro\'yxatdan o\'taman?', "Telegram yoki Google orqali bitta tugma bilan kirasiz. Natijalaringiz saqlanib boradi."],
  ['TKT testlari ham bormi?', "Ha, TKT uchun alohida bo'lim bor. Menyudan TKT'ni bossangiz, modullar, testlar va atamalar lug'ati chiqadi. Har moduldan bir nechta test hammaga ochiq, qolgani TKT'ga biz orqali ro'yxatdan o'tganlarga bepul."],
];
const plus = (n) => (n >= 20 ? `${Math.floor(n / 10) * 10}+` : String(n));
// Kirish sahifasidagi jonli namuna: matn va savollar o'zimizniki
const DEMO = {
  title: 'The paper of Samarkand',
  text: [['', 'Paper was being made in Samarkand by the eighth century. '], ['a', 'Craftsmen there worked with the bark of mulberry trees'], ['', ', and the finished sheets were polished until they were smooth enough to take ink cleanly. Today a workshop in the village of Konigil, just outside the city, still makes paper by hand. '], ['b', 'Its wooden hammers are driven by a water wheel'], ['', ', and visitors can watch every stage of the process.']],
  qs: [['Samarkand paper was made from tree bark.', 'TRUE', 'a', "Matnda mulberry (tut) daraxti po'stlog'i aytilgan."],
    ['The hammers in Konigil run on electricity.', 'FALSE', 'b', "Bolg'alar elektrda emas, suv charxida ishlaydi."],
    ['Samarkand paper cost less than Chinese paper.', 'NOT GIVEN', '', "Matnda narx haqida hech narsa yo'q, shuning uchun NOT GIVEN."]],
};
function demoTest(box) {
  const ans = []; let fresh = -1, auto = false;
  const pick = (i, o) => { ans[i] = o; fresh = i; draw(); };
  const draw = () => {
    const done = ans.filter(Boolean).length, ok = DEMO.qs.filter((q, i) => ans[i] === q[1]).length;
    const lit = new Set(DEMO.qs.filter((q, i) => ans[i] && q[2]).map((q) => q[2]));
    box.innerHTML = `<div class="dm-top"><b>Reading</b><span>Namuna: 3 savol</span></div>
      <div class="dm-body"><div class="dm-text" lang="en"><h3>${DEMO.title}</h3><p>${DEMO.text.map(([k, t]) => (k ? `<span class="ev${lit.has(k) ? ' lit' : ''}${fresh >= 0 && DEMO.qs[fresh][2] === k ? ' sweep' : ''}">${t}</span>` : t)).join('')}</p></div>
      <div class="dm-qs">${DEMO.qs.map(([q, a, , why], i) => `<fieldset class="dm-q${i === fresh ? ' fresh' : ''}"><legend lang="en"><b>${i + 1}</b> ${q}</legend><div class="dm-o">${['TRUE', 'FALSE', 'NOT GIVEN'].map((o) => `<button type="button" data-q="${i}" data-o="${o}"${!i && o === a ? ' data-play' : ''}${ans[i] ? ' disabled' : ''} class="${ans[i] ? (o === a ? 'ok' : o === ans[i] ? 'no' : '') : ''}">${o}</button>`).join('')}</div>${ans[i] ? `<p class="dm-why">${ans[i] === a ? "To'g'ri. " : `Javob: ${a}. `}${why}</p>` : ''}</fieldset>`).join('')}</div></div>
      <div class="dm-end" role="status">${done === 3 ? `<span><b>3 tadan ${ok} tasi to'g'ri.</b> Haqiqiy Reading'da 40 ta savolga 60 daqiqa beriladi.</span><a class="btn" href="${me ? '#/practice/reading' : '#/signin'}">To'liq testni boshlash</a>` : `<span>${auto && done === 1 ? 'Javob matnning shu yerida. Qolgan ikkitasini o\'zingiz toping.' : 'Javobni tanlang, matnning qayerida ekanini ko\'rsatamiz.'}</span>`}</div>`;
    box.querySelectorAll('[data-q]').forEach((b) => (b.onclick = () => pick(+b.dataset.q, b.dataset.o)));
  };
  draw(); demoPlay(box, () => { auto = true; pick(0, 'TRUE'); });
}
// Saytdagi haqiqiy testning o'zi: matn, savollar, vaqt va savollar qatori
function realDemo(box, s) {
  const ans = []; let fresh = -1, left = 20 * 60; const N = s.qs.length, n0 = s.start;
  const href = me ? '#/quiz/' + s.id : '#/signin';
  const mmss = () => `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  const paras = s.text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const isH = (p) => p.length < 90 && !/[.!?]$/.test(p);
  box.classList.add('rd');
  box.innerHTML = `<div class="dm-top"><b>${esc(s.title)}</b><span class="rd-t">${ic('clock', 15)} <i>${mmss()}</i></span></div>
    <div class="dm-body"><div class="dm-text" lang="en" tabindex="0" aria-label="Test matni">${paras.map((p) => (isH(p) ? `<h3>${esc(p)}</h3>` : `<p>${esc(p)}</p>`)).join('')}</div><div class="dm-qs" lang="en" tabindex="0" aria-label="Savollar"></div></div>
    <div class="rd-nav"><div class="qnums">${Array.from({ length: s.total }, (_, i) => (i < N ? `<button type="button" data-go="${i}" aria-label="${n0 + i}-savol">${n0 + i}</button>` : `<span>${n0 + i}</span>`)).join('')}</div><a class="btn primary" href="${href}">Testni to'liq ishlash</a></div>
    <p class="rd-say" role="status"></p>`;
  const Q = box.querySelector('.dm-qs');
  const draw = () => {
    Q.innerHTML = `<h3>Questions ${n0}–${n0 + N - 1}</h3>` + s.qs.map((x, i) => { const a = ans[i], ok = a === x.answer;
      return `<fieldset class="dm-q${i === fresh ? ' fresh' : ''}" id="rq${i}"><legend><b>${n0 + i}</b> ${esc(x.q)}</legend><div class="dm-o">${x.options.map((o, k) => `<button type="button" data-q="${i}" data-o="${k}"${!i && k === x.answer ? ' data-play' : ''}${a != null ? ' disabled' : ''} class="${a != null ? (k === x.answer ? 'ok' : k === a ? 'no' : '') : ''}">${esc(o)}</button>`).join('')}</div>${a != null ? `<p class="dm-why"><span lang="uz">${ok ? "To'g'ri." : 'Xato.'}</span> ${esc(x.explain.replace(/^(TRUE|FALSE|YES|NO|NOT GIVEN|[A-Z])\.\s*/, ''))}</p>` : ''}</fieldset>`; }).join('');
    Q.querySelectorAll('[data-q]').forEach((b) => (b.onclick = () => pick(+b.dataset.q, +b.dataset.o)));
    box.querySelectorAll('[data-go]').forEach((b) => b.classList.toggle('done', ans[+b.dataset.go] != null));
    const done = ans.filter((a) => a != null).length;
    if (done === N) box.querySelector('.rd-say').innerHTML = `<b>${N} tadan ${s.qs.filter((x, i) => ans[i] === x.answer).length} tasi to'g'ri.</b> Qolgan ${s.total - N} ta savolni testning o'zida ishlaysiz.`;
  };
  const pick = (i, o) => { const y = Q.scrollTop; ans[i] = o; fresh = i; draw(); Q.scrollTop = y; };
  box.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => { const f = Q.querySelector('#rq' + b.dataset.go); Q.scrollTo({ top: f.offsetTop - Q.offsetTop - 12, behavior: 'smooth' }); }));
  const t = setInterval(() => { if (!box.isConnected) return clearInterval(t); left = Math.max(0, left - 1); box.querySelector('.rd-t i').textContent = mmss(); }, 1000);
  draw(); demoPlay(box, () => pick(0, s.qs[0].answer));
}
// Bo'lim kartalari: kirish sahifasi va "Mashq" sahifasida bir xil
const secCards = (list, cls = '') => `<div class="prog ${cls}">${list.map(([k, n, d, t, c, h]) => { const soon = c === 'Tez orada';
  return `<a href="${h}"${soon ? ' class="soon"' : ''}>${ib(k)}<b>${n}</b><span class="pr-d">${d}</span><span class="pr-f">${t ? `<span class="pill">${ic('clock', 14)} ${t}</span>` : c && !soon ? `<span class="pill">${c}</span>` : ''}<span class="pr-go">${soon ? 'Tez orada' : `${t && c ? c : 'Ochish'}${ic('arrow', 15)}`}</span></span></a>`; }).join('')}</div>`;
const cntOf = (n, w = 'test') => (n ? `${plus(n)} ta ${w}` : 'Tez orada');
const skillCards = (st) => [['listening', 'Listening', '4 qism, 40 savol', '30 daqiqa', cntOf(st.listening), '#/practice/listening'], ['reading', 'Reading', 'Bittadan passage, 13–14 savol', '20 daqiqa', cntOf(st.passages ?? st.reading, st.passages ? 'passage' : 'test'), '#/practice/reading'],
  ['writing', 'Writing', 'Task 1 va Task 2', '60 daqiqa', cntOf(st.writing), '#/practice/writing'], ['speaking', 'Speaking', '3 qism, mashq savollari', '11–14 daqiqa', cntOf(st.speaking), '#/practice/speaking']];
// Uchta katta jonli karta (Listening, Reading, Mock) va pastida qolgan bo'limlar
const bento = (st) => {
  const L = st.listening || 0, P = st.passages ?? st.reading ?? 0, M = st.mocks || 0, go = `<span class="bt-go">${ic('arrow', 20)}</span>`;
  const soft = [['writing', 'Writing', st.writing, '#/practice/writing'], ['speaking', 'Speaking', st.speaking, '#/practice/speaking'], ['words', 'Collocations', st.collocations, '#/practice/collocations']];
  return `<div class="bt"><a class="bt-l" href="#/practice/listening"><b>Listening</b><span>4 qism, 40 savol, 30 daqiqa</span>${L ? `<em>${L} ta test</em>` : ''}<i class="bt-a wv" aria-hidden="true">${Array.from({ length: 30 }, (_, i) => `<u style="--h:${Math.round(24 + 70 * Math.abs(Math.sin(i * .9) * Math.cos(i * .33)))}%;--i:${i}"></u>`).join('')}</i>${go}</a>
    <a class="bt-r" href="#/practice/reading"><b>Reading</b><span>Har bir passage alohida, 20 daqiqa</span>${P ? `<em>${P} ta passage</em>` : ''}<i class="bt-a pg" aria-hidden="true"><u style="--w:92%"></u><u style="--w:74%" class="mk"></u><u style="--w:88%"></u><u style="--w:58%" class="mk k2"></u><u style="--w:81%"></u></i>${go}</a>
    <a class="bt-m" href="#/mock"><b>Mock exam</b><span>Listening va Reading ketma-ket</span>${M ? `<em>${M} ta mock</em>` : ''}<i class="bt-a mb" aria-hidden="true"><u>${ic('listening', 22)}</u><s></s><u>${ic('reading', 22)}</u><s></s><u class="bd">7.0</u></i>${go}</a></div>
  <div class="bt-s">${soft.map(([k, n, c, h]) => `<a href="${h}">${ib(k)}<b>${n}</b><span>${c ? 'Ochish' : 'Tez orada'}</span></a>`).join('')}</div>`;
};
const finalCta = (start) => `<section class="fin"><div class="fin-d" aria-hidden="true">${Array.from({ length: 48 }, (_, i) => `<i style="--i:${(i * 7) % 48}"${[4, 9, 13, 18, 26, 30, 37, 41].includes(i) ? ' class="y"' : ''}></i>`).join('')}</div><h2>Bugun bitta test ishlab ko'ring</h2><p>Oxirida bandingiz ham, xatolaringiz ham ko'rinadi.</p><a class="btn go-c" href="${start}">Bepul boshlash<i>${ic('arrow', 19)}</i></a></section>`;
// "Mashq": hamma bo'limlar bitta sahifada
async function hubPage() {
  const st = await api('stats').catch(() => ({}));
  const n = (k) => window.COUNTS?.[TAB_SECTION[k] || k] || 0;
  app.innerHTML = `${pHero('practice', 'Mashq', "Qaysi bo'limdan boshlaysiz?")}
    ${bento(st)}
    <h2 class="sec">Yana nimalar bor</h2>${secCards([['plan', 'Haftalik reja', 'Har kuni nima qilish kerakligi tayyor turadi', '', '', '#/plan'],
      ['writing', 'Typing trener', 'Klaviaturada tez va xatosiz yozishni mashq qilasiz', '', '', '#/typing'], ['notebook', 'Xatolar daftari', "Xato qilgan savollaringizni qayta ishlaysiz", '', '', '#/mistakes'], ['trophy', 'Reyting', "Shu hafta kim ko'proq ball yig'di", '', '', '#/leaderboard']])}
    <h2 class="sec">Premium materiallar</h2>${secCards([['free-articles', 'Articles', TAB_DESC.articles, 'articles'], ['speaking', 'Shadowing', TAB_DESC.shadowing, 'shadowing'], ['listening', 'Stop-Repeat-Write', TAB_DESC['stop-repeat-write'], 'stop-repeat-write'], ['reading', 'Books', TAB_DESC.books, 'books'], ['notebook', 'Bonus', TAB_DESC.bonus, 'bonus']].map(([i, t, d, k]) => [i, t, d, '', cntOf(n(k), 'material'), '#/practice/' + k]).concat([['premium', 'Premium obuna', 'Hamma materiallar bitta obunada', '', '', '#/practice/premium']]))}`;
}
// Kirish ekrani: javob varaqasida xatolar birma-bir tuzaladi, band jonli oshib boradi (Reading jadvali bo'yicha)
const SHEET_BAD = [3, 6, 9, 11, 14, 16, 17, 20, 23, 25, 28, 30, 31, 34, 35, 37, 39, 40], SHEET_FIX = [9, 20, 31, 3, 25, 37, 14, 34, 6, 28, 17, 39];
const sheetBand = (n) => (n >= 35 ? 8 : n >= 33 ? 7.5 : n >= 30 ? 7 : n >= 27 ? 6.5 : n >= 23 ? 6 : 5.5);
// birinchi ekrandagi o'quvchilar: saytga qo'yilgan natija va fikrlardan, o'zgartirmasdan olinadi
function heroVoices(tms) {
  const res = tms.filter((t) => t.kind === 'result' && t.overall).sort((a, b) => !!b.quote - !!a.quote || b.overall - a.overall), rev = tms.filter((t) => t.kind === 'review' && t.quote), all = [];
  for (let i = 0; all.length < 8 && (res[i] || rev[i]); i++) all.push(...[res[i], rev[i]].filter(Boolean));
  if (!all.length) return '';
  const line = (t) => (t.quote ? `<q>${esc(t.quote)}</q>` : t.bands ? `<span>${Object.entries(t.bands).filter(([, b]) => b[1] != null).map(([k, b]) => `${BK[k]} ${fmtB(b[1])}`).join(', ')}</span>` : '');
  return `<a class="hv" href="#fikrlar" aria-label="O'quvchilar natijalari va fikrlari"><div class="hv-l">${all.map((t, i) => `<div class="hv-i${i ? '' : ' on'}"${i ? ' aria-hidden="true"' : ''}>${t.kind === 'result' ? `<span class="hv-b"><small>Band</small>${fmtB(t.overall)}</span>` : `<span class="hv-b hv-a">${esc(initials(t.name))}</span>`}<div><b>${esc(t.name)}</b>${line(t)}</div></div>`).join('')}</div>${all.length > 1 ? `<div class="hv-d" aria-hidden="true">${all.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}</a>`;
}
function voicesLive() {
  const v = $('.hv'); if (!v) return;
  v.onclick = (e) => { e.preventDefault(); $('#fikrlar')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const it = [...v.querySelectorAll('.hv-i')], d = [...v.querySelectorAll('.hv-d i')]; if (it.length < 2 || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  let k = 0, hold = false; v.onmouseenter = v.onfocus = () => (hold = true); v.onmouseleave = v.onblur = () => (hold = false);
  const t = setInterval(() => { if (!v.isConnected) return clearInterval(t); if (hold || document.hidden) return; k = (k + 1) % it.length; it.forEach((x, i) => { x.classList.toggle('on', i === k); x.setAttribute('aria-hidden', i !== k); }); d.forEach((x, i) => x.classList.toggle('on', i === k)); }, 5200);
}
const heroBlock = (st, start, tms = []) => {
  const nums = [[st.passages || st.reading || 0, 'Reading passage'], [st.listening || 0, 'Listening test'], [st.mocks || 0, 'mock exam']].filter(([n]) => n > 0);
  return `<section class="hr"><div class="hr-bg" aria-hidden="true"><i></i><i></i><i></i>${Array.from({ length: 9 }, (_, i) => `<b style="--x:${6 + i * 11}%;--s:${[14, 9, 20, 11, 16, 8, 22, 12, 10][i]}px;--t:${13 + (i * 5) % 9}s;--w:${-(i * 3.1).toFixed(1)}s"></b>`).join('')}</div>
    <div class="hr-in"><div class="hr-x">
      <div class="hr-trk" role="group" aria-label="Imtihonni tanlang"><button type="button" class="on" aria-pressed="true">IELTS</button><button type="button" id="hrtkt" aria-pressed="false">TKT</button></div>
      <h1>IELTS'ga <em>xatolaringizni <span>bilib<svg viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 9C70 3 190 2 296 7"/></svg></span></em> tayyorlaning</h1>
      <p>Test ishlang, qayerda ball yo'qotayotganingizni ko'ring va o'sha joyni tuzating.</p>
      <div class="hr-c"><a class="btn go-c" href="${start}">Bepul boshlash<i>${ic('arrow', 19)}</i></a><a class="btn hr-2" href="#sinov" id="hrtry">Hozir sinab ko'rish</a></div>
      ${nums.length ? `<dl class="hr-n">${nums.map(([n, t]) => `<div><dt>${t}</dt><dd data-n="${n}">${n}</dd></div>`).join('')}</dl>` : ''}</div>
    <div class="hr-v" aria-hidden="true"><div class="sh"><div class="sh-p"><header><b>Reading</b><span>Javoblar varaqasi</span></header>
      <ol>${Array.from({ length: 40 }, (_, i) => `<li class="${SHEET_BAD.includes(i + 1) ? 'q-n' : 'q-y'}" style="--i:${i}"><i>${i + 1}</i></li>`).join('')}</ol><footer><span><b id="shn">22</b>/40 to'g'ri</span><small>Namuna</small></footer></div>
      <div class="sh-b"><small>Band</small><b id="shb">5.5</b></div><div class="sh-t"><span id="sht"></span></div></div></div>${heroVoices(tms)}</div></section>`;
};
const sceneBg = (n) => `<div class="hr-bg" aria-hidden="true"><i></i><i></i><i></i>${Array.from({ length: n }, (_, i) => `<b style="--x:${5 + i * (92 / n)}%;--s:${[14, 9, 20, 11, 16, 8, 22, 12, 10][i % 9]}px;--t:${13 + (i * 5) % 9}s;--w:${-(i * 3.1).toFixed(1)}s"></b>`).join('')}</div>`;
function heroLive() {
  const h = $('.hr'); if (!h) return;
  $('#hrtkt').onclick = () => document.querySelector('.trk [data-trk=tkt]').click();
  $('#hrtry').onclick = (e) => { e.preventDefault(); $('#sinov').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, li = [...h.querySelectorAll('.sh li')], nEl = $('#shn'), bEl = $('#shb'), tip = $('#sht');
  const set = (n) => { nEl.textContent = n; const b = sheetBand(n).toFixed(1); if (bEl.textContent !== b) { bEl.textContent = b; const x = bEl.parentElement; x.classList.remove('up'); void x.offsetWidth; x.classList.add('up'); } };
  if (calm) { SHEET_FIX.forEach((k) => (li[k - 1].className = 'q-y')); return set(34); }
  // raqamlar sanab chiqadi
  h.querySelectorAll('[data-n]').forEach((d) => { const to = +d.dataset.n, t0 = performance.now(); const f = (t) => { const p = Math.min(1, Math.max(0, (t - t0) / 1100)); d.textContent = Math.round(to * (1 - (1 - p) ** 3)); if (p < 1 && d.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  let k = 0, seen = true;
  if ('IntersectionObserver' in window) new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(h);
  const tick = () => {
    if (!h.isConnected) return; if (!seen || document.hidden) return setTimeout(tick, 900);
    if (k === SHEET_FIX.length) { setTimeout(() => { if (!h.isConnected) return; SHEET_FIX.forEach((x) => (li[x - 1].className = 'q-n')); k = 0; set(22); tip.parentElement.classList.remove('on'); setTimeout(tick, 1300); }, 3600); return; }
    const c = li[SHEET_FIX[k] - 1]; c.className = 'q-y q-f'; tip.textContent = `${SHEET_FIX[k]}-savol tuzatildi`; tip.parentElement.classList.add('on'); k++; set(22 + k); setTimeout(tick, 720);
  };
  setTimeout(tick, 1900);
  if (matchMedia('(hover:hover)').matches) { const s = h.querySelector('.sh'); h.onpointermove = (e) => { const r = h.getBoundingClientRect(); s.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 16 + 'deg'); s.style.setProperty('--rx', -((e.clientY - r.top) / r.height - .5) * 12 + 'deg'); }; h.onpointerleave = () => { s.style.setProperty('--ry', '0deg'); s.style.setProperty('--rx', '0deg'); }; }
}
async function landing(idp) {
  const [st, tms, smp] = await Promise.all([api('stats').catch(() => ({})), api('testimonials').catch(() => []), api('sample').catch(() => null)]);
  const results = tms.filter((t) => t.kind === 'result'), reviews = tms.filter((t) => t.kind === 'review');
  const L = st.listening || 0, R = st.reading || 0, W = st.writing || 0, S = st.speaking || 0, T = st.tkt || 0, C = st.collocations || 0;
  const types = [['True / False / Not Given', 78], ['Multiple choice', 71], ['Note completion', 64], ['Sentence completion', 58], ['Matching information', 52], ['Matching features', 45]];
  const win = [['clock', 'Taymer', 'vaqt oz qolsa, rangi o\'zgaradi'], ['writing', 'Matnni belgilash', "kerakli joyni bo'yab, izoh yozib qo'yasiz"], ['practice', 'Savollar qatori', "qaysi savol qolgani ko'rinib turadi"], ['words', "So'z saqlash", "notanish so'zni belgilab, lug'atingizga qo'shasiz"], ['contrast', 'Shrift va kontrast', "ko'zingizga moslab olasiz"]];
  const start = me ? '#/practice/reading' : '#/signin';
  app.innerHTML = `
  ${heroBlock(st, start, tms)}
  <section class="land-hero lh-demo" id="sinov">
    <h2 class="land-try">IELTS testini hozir sinab ko'ring</h2><div class="land-stage"><div class="demo-t" id="demo"></div></div>
  </section>

  <h2 class="sec land-h">IELTS bo'yicha nimalar bor</h2>
  ${bento(st)}

  <section class="land-weak">
    <div class="lw-text"><h2>Qayerda ball yo'qotayotganingizni ko'rasiz</h2>
      <p>Har testdan keyin qaysi savollarda ko'p adashayotganingiz ko'rinadi. Xatolaringiz alohida daftarga yig'iladi va to'g'ri topmaguningizcha o'sha yerda turadi.</p>
      </div>
    <figure class="lw-card"><figcaption>Namuna: Reading natijasi mana shunday ko'rinadi</figcaption>
      ${types.map(([n, p]) => `<div class="lw-row${p < 50 ? ' low' : ''}"><span lang="en">${n}</span><span class="lw-bar"><i style="width:${p}%"></i></span><b>${p}%</b></div>`).join('')}
      <p>Endi shuni mashq qiling: Matching features</p></figure>
  </section>
  ${bandDemo()}
  <ul class="wins" aria-label="Test oynasidagi qulayliklar">${win.map(([k, a, b]) => `<li>${ib(k)}<b>${a}</b><span>${b}</span></li>`).join('')}</ul>

  ${planDemo()}
  <div id="fikrlar">${resultsBlock(results)}${reviewsBlock(reviews)}</div>
  ${idp}

  <section class="land-prem"><div><h2>Premium nima beradi</h2><p>Hamma testlar va o'zimiz tayyorlagan materiallar ochiladi.</p><a class="btn" href="#/practice/premium">Tariflarni ko'rish</a></div>
    ${perkCards()}</section>

  <section class="land-qa"><h2>Ko'p so'raladigan savollar</h2>
  <div class="land-faq">${FAQ.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
  ${finalCta(start)}`;
  $$('.bt,.fin').forEach(onSee);
  smp ? realDemo($('#demo'), smp) : demoTest($('#demo')); bindPick(); landAnimate(); bandLive(); planLive(); giftLive(); heroLive(); voicesLive();
}
// ---------- o'quvchilar natijalari va fikrlari (admin qo'shadi)
const BK = { L: 'Listening', R: 'Reading', W: 'Writing', S: 'Speaking' };
const initials = (n) => n.split(/\s+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase();
const fmtB = (b) => (b == null ? '' : Number(b).toFixed(1));
function resultCard(t) {
  const bands = t.bands ? Object.entries(t.bands) : [];
  return `<article class="rcard">${t.image ? `<button type="button" class="rc-img" data-img="/uploads/${esc(t.image)}"><img src="/uploads/${esc(t.image)}" alt="${esc(t.name)} sertifikati" loading="lazy"><span>${ic('search', 14)}</span></button>` : `<div class="rc-cover"><small>IELTS overall</small><b>${fmtB(t.overall)}</b><span>Top Exams o'quvchisi</span></div>`}
    <div class="rc-body"><div class="rc-head"><span class="av">${esc(initials(t.name))}</span><b>${esc(t.name)}</b><span class="rc-ov"><small>Overall</small>${fmtB(t.overall)}</span></div>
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
  return `<h2 class="sec land-h" data-rv>O'quvchilarimiz natijalari</h2><p class="land-sub" data-rv>Haqiqiy sertifikatlar${top ? `: eng yuqorisi <b>${fmtB(top)}</b>` : ''}.</p>${marquee(list.map(resultCard), 'mq-res', 7)}`;
}
function reviewsBlock(list) {
  if (!list.length) return '';
  const card = (t) => `<article class="vcard"><p>${esc(t.quote)}</p><div><span class="av">${esc(initials(t.name))}</span><b>${esc(t.name)}</b></div></article>`;
  const half = list.length >= 6 ? Math.ceil(list.length / 2) : list.length, a = list.slice(0, half).map(card), b = list.slice(half).map(card);
  return `<h2 class="sec land-h" data-rv>O'quvchilar nima deydi</h2>${marquee(a, 'mq-rev', 8)}${b.length ? marquee(b, 'mq-rev rev2', 8) : ''}`;
}
// sertifikat rasmini kattalashtirish
// Kirish sahifasi: band chizig'i. Bo'lim tanlansa, chiziq o'sha bo'lim natijalariga ko'chadi (namuna raqamlar)
const BAND_DEMO = { listening: [5.5, 6, 6, 6.5, 7], reading: [5, 5.5, 6.5, 6, 6.5], target: [5, 5.5, 6, 6.5, 7] };
const bandDemo = () => `<section class="lv-band"><div class="lv-t"><h2>Bandingiz o'sayotganini ko'rib borasiz</h2><p>Hamma natijangiz saqlanadi, maqsadgacha qancha qolgani ham ko'rinadi. Bo'limni tanlab ko'ring.</p>
  <div class="lv-chips">${Object.keys(BAND_DEMO).map((k, i) => `<button type="button" data-bk="${k}" aria-pressed="${!i}" class="${i ? '' : 'on'}">${ic(k, 19)}${k === 'target' ? 'Mock exam' : k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div>
  <div class="lv-now"><b>7.0</b><span></span></div></div>
  <figure><svg viewBox="0 0 560 320" role="img" aria-label="Namuna: beshta testdagi band o'sishi">${[5, 6, 7, 8].map((y) => `<path class="g" d="M10 ${290 - (y - 4.5) * 72}H510"/><text x="528" y="${295 - (y - 4.5) * 72}">${y}</text>`).join('')}<path class="goal" d="M10 ${290 - 2.5 * 72}H510"/><path class="ar"/><path class="ln" pathLength="1"/>${[0, 1, 2, 3, 4].map((i) => `<g class="pt"><circle r="7"/><text class="v" text-anchor="middle"></text></g><text class="x" x="${40 + i * 110}" y="316" text-anchor="middle">${i + 1}-test</text>`).join('')}</svg><figcaption>Namuna. Uzuq chiziq: maqsad 7.0</figcaption></figure></section>`;
function bandLive() {
  const box = $('.lv-band'); if (!box) return;
  const X = (i) => 40 + i * 110, Y = (v) => 290 - (v - 4.5) * 72, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, S = (q) => box.querySelector(q), pts = [...box.querySelectorAll('.pt')]; let cur = BAND_DEMO.listening.slice(), run = 0;
  const paint = (v) => {
    let d = `M${X(0)} ${Y(v[0])}`; for (let i = 1; i < v.length; i++) d += ` C${X(i) - 50} ${Y(v[i - 1])} ${X(i) - 60} ${Y(v[i])} ${X(i)} ${Y(v[i])}`;
    S('.ln').setAttribute('d', d); S('.ar').setAttribute('d', `${d} L${X(4)} 290 L${X(0)} 290Z`);
    pts.forEach((g, i) => { g.setAttribute('transform', `translate(${X(i)} ${Y(v[i])})`); const t = g.querySelector('text'); t.setAttribute('y', -17); t.textContent = (Math.round(v[i] * 2) / 2).toFixed(1); });
    S('.lv-now b').textContent = (Math.round(v[4] * 2) / 2).toFixed(1);
  };
  const say = (v) => { const up = v[4] - v[0], left = 7 - v[4]; S('.lv-now span').textContent = `beshta testda +${up.toFixed(1)}, ${left > 0 ? `maqsadgacha ${left.toFixed(1)} qoldi` : 'maqsadga yetdi'}`; };
  const go = (k) => {
    const to = BAND_DEMO[k], from = cur.slice(), id = ++run, t0 = performance.now(); say(to);
    const f = (t) => { if (id !== run) return; const p = calm ? 1 : Math.min(1, Math.max(0, (t - t0) / 650)), e = 1 - (1 - p) ** 3; cur = from.map((x, i) => x + (to[i] - x) * e); paint(cur); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
  };
  paint(cur); say(cur);
  $$('[data-bk]').forEach((b) => (b.onclick = () => { $$('[data-bk]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); go(b.dataset.bk); }));
  onSee(box);
}
// element birinchi marta ko'ringanda .in qo'yiladi (kuzatuvchi bo'lmasa darrov)
function onSee(el) { if (!el) return; if (!('IntersectionObserver' in window)) return el.classList.add('in'); const o = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); el.classList.add('in'); } }, { threshold: .3 }); o.observe(el); }
const WEEK_DEMO = [['Du', 'Dushanba', ['listening'], 'Listening testi', 30], ['Se', 'Seshanba', ['reading', 'notebook'], 'Reading passage va xatolar ustida ishlash', 35], ['Ch', 'Chorshanba', ['listening', 'notebook'], 'Listening testi va xatolar ustida ishlash', 45], ['Pa', 'Payshanba', ['reading'], 'Reading passage', 20], ['Ju', 'Juma', ['listening', 'reading'], 'Listening testi va Reading passage', 50], ['Sh', 'Shanba', ['notebook'], 'Hafta davomidagi xatolarni takrorlash', 15], ['Ya', 'Yakshanba', ['target'], 'Mock exam', 90]];
const planDemo = () => `<section class="lv-plan"><h2>Har kuni nima qilishni biz aytamiz</h2><p>Maqsadingiz va imtihon kuningizni kiriting, shunga qarab haftalik reja tuzib beramiz.</p>
  <div class="lv-week" role="group" aria-label="Namuna haftalik reja">${WEEK_DEMO.map(([s, , t], i) => `<button type="button" data-wd="${i}" aria-pressed="${!i}" class="${i ? '' : 'on'}" style="--d:${i}"><span>${s}</span><span class="lv-s">${t.map((k, j) => `<span class="lv-i" style="--j:${j}">${ib(k)}</span>`).join('')}</span></button>`).join('')}</div>
  <div class="lv-day" aria-live="polite"></div><a class="btn primary go-c" href="${me ? '#/plan' : '#/signin'}">Rejamni tuzish<i>${ic('arrow', 17)}</i></a></section>`;
function planLive() {
  const box = $('.lv-plan'); if (!box) return;
  const pick = (i) => { const [, n, , t, m] = WEEK_DEMO[i]; $$('[data-wd]').forEach((b) => { b.classList.toggle('on', +b.dataset.wd === i); b.setAttribute('aria-pressed', +b.dataset.wd === i); }); box.querySelector('.lv-day').innerHTML = `<p><b>${n}</b><span>${t}</span><small>${ic('clock', 15)} ${m} daqiqa</small></p>`; };
  $$('[data-wd]').forEach((b) => (b.onclick = () => pick(+b.dataset.wd))); pick(0); onSee(box);
}
function landAnimate() {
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
  box.innerHTML = `<div class="ref">
    <div><b>Do'stlaringizni taklif qiling</b><span class="mute">${me.premium ? `Taklif qilganlar: ${r.count}` : left ? `Yana ${left} ta do'stingiz qo'shilsa, Premium bepul! (${r.count}/${r.goal})` : 'Sovg\'a Premium yoqildi!'}</span>
      <span class="bar"><i style="width:${Math.min(100, (r.count / r.goal) * 100)}%"></i></span></div>
    <button id="refcopy">Havolani nusxalash</button></div>`;
  $('#refcopy').onclick = async () => { try { await navigator.clipboard.writeText(r.link); $('#refcopy').textContent = 'Nusxa olindi'; } catch { prompt('Havola:', r.link); } };
}
const DOW = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
function streakCard(onBoard) {
  if (!me) return '';
  const s = me.streak || 0, week = me.week || [];
  const dots = week.map((on, i) => { const d = new Date(Date.now() - (6 - i) * 864e5); return `<span class="sd${on ? ' on' : ''}${i === 6 ? ' now' : ''}"><i>${on ? ic('check', 12) : ''}</i>${DOW[d.getDay()]}</span>`; }).join('');
  const msg = me.today ? `Bugungisi bajarildi, ertaga ham kiring!` : s ? `Bugun ham bitta test ishlasangiz, ${s + 1} kun bo'ladi.` : `Har kuni bittadan test ishlasangiz, streak uzilmaydi.`;
  return `<div class="streak${me.today ? ' done' : ''}"><div class="flame"><b>${s}</b><small>kun</small></div>
    <div class="sinfo"><b>${s ? 'Ketma-ket kun' : 'Bugundan boshlang'}</b><span class="mute">${msg}${me.best > 1 ? `, Rekord: ${me.best} kun` : ''}</span><div class="sdots">${dots}</div></div>
    ${me.today ? (onBoard ? '' : `<a class="btn" href="#/leaderboard">${ic('trophy', 16)} Reyting</a>`) : `<a class="btn primary" href="#/practice/reading">Test ishlash</a>`}</div>`;
}
const fmtT = (s) => { s = s || 0; const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h} soat ${m} daq` : `${m} daq`; };
function timeCard() {
  if (!me?.time) return '';
  const t = me.time, mx = Math.max(...t.days, 600);
  const bars = t.days.map((v, i) => { const d = new Date(Date.now() - (6 - i) * 864e5); return `<span class="tb${i === 6 ? ' now' : ''}" title="${fmtT(v)}"><i style="height:${Math.max(4, (v / mx) * 100)}%"></i><em>${DOW[d.getDay()]}</em></span>`; }).join('');
  return `<div class="timecard"><div class="tc-num"><div><b>${fmtT(t.today)}</b><span class="mute">bugun shug'ullandingiz</span></div></div>
    ${t.week ? `<div class="tc-bars">${bars}</div>` : ''}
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
    <div><b>${list.length}</b><span>ishlangan test</span></div><div><b>${last.band}</b><span>oxirgi band, ${esc(last.title)}</span></div><div><b>${best}</b><span>eng yaxshi band</span></div></div>` : '');
}
let lbAll = false;
const premTag = (x) => (x.prem && track !== 'tkt' ? `<span class="lb-prem">${ic('premium', 11)}Premium</span>` : '');
const lbIni = (n) => { const w = String(n).replace(/^@/, '').split(/[\s_.]+/).filter(Boolean); return ((w[0]?.[0] || '?') + (w[1]?.[0] || w[0]?.[1] || '')).toUpperCase(); };
let lbAllTracks = false;
async function leaderboardPage() {
  const tk = track === 'tkt', only = tk && !lbAllTracks, [r] = await Promise.all([api('leaderboard' + (only ? '?track=tkt' : '')), me && refreshMe()]);
  const left = Math.max(0, r.ends - Date.now()), dd = Math.floor(left / 864e5), hh = Math.floor((left % 864e5) / 36e5), L = r.levels, P = r.pts, m = r.mine;
  const lev = (x) => `<span class="lb-lev l${x.level}">${L[x.level][0]}</span>`, champ = (x) => (x.champ ? `<span class="lb-champ" title="O'tgan hafta g'olibi">${ic('trophy', 14)}</span>` : '');
  const row = (x) => `<div class="lbr${x.me ? ' me' : ''}"><span class="lb-n">${x.rank}</span><span class="lb-av">${esc(lbIni(x.name))}</span><span class="lb-who"><b>${esc(x.name)}</b>${champ(x)}${premTag(x)}<small>${L[x.level][0]}${x.me ? ', siz' : ''}</small></span><span class="lb-t">${x.n} test</span><span class="lb-t">${fmtT(x.sec)}</span><b class="lb-p">${x.pts}<small> ball</small></b></div>`;
  const step = (i) => { const x = r.top[i], k = i + 1; return `<div class="pd p${k}${x ? '' : ' vac'}${x?.me ? ' me' : ''}"><div class="pd-w">${x ? `${k === 1 ? `<span class="pd-cr">${ic('crown', 26)}</span>` : ''}<span class="lb-av big">${esc(lbIni(x.name))}</span><b class="pd-nm">${esc(x.name)}${champ(x)}</b><span class="pd-tg">${premTag(x)}${lev(x)}</span><span class="pd-pt"><b>${x.pts}</b> ball</span><small>${x.n} test, ${fmtT(x.sec)}</small>` : `<span class="lb-av big">?</span><b class="pd-nm">Bo'sh o'rin</b><small>Sizni kutyapti</small>`}</div><div class="pd-s">${k}</div></div>`; };
  const need = m?.ahead ? m.gap + 1 : 0;
  const mine = m ? `<section class="lb-me"><div class="lb-me1"><span>Darajangiz</span><b>${m.name}</b><div class="lb-bar"><i style="width:${m.next ? Math.max(2, ((m.total - m.from) / (m.next - m.from)) * 100) : 100}%"></i></div><small>${m.next ? `${m.total} ball. ${m.nextName} darajasigacha ${m.next - m.total} ball` : `${m.total} ball. Eng yuqori daraja`}</small></div>
    <div class="lb-me2">${m.admin ? `<b>Siz adminsiz</b><small>Reytingda faqat o'quvchilar ko'rinadi.</small>` : m.rank ? `<b>${m.rank}-o'rin, ${m.week} ball</b><small>${m.ahead ? `Oldingizda ${esc(m.ahead)}. O'zib ketish uchun ${need} ball kerak${need <= 25 && !tk ? ', bitta passage yetadi' : need <= 20 && tk ? ', bitta mashq yetadi' : ''}.` : "Siz birinchisiz. Shu zaylda davom eting!"}</small>` : `<b>Bu hafta ballingiz yo'q</b><small>Bitta test ishlasangiz, ro'yxatga tushasiz.</small>`}<a class="btn primary" href="${tk ? '#/tkt/mashq' : '#/practice/reading'}">Ball yig'ish</a></div></section>` : '';
  const rules = tk ? [[P.ok, "testdagi har bir to'g'ri javob"], [1, "mavzu mashqidagi to'g'ri javob, kuniga 20 tagacha"], [P.fix, 'Xatolar daftaridan tuzatilgan xato'], [P.time, `har 10 daqiqa mashq, kuniga ${P.timeMax} ballgacha`], [P.week, '7 kun ketma-ket test ishlash']] : [[P.ok, "har bir to'g'ri javob"], [P.part, 'har bir passage yoki Listening qismi'], [P.mock, "mock examni oxirigacha ishlash"], [P.fix, "Xatolar daftaridan tuzatilgan xato"], [P.time, `har 10 daqiqa mashq, kuniga ${P.timeMax} ballgacha`], [P.daily, 'kunlik vazifani to\'liq bajarish'], [P.week, '7 kun ketma-ket test ishlash']];
  const draw = () => {
    const rest = r.top.slice(3, lbAll ? 100 : 10), out = !lbAll && r.me && r.me.rank > 10;
    app.innerHTML = `${me ? meTabs('leaderboard') : `<h1>Haftalik reyting</h1>`}
    ${tk ? `<nav class="ts tkg lb-tk" aria-label="Reyting turi">${[[0, "TKT o'qituvchilari"], [1, 'Hamma']].map(([k, n]) => `<button type="button" data-lk="${k}" aria-pressed="${!!k === lbAllTracks}">${n}</button>`).join('')}</nav>` : ''}${mine}
    <section class="lbw"><header><h2>Bu hafta</h2><span>${r.total ? `${r.total} ishtirokchi, t` : 'T'}ugashiga ${dd ? dd + ' kun ' : ''}${hh} soat</span></header>
      <div class="pod">${[1, 0, 2].map(step).join('')}</div>
      ${rest.map(row).join('')}${out ? `<div class="lb-sep">…</div>${row(r.me)}` : ''}${!lbAll && r.top.length > 10 ? `<button class="wide" id="lball">Hammasini ko'rish (${r.total})</button>` : ''}</section>
    ${!me ? `<a class="btn primary" href="#/signin">Saytga kirib, reytingga qo'shilish</a>` : ''}
    <section class="lb-how"><h2>Ball qanday yig'iladi</h2><ul>${rules.map(([n, t]) => `<li><b>+${n}</b><span>${t}</span></li>`).join('')}</ul>
      <p class="mute small">Ball faqat testni birinchi marta topshirganda beriladi. Haftalik hisob har dushanba noldan boshlanadi, darajangiz esa tushmaydi. G'oliblar @topic_based_vocabulary kanalida e'lon qilinadi.</p>
      <div class="lb-levs">${L.map(([n, p], i) => `<span class="lb-lev l${i}${m && m.i === i ? ' on' : ''}">${n}<small>${p}+</small></span>`).join('')}</div></section>
    ${r.last.length ? `<section class="lbw"><header><h2>O'tgan hafta g'oliblari</h2></header>${r.last.map(row).join('')}</section>` : ''}`;
    $$('[data-lk]').forEach((b) => (b.onclick = () => { lbAllTracks = b.dataset.lk === '1'; leaderboardPage(); }));
    if ($('#lball')) $('#lball').onclick = () => { lbAll = true; draw(); };
  };
  draw();
}

async function cdTests(skill) {
  const [list, mine] = await Promise.all([api('quizzes'), me ? api('attempts').catch(() => []) : []]);
  const best = new Map();
  mine.filter((a) => a.status === 'done' && a.band != null).forEach((a) => best.set(a.title, Math.max(best.get(a.title) ?? 0, a.band)));
  app.innerHTML = `${skillTabs('cd-tests')}${tabHero('cd-tests')}
    <div class="quick"><a href="#/mock"><span class="tile sm">${ic('target', 18)}</span><span><b>Mock exam</b><small class="mute">Listening, Reading, Writing, umumiy band</small></span></a>
      <a href="#/mistakes"><span class="tile sm">${ic('notebook', 18)}</span><span><b>Xatolar daftari</b><small class="mute">Xato qilgan savollaringizni qayta ishlang</small></span></a></div>
    <div class="tools"><input id="find" placeholder="Test qidirish">
      <div class="tabs">${[['', 'Hammasi'], ['listening', 'Listening'], ['reading', 'Reading'], ['speaking', 'Speaking']].map(([k, n]) => `<button data-s="${k}">${k ? ic(k, 15) : ''} ${n}</button>`).join('')}</div></div>
    <div class="tlist" id="grid"></div><h2 class="sec" style="margin-top:28px">Fayllar</h2><div id="mat"></div>`;
  const draw = () => {
    $$('[data-s]').forEach((x) => x.classList.toggle('on', x.dataset.s === skill));
    $('#grid').innerHTML = list.filter((t) => (!skill || t.skill === skill) && t.title.toLowerCase().includes($('#find').value.toLowerCase()))
      .map((t) => `<div class="card sk-${t.skill}"><div class="card-head"><span class="tile sm">${ic(t.skill)}</span><span class="badge">${t.count} savol</span>${best.has(t.title) ? `<span class="badge done">${ic('check', 12)} Band ${best.get(t.title)}</span>` : ''}${t.premium ? '<span class="badge gold">Premium</span>' : ''}</div><h3>${esc(t.title)}</h3>
        <div class="meta">${t.skill[0].toUpperCase() + t.skill.slice(1)}, ${t.parts.length} qism</div>${t.parts.map((p) => `<div class="mute">${esc(p)}</div>`).join('')}
        <a class="btn go" href="${!me ? '#/signin' : t.locked ? '#/practice/premium' : '#/quiz/' + t.id}">${!me ? 'Boshlash uchun kiring' : t.locked ? 'Premium uchun' : 'Boshlash'}</a></div>`).join('') || empty('practice', 'Test topilmadi', "Boshqa so'z yozib ko'ring yoki filtrni olib tashlang.");
  };
  $('#find').oninput = draw;
  $$('[data-s]').forEach((x) => (x.onclick = () => { skill = x.dataset.s; draw(); }));
  draw();
  const html = await materialsBlock('cd-tests');
  if ($('#mat')) $('#mat').innerHTML = html;
}

async function openSection(section) {
  if (section === 'lessons' && !me?.premium) return (app.innerHTML = `${skillTabs(section)}<div class="panel">Darslar faqat Premium olganlar uchun. <a class="btn" href="#/practice/premium">Premium</a></div>`);
  if (!me && section !== 'idp') return signin();
  const items = (await api('materials')).filter((m) => m.section === section);
  app.innerHTML = (section === 'idp' ? `<div class="hero hero-sm"><span class="tile">${ic('idp', 26)}</span><div><h1>IELTS'ga ro'yxatdan o'tish</h1><p>Imtihon sanalari va yordam</p></div></div>` : skillTabs(section)) + (items.map((m) => `<div class="panel"><h3 style="margin-top:0">${esc(m.title)}</h3>${mediaOf(m)}</div>`).join('') || '<p class="mute">Hozircha material yo\'q.</p>');
}

// tanlangan qisqa bo'lak (5 so'zgacha) va u turgan gap
function wordIn(range) {
  const cl = (s) => s.replace(/\s+/g, ' ').trim(), w = cl(range.toString()).replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, ''); if (!w || w.length > 50 || w.split(' ').length > 5) return null;
  let el = range.commonAncestorContainer; if (el.nodeType === 3) el = el.parentElement; el = el.closest('p,li,td,h1,h2,h3,h4,label') || el;
  const t = cl(el.textContent.split(/\n+/).find((s) => cl(s).includes(w)) || el.textContent), i = t.indexOf(w); if (i < 0) return { word: w };
  const a = Math.max(t.lastIndexOf('. ', i), t.lastIndexOf('? ', i), t.lastIndexOf('! ', i)) + 1, z = t.slice(i + w.length).search(/[.!?](\s|$)/), c = t.slice(a, z < 0 ? undefined : i + w.length + z + 1).trim();
  return { word: c.startsWith(w) && /^[A-Z][a-z]/.test(w) && !/ [A-Z]/.test(w) ? w[0].toLowerCase() + w.slice(1) : w, ctx: c.length > 300 ? '' : c };
}
// Belgilash menyusi: mousedown/touchstart bilan yopiladi (click emas)
function highlighter(root) {
  const pop = document.createElement('div');
  pop.className = 'pop'; pop.hidden = true;
  pop.innerHTML = '<button type="button" data-a="mark">Belgilash</button><button type="button" data-a="word">Lug\'atga</button>';
  document.body.append(pop);
  let range;
  const open = () => setTimeout(() => {
    const sel = getSelection();
    if (!sel.rangeCount || sel.isCollapsed || !root.contains(sel.anchorNode) || !root.contains(sel.focusNode)) return;
    range = sel.getRangeAt(0).cloneRange();
    const r = range.getBoundingClientRect();
    const w = wordIn(range); pop.querySelector('[data-a=word]').hidden = !w; pop.querySelector('[data-a=word]').textContent = "Lug'atga";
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
    if (a === 'word') { const w = wordIn(range), b = e.target; getSelection().removeAllRanges(); try { if (w) await api('words', { ...w, src: $('.exam-top b')?.textContent || '' }); b.textContent = "Lug'atingizga qo'shildi"; } catch (x) { b.textContent = "Saqlab bo'lmadi"; } return setTimeout(() => { pop.hidden = true; }, 1300); }
    pop.hidden = true; getSelection().removeAllRanges();
  };
  return () => { pop.remove(); document.removeEventListener('mousedown', away); document.removeEventListener('touchstart', away); };
}

// Test vaqti: faqat test ochiq turganda yuradi va saqlanadi, sahifa yangilansa ham davom etadi
function examClock(key) {
  const k = key + ':t'; let base = store.get(k) || 0, from = Date.now(), timer, rang = false;
  const spent = () => base + Math.round((Date.now() - from) / 1000), keep = () => store.set(k, spent());
  const bye = () => { if (document.hidden) keep(); };
  return {
    spent,
    run(limit) {
      const tick = () => {
        const s = spent(), left = limit - s, a = Math.abs(left), el = $('.timer'); if (s % 5 === 0) keep();
        if (!limit || !el) return;
        el.textContent = (left < 0 ? '+' : '') + Math.floor(a / 60) + ':' + String(a % 60).padStart(2, '0');
        el.classList.toggle('over', left <= 60); el.classList.toggle('warn', left > 60 && left <= 300);
        if (left <= 0 && !rang) { rang = true; if (left > -5) ask("Vaqt tugadi. Imtihonda shu payt javoblar yig'ib olinadi. Hozir topshirasizmi yoki qolganini oxirigacha ishlaysizmi?", 'Topshirish', 'Oxirigacha ishlayman', true).then((ok) => { const b = $('#submit'); if (ok && b) { b.dataset.now = 1; b.click(); } }); }
      };
      timer = setInterval(tick, 1000); tick(); addEventListener('visibilitychange', bye); addEventListener('pagehide', keep);
    },
    stop() { clearInterval(timer); removeEventListener('visibilitychange', bye); removeEventListener('pagehide', keep); if (timer) store.get(key) ? keep() : store.del(k); },
    clear() { clearInterval(timer); timer = null; removeEventListener('pagehide', keep); removeEventListener('visibilitychange', bye); store.del(k); },
  };
}
// "B" o'rniga variantning to'liq matni
const fullAns = (a, options) => { const o = /^[a-z]$/i.test(a || '') && (options || []).find((o) => o.toLowerCase().startsWith(a.toLowerCase() + ')')); return o && o.slice(2).trim().toLowerCase() !== a.toLowerCase() ? o : a; };
async function quiz(id, arg) {
  const mock = /^mock-(\d+)$/.exec(arg || '')?.[1];
  const t = await api('quizzes/' + id);
  if (t.html) return htmlQuiz(t, mock);
  if (t.parts[0]?.instr) return tktQuiz(t, ['study', 'exam'].includes(arg) ? arg : null);
  if (t.skill === 'speaking') return speaking(t);
  let n = 0, curPart = 0;
  const qPart = [];
  const field = (x) => {
    if (x.note) return `<p><i>${esc(x.note)}</i></p>`;
    const i = n++;
    qPart[i] = curPart;
    return `<div class="q" id="q${i}"><p><b>${i + (t.start || 1)}.</b> ${rich(x.q)}<button type="button" class="flag" data-flag="${i}" title="Keyinroq qaytish uchun belgilash" aria-label="Belgilash">${ic('flag', 15)}</button></p>${x.options.length
      ? x.options.map((o) => `<label class="opt"><input type="radio" name="a${i}" value="${esc(o)}"> ${rich(o)}</label>`).join('')
      : `<input name="a${i}" autocomplete="off" spellcheck="false" placeholder="Javob">`}</div>`;
  };
  const tkt = t.skill === 'tkt';
  const body = t.parts.map((p, pi) => ({ text: `<h3>${esc(p.title)}</h3><div class="pre">${esc(p.text.trim())}</div>`, qs: `<h3>${esc(p.title)}</h3>${tkt && p.text.trim() ? `<div class="pre tkt-ins">${esc(p.text.trim())}</div>` : ''}${(curPart = pi, p.items.map(field).join(''))}`, pi }));
  const listening = t.skill === 'listening' || tkt; // TKT: matnsiz, faqat savollar
  app.innerHTML = `<div class="exam-top"><a class="btn" href="${mock ? '#/mock/run/' + mock : tkt ? '#/tkt' : '#/practice/' + t.skill}">←<span class="hide-m"> Chiqish</span></a><b>${mock ? '<span class="badge">Mock</span> ' : ''}${esc(t.title)}</b>${examTools()}<span class="timer"></span><button class="primary" id="submit">Topshirish</button></div>
    ${listening ? '' : `<div class="mswitch"><button type="button" data-v="text" class="on">${ic('reading', 15)} Matn</button><button type="button" data-v="qs">${ic('practice', 15)} Savollar</button></div>`}
    <div class="err"></div>${(t.audio || []).map((a, i) => `<div class="panel">Audio ${i + 1}<audio controls preload="metadata" src="/audio/${esc(a)}" style="width:100%"></audio></div>`).join('')}
    <form id="form" class="${listening ? 'view-qs' : 'view-text'}">${t.parts.length > 1 ? `<div class="tabs">${t.parts.map((p, i) => `<button type="button" data-p="${i}">${tkt ? esc(p.title) : 'Part ' + (i + 1)}</button>`).join('')}</div>` : ''}
    ${body.map((b) => `<div data-body="${b.pi}" class="${listening ? '' : 'split'}">${listening ? `<div class="panel">${b.qs}</div>` : `<div class="panel passage">${b.text}</div><div class="panel">${b.qs}</div>`}</div>`).join('')}</form>
    <div class="qnav"><span class="qcount"></span><div class="qnums">${qPart.map((_, i) => `<button type="button" data-q="${i}">${i + (t.start || 1)}</button>`).join('')}</div></div>`;
  document.body.classList.add('in-exam');
  const show = (i) => { $$('[data-body]').forEach((x) => (x.hidden = +x.dataset.body !== i)); $$('[data-p]').forEach((x) => x.classList.toggle('on', +x.dataset.p === i)); };
  $$('[data-p]').forEach((b) => (b.onclick = () => show(+b.dataset.p)));
  show(0);
  const key = `quiz:${me.username}:${mock ? 'm' + mock + '-' : ''}${id}`;
  const clock = examClock(key), limit = (tkt ? Math.max(10, qPart.length) : listening ? 32 : 20 * t.parts.length) * 60;
  clock.run(limit);
  const stopMarks = highlighter($('#form'));
  const saved = store.get(key) || {};
  const form = $('#form');
  Object.entries(saved).forEach(([k, v]) => { const el = form.elements[k]; if (!el) return; if (el.length !== undefined && !el.tagName) [...el].forEach((r) => (r.checked = r.value === v)); else el.value = v; });
  const refresh = () => {
    const data = new FormData(form); let done = 0;
    $$('[data-q]').forEach((b) => { const has = !!data.get('a' + b.dataset.q); b.classList.toggle('done', has); done += has; });
    $('.qcount').textContent = `${done} / ${n} javob`;
    if (done || store.get(key)) store.set(key, Object.fromEntries(data)); // hech narsa yozilmagan test "tugallanmagan" bo'lib qolmaydi
    if (!done) store.del(key);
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
  cleanup = () => { clock.stop(); stopMarks(); offTools(); offMain(); document.body.classList.remove('in-exam'); };
  $('#form').onsubmit = (e) => e.preventDefault();
  $('#submit').onclick = async (e) => {
    const data = new FormData($('#form'));
    const answers = Array.from({ length: n }, (_, i) => data.get('a' + i) || '');
    const empty = answers.filter((a) => !a).length;
    const now = e.target.dataset.now; delete e.target.dataset.now;
    if (!now && !(await ask((empty ? `${empty} ta savol javobsiz.` : 'Hamma savolga javob berdingiz.') + (flags.size ? ` ${flags.size} ta savol belgilangan.` : '') + ' Topshirasizmi?', 'Topshirish'))) return;
    e.target.disabled = true;
    try { const r = await api(`quizzes/${id}/submit`, { answers, seconds: clock.spent(), mock }); store.del(key); store.del(fkey); clock.clear(); TG?.HapticFeedback?.notificationOccurred('success'); location.hash = mock ? '#/mock/run/' + mock : '#/result/' + r.id; }
    catch (x) { $('.err').textContent = x.message; e.target.disabled = false; }
  };
}

function speaking(t) {
  const qs = t.parts.flatMap((p) => p.items.map((i) => ({ part: p.title, q: i.q })));
  const key = `speak:${me.username}:${t.id}`, clock = examClock(key), was = store.get(key);
  const answers = qs.map((_, n) => (Array.isArray(was) && was.length === qs.length && was[n]) || '');
  const save = () => (answers.some((x) => x.trim()) ? store.set(key, answers) : store.del(key));
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  let i = 0, rec = null; clock.run(0);
  const stop = () => { rec?.stop(); rec = null; };
  document.body.classList.add('in-exam');
  cleanup = () => { stop(); clock.stop(); window.speechSynthesis?.cancel(); document.body.classList.remove('in-exam'); };
  const draw = () => {
    stop();
    app.innerHTML = `<div class="exam-top"><a class="btn" href="#/practice/speaking">← Chiqish</a><b>${esc(t.title)}</b><span>${i + 1} / ${qs.length}</span></div>
      <div class="panel"><div class="mute">${esc(qs[i].part)}</div><h2>${esc(qs[i].q)}</h2><div class="cta"><button id="say">Savolni eshitish</button>${Rec ? '<button class="primary" id="mic">Gapirishni boshlash</button>' : ''}</div>
      <p class="mute">${Rec ? "Gapirganingiz matnga aylanadi, xato yozilgan joyini tuzatib qo'ying." : "Bu brauzer ovozni yozib ololmaydi. Chrome'da oching yoki javobni o'zingiz yozing."}</p>
      <textarea rows="7" id="ans" aria-label="Javobingiz" placeholder="Javobingiz">${esc(answers[i])}</textarea></div>
      <div class="err"></div><div class="cta sp-nav"><button id="prev" ${i ? '' : 'hidden'}>← Oldingi</button><button class="primary" id="next">${i === qs.length - 1 ? 'Topshirish' : 'Keyingi savol'}</button></div>`;
    $('#ans').oninput = (e) => { answers[i] = e.target.value; save(); };
    $('#say').onclick = () => { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(qs[i].q); u.lang = 'en-GB'; speechSynthesis.speak(u); };
    if (Rec) $('#mic').onclick = (e) => {
      if (rec) { stop(); e.target.textContent = 'Davom etish'; return; }
      const base = answers[i], n = i;
      rec = new Rec(); rec.lang = 'en-US'; rec.continuous = true; rec.interimResults = true;
      rec.onresult = (ev) => { answers[n] = (base + ' ' + [...ev.results].map((r) => r[0].transcript).join(' ')).trim(); if (n === i && $('#ans')) $('#ans').value = answers[n]; save(); };
      rec.onerror = (ev) => { if ($('.err')) $('.err').textContent = ev.error === 'not-allowed' ? "Mikrofonga ruxsat berilmagan. Brauzer sozlamasidan ruxsat bering yoki javobni yozing." : ev.error === 'no-speech' ? "Ovozingiz eshitilmadi, qayta urinib ko'ring." : "Mikrofon ishlamadi. Javobni yozsangiz ham bo'ladi."; };
      rec.onend = () => { rec = null; if (n === i && $('#mic')) $('#mic').textContent = 'Davom etish'; };
      rec.start(); e.target.textContent = "To'xtatish";
    };
    $('#prev').onclick = () => { i--; draw(); };
    $('#next').onclick = async (e) => {
      if (i < qs.length - 1) { i++; return draw(); }
      const blank = answers.filter((x) => !x.trim()).length;
      if (blank === qs.length) return ($('.err').textContent = 'Hali birorta savolga javob bermadingiz.');
      if (!(await ask(blank ? `${blank} ta savol javobsiz. Topshirasizmi?` : 'Javoblarni topshirasizmi?', 'Topshirish'))) return;
      stop(); e.target.disabled = true;
      try { const r = await api(`quizzes/${t.id}/submit`, { answers, seconds: clock.spent() }); store.del(key); clock.clear(); await refreshMe(); location.hash = '#/result/' + r.id; }
      catch (x) { $('.err').textContent = x.message; e.target.disabled = false; }
    };
  };
  draw();
}

// ---------- Lug'at ----------
// test matnidan so'z saqlash (ht.js dan xabar keladi)
async function saveWord(msg, title, send) {
  try { await api('words', { word: String(msg.w || ''), ctx: String(msg.c || ''), src: title }); send({ t: 'worded', ok: true }); TG?.HapticFeedback?.impactOccurred('light'); } catch { send({ t: 'worded', ok: false }); }
}
const wdCtx = (w, blank) => { const c = esc(w.ctx || ''), i = c.toLowerCase().indexOf(esc(w.word).toLowerCase()), n = esc(w.word).length; return i < 0 ? c : `${c.slice(0, i)}${blank ? '<u></u>' : `<mark>${c.slice(i, i + n)}</mark>`}${c.slice(i + n)}`; };
const gtr = (w) => `https://translate.google.com/?sl=en&tl=uz&op=translate&text=${encodeURIComponent(w)}`;
async function wordsPage() {
  if (!me) return signin();
  let { words: list } = await api('words'), find = '';
  const ready = () => list.filter((w) => w.due <= Date.now() && w.meaning);
  const draw = () => {
    const due = ready().length, known = list.filter((w) => w.box >= 3).length, bare = list.filter((w) => !w.meaning).length;
    app.innerHTML = `<a class="link" href="#/practice/collocations">← Collocations</a><header class="phead"><div><h1>Mening lug'atim</h1><p>Reading matnida so'zni belgilab, "Lug'atga" tugmasini bosing. So'z shu yerga gapi bilan tushadi.</p></div></header>
    ${list.length ? `<div class="pgx"><div class="pgx-t"><b>${known}<small>/${list.length}</small></b><span>so'z yodlandi</span><div class="pgx-b"><i style="width:${Math.max(1, (known / list.length) * 100)}%"></i></div></div><button type="button" class="btn" id="wgo"${due ? '' : ' disabled'}>${due ? `Takrorlash: ${due} ta` : 'Bugunga yetadi'}</button></div>` : ''}
    ${bare ? `<p class="mute wd-h">${bare} ta so'zning tarjimasi yo'q. Tarjimasini yozsangiz, takrorlashda chiqadi.</p>` : ''}
    <form class="wd-f"><input name="word" aria-label="Yangi so'z" placeholder="Yangi so'z" maxlength="100" required><input name="meaning" aria-label="Tarjimasi" placeholder="Tarjimasi" maxlength="300"><button class="btn primary">Qo'shish</button></form><div class="err" role="alert"></div>
    ${list.length > 8 ? `<label class="psearch wd-s">${ic('search', 16)}<input id="wfind" placeholder="Lug'atdan qidirish" value="${esc(find)}"></label>` : ''}
    <div class="wd-l" id="wdl"></div>`;
    if (!list.length) $('#wdl').innerHTML = `<section class="wd-e"><div class="wd-d" aria-hidden="true" lang="en"><p>The sheets were <mark>polished</mark> until they were smooth.</p><span data-raw><i></i>Highlight</span><span>Lug'atga</span></div><h2>Hali so'z saqlamagansiz</h2><p>Istalgan Reading testini oching, notanish so'zni belgilang va "Lug'atga" tugmasini bosing.</p><a class="btn primary" href="#/practice/reading">Reading testini ochish</a></section>`;
    rows();
    if ($('#wgo')) $('#wgo').onclick = () => run();
    if ($('#wfind')) $('#wfind').oninput = (e) => { find = e.target.value; rows(); };
    $('.wd-f').onsubmit = async (e) => { e.preventDefault(); try { const d = Object.fromEntries(new FormData(e.target)), r = await api('words', d); if (r.had) return ($('.err').textContent = "Bu so'z lug'atingizda bor"); list = (await api('words')).words; draw(); $('.wd-f input').focus(); } catch (x) { $('.err').textContent = x.message; } };
  };
  const rows = () => {
    if (!list.length) return; const f = find.trim().toLowerCase(), L = list.filter((w) => !f || (w.word + ' ' + (w.meaning || '')).toLowerCase().includes(f));
    $('#wdl').innerHTML = L.map((w) => `<article class="wdc${w.meaning ? '' : ' bare'}" data-id="${w.id}"><div class="wd-w"><b lang="en" data-raw>${esc(w.word)}</b><span class="wd-x" role="img" aria-label="${w.box} / 5">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= w.box ? 'on' : ''}"></i>`).join('')}</span><button type="button" class="wd-del" data-del="${w.id}" aria-label="O'chirish">${ic('x', 16)}</button></div>
      ${w.ctx ? `<p lang="en" data-raw>${wdCtx(w)}</p>` : ''}
      <div class="wd-m"><input data-m="${w.id}" value="${esc(w.meaning || '')}" placeholder="Tarjimasini yozing" aria-label="Tarjimasi" maxlength="300">${w.meaning ? '' : `<a href="${gtr(w.word)}" target="_blank" rel="noopener">Google'da tarjimasi</a>`}</div></article>`).join('') || empty('search', "Bunday so'z yo'q", "Boshqa so'z yozib ko'ring.");
    $$('[data-m]').forEach((x) => { x.onchange = async () => { const w = list.find((y) => y.id === +x.dataset.m), v = x.value.trim(); try { await api('words/' + w.id, { meaning: v }); w.meaning = v; const c = x.closest('.wdc'); c.classList.toggle('bare', !v); c.classList.add('sv'); setTimeout(() => c.classList.remove('sv'), 900); const g = $('#wgo'), n = ready().length; if (g) { g.disabled = !n; g.textContent = n ? `Takrorlash: ${n} ta` : 'Bugunga yetadi'; } const h = $('.wd-h'), z = list.filter((y) => !y.meaning).length; if (h) h.textContent = z ? `${z} ta so'zning tarjimasi yo'q. Tarjimasini yozsangiz, takrorlashda chiqadi.` : ''; } catch (e) { $('.err').textContent = e.message; } }; x.onkeydown = (e) => { if (e.key === 'Enter') x.blur(); }; });
    $$('[data-del]').forEach((b) => (b.onclick = async () => { const w = list.find((y) => y.id === +b.dataset.del); if (!(await ask(`"${w.word}" lug'atdan o'chirilsinmi?`, "O'chirish"))) return; await api(`words/${w.id}/delete`, {}); list = list.filter((y) => y !== w); draw(); }));
  };
  const run = () => { // takrorlash: avval o'zi eslaydi, keyin javob
    const Q = ready().slice(0, 20); let i = 0, ok = 0;
    const show = () => {
      const w = Q[i]; if (!w) { cleanup?.(); cleanup = null; app.innerHTML = `<section class="panel mk-done"><h2>Takrorlash tugadi</h2><p>${Q.length} ta so'zdan ${ok} tasini bildingiz. Bilmaganlaringiz yana chiqadi.</p><div class="cta"><button class="btn primary" id="wback">Lug'atim</button><a class="btn" href="#/">Bosh sahifa</a></div></section>`; $('#wback').onclick = () => route(); return; }
      document.body.classList.add('in-exam'); cleanup = () => document.body.classList.remove('in-exam');
      app.innerHTML = `<div class="exam-top"><button type="button" class="btn" id="wx">←<span class="hide-m"> Chiqish</span></button><b>Lug'atim</b><span class="mute">${i + 1} / ${Q.length}</span></div><div class="mk-prog"><i style="width:${(i / Q.length) * 100}%"></i></div>
        <div class="wd-c"><h2 lang="en" data-raw>${esc(w.word)}</h2>${w.ctx ? `<p lang="en" data-raw>${wdCtx(w)}</p>` : ''}<div class="wd-a" hidden data-raw>${esc(w.meaning)}</div></div><div class="cta fbtns"><button class="primary wide" id="wopen">Tarjimasini ko'rish</button></div>`;
      $('#wx').onclick = () => route();
      $('#wopen').onclick = () => { $('.wd-a').hidden = false; $('.fbtns').innerHTML = `<button id="wno">${ic('x', 16)} Takrorlash kerak</button><button class="primary" id="wyes">${ic('check', 16)} Bilaman</button>`; const g = (k) => { if (k) ok++; api(`words/${w.id}/review`, { known: k }).catch(() => {}); i++; show(); }; $('#wno').onclick = () => g(false); $('#wyes').onclick = () => g(true); $('#wyes').focus(); };
      $('#wopen').focus();
    };
    show();
  };
  draw();
}

// ---------- Natijani ulashish: story o'lchamidagi rasm, telefonning o'zida chiziladi
async function drawCard(cv, a, pct, tkt, diff) {
  const c = cv.getContext('2d'), W = (cv.width = 1080), H = (cv.height = 1920), R = a.result, F = getComputedStyle(document.body).fontFamily, font = (w, s) => (c.font = `${w} ${s}px ${F}`);
  await Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 40px ${F}`, "Aa0o'").catch(() => {})));
  const img = await new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = '/icon.png'; });
  const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); }, glow = (x, y, r, col) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(36,16,63,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  c.fillStyle = '#24103f'; c.fillRect(0, 0, W, H); glow(960, 420, 820, '#6a2fb0'); glow(60, 1560, 720, '#5d2c98'); glow(880, 1840, 460, 'rgba(201,135,8,.55)');
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  if (img) { c.save(); rr(90, 130, 104, 104, 26); c.clip(); c.drawImage(img, 90, 130, 104, 104); c.restore(); }
  c.fillStyle = '#fff'; font(700, 46); c.fillText('Top Exams', 222, 200);
  const sk = tkt ? 'TKT' : SKILL_UZ[a.skill] || a.skill; font(600, 38); c.fillStyle = '#fdc741'; c.fillText(`${sk} natijasi`, 90, 400);
  font(700, 62); c.fillStyle = '#fff'; const ws = a.snapshot.title.split(' '), L = ['']; ws.forEach((w) => { const t = (L.at(-1) + ' ' + w).trim(); c.measureText(t).width > W - 180 && L.at(-1) ? L.push(w) : (L[L.length - 1] = t); });
  if (L.length > 2) { L.length = 2; L[1] += '…'; } L.forEach((t, i) => c.fillText(t, 90, 484 + i * 76));
  const y0 = 484 + (L.length - 1) * 76, big = tkt ? pct + '%' : Number(a.band).toFixed(1);
  font(700, big.length > 3 ? 226 : 300); c.fillStyle = '#fdc741'; c.fillText(big, 76, y0 + 330); const bw = c.measureText(big).width;
  font(600, 42); c.fillStyle = '#fff'; c.fillText(tkt ? "to'g'ri javoblar" : 'taxminiy band', 100 + bw, y0 + 250);
  font(400, 38); c.fillStyle = '#dccfec'; c.fillText(tkt ? `${R.correct} / ${R.total}` : `${R.total} tadan ${R.correct} tasi to'g'ri`, 100 + bw, y0 + 312);
  const top = y0 + 410, n = R.rows.length, k = n <= 15 ? 5 : n <= 30 ? 7 : n <= 50 ? 8 : 10, gap = n <= 15 ? 26 : n <= 50 ? 18 : 12, pad = n <= 50 ? 54 : 46, bx = (W - 180 - pad * 2 - gap * (k - 1)) / k, d = Math.min(bx, n <= 15 ? 128 : n <= 50 ? 92 : 60), rows = Math.ceil(n / k), step = (W - 180 - pad * 2 - d) / (k - 1);
  const ph = pad * 2 + rows * d + (rows - 1) * gap; rr(90, top, W - 180, ph, 48); c.fillStyle = 'rgba(255,255,255,.1)'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.2)'; c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle'; font(600, Math.round(d * .36));
  R.rows.forEach((r, i) => { const x = 90 + pad + (i % k) * step + d / 2, y = top + pad + Math.floor(i / k) * (d + gap) + d / 2; c.beginPath(); c.arc(x, y, d / 2 - (r.ok ? 0 : 2), 0, 7); if (r.ok) { c.fillStyle = '#fdc741'; c.fill(); c.fillStyle = '#20142f'; } else { c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.45)'; c.stroke(); c.fillStyle = '#dccfec'; } c.fillText(String(r.n), x, y + 2); });
  c.textBaseline = 'alphabetic'; c.textAlign = 'left'; let y = top + ph + (n > 50 ? 66 : 84);
  if (diff > 0) { font(600, 42); c.fillStyle = '#fff'; c.fillText(tkt ? `O'tgan safargidan ${diff}% yuqori` : `O'tgan safargidan ${diff} band yuqori`, 90, y); }
  rr(90, 1660, W - 180, 124, 62); c.fillStyle = '#fdc741'; c.fill(); c.textAlign = 'center'; c.fillStyle = '#20142f'; font(700, 46); c.fillText('topexams.uz', W / 2, 1738);
  font(400, 30); c.fillStyle = '#c9b8de'; c.fillText('Mashq testi natijasi, rasmiy IELTS natijasi emas'.replace('IELTS', tkt ? 'TKT' : 'IELTS'), W / 2, 1836);
}
async function shareResult(a, pct, tkt, diff) {
  const d = document.createElement('div'), back = document.activeElement, name = `top-exams-${tkt ? pct : a.band}.png`; d.className = 'shx';
  d.innerHTML = `<div class="shx-b" role="dialog" aria-modal="true" aria-label="Natijani ulashish"><canvas width="1080" height="1920" role="img" aria-label="Natija rasmi"></canvas><div><h2>Natijani ulashish</h2><p>Rasm story o'lchamida. Instagram va Telegram'ga to'g'ri keladi.</p><div class="shx-c"><button type="button" class="btn primary" data-s hidden>${ic('send', 18)}Ulashish</button><button type="button" class="btn" data-t>${ic('send', 18)}Botimga yuborish</button><button type="button" class="btn" data-d>${ic('download', 18)}Yuklab olish</button><button type="button" class="btn" data-x>Yopish</button></div><p class="shx-m" role="status"></p></div></div>`;
  document.body.append(d); const cv = d.querySelector('canvas'), q = (s) => d.querySelector(s), msg = (t) => (q('.shx-m').textContent = t);
  const close = () => { d.remove(); removeEventListener('keydown', key); removeEventListener('hashchange', close); back?.focus?.(); }, key = (e) => e.key === 'Escape' && close(); addEventListener('keydown', key); addEventListener('hashchange', close);
  d.onclick = (e) => { if (e.target === d) close(); }; q('[data-x]').onclick = close;
  await drawCard(cv, a, pct, tkt, diff); const blob = await new Promise((r) => cv.toBlob(r, 'image/png')), file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) { const s = q('[data-s]'); s.hidden = false; q('[data-t]').classList.remove('primary'); s.onclick = () => navigator.share({ files: [file], text: 'topexams.uz' }).catch(() => {}); s.focus(); } else { q('[data-d]').classList.add('primary'); q('[data-d]').focus(); }
  q('[data-d]').onclick = () => { const l = document.createElement('a'); l.href = URL.createObjectURL(blob); l.download = name; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 9e3); msg('Rasm yuklandi.'); };
  q('[data-t]').onclick = async (e) => { const b = e.currentTarget; b.disabled = true; msg('Yuborilyapti…'); try { const r = await fetch(`/api/attempts/${a.id}/card`, { method: 'POST', headers: { 'Content-Type': 'image/png' }, body: blob }), j = await r.json(); if (!r.ok) throw new Error(j.error); msg("Rasm botga keldi. U yerdan do'stlaringizga yuborsangiz bo'ladi."); } catch (x) { msg(x.message); b.disabled = false; } };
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
    $('#out').innerHTML = `<div class="panel">${days > 0 ? `<b>Imtihongacha ${days} kun.</b> ` : ''}Eng ko'p xato qilayotgan savolingiz: <b>${weak[0]}</b>.
      ${['Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'].map((n, i) => `<div class="fix"><b>${n}</b><br>${task[order[i]]}, 15 daqiqa lug'at</div>`).join('')}<div class="fix"><b>Yakshanba</b><br>Dam olish yoki to'liq mock</div></div>`;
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
    ${list.filter((p) => !p.mine).map((p) => `<div class="panel row"><span><b>${esc(p.username)}</b>, ${esc(p.level)}<br><span class="mute">${esc(p.note)}</span></span><a class="btn" target="_blank" rel="noopener" href="https://t.me/${esc(p.telegram)}">Yozish</a></div>`).join('') || '<p class="mute">Hozircha boshqa e\'lon yo\'q.</p>'}`;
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


document.querySelectorAll('[data-ic]').forEach((e) => e.insertAdjacentHTML('afterbegin', ic(e.dataset.ic)));

// ---------- TKT'ga ro'yxatdan o'tish ----------
const TKT_REG = { web: 'https://edu-action.uk/?pr=Reg_TKT', tg: 'https://t.me/tktregbot?start=pr=Reg_TKT' };
// ro'yxatdan o'tish yo'llari uchun rasmlar: taqvim, Telegram, suhbat
const RG_ART = {
  wait: `<svg class="yqx-i" viewBox="0 0 96 96" aria-hidden="true"><rect x="14" y="10" width="52" height="74" rx="10" fill="#fff" stroke="#d9cdea" stroke-width="2"/><rect x="23" y="20" width="22" height="9" rx="4.500" fill="#fdc741"/><path d="M24 41H56M24 52H44M24 63H40" stroke="#d9cdea" stroke-width="5" stroke-linecap="round"/><circle cx="66" cy="66" r="21" fill="#552583"/><circle cx="66" cy="66" r="15" fill="#fff"/><path d="M66 66V57" stroke="#552583" stroke-width="4" stroke-linecap="round"/><path class="yqx-t" d="M66 66H74" stroke="#f2ac17" stroke-width="4" stroke-linecap="round"/></svg>`,
  web: `<svg class="yqx-i" viewBox="0 0 96 96" aria-hidden="true"><rect x="12" y="18" width="66" height="64" rx="13" fill="#20142f" opacity=".16" transform="translate(4 5)"/><rect x="12" y="18" width="66" height="64" rx="13" fill="#fff"/><path d="M12 31a13 13 0 0 1 13-13H65a13 13 0 0 1 13 13V37H12Z" fill="#552583"/><path d="M29 11V25M61 11V25" stroke="#20142f" stroke-width="6" stroke-linecap="round"/><g fill="#d9cdea"><rect x="22" y="46" width="11" height="10" rx="3"/><rect x="39" y="46" width="11" height="10" rx="3"/><rect x="56" y="46" width="11" height="10" rx="3"/><rect x="22" y="62" width="11" height="10" rx="3"/><rect x="39" y="62" width="11" height="10" rx="3"/></g><g class="yqx-p"><circle cx="70" cy="70" r="17" fill="#17805f"/><path d="M62 70l6 6 11-12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`,
  bot: `<svg class="yqx-i" viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="38" fill="#2a9fd8"/><path d="M14 64A38 38 0 0 0 84 62L60 40Z" fill="#1c84b8" opacity=".5"/><g class="yqx-f"><path d="M72 27 22 46c-3 1-3 4 0 5l12 4 5 15c1 3 4 3 6 1l7-7 13 9c2 2 5 1 6 2L77 31c1-3-2-5-5-4Z" fill="#fff"/><path d="M34 55 64 36 42 59 39 70Z" fill="#bfe3f5"/></g></svg>`,
  adm: `<svg class="yqx-i" viewBox="0 0 96 96" aria-hidden="true"><path d="M20 14H62A12 12 0 0 1 74 26V46A12 12 0 0 1 62 58H36L22 70V58H20A12 12 0 0 1 8 46V26A12 12 0 0 1 20 14Z" fill="#552583"/><path d="M22 29H59M22 41H46" stroke="#fff" stroke-width="5.500" stroke-linecap="round"/><g class="yqx-p"><path d="M48 46H78A10 10 0 0 1 88 56V70A10 10 0 0 1 78 80H77V90L65 80H48A10 10 0 0 1 38 70V56A10 10 0 0 1 48 46Z" fill="#fdc741"/><g class="yqx-d" fill="#20142f"><circle cx="52" cy="63" r="3.800"/><circle cx="63" cy="63" r="3.800"/><circle cx="74" cy="63" r="3.800"/></g></g></svg>`,
  doc: `<svg class="yqx-i" viewBox="0 0 96 96" aria-hidden="true"><rect x="18" y="10" width="52" height="74" rx="10" fill="#20142f" opacity=".14" transform="translate(4 4)"/><rect x="18" y="10" width="52" height="74" rx="10" fill="#fff" stroke="#d9cdea" stroke-width="2"/><rect x="27" y="20" width="22" height="9" rx="4.500" fill="#fdc741"/><path d="M28 41H60M28 52H60M28 63H46" stroke="#d9cdea" stroke-width="5" stroke-linecap="round"/><g class="yqx-p"><circle cx="68" cy="70" r="18" fill="#552583"/><path d="M68 79V62M60.500 69 68 61.500 75.500 69" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`,
};
async function tktRegPage() {
  tkEv('reg');
  const D = await tktData(), all = D.tests.length > 1 ? D.tests.length - 1 : 93, open = !!me?.tkt && !asStudent(), shut = D.shut || D.tests.filter((t) => t.gate).length;
  app.innerHTML = `<section class="mx tk tkrg">${sceneBg(6)}<div><h1>${open ? 'Hamma TKT testi sizga ochiq' : "TKT'ga biz orqali ro'yxatdan o'ting, hamma test ochiladi"}</h1>
      <p>${open ? "TKT'ga ro'yxatdan o'tish uchun sayt yoki botdan foydalaning." : `Har modulda ${D.free} ta test hozir ham ochiq. Qolgan ${shut} tasi TKT'ga biz yoki bizning havolamiz orqali ro'yxatdan o'tganlarga bepul.`}</p>
      ${open ? `<div class="px-c"><a class="btn" href="#/tkt">Testlarga o'tish${ic('arrow', 18)}</a></div>` : `<ol class="tkrg-s"><li>TKT'ga ro'yxatdan o'ting</li><li>Tasdiqni skrinshot qilib yuboring</li><li>${all} ta testni ochib beramiz</li></ol>`}</div></section>
    <div id="tkdt"></div><section class="yqx${open ? ' one' : ''}"><div class="yqx-s"><i>1</i><h2>TKT'ga ro'yxatdan o'ting</h2><p>O'zingizga qulay yo'lni tanlang, uchalasi ham hisobga olinadi.</p>
      <div class="yqx-w">
        <a class="yqx-c m" href="${TKT_REG.web}" target="_blank" rel="noopener">${RG_ART.web}<span><b>Sayt orqali</b><small>Imtihon sanasi va markazni o'zingiz tanlaysiz</small></span><em>Saytni ochish${ic('arrow', 18)}</em></a>
        <a class="yqx-c b" id="tktbot" href="${TKT_REG.tg}" target="_blank" rel="noopener">${RG_ART.bot}<span><b>Telegram bot orqali</b><small>Botning bir nechta savoliga javob berasiz</small></span><em>${ic('arrow', 18)}</em></a>
        <a class="yqx-c a" id="tktadm" href="${CONTACT}" target="_blank" rel="noopener">${RG_ART.adm}<span><b>Admin yordamida</b><small>@murojaat_u ga yozing, o'zimiz ro'yxatdan o'tkazib qo'yamiz</small></span><em>${ic('arrow', 18)}</em></a>
      </div></div>${open ? '' : `<div class="yqx-s" id="tkclaim"></div><div class="yqx-s end"><i>${ic('check', 20)}</i><h2>Hamma test ochiladi</h2><p>Tasdiqni tekshirib, ${all} ta testni hisobingizda ochamiz.</p></div>`}</section>`;
  const tg = window.Telegram?.WebApp;
  if (tg?.openTelegramLink) { $('#tktbot').onclick = (e) => { e.preventDefault(); tg.openTelegramLink(TKT_REG.tg); }; $('#tktadm').onclick = (e) => { e.preventDefault(); tg.openTelegramLink(CONTACT); }; }
  tkDates($('#tkdt'), 1); if (!open) tktClaim();
}
async function tktClaim() {
  const box = $('#tkclaim'), b = await api('tkt/claim').catch(() => null); if (!b || !box?.isConnected) return;
  const st = b.mine?.status; let body;
  if (!me) body = `<div class="yqx-l">${RG_ART.doc}<div><b>Tasdiq xati yoki xabarini skrinshot qilasiz</b><small>Yuklash uchun avval saytga kiring. Testlar shu hisobingizda ochiladi.</small></div></div><a class="btn yqx-b" href="#/signin">Saytga kirish${ic('arrow', 18)}</a>`;
  else if (st === 'pending') body = `<div class="yqx-l">${RG_ART.wait}<div><b>Skrinshotingiz keldi, tekshiryapmiz</b><small>Javobi shu yerda chiqadi, Telegram orqali kirgan bo'lsangiz, botdan ham xabar keladi.</small></div></div>`;
  else body = `${st === 'rejected' ? `<p class="yqx-no">${ic('x', 20)}<span>Oldingi rasm to'g'ri kelmadi${b.mine.note ? ': ' + esc(b.mine.note) : ''}. Tasdiqni qaytadan yuboring.</span></p>` : ''}
    <label class="yqx-u"><input type="file" id="tkf" accept="image/png,image/jpeg,image/webp,application/pdf"><span class="yqx-e">${RG_ART.doc}<b>Skrinshotni tanlang</b><small>Ro'yxatdan o'tganingizdan keyin kelgan tasdiq xati yoki xabari</small></span><span class="yqx-h" hidden><span id="tkpv"></span><span><b id="tkn"></b><small id="tkz"></small><em>Almashtirish</em></span></span></label>
    <ul class="yqx-k"><li>${ic('check', 16)}Ismingiz ko'rinsin</li><li>${ic('check', 16)}Imtihon sanasi ko'rinsin</li><li>${ic('check', 16)}PNG, JPG yoki PDF</li></ul>
    <button type="button" class="btn yqx-b" id="tks" disabled>Yuborish${ic('send', 18)}</button><div class="err" role="alert"></div>`;
  box.innerHTML = `<i>2</i><h2>Tasdiqni yuboring</h2><div class="panel">${body}</div>`;
  const f = $('#tkf'); if (!f) return; const err = (t) => (box.querySelector('.err').textContent = t), go = $('#tks');
  f.onchange = () => { err(''); const x = f.files[0], lb = f.parentElement; lb.classList.toggle('has', !!x); lb.querySelector('.yqx-e').hidden = !!x; lb.querySelector('.yqx-h').hidden = !x; go.disabled = !x; if (!x) return;
    $('#tkn').textContent = x.name; $('#tkz').textContent = x.size > 1e6 ? (x.size / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(x.size / 1e3)) + ' KB'; const pv = $('#tkpv'); pv.innerHTML = '';
    if (x.type.startsWith('image/')) { const im = new Image(), r = new FileReader(); im.alt = ''; r.onload = () => { im.src = r.result; }; r.readAsDataURL(x); im.onerror = () => { pv.innerHTML = RG_ART.doc; }; pv.append(im); } else pv.innerHTML = RG_ART.doc; };
  go.onclick = async () => {
    const x = f.files[0]; if (!x) return err('Avval skrinshotni tanlang'); if (x.size > 8e6) return err('Fayl 8 MB dan katta. Kichikroq skrinshot yuboring.'); go.disabled = true; go.textContent = 'Yuborilmoqda…'; err('');
    const r = await fetch('/api/payments?plan=tkt&ext=' + encodeURIComponent(x.name.split('.').pop()), { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: x }).catch(() => null);
    if (!r?.ok) { err((await r?.json().catch(() => ({})))?.error || "Yuborilmadi. Internetni tekshirib, yana bir urinib ko'ring."); go.disabled = false; go.innerHTML = `Yuborish${ic('send', 18)}`; return; }
    await tktClaim(); confetti($('#tkclaim .panel'), 50, 60);
  };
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

const CITY_UZ = { Tashkent: 'Toshkent', Samarkand: 'Samarqand', Namangan: 'Namangan', Fergana: "Farg'ona", Urgench: 'Urganch', Andijan: 'Andijon', Bukhara: 'Buxoro', Jizzakh: 'Jizzax', Navoi: 'Navoiy', Termez: 'Termiz', Nukus: 'Nukus', Karshi: 'Qarshi' };
const SLOT_ART = { '': ['M12 5v14M5 12h14'], morning: ['M3 19h18', 'M7 19a5 5 0 0 1 10 0', 'M12 10V6M5.500 12.500 4 11M18.500 12.500 20 11'], afternoon: ['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8', 'M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600 19 19M19 5l-1.400 1.400M6.400 17.600 5 19'], evening: ['M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9'] };
SLOT_ART[''] = ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18', 'M12 7v5l3 2'];
const art = (ps, box, s) => `<svg class="art" width="${s}" height="${s}" viewBox="0 0 ${box} ${box}" fill="none" stroke="currentColor" stroke-width="${box === 48 ? 2.4 : 2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ps.map((d, i) => `<path pathLength="1" style="--i:${i}" d="${d}"/>`).join('')}</svg>`;

async function examPage(prov = 'idp') {
  const { dates, updated } = await api('dates');
  const bc = prov === 'bc'; let city = store.get('exam:city') || 'Tashkent', slot = '', shift = 0, picked = '';
  app.innerHTML = `${bc ? pHero('', "British Council'da IELTS", "Ro'yxatdan o'tish British Council'ning rasmiy saytida bo'ladi") : pHero('', "IDP'da IELTS'ga ro'yxatdan o'tish", "Shahar va kunni tanlang, qolganini IDP saytida to'ldirasiz")}
    ${provRow(bc ? 'idp' : 'bc')}${bonusTop(prov)}
    <div class="rg"><div class="rg-l">
      <h2>Shahar</h2>
      <div class="rg-c">${CITIES.map((c) => `<button type="button" data-city="${c}">${ic('check', 16)}<span>${CITY_UZ[c]}</span></button>`).join('')}</div>
      <h2>Vaqt</h2>
      <div class="rg-s">${[['', 'Farqi yo\'q'], ...Object.entries(SLOT_NAME)].map(([k, n]) => `<button type="button" data-slot="${k}">${art(SLOT_ART[k], 24, 24)}<span>${n}</span></button>`).join('')}</div>
      <h2>Kun</h2>
      <div class="panel rg-k"><div class="row"><button id="prev" aria-label="Oldingi">←</button><b id="range"></b><button id="next" aria-label="Keyingi">→</button></div><div class="cals" id="cals"></div><p class="mute" id="none"></p></div>
      <p class="mute small">${updated ? 'Sanalar yangilangan: ' + new Date(updated).toLocaleDateString('ru-RU') + '. ' : ''}Joy bor-yo'qligi ro'yxatdan o'tayotganda ko'rinadi.</p>
    </div><section class="tk" id="day" aria-live="polite"></section></div><section class="bn-claim" id="claim"></section>${bc ? '' : helpBlock()}`;
  bonusClaim(prov); helpLive(); giftLive(); if ($('.bn-more')) $('.bn-more').onclick = (e) => { e.preventDefault(); $('.hj').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const any = dates.some((d) => d.provider === prov && d.day >= ymd(new Date()));
  if (!any) { // sanalar kiritilmagan: bo'sh kalendar o'rniga rasmiy saytga yo'l
    $('.rg').outerHTML = `<section class="rg-n"><img src="${LOGO[prov]}" alt="${PROVIDERS[prov].name}"><div><h2>Shahar va kunni rasmiy saytda tanlaysiz</h2><p>Shu tugma orqali o'tsangiz, 3 oylik Premium sizniki.</p></div><a class="btn primary" id="tkgo" href="${PROVIDERS[prov].url}" target="_blank" rel="noopener">Ro'yxatdan o'tish${ic('arrow', 18)}</a></section>`;
    $('#tkgo').onclick = () => setTimeout(() => $('#claim')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 400); return;
  }
  const set = (box, h) => { if (box && box.innerHTML !== h) { box.innerHTML = h; box.classList.remove('new'); void box.offsetWidth; box.classList.add('new'); } };
  $('#day').innerHTML = `<div class="tk-t"><img id="tkl" alt=""><small>Tanlaganingiz</small></div><div class="tk-b"><div><small>Shahar</small><b id="tkc"></b></div><div><small>Kun</small><b id="tkd"></b></div><div><small>Vaqt</small><b id="tks"></b></div><p class="tk-g">+ 3 oylik Premium sovg'a</p><span class="tk-st" aria-hidden="true"><b>3 oy</b>Premium</span><a class="btn primary" id="tkgo" target="_blank" rel="noopener"></a></div>`;
  $('#tkgo').addEventListener('click', () => setTimeout(() => $('#claim')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 400)); // qaytganida tasdiq yuklash joyi ko'rinib turadi
  const draw = () => {
    const mark = (sel, k, v) => $$(sel).forEach((b) => { b.classList.toggle('on', b.dataset[k] === v); b.setAttribute('aria-pressed', b.dataset[k] === v); });
    mark('[data-slot]', 'slot', slot); mark('[data-city]', 'city', city);
    const has = new Set(dates.filter((d) => d.provider === prov && d.day >= ymd(new Date())).map((d) => d.city));
    $$('[data-city]').forEach((b) => b.classList.toggle('no', has.size > 0 && !has.has(b.dataset.city)));
    const open = {};
    dates.filter((d) => d.provider === prov && d.city === city).forEach((d) => {
      const s = d.slots.split(',').filter((x) => !slot || x === slot);
      if (s.length) open[d.day] = s;
    });
    const now = new Date(), today = ymd(now);
    const months = [0, 1].map((i) => new Date(now.getFullYear(), now.getMonth() + shift + i, 1));
    $('#range').textContent = months.map((m) => `${tr(MONTHS[m.getMonth()])} ${m.getFullYear()}`).join(' – ');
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
    const p = PROVIDERS[prov], good = picked && open[picked], n = Object.keys(open).length;
    $('#none').innerHTML = n ? (good ? '' : 'Rangli kunlardan birini tanlang.') : has.size ? `${CITY_UZ[city]}da hozircha sana yo'q. Boshqa shaharni ko'ring.` : `${p.name} sanalari uning o'z saytida turadi.`;
    $('.rg-k').classList.toggle('nod', !n);
    if ($('#tkl').getAttribute('src') !== LOGO[prov]) $('#tkl').src = LOGO[prov];
    set($('#tkc'), CITY_UZ[city]); set($('#tkd'), good ? `${+picked.slice(8)}-${MONTHS[+picked.slice(5, 7) - 1].toLowerCase()}` : '<i>tanlanmagan</i>');
    set($('#tks'), slot ? SLOT_NAME[slot] : good ? open[picked].map((x) => SLOT_NAME[x]).join(', ') : '<i>farqi yo\'q</i>');
    $('#tkgo').href = p.url; $('#tkgo').textContent = "Ro'yxatdan o'tish"; $('.tk').classList.toggle('full', !!good);
  };
  $$('[data-slot]').forEach((b) => (b.onclick = () => { slot = b.dataset.slot; picked = ''; draw(); }));
  $$('[data-city]').forEach((b) => (b.onclick = () => { city = b.dataset.city; store.set('exam:city', city); picked = ''; draw(); }));
  $('#prev').onclick = () => { shift = Math.max(0, shift - 1); draw(); };
  $('#next').onclick = () => { shift = Math.min(10, shift + 1); draw(); };
  draw();
}


// ---------- Tezkor qidiruv: Ctrl+K yoki qidiruv belgisi
const QS_PAGES = [['home', 'Bosh sahifa', '#/'], ['practice', 'Mashq', '#/practice'], ['listening', 'Listening testlar', '#/practice/listening'], ['reading', 'Reading passage', '#/practice/reading'], ['target', 'Mock exam', '#/mock'], ['notebook', 'Xatolar daftari', '#/mistakes'], ['plan', 'Haftalik reja', '#/plan'], ['trophy', 'Reyting', '#/leaderboard'], ['progress', 'Natijalarim', '#/progress'],
  ['idp', "IDP'da IELTS'ga ro'yxatdan o'tish", '#/idp'], ['idp', "British Council'da IELTS", '#/bc'], ['words', 'Collocations', '#/practice/collocations'], ['notebook', "Mening lug'atim", '#/words'], ['writing', 'Typing trener', '#/typing'], ['premium', 'Premium obuna', '#/practice/premium'], ['tkt', 'TKT testlari', '#/tkt'], ['target', 'TKT mavzu mashqi', '#/tkt/mashq'], ['words', 'TKT atamalari', '#/tkt/terms'], ['user', 'Profilim', '#/profile']];
let qsData = null;
async function quickSearch() {
  if ($('.qs') || document.body.classList.contains('in-exam') || $('.hx')) return;
  const back = document.activeElement, d = document.createElement('div'); d.className = 'qs';
  d.innerHTML = `<div class="qs-b" role="dialog" aria-modal="true" aria-label="Qidirish"><label>${ic('search', 20)}<input type="search" placeholder="Test yoki bo'lim nomini yozing" autocomplete="off" enterkeyhint="go"><button type="button" aria-label="Yopish">${ic('x', 18)}</button></label><div class="qs-l" role="listbox"></div></div>`;
  document.body.append(d); const inp = d.querySelector('input'), box = d.querySelector('.qs-l'); let rows = [], at = 0;
  const close = () => { d.remove(); document.removeEventListener('keydown', keys, true); removeEventListener('hashchange', close); back?.focus?.(); };
  const nrm = (s) => tr(String(s)).toLowerCase() + ' ' + String(s).toLowerCase().replace(/[‘’ʻ`]/g, "'");
  const draw = () => {
    const q = inp.value.trim().toLowerCase().split(/\s+/).filter(Boolean), hit = (s) => q.every((w) => nrm(s).includes(w));
    const pages = QS_PAGES.filter((p) => hit(p[1])).map(([i, t, h]) => ({ i, t, h, s: '' })), tests = q.length && qsData ? qsData.filter((x) => hit(x.t + ' ' + x.s)) : [];
    const rank = (r) => { const w = nrm(r.t).split(/[^\p{L}\p{N}']+/u); return q.filter((x) => !w.includes(x)).length; }; // to'liq mos so'z oldin
    rows = q.length ? [...pages, ...tests].map((r, n) => [rank(r), n, r]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((r) => r[2]).slice(0, 30) : pages.slice(0, 9); at = 0;
    box.innerHTML = rows.map((r, k) => `<a href="${r.h}" role="option" data-at="${k}"${k ? '' : ' class="on"'}>${ib(r.i)}<span><b${r.lk ? ' class="bl"' : ''}>${esc(r.t)}</b>${r.s ? `<small>${r.s}</small>` : ''}</span>${r.lk ? `<em class="qs-p">${ic('lock', 13)}Premium</em>` : ''}${ic('arrow', 16)}</a>`).join('') || `<p class="mute">Hech narsa topilmadi. Boshqa so'z yozib ko'ring.</p>`;
  };
  const move = (k) => { if (!rows.length) return; at = (at + k + rows.length) % rows.length; box.querySelectorAll('a').forEach((x, n) => x.classList.toggle('on', n === at)); box.querySelector('.on')?.scrollIntoView({ block: 'nearest' }); };
  function keys(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'ArrowDown') { e.preventDefault(); move(1); } else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); } else if (e.key === 'Enter' && rows[at]) { e.preventDefault(); const h = rows[at].h; close(); location.hash = h; } }
  document.addEventListener('keydown', keys, true); addEventListener('hashchange', close);
  d.onclick = (e) => { if (e.target === d || e.target.closest('label button') || e.target.closest('a')) setTimeout(close, 0); };
  inp.oninput = draw; draw(); inp.focus();
  if (!qsData) { // testlar va mocklar bir marta yuklanadi
    const [t, mk] = await Promise.all([api('quizzes').catch(() => []), api('mocks').catch(() => ({ sets: [] }))]);
    qsData = [...t.filter((x) => x.skill !== 'reading' || x.parts.length < FULL.reading).map((x) => ({ i: x.skill, t: x.title, s: `${SKILL_UZ[x.skill] || 'TKT'}, ${x.count} savol`, h: x.locked ? (x.skill === 'tkt' ? '#/tkt-reg' : '#/practice/premium') : !me ? '#/signin' : '#/quiz/' + x.id, lk: x.locked || (asStudent() && !!x.premium) })), ...mk.sets.map((x) => ({ i: 'target', t: x.title, s: 'Listening + Reading', h: '#/mock' }))];
    if (d.isConnected && inp.value.trim()) draw();
  }
}
{ const b = document.getElementById('qs'); if (b) { b.innerHTML = ic('search', 18); b.onclick = quickSearch; }
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); quickSearch(); } }); }

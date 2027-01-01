// har bir sahifa o'z konteyneriga chiziladi: eski (sekin) sahifa yangisining ustiga yozolmaydi
const root = document.getElementById('app');
let app = root;
let me = null, cleanup = null;
const SECTIONS = [
  ['cd-tests', '💻', 'CD IELTS Tests'], ['collocations', '🔤', 'Collocations with Uzbek Translations'],
  ['books', '📚', 'TBV Publishing Books'], ['writing-questions', '✍️', 'Writing Practice Questions'], ['shadowing', '🎙', 'Shadowing'],
  ['articles', '📰', 'Article Challenge'], ['listening', '🎧', 'Listening Stop-Repeat-Write: 27-Day Challenge'], ['bonus', '🎁', 'Bonus'],
];
const linkify = (s) => esc(s).replace(/https?:\/\/[^\s<]+/g, (u) => `<a href="${u}" target="_blank" rel="noopener"><u>${u}</u></a>`);
const filters = { q: '', part: 0, type: '', real: false, sort: 'old' };

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, el = app) => el.querySelector(s);
const $$ = (s, el = app) => [...el.querySelectorAll(s)];
const words = (s) => (s.trim().match(/[A-Za-z0-9’'\-.,%]*[A-Za-z0-9][A-Za-z0-9’'\-.,%]*/g) || []).length;
// Chala testlar serverga ham yoziladi (har 6 soniyada to'planib), boshqa qurilmada kirsa ham joyida turadi
const drafts = {
  dirty: new Map(), who: null,
  mine: (k) => me && k.includes(`:${me.username}:`),
  mark(k, v) { if (!this.mine(k)) return; const at = Date.now(); this.dirty.set(k, { k, v, at }); try { const s = JSON.parse(localStorage.getItem('draft-at') || '{}'); s[k] = at; localStorage.setItem('draft-at', JSON.stringify(s)); } catch {} },
  flush(keep) {
    if (!me || !this.dirty.size) return; const items = [...this.dirty.values()].slice(0, 60); items.forEach((x) => this.dirty.delete(x.k));
    fetch('/api/drafts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items }), keepalive: !!keep })
      .then((r) => { if (!r.ok && r.status >= 500) throw 0; }).catch(() => items.forEach((x) => { if (!this.dirty.has(x.k)) this.dirty.set(x.k, x); }));
  },
  async pull() { // serverdagi yangiroq bo'lsa, qurilmadagini almashtiradi
    if (!me || this.who === me.username) return; this.who = me.username;
    try {
      const list = await api('drafts'), s = JSON.parse(localStorage.getItem('draft-at') || '{}');
      list.forEach(({ k, v, at }) => { if (at <= (s[k] || 0) || !this.mine(k)) return; v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); s[k] = at; });
      localStorage.setItem('draft-at', JSON.stringify(s));
    } catch {}
  },
};
setInterval(() => drafts.flush(), 6000);
document.addEventListener('visibilitychange', () => { if (document.hidden) drafts.flush(true); }); addEventListener('pagehide', () => drafts.flush(true));
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} drafts.mark(k, v); },
  del(k) { try { localStorage.removeItem(k); } catch {} drafts.mark(k, null); },
};

// Chiroyli tasdiqlash oynasi (brauzer confirm() o'rniga)
function ask(text, ok = 'Ha', cancel = 'Bekor qilish', careful = false) { // careful: Enter bosilsa, tasdiqlanib ketmaydi (yozayotgan paytda chiqadigan oyna)
  return new Promise((resolve) => {
    const d = document.createElement('div');
    d.className = 'modal-bg';
    d.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><p>${esc(text)}</p><div class="cta"><button class="m-no">${esc(cancel)}</button><button class="primary m-ok">${esc(ok)}</button></div></div>`;
    const done = (v) => { d.classList.add('out'); setTimeout(() => d.remove(), 150); removeEventListener('keydown', key); resolve(v); };
    const key = (e) => { if (e.key === 'Escape') done(false); if (e.key === 'Enter' && !careful) done(true); };
    d.onclick = (e) => { if (e.target === d) done(false); };
    d.querySelector('.m-no').onclick = () => done(false);
    d.querySelector('.m-ok').onclick = () => { TG?.HapticFeedback?.impactOccurred('light'); done(true); };
    addEventListener('keydown', key);
    document.body.append(d);
    d.querySelector(careful ? '.m-no' : '.m-ok').focus();
  });
}
// Telegram Mini App
const TG = window.Telegram?.WebApp?.initData ? window.Telegram.WebApp : null;
function tgMain(text, fn) {
  if (!TG?.MainButton) return () => {};
  const h = () => fn();
  TG.MainButton.setText(text); TG.MainButton.onClick(h); TG.MainButton.show();
  document.documentElement.classList.add('tg-main');
  return () => { TG.MainButton.offClick(h); TG.MainButton.hide(); document.documentElement.classList.remove('tg-main'); };
}
if (TG) {
  TG.BackButton?.onClick(() => (history.length > 1 ? history.back() : (location.hash = '#/')));
  document.addEventListener('change', (e) => { if (e.target.matches?.('input[type=radio], input[type=checkbox]')) TG.HapticFeedback?.selectionChanged(); });
}
// Test oynasi: shrift o'lchami va kontrast
function examTools() {
  return `<span class="etools"><button type="button" data-fs="-1" title="Shriftni kichraytirish">A−</button><button type="button" data-fs="1" title="Shriftni kattalashtirish">A+</button><button type="button" id="hc" title="Yuqori kontrast" aria-label="Yuqori kontrast">${ic('contrast', 15)}</button></span>`;
}
function bindExamTools() {
  const set = (v) => { v = Math.min(24, Math.max(13, v)); store.set('efs', v); document.body.style.setProperty('--efs', v + 'px'); };
  set(store.get('efs') || 16);
  document.body.classList.toggle('hc', !!store.get('hc'));
  $$('[data-fs]').forEach((b) => (b.onclick = () => set((store.get('efs') || 16) + 2 * b.dataset.fs)));
  const hc = $('#hc'); if (hc) hc.onclick = () => { const v = !store.get('hc'); store.set('hc', v); document.body.classList.toggle('hc', v); };
  return () => { document.body.classList.remove('hc'); document.body.style.removeProperty('--efs'); };
}

async function api(url, body) {
  const opt = body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
  let r;
  for (let k = 0; !r; k++) { // o'qish so'rovi qisqa uzilishda o'zi qayta uriniladi (yozish so'rovi emas: ikki marta saqlanib qolmasin)
    try { r = await fetch('/api/' + url, opt); if (body === undefined && [502, 503, 504, 522, 524].includes(r.status) && k < 3) r = null; } catch { if (body !== undefined || k >= 3) throw Object.assign(new Error("Internet uzildi. Yozganlaringiz yo'qolmadi."), { net: true }); }
    if (!r) await new Promise((ok) => setTimeout(ok, 500 * 2 ** k));
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || "Xatolik chiqdi, qayta urinib ko'ring"), { channel: j.channel });
  return j;
}

async function refreshMe() {
  const r = await api('me');
  me = r.user; window.BOT = r.bot; window.GOOGLE = r.google; await drafts.pull(); window.AI = r.ai; window.COUNTS = r.counts || {}; if (r.plans?.length) window.PLANS = r.plans;
  document.body.classList.toggle('guest', !me); syncTrack();
  const pl = document.getElementById('premLink'); if (pl) pl.lastChild.textContent = ' Premium';
  // bo'sh material bo'limlari menyuda "Tez orada" bo'lib turadi (admin uchun emas)
  document.querySelectorAll('aside [data-sec]').forEach((a) => { const soon = !me?.admin && !r.counts?.[a.dataset.sec]; a.classList.toggle('soon', soon); a.title = soon ? "Tez orada qo'shiladi" : ''; });
  document.getElementById('adminLink').hidden = !me?.admin;
  const box = document.getElementById('account');
  box.innerHTML = me
    ? `<a class="who" href="#/profile" title="Profilim" style="text-decoration:none;color:inherit"><b>${esc(me.username)}</b>${me.premium ? '<span class="badge gold">Premium</span>' : ''}${me.streak ? `<span class="badge fire" title="Kunlik streak">${me.streak} kun</span>` : ''}</a>${me.admin ? '<a class="link admin-m" href="#/admin">Admin</a>' : ''}<button class="link">Chiqish</button>`
    : `<a class="btn primary" href="#/signin">Kirish</a>`;
  const out = box.querySelector('button.link');
  if (out) out.onclick = async () => { drafts.flush(true); drafts.who = null; await api('logout', {}); await refreshMe(); location.hash = '#/'; route(); };
}

// ---------- Practice ----------
async function practice() {
  const tests = await api('tests');
  app.innerHTML = `
  ${practiceTabs('writing')}
  ${pHero('writing', 'Writing', "IELTS'dagidek savollar. Vaqtni ham, so'zlarni ham sayt sanab turadi")}
  <p class="tylink"><a href="#/typing">Typing trener</a> Klaviaturada tez yozishni o'rganing, imtihonda vaqtingiz tejaladi.</p>
  <div class="pfilters${tests.length < 6 ? ' few1' : ''}" ${tests.length ? '' : 'hidden'}><label class="psearch">${ic('search', 16)}<input id="q" placeholder="Test qidirish" value="${esc(filters.q)}"></label>
    <div class="seg">${["Full test", 'Task 1', 'Task 2'].map((n, i) => `<button data-part="${i}">${n}</button>`).join('')}</div>
    <span class="grow"></span><span class="mute" id="count"></span></div>
  <div class="tlist wlist" id="grid"></div><div id="mat"></div>`;
  if (me?.premium) materialsBlock('writing-questions').then((h) => { if ($('#mat') && !h.includes('class="empty"')) $('#mat').innerHTML = (me?.premium ? `<h2 class="sec" style="margin-top:28px">Qo'shimcha fayllar</h2>` : '<div style="margin-top:24px"></div>') + h; });

  const draw = () => {
    const part = filters.part;
    let list = tests.filter((t) => (!filters.real || t.real_exam)
      && t.title.toLowerCase().includes(filters.q.toLowerCase())
      && (part === 0 ? true : t['task' + part])
      && (!filters.type || (part !== 2 && t.task1_type === filters.type) || (part !== 1 && t.task2_type === filters.type)));
    if (filters.sort === 'new') list = [...list].reverse();
    $('#count').textContent = list.length + ' ta test';
    $$('[data-part]').forEach((b) => b.classList.toggle('on', +b.dataset.part === part));
    $('#grid').innerHTML = list.map((t) => {
      const show1 = part !== 2 && t.task1, show2 = part !== 1 && t.task2;
      const n = (show1 ? 1 : 0) + (show2 ? 1 : 0);
      const lock = !me || t.locked, types = [show1 && t.task1_type, show2 && t.task2_type].filter(Boolean).map(esc).join(', ');
      return testRow({ icon: 'writing', cls: 'sk-writing', title: t.title, sub: `${show1 && show2 ? 'Full test' : show1 ? 'Task 1' : 'Task 2'}${types ? ', ' + types : ''}`, cols: [`${n} ta task`, `${show1 && show2 ? 60 : show1 ? 20 : 40} daqiqa`], res: '', premium: t.premium, lock,
        href: !me ? '#/signin' : t.locked ? '#/practice/premium' : `#/test/${t.id}/${part}`, act: me && t.locked ? 'Ochish' : 'Boshlash' })
        .replace('<a class="btn go"', `<div class="tr-q">${show1 ? `<p lang="en">${esc(t.task1)}</p>` : ''}${show2 ? `<p lang="en">${esc(t.task2)}</p>` : ''}</div><a class="btn go"`);
    }).join('') || (!tests.length ? empty('writing', 'Tez orada', "Writing savollari tayyorlanyapti. Hozircha Typing trenerda tez yozishni mashq qiling.", go('typing')) : empty('writing', 'Test topilmadi', "Boshqa filtrni tanlang yoki qidiruvni o'zgartiring."));
  };
  $('#q').oninput = (e) => { filters.q = e.target.value; draw(); };
  $$('[data-part]').forEach((b) => (b.onclick = () => { filters.part = +b.dataset.part; draw(); }));
  draw();
}

// ---------- Kirish ----------
// Google tugmasi: skript faqat kerak bo'lganda yuklanadi. Telegram ichida Google kirishga ruxsat bermaydi, u yerda ko'rsatilmaydi
function googleButton(box, link, done) {
  if (!box || !window.GOOGLE || window.Telegram?.WebApp?.initData) { box?.remove(); return; }
  const draw = () => {
    if (!box.isConnected) return;
    google.accounts.id.initialize({ client_id: window.GOOGLE, callback: async (r) => { try { await api('google', { credential: r.credential, link }); await done(); } catch (x) { const e = $('.err'); if (e) e.textContent = x.message; } } });
    google.accounts.id.renderButton(box, { theme: 'outline', size: 'large', shape: 'rectangular', text: link ? 'continue_with' : 'signin_with', width: Math.min(400, box.clientWidth || 300), locale: 'uz' });
  };
  if (window.google?.accounts) return draw();
  const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = draw; s.onerror = () => { box.innerHTML = '<span class="mute small">Google yuklanmadi. Boshqa usul bilan kiring.</span>'; }; document.head.append(s);
}
function signin() {
  const bot = window.BOT;
  app.innerHTML = `<div class="auth au">${sceneBg(8)}<div class="au-l"><h1>Kirsangiz, hammasi <em>saqlanadi</em></h1><ul>${[['progress', 'Bandingiz testdan testga'], ['notebook', "Xatolaringiz alohida daftarda"], ['plan', 'Haftalik rejangiz']].map(([k, t]) => `<li>${ic(k, 21)}${t}</li>`).join('')}</ul></div>
    <div class="auth-card">
      <img class="auth-logo" src="/logo.png" alt="">
      <h2>Top Exams'ga kirish</h2>
      <p class="mute">Natijalaringiz va xatolaringiz hisobingizda saqlanadi.</p>
      <div class="ways">
        ${bot ? `<a class="btn tgway" id="tglink" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M21.6 3.3 2.9 10.6c-.9.4-.9 1.6.1 1.9l4.6 1.4 1.8 5.6c.3.8 1.2 1 1.8.4l2.6-2.5 4.7 3.5c.7.5 1.6.1 1.8-.7L23 4.5c.2-.9-.6-1.6-1.4-1.2ZM9.9 14.6l-.4 3.1-1.3-4.3 9.6-6.2c.3-.2.6.2.3.4l-8.2 7Z"/></svg>Telegram orqali kirish</a>` : ''}
        ${window.GOOGLE ? '<div class="gbox"><div id="gbtn"></div></div>' : ''}
        <p class="mute small" id="qrstate" role="status" hidden></p>
      </div>
      ${bot ? `<div class="or">yoki telefon orqali</div>
      <div class="qrlogin"><div id="qr" class="qr"></div>
        <ol><li>Telefon kamerasini QR kodga tuting.</li><li>Botda <b>"Ha, saytga kiraman"</b> tugmasini bosing.</li><li>Sayt shu yerda o'zi ochiladi.</li></ol></div>` : ''}
      ${bot || window.GOOGLE ? '' : `<form><input name="username" placeholder="Login" autocomplete="username" required>
          <input name="password" type="password" placeholder="Parol" autocomplete="current-password" required>
          <button class="primary wide" value="login">Kirish</button><button class="wide" value="register">Yangi hisob ochish</button></form>`}
      <div class="err"></div>
    </div></div>`;
  const done = async () => { await refreshMe(); location.hash = me?.ask ? '#/start' : '#/'; };
  if (bot) {
    const say = (t) => { const e = $('#qrstate'); if (e) { e.hidden = false; e.textContent = t; } };
    $('#tglink').onclick = () => say('Botda tasdiqlang, sayt o\'zi ochiladi.');
    let stop = false, timer;
    cleanup = () => { stop = true; clearTimeout(timer); };
    const start = async () => {
      try {
        const { code, link } = await api('qr-login', {});
        $('#tglink').href = link;
        const box = $('#qr'); box.innerHTML = '';
        if (window.qrcode) { const qr = qrcode(0, 'M'); qr.addData(link); qr.make(); box.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); }
        else box.innerHTML = '<span class="mute small">QR kod chiqmadi, tugmani bosing</span>';
        const began = Date.now();
        const poll = async () => {
          if (stop) return;
          const r = await fetch('/api/qr-login/' + code);
          if (r.status === 410 || Date.now() - began > 540000) { return start(); }
          const j = await r.json();
          if (j.ok) { say('Kirdingiz!'); return done(); }
          timer = setTimeout(poll, 2000);
        };
        poll();
      } catch (x) { $('.err').textContent = x.message; }
    };
    start();
  }
  googleButton($('#gbtn'), false, done);
  if ($('.auth form')) $('.auth form').onsubmit = async (e) => {
    e.preventDefault();
    try { await api(e.submitter.value, Object.fromEntries(new FormData(e.target))); await done(); }
    catch (x) { $('.err').textContent = x.message; }
  };
}

// ---------- Test ishlash ----------
async function exam(id, part, arg) {
  const mock = /^mock-(\d+)$/.exec(arg || '')?.[1];
  const t = await api('tests/' + id);
  const tasks = [1, 2].filter((n) => t['task' + n] && (!part || part === n));
  if (!tasks.length) throw new Error('Bu testda bunday task yo\'q');
  const limit = (tasks.length === 2 ? 60 : tasks[0] === 1 ? 20 : 40) * 60;
  const key = `draft:${me.username}:${mock ? 'm' + mock + '-' : ''}${id}:${part}`;
  const draft = store.get(key) || { answer1: '', answer2: '' }, clock = examClock(key);
  let cur = tasks[0];
  app.innerHTML = `
  <div class="exam-top">
    <a class="btn" href="${mock ? '#/mock/run/' + mock : '#/practice/writing'}">←<span class="hide-m"> Chiqish</span></a>
    <div class="tabs">${tasks.map((n) => `<button data-t="${n}">Task ${n}</button>`).join('')}</div>
    ${examTools()}<span class="timer"></span>
    <button class="primary" id="submit">Topshirish</button>
  </div>
  <div class="err"></div>
  <div class="split">
    <div class="panel" id="prompt"></div>
    <div><textarea spellcheck="false" autocomplete="off" autocorrect="off" placeholder="Javobingizni shu yerga yozing..."></textarea><div class="mute" id="wc"></div></div>
  </div>`;
  const area = $('textarea');
  const count = () => ($('#wc').textContent = `So'zlar: ${words(area.value)} / kamida ${cur === 1 ? 150 : 250}`);
  const show = (n) => {
    cur = n;
    $$('[data-t]').forEach((b) => b.classList.toggle('on', +b.dataset.t === n));
    $('#prompt').innerHTML = `<b>Writing Task ${n}</b><p class="mute">Taxminan ${n === 1 ? 20 : 40} daqiqa sarflang. Kamida ${n === 1 ? 150 : 250} so'z yozing.</p><div class="pre">${esc(t['task' + n])}</div>${n === 1 && t.image ? `<img class="chart" alt="Task 1 grafigi" src="/uploads/${esc(t.image)}">` : ''}`;
    area.value = draft['answer' + n];
    count();
  };
  area.oninput = () => { draft['answer' + cur] = area.value; store.set(key, draft); count(); };
  $$('[data-t]').forEach((b) => (b.onclick = () => show(+b.dataset.t)));
  clock.run(limit);
  document.body.classList.add('in-exam');
  const offTools = bindExamTools(), offMain = tgMain('Topshirish', () => $('#submit').click());
  cleanup = () => { clock.stop(); offTools(); offMain(); document.body.classList.remove('in-exam'); };
  $('#submit').onclick = async (e) => {
    const short = tasks.filter((n) => words(draft['answer' + n]) < (n === 1 ? 150 : 250));
    const now = e.target.dataset.now; delete e.target.dataset.now;
    if (!now && !(await ask(short.length ? `Task ${short.join(' va ')} da so'zlar kam. Baribir topshirasizmi?` : 'Javoblarni topshirasizmi?'))) return;
    e.target.disabled = true;
    try {
      const r = await api('attempts', { testId: id, part, answer1: draft.answer1, answer2: draft.answer2, seconds: clock.spent(), mock });
      store.del(key); clock.clear(); await refreshMe(); location.hash = mock ? '#/mock/run/' + mock : '#/result/' + r.id;
    } catch (x) { $('.err').textContent = x.message; e.target.disabled = false; }
  };
  show(cur);
}

// ---------- Natija ----------
const STATUS = {
  pending: 'Javobingizni tekshiryapmiz, bir necha daqiqa kuting...',
  error: "Tekshirib bo'lmadi, lekin javobingiz saqlanib qoldi.",
  limit: "Javobingiz saqlandi. Bu bo'limga band qo'yilmaydi, lekin yozganingizni istagan payt ochib o'qiysiz.",
  nokey: "Javobingiz saqlandi. Bu bo'limga band qo'yilmaydi, lekin yozganingizni istagan payt ochib o'qiysiz.",
};
// Reading, Listening, TKT natijasi: band, javoblar varaqasi (har savol bitta doiracha), savol turlari, xatolar, keyingi mashq
function quizResult(a, quiz, all) {
  const tkt = a.skill === 'tkt', R = a.result, rows = R.rows, types = {};
  rows.forEach((r) => { types[r.type] ||= [0, 0]; types[r.type][0] += r.ok; types[r.type][1]++; });
  const pct = Math.round((R.correct / R.total) * 100), min = Math.max(1, Math.round((a.seconds || 0) / 60));
  const qs = quiz ? quiz.parts.flatMap((p) => p.items.filter((i) => !i.note)) : [], same = qs.length === rows.length, text = (i) => (same ? qs[i].q : ''), full = (i, v) => (same ? fullAns(v, qs[i].options) : v);
  const blank = rows.filter((r) => !r.given).length, wrong = R.total - R.correct, prev = all.find((x) => x.id < a.id && x.title === a.snapshot.title && x.status === 'done');
  const was = prev && (tkt ? (prev.rows ? Math.round((prev.rows.filter((x) => x[1]).length / prev.rows.length) * 100) : null) : prev.band);
  const diff = was == null ? 0 : Math.round(((tkt ? pct : a.band) - was) * 10) / 10, u = tkt ? '%' : ' band';
  const say = [was == null ? '' : diff > 0 ? `O'tgan safargidan ${diff}${u} yuqori.` : diff < 0 ? `O'tgan safar ${was}${tkt ? '%' : ''} edi.` : 'O\'tgan safargidek chiqdi.',
    a.next ? `Yana ${a.next.more} ta to'g'ri topsangiz, band ${a.next.band} bo'lardi.` : '',
    !tkt && me.goal ? (a.band >= me.goal ? `Maqsadingizga yetdingiz: ${me.goal.toFixed(1)}.` : `Maqsadingiz: ${me.goal.toFixed(1)}.`) : ''].filter(Boolean).join(' ');
  const st = (r) => (r.ok ? 'ok' : r.given ? 'bad' : 'nil'), NM = { ok: "to'g'ri", bad: 'xato', nil: 'javob berilmagan' };
  app.innerHTML = `<a class="link" href="#/progress">← Natijalarim</a>
    <section class="res-head rz">${sceneBg(6)}<div class="rs-main"><h1>${esc(a.snapshot.title)}</h1>
        <div class="rs-num"><span class="band" id="rzb" data-v="${tkt ? pct : Number(a.band)}">${tkt ? pct + '%' : Number(a.band)}</span><span>${tkt ? "to'g'ri javoblar" : 'taxminiy band'}</span></div>
        ${say ? `<p>${say}</p>` : ''}
        ${a.pts ? `<a class="rs-pts" href="#/leaderboard">${ic('trophy', 16)} +${a.pts} ball</a>` : a.first ? '' : `<p class="mute small">Bu test uchun ballni birinchi marta topshirganda olgansiz.</p>`}
        <div class="rs-btns">${wrong ? '<a class="btn primary" href="#/mistakes">Xatolar ustida ishlash</a>' : ''}<a class="btn${wrong ? '' : ' primary'}" href="#/quiz/${a.test_id}">Yana bir marta ishlash</a><button type="button" class="btn" id="shr">${ic('send', 17)}Natijani ulashish</button></div></div>
      <div class="sheet"><div class="sh-dots">${rows.map((r, i) => `<button type="button" style="--i:${i}" class="${st(r)}" data-go="${i}" aria-label="${r.n}-savol: ${NM[st(r)]}">${r.n}</button>`).join('')}</div>
        <p><span class="k-ok">${R.correct} to'g'ri</span>${wrong - blank ? `<span class="k-bad">${wrong - blank} xato</span>` : ''}${blank ? `<span class="k-nil">${blank} javobsiz</span>` : ''}<span class="k-t">${a.seconds ? min + ' daqiqa' : ''}</span></p></div></section>
    <section class="psec"><h2>Savol turlari</h2><div>${Object.entries(types).sort((x, y) => x[1][0] / x[1][1] - y[1][0] / y[1][1]).map(([t, [ok, n]]) => `<div class="trow"><span lang="en">${esc(t)}</span><span class="bar"><i style="width:${Math.round((ok / n) * 100)}%"></i></span><b>${ok}/${n}</b></div>`).join('')}</div></section>
    <div id="next"></div>
    <section class="rs-ans"><header><h2>Javoblar</h2>${wrong && R.correct ? `<div class="seg"><button data-only="1">Xatolar</button><button data-only="">Hammasi</button></div>` : ''}</header>
      <div class="alist">${rows.map((r, i) => `<div class="al ${st(r)}" id="al${i}"><b>${r.n}</b><div>${text(i) ? `<p lang="en">${esc(text(i))}</p>` : ''}
        <span class="al-g">${r.ok ? `<b lang="en">${esc(r.given)}</b>` : `${r.given ? `<s lang="en">${esc(r.given)}</s><i></i>` : 'Javob berilmagan. '}To'g'ri javob: <b lang="en">${esc(full(i, r.answer))}</b>`}</span>${r.explain ? `<small>${esc(r.explain)}</small>` : ''}</div></div>`).join('')}</div></section>`;
  // band sanalib chiqadi; o'tgan safargidan yaxshi yoki maqsadga yetgan bo'lsa, tabriklaymiz
  $('#shr').onclick = () => shareResult(a, pct, tkt, diff);
  const bz = $('#rzb'), win = diff > 0 || (!tkt && me.goal && a.band >= me.goal) || (tkt && pct >= 80);
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) { const to = +bz.dataset.v, t0 = performance.now(), f = (t) => { const p = Math.min(1, Math.max(0, (t - t0) / 1000)), v = to * (1 - (1 - p) ** 3); bz.textContent = p === 1 ? (tkt ? to + '%' : to) : tkt ? Math.round(v) + '%' : (Math.round(v * 2) / 2).toFixed(1); if (p < 1 && bz.isConnected) requestAnimationFrame(f); else if (win && bz.isConnected) { bz.classList.add('win'); confetti($('.rz'), 28, 42, 46); } }; requestAnimationFrame(f); }
  const list = $('.alist'), only = (on) => { list.classList.toggle('only', !!on); $$('[data-only]').forEach((b) => b.classList.toggle('on', !!b.dataset.only === !!on)); };
  only(wrong && R.correct);
  $$('[data-only]').forEach((b) => (b.onclick = () => only(b.dataset.only)));
  $$('[data-go]').forEach((b) => (b.onclick = () => {
    const el = $('#al' + b.dataset.go); if (rows[b.dataset.go].ok) only(false);
    el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
  }));
  if (tkt) $('#next').innerHTML = '<p class="rs-more"><a href="#/tkt">Boshqa TKT testlari</a></p>'; else nextStep($('#next'));
}
async function result(id) {
  let timer, alive = true;
  cleanup = () => { alive = false; clearTimeout(timer); };
  const load = async () => {
    const a = await api('attempts/' + id);
    if (!alive) return;
    const names = { task: 'Task response', coherence: 'Coherence', lexis: 'Vocabulary', grammar: 'Grammar' };
    const list = (title, items) => (items?.length ? `<h4>${title}</h4><ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
    if (a.skill === 'reading' || a.skill === 'listening' || a.skill === 'tkt') {
      const [quiz, all] = await Promise.all([api('quizzes/' + a.test_id).catch(() => null), api('attempts').catch(() => [])]);
      if (!alive) return;
      quizResult(a, quiz, all); return;
    }
    if (a.skill === 'speaking') {
      const r = a.result?.speaking, said = JSON.parse(a.answer1);
      app.innerHTML = `<a class="link" href="#/progress">← Natijalarim</a><h1 class="rt-h">${esc(a.snapshot.title)}</h1>
        ${r ? `<div class="panel"><div class="mute">AI bahosi (talaffuz hisobga olinmaydi)</div><div class="band">${Number(r.band)}</div><p>${esc(r.summary)}</p>
          <div class="scores">${['fluency', 'lexis', 'grammar'].map((k) => `<div><b>${esc(r.criteria[k])}</b><span class="mute">${k}</span></div>`).join('')}</div>
          ${list('Yaxshi tomonlari', r.strengths)}${list('Nimani yaxshilash kerak', r.improvements)}
          ${(r.corrections || []).map((c) => `<div class="fix"><s>${esc(c.original)}</s><br><b>${esc(c.better)}</b><div class="mute">${esc(c.why)}</div></div>`).join('')}</div>`
          : `<p class="rt-st">${STATUS[a.status] || ''}${a.status === 'error' ? ' <button id="retry">Qayta urinish</button>' : ''}</p><p class="rs-btns"><a class="btn primary" href="#/quiz/${a.test_id}">Yana gapirib ko'rish</a><a class="btn" href="#/practice/speaking">Boshqa savollar</a></p>`}
        <div class="rt-l">${a.snapshot.questions.map((x, i) => `<section><h2 lang="en">${esc(x)}</h2><p class="pre" lang="en">${esc(said[i]) || '<span class="mute">Javob berilmagan</span>'}</p></section>`).join('')}</div>`;
      const again = $('#retry');
      if (again) again.onclick = async () => { await api(`attempts/${id}/grade`, {}); load(); };
      if (a.status === 'pending') timer = setTimeout(() => load().catch(fail), 4000);
      return;
    }
    const block = (n) => {
      const prompt = a.snapshot['task' + n];
      if (!prompt) return '';
      const r = a.result?.['task' + n], mine = a['answer' + n], min = n === 1 ? 150 : 250, wn = words(mine);
      if (!r) return `<section class="rt-w"><h2>Task ${n}<small class="${wn < min ? 'low' : ''}">${wn} so'z${wn < min ? `, kamida ${min} kerak` : ''}</small></h2><details><summary>Savol matni</summary><p class="pre mute" lang="en">${esc(prompt)}</p></details><p class="pre" lang="en">${esc(mine) || '<span class="mute">Javob yozilmagan</span>'}</p></section>`;
      return `<div class="panel"><div class="row"><h3>Task ${n}</h3>${r ? `<span class="band">${Number(r.band)}</span>` : ''}</div>
        ${r ? `<p>${esc(r.summary)}</p>
          <div class="scores">${Object.entries(names).map(([k, v]) => `<div><b>${esc(r.criteria?.[k] ?? '—')}</b><span class="mute">${v}</span></div>`).join('')}</div>
          ${list('Yaxshi tomonlari', r.strengths)}${list('Nimani yaxshilash kerak', r.improvements)}
          ${r.corrections?.length ? '<h4>Tuzatishlar</h4>' + r.corrections.map((c) => `<div class="fix"><s>${esc(c.original)}</s><br><b>${esc(c.better)}</b><div class="mute">${esc(c.why)}</div></div>`).join('') : ''}` : ''}
        <details><summary>Savol va javobingiz</summary><p class="pre mute">${esc(prompt)}</p><p class="pre">${esc(a['answer' + n]) || '—'}</p><p class="mute">${words(a['answer' + n])} so'z</p></details></div>`;
    };
    const open = $$('details').map((d) => d.open);
    app.innerHTML = `<a class="link" href="#/progress">← Natijalarim</a>
      <h1 class="rt-h">${esc(a.snapshot.title)}</h1>
      ${a.status === 'done' ? `<div class="panel"><div class="mute">Umumiy Writing band (AI bahosi, rasmiy IELTS natijasi emas)</div><div class="band">${Number(a.band)}</div></div>`
        : `<p class="rt-st">${STATUS[a.status] || ''}${window.AI && a.status !== 'pending' ? ' <button id="retry">Tekshirish</button>' : ''}</p>${a.status === 'pending' ? '' : `<p class="rs-btns"><a class="btn primary" href="#/test/${a.test_id}/0">Qaytadan yozish</a><a class="btn" href="#/practice/writing">Boshqa savollar</a></p>`}`}
      ${block(1)}${block(2)}`;
    $$('details').forEach((d, i) => (d.open = !!open[i]));
    const retry = $('#retry');
    if (retry) retry.onclick = async () => { await api(`attempts/${id}/grade`, {}); await refreshMe(); load(); };
    if (a.status === 'pending') timer = setTimeout(() => load().catch(fail), 4000);
    else refreshMe();
  };
  await load();
}

// Band o'sish grafigi: har bir ko'nikma alohida chiziq, vaqt bo'yicha
const SKILL_COLORS = { listening: '#552583', reading: '#2f8a6e', writing: '#e9a50f', speaking: '#c9573a' };
const SKILL_NAMES = { listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking' };
// Natijalar tepasi: hozirgi band, maqsad, imtihon kuni va maqsad chizig'igacha o'sish
const GX = { reading: '#fdc741', listening: '#c79bff', writing: '#7fe0b8', speaking: '#ff9d7a' };
function bandHero(list) {
  const done = list.filter((a) => a.status === 'done' && a.band != null).sort((p, q) => p.created - q.created), last = done.slice(-5), now = last.length ? Math.round((last.reduce((n, a) => n + a.band, 0) / last.length) * 2) / 2 : null;
  const left = me.exam ? daysTo(me.exam) : null, gap = me.goal && now != null ? me.goal - now : null;
  const say = now == null ? "Bitta test ishlang, bandingiz shu yerda chiqadi." : gap == null ? "Maqsad qo'ysangiz, qancha qolganini ko'rsatamiz." : gap <= 0 ? "Maqsadingizga yetdingiz! Endi balandroq qo'ysangiz ham bo'ladi." : `Maqsadgacha ${gap.toFixed(1)} band qoldi.`;
  const top = `<div class="gx-n"><div class="gx-b"><small>Hozirgi band</small><b id="gxb" data-v="${now ?? ''}">${now == null ? '?' : now.toFixed(1)}</b></div><div><small>Maqsad</small><b>${me.goal ? me.goal.toFixed(1) : `<a href="#/" data-goal>qo'yish</a>`}</b></div><div><small>Imtihongacha</small><b>${left != null && left >= 0 ? `${left} kun` : `<a href="#/" data-goal>sana kiritish</a>`}</b></div></div><p>${say}</p>`;
  if (!done.length) return `<section class="gx">${sceneBg(5)}${top}<a class="btn" href="#/practice/reading">Test ishlash</a></section>`;
  const m = innerWidth < 640, W = m ? 340 : 760, H = m ? 210 : 220, L = 26, Rr = 14, T = 18, B = 28, lo = Math.max(0, Math.floor(Math.min(...done.map((a) => a.band), me.goal || 9)) - 1);
  const x = (i) => (done.length === 1 ? (L + W - Rr) / 2 : L + 14 + (i / (done.length - 1)) * (W - L - Rr - 28)), y = (b) => T + (1 - (b - lo) / (9 - lo)) * (H - T - B);
  const MON = ['yan', 'fev', 'mar', 'apr', 'may', 'iyun', 'iyul', 'avg', 'sen', 'okt', 'noy', 'dek'], fmt = (t) => { const d = new Date(t); return `${d.getDate()}-${MON[d.getMonth()]}`; }, one = done.length === 1;
  const grid = Array.from({ length: 10 - lo }, (_, i) => lo + i).map((b) => `<line x1="${L}" x2="${W - Rr}" y1="${y(b)}" y2="${y(b)}" class="g"/><text x="${L - 8}" y="${y(b) + 4}" text-anchor="end">${b}</text>`).join('');
  const goal = me.goal ? `<line x1="${L}" x2="${W - Rr}" y1="${y(me.goal)}" y2="${y(me.goal)}" class="t"/><text x="${L + 4}" y="${y(me.goal) - 7}" class="tt">Maqsad ${me.goal.toFixed(1)}</text>` : '';
  const sk = Object.keys(GX).filter((s) => done.some((a) => a.skill === s));
  const lines = sk.map((s) => { const p = done.map((a, i) => [x(i), y(a.band), a]).filter((q) => q[2].skill === s); return `${p.length > 1 ? `<polyline pathLength="1" stroke="${GX[s]}" points="${p.map((q) => q[0] + ',' + q[1]).join(' ')}"/>` : ''}${p.map(([px, py, a], i) => `<a href="#/result/${a.id}" aria-label="${esc(a.title)}: band ${a.band}"><circle style="--i:${i}" cx="${px}" cy="${py}" r="${i === p.length - 1 ? 7 : done.length > 30 ? 3 : 4.5}" fill="${GX[s]}"><title>${esc(a.title)}: ${a.band}</title></circle></a>`).join('')}`; }).join('');
  const leg = sk.map((s) => { const b = done.filter((a) => a.skill === s).map((a) => a.band), d = Math.round((b.at(-1) - b[0]) * 10) / 10; return `<span><i style="background:${GX[s]}"></i>${SKILL_NAMES[s]} <b>${b.at(-1)}</b>${d ? `<small>${d > 0 ? '+' : '−'}${Math.abs(d)}</small>` : ''}</span>`; }).join('');
  return `<section class="gx">${sceneBg(5)}${top}<div class="gx-l">${leg}</div><svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Band o'sish grafigi">${grid}${goal}<text x="${one ? x(0) : L}" y="${H - 6}"${one ? ' text-anchor="middle"' : ''}>${fmt(done[0].created)}</text>${one ? '' : `<text x="${W - Rr}" y="${H - 6}" text-anchor="end">${fmt(done.at(-1).created)}</text>`}${lines}</svg></section>`;
}
async function progress() {
  if (!me) return signin();
  const [list] = await Promise.all([api('attempts'), refreshMe()]);
  const tk = track === 'tkt', full = list.length; list.splice(0, full, ...list.filter((a) => (a.skill === 'tkt') === tk));
  list.sort((p, q) => q.created - p.created);
  const label = { pending: 'tekshirilmoqda', error: 'xatolik', limit: 'limit', nokey: 'tekshirilmagan' };
  app.innerHTML = `${meTabs('progress')}${tk ? tktStats(list) : bandHero(list)}<div class="g2">${streakCard(true)}${timeCard()}</div><div id="tanalysis"></div>${list.length ? `<h2 class="sec">Ishlagan testlarim</h2><div class="al-l">${list.map((a) => { const ok = a.status === 'done', v = !ok ? '…' : a.skill === 'tkt' && a.rows ? Math.round((a.rows.filter((x) => x[1]).length / a.rows.length) * 100) + '%' : Number(a.band).toFixed(1);
    return `<a href="#/result/${a.id}"><span class="ib tb${ok ? '' : ' off'}">${v}</span><span><b>${esc(a.title)}</b><small>${SKILL_NAMES[a.skill] || 'TKT'}, ${new Date(a.created).toLocaleDateString('uz-UZ')}${ok ? '' : ', ' + (label[a.status] || '')}</small></span>${ic('arrow', 17)}</a>`; }).join('')}</div>` : tk ? empty('reading', 'Hali test ishlamagansiz', "Bitta test ishlang, har modul bo'yicha foizingiz shu yerda chiqadi.", go('tterms')) : ''}`;
  $$('[data-goal]').forEach((g) => (g.onclick = () => store.set('editgoal', 1)));
  if (!tk) typeAnalysis($('#tanalysis'), list);
}

// ---------- Admin ----------
async function adminPayments() {
  const [list, info] = await Promise.all([api('admin/payments'), api('pay-info')]);
  const label = { pending: '<span class="badge gold">Kutilmoqda</span>', approved: '<span class="badge free">Tasdiqlandi</span>', rejected: '<span class="badge bad">Rad etildi</span>' };
  app.innerHTML = `${adminTabs('payments')}
    <form class="panel" id="planform"><h3 style="margin-top:0">Tariflar</h3>
      <p class="mute">O'quvchi tarifni tanlab to'laydi. Chek tasdiqlansa, Premium shu muddatga yoqiladi. Muddat tugagach, premium materiallar o'zi yopiladi. Narxi bo'sh qoldirilgan tarif ko'rsatilmaydi.</p>
      <div class="planset">${[[30, '1 oy'], [90, '3 oy'], [180, '6 oy'], [365, '1 yil'], [0, 'Doimiy']].map(([d, n]) => `<label><span>${n}</span><input name="p${d}" inputmode="numeric" placeholder="narx, so'm" value="${(info.plans.find((x) => x.d === d) || {}).p || ''}"></label>`).join('')}</div>
      <button class="primary wide">Tariflarni saqlash</button><span class="mute" id="psaved"></span><div class="err" id="perr"></div></form>
    <form class="panel" id="cardform"><h3 style="margin-top:0">To'lov kartasi</h3>
      <p class="mute">O'quvchilar shu kartaga tanlagan tarif summasini o'tkazadi va chek yuboradi.</p>
      <label>Karta raqami</label><input name="card" value="${esc(info.card)}" placeholder="8600 0000 0000 0000" inputmode="numeric">
      <label>Karta egasining ismi</label><input name="holder" value="${esc(info.holder)}" placeholder="Ism Familiya">
      <button class="primary wide">Saqlash</button><span class="mute" id="saved"></span></form>
    <h2>Cheklar</h2>
    ${list.map((p) => `<div class="panel pay">
      <a href="/api/admin/receipt/${p.id}" target="_blank" rel="noopener" class="thumb">${/\.pdf$/.test(p.file) ? 'PDF' : `<img src="/api/admin/receipt/${p.id}" alt="Chek #${p.id}" loading="lazy">`}</a>
      <div><b>${esc(p.who)}</b> ${label[p.status] || ''}<div class="mute">#${p.id}, ${new Date(p.created).toLocaleString('uz-UZ')}, <b>${planName(p.plan_days ?? 0)}</b>${p.amount ? ', ' + som(p.amount) + " so'm" : p.amount === 0 ? ', 🎁 IELTS bonusi (hamkor kabinetida tekshiring)' : ''}${p.note ? ', ' + esc(p.note) : ''}</div>
        ${p.status === 'pending' && p.premium_until > Date.now() ? `<div class="mute small">Hozir Premium: ${untilText(p.premium_until)} — yangi muddat ustiga qo'shiladi</div>` : ''}
        ${p.status === 'pending' ? `<div class="paybtns"><button class="primary" data-ok="${p.id}">Tasdiqlash (${planName(p.plan_days ?? 0)} Premium)</button><button data-no="${p.id}">Rad etish</button></div>` : ''}</div></div>`).join('') || empty('premium', "Hozircha chek yo'q", "O'quvchilar chek yuborganda shu yerda va botda ko'rinadi.")}`;
  $('#cardform').onsubmit = async (e) => { e.preventDefault(); await api('admin/settings', Object.fromEntries(new FormData(e.target))); $('#saved').textContent = ' Saqlandi'; };
  $('#planform').onsubmit = async (e) => {
    e.preventDefault(); $('#perr').textContent = ''; $('#psaved').textContent = '';
    const plans = [...new FormData(e.target)].filter(([, v]) => v.trim()).map(([k, v]) => ({ d: +k.slice(1), p: +v.replace(/\D/g, '') }));
    try { await api('admin/settings', { plans }); $('#psaved').textContent = ' Saqlandi'; refreshMe(); } catch (x) { $('#perr').textContent = x.message; }
  };
  $$('[data-ok]').forEach((b) => (b.onclick = async () => { b.disabled = true; await api(`admin/payments/${b.dataset.ok}`, { action: 'approve' }); await adminPayments(); adminStats(); }));
  $$('[data-no]').forEach((b) => (b.onclick = async () => {
    const note = prompt('Sababi (foydalanuvchiga yuboriladi):', "Summa yoki chek mos kelmadi");
    if (note === null) return;
    await api(`admin/payments/${b.dataset.no}`, { action: 'reject', note }); await adminPayments(); adminStats();
  }));
}
async function adminBroadcast() {
  app.innerHTML = `${adminTabs('broadcast')}<form class="panel" id="bc"><h3 style="margin-top:0">Bot orqali xabar yuborish</h3>
    <p class="mute">Xabar Telegram orqali kirgan o'quvchilarga @${esc(window.BOT || 'bot')} dan boradi.</p>
    <label>Kimga</label><select name="to"><option value="all">Hammaga</option><option value="free">Premium bo'lmaganlarga</option><option value="premium">Faqat Premium a'zolarga</option></select>
    <label>Xabar</label><textarea name="text" rows="6" required placeholder="Masalan: Yangi Reading test qo'shildi! Ishlab ko'ring 💪"></textarea>
    <label class="opt"><input type="checkbox" name="button" checked> "Platformani ochish" tugmasini qo'shish</label>
    <button class="primary wide">Yuborish</button><div class="err"></div><p class="mute" id="bcres"></p></form>
    <div class="panel"><h3 style="margin-top:0">🏆 Haftalik reyting</h3><p class="mute">Har dushanba soat 10:00 da o'tgan hafta g'oliblari kanalga avtomatik joylanadi. Buning uchun botga kanalda <b>"Post messages"</b> huquqi kerak, aks holda matn sizga yuboriladi.</p>
      <div class="cta"><button id="wkNow">Bu haftaning reytingini hozir joylash</button><button id="wkLast">O'tgan hafta g'oliblarini joylash</button></div><p class="mute" id="wkres"></p></div>`;
  const wk = (current) => async () => {
    if (!(await ask('Reyting kanalga joylansinmi?'))) return;
    try { const r = await api('admin/weekly', { current }); $('#wkres').textContent = !r.count ? "Bu davrda hali hech kim test ishlamagan." : r.ok ? `✓ Kanalga joylandi (${r.count} kishi).` : "Kanalga joylab bo'lmadi — matn sizga botda yuborildi."; }
    catch (x) { $('#wkres').textContent = x.message; }
  };
  $('#wkNow').onclick = wk(true); $('#wkLast').onclick = wk(false);
  $('#bc').onsubmit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    if (!(await ask('Xabar yuborilsinmi?'))) return;
    try { const r = await api('admin/broadcast', { ...d, button: !!d.button }); $('#bcres').textContent = `✓ ${r.sent} ta o'quvchiga yuborilmoqda.`; e.target.text.value = ''; }
    catch (x) { $('#bc .err').textContent = x.message; }
  };
}
async function adminStats() {
  try {
    const s = await api('admin/stats');
    const box = $('#astats');
    if (box) box.innerHTML = [[s.pending, "tekshirilmagan chek"], [s.users, "o'quvchi"], [s.premium, 'premium a\'zo'], [s.expiring, '7 kunda tugaydi'], [s.newUsers, "bugun ro'yxatdan o'tdi"]].map(([v, t]) => `<div><b>${v}</b><span>${t}</span></div>`).join('');
  } catch {}
}
async function admin() {
  if (!me?.admin) return signin();
  const tests = await api('tests');
  const select = (name, items) => `<select name="${name}">${items.map((x) => `<option>${x}</option>`).join('')}</select>`;
  app.innerHTML = `${adminTabs('tests')}<h2>Yangi test qo'shish</h2>
  <form class="panel">
    <label>Test nomi</label><input name="title" required placeholder="Writing Test 1">
    <label>Task 1 matni</label><textarea name="task1" rows="4"></textarea>
    <label>Task 1 turi</label>${select('task1_type', ['Line graph', 'Bar chart', 'Pie chart', 'Table', 'Process', 'Map', 'Mixed'])}
    <label>Task 1 rasmi (PNG, JPG, WEBP, 4 MB gacha)</label><input type="file" name="file" accept="image/png,image/jpeg,image/webp">
    <label>Task 2 matni</label><textarea name="task2" rows="4"></textarea>
    <label>Task 2 turi</label>${select('task2_type', ['Opinion', 'Discussion', 'Advantages–disadvantages', 'Problem–solution', 'Two-part question'])}
    <label><input type="checkbox" name="real_exam" style="width:auto"> Real Exam savoli</label>
    <label><input type="checkbox" name="premium" style="width:auto"> Faqat Premium uchun</label>
    <button class="primary">Qo'shish</button><div class="err"></div>
  </form>
  <h2>Testlar (${tests.length})</h2>
  ${tests.map((t) => `<div class="panel row"><span>${esc(t.title)}</span><button data-del="${t.id}">O'chirish</button></div>`).join('')}`;
  $('form').onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target, data = Object.fromEntries(new FormData(f));
    const file = f.file.files[0];
    delete data.file;
    try {
      if (file) data.image = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(file); });
      await api('admin/tests', data); await admin();
    } catch (x) { $('.err').textContent = x.message; }
  };
  $$('[data-del]').forEach((b) => (b.onclick = async () => {
    if ((await ask("Test o'chirilsinmi?"))) { await api(`admin/tests/${b.dataset.del}/delete`, {}); await admin(); }
  }));
}

// ---------- Premium ----------
const mediaOf = (m) => {
  if (!m.hasFile) return `<div class="pre">${linkify(m.body)}</div>`;
  const url = '/api/files/' + m.id;
  if (/\.(mp3|m4a|ogg)$/i.test(m.name)) return `<audio controls preload="none" src="${url}" style="width:100%"></audio>`;
  if (/\.mp4$/i.test(m.name)) return `<video controls preload="none" src="${url}" style="max-width:100%"></video>`;
  return `<div><a class="btn" href="${url}" target="_blank" rel="noopener">${/\.(docx|zip)$/i.test(m.name) ? 'Yuklab olish' : 'Ochish'}</a></div>`;
};

const SECTION_IC = { 'cd-tests': 'practice', support: 'club', collocations: 'words', books: 'reading', 'writing-questions': 'writing', shadowing: 'speaking', articles: 'free-articles', listening: 'listening', bonus: 'premium' };
// Premium taklifi: bosh sahifa (premium bo'lmaganlar) va Premium sahifasi uchun
const perkList = () => `<ul class="plist">${PERKS.map(([k, t, d]) => `<li>${ib(k)}<b>${t}</b><span>${d}</span></li>`).join('')}</ul>`;
// bo'lim hali bo'sh bo'lsa, "Tez orada" deb ochiq yoziladi
const PERK_SEC = { 'Listening Challenge': 'stop-repeat-write', 'Collocations in Use I': 'books', 'Collocations in Use II': 'books', '42-Day Article Challenge': 'articles', 'Shadowing marafoni': 'shadowing' };
const perkSoon = ([k, t]) => { const s = k === 'words' ? 'collocations' : PERK_SEC[t]; return !!s && !!window.COUNTS && !COUNTS[TAB_SECTION[s] || s]; };
const PX_SKIN = ['#552583', '#17705a', '#b0356f', '#3d1a68', '#a66a00', '#1f5fae', '#6a2fb0'];
const perkCards = () => `<ul class="pk">${PERKS.map((p, i) => `<li style="--c:${PX_SKIN[i % 7]}"><span>${ic(p[0], 24)}</span><b>${p[1]}</b><p>${p[2]}</p>${perkSoon(p) ? '<small>Tez orada</small>' : ''}</li>`).join('')}</ul>`;
function offerHTML(d) {
  const plans = planMath(window.PLANS || []), low = Math.min(...plans.filter((x) => x.d).map((x) => x.month || x.p)), all = d.quizzes.filter((t) => ['reading', 'listening'].includes(t.skill)), free = all.filter((t) => !t.premium).length, mf = d.mocks.filter((x) => !x.premium && !x.locked).length, Y = `<i class="cm-y" role="img" aria-label="Bor">${ic('check', 16)}</i>`, N = '<i class="cm-n" role="img" aria-label="Yo\'q">–</i>';
  const soon = (t) => { const p = PERKS.find((x) => x[1] === t); return p && perkSoon(p) ? '<small>Tez orada</small>' : Y; };
  const rows = [['Reading va Listening testlari', free, all.length], ...(d.mocks.length ? [['Mock exam', mf, d.mocks.length]] : []), ['Xatolar daftari, kunlik vazifa, reyting', Y, Y], ...(d.colloc ? [['Collocations', Math.min(d.colloc - d.locked, d.colloc), d.colloc]] : []), ['Listening Challenge', N, soon('Listening Challenge')], ['Shadowing marafoni', N, soon('Shadowing marafoni')], ['42-Day Article Challenge', N, soon('42-Day Article Challenge')], ['Collocations in Use kitoblari', N, soon('Collocations in Use I')]];
  return `<div class="offer"><section class="px">${sceneBg(7)}<div class="px-t"><h1>Premium bilan <em>hammasi ochiladi</em></h1><p>Hamma testlar va o'zimiz tayyorlagan materiallar bitta obunada. Keyin qo'shiladigan yangilari ham ichida.</p>
      <div class="px-c"><a class="btn" href="#paybox" id="pxgo">Tarifni tanlash${ic('arrow', 18)}</a>${Number.isFinite(low) ? `<span>oyiga <b>${som(low)}</b> so'mdan</span>` : ''}</div></div>
      <div class="px-a" aria-hidden="true">${[['listening', 'Listening'], ['words', 'Collocations'], ['speaking', 'Shadowing'], ['free-articles', 'Articles']].map(([k, t], i) => `<div style="--i:${i}"><span>${ic(k, 24)}</span><b>${t}</b><i><u>${ic('lock', 16)}</u><u>${ic('check', 17)}</u></i></div>`).join('')}</div></section>
    <div class="buy" id="paybox"></div>
    <section class="of-c"><h2>Bepul va Premium farqi</h2><div class="cm" role="table"><div role="row" class="cm-h"><span role="columnheader"></span><b role="columnheader">Bepul</b><b role="columnheader">Premium</b></div>${rows.map(([t, f, p]) => `<div role="row"><span role="rowheader">${t}</span><span role="cell">${f}</span><span role="cell">${p}</span></div>`).join('')}</div></section>
    <section class="of-l"><h2>Premium ichida</h2>${perkCards()}
      <p class="mute">Muddat tugashiga 3 kun qolganda bot eslatadi. Oldinroq uzaytirsangiz ham, qolgan kunlaringiz saqlanadi. <a href="${REVIEWS}" target="_blank" rel="noopener">O'quvchilar fikri</a></p></section>
    </div>`;
}
// Tarif narxi oyiga qancha tushadi va eng qisqa tarifga nisbatan qancha tejaladi
function planMath(plans) {
  const mon = (x) => (x.d === 365 ? 12 : x.d / 30), timed = plans.filter((x) => x.d), base = [...timed].sort((a, b) => a.d - b.d)[0];
  const rows = plans.map((x) => { const full = x.d && base && x !== base ? (base.p / mon(base)) * mon(x) : 0, save = full ? Math.round(full - x.p) : 0;
    return { ...x, month: x.d && mon(x) !== 1 ? Math.round(x.p / mon(x) / 100) * 100 : 0, save: save >= 500 ? Math.round(save / 500) * 500 : 0, pct: save >= 500 ? Math.round((save / full) * 100) : 0 }; });
  return rows;
}
const planCards = (rows, on, pick) => { const top = Math.max(0, ...rows.map((x) => x.pct)); return `<div class="plans">${rows.map((x) => `<label class="tarif${x.d === on ? ' on' : ''}${top && x.pct === top ? ' best' : ''}">${top && x.pct === top ? '<span class="tf-b">Eng foydali</span>' : ''}${pick ? `<input type="radio" name="plan" value="${x.d}"${x.d === on ? ' checked' : ''}>` : ''}
    <b>${planName(x.d)}${x.pct ? ` <i class="tf-c" aria-label="${x.pct}% arzon">−${x.pct}%</i>` : ''}</b><span class="tf-p">${som(x.p)} so'm</span>${x.month ? `<small>oyiga ${som(x.month)} so'm</small>` : x.d ? '' : "<small>bir marta to'lov</small>"}${x.save ? `<em>${som(x.save)} so'm tejaysiz</em>` : ''}</label>`).join('')}</div>`; };
// Karta orqali to'lov: tarif, karta, chek va chek holati
let payPlan = null;
async function payBox() {
  const box = $('#paybox');
  if (!box) return;
  const info = await api('pay-info').catch(() => null);
  if (!box.isConnected) return;
  const plans = planMath(info?.plans || PLANS), help = `<p class="pay-help">Savol bo'lsa, <a href="${CONTACT}" target="_blank" rel="noopener">@murojaat_u</a> ga yozing.</p>`;
  if (!info?.card) { box.innerHTML = `${planCards(plans)}<a class="btn primary lg" href="${CONTACT}" target="_blank" rel="noopener">Hoziroq qo'shiling: @murojaat_u</a>`; return; }
  const mine = info.mine;
  if (mine?.status === 'pending') {
    const t = new Date(mine.created), hm = `${t.getDate()}.${String(t.getMonth() + 1).padStart(2, '0')}, ${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
    box.innerHTML = `<div class="paystate wait" role="status"><h2>Chekingizni tekshiryapmiz</h2><p>${planName(mine.plan_days ?? 0)}${mine.amount ? `, ${som(mine.amount)} so'm` : ''}. Odatda 1–2 soatda javob beramiz.</p>
      <ol class="pay-line"><li class="ok"><b>Chek yuborildi</b><span>${hm}</span></li><li class="now"><b>Admin tekshiradi</b><span>Pul tushganini ko'rib chiqadi</span></li><li><b>Premium ochiladi</b><span>${me?.premium ? "Yangi kunlar qolganiga qo'shiladi" : "Botdan xabar keladi"}</span></li></ol></div>${help}`;
    const was = me?.until || 0; clearInterval(payBox.t);
    payBox.t = setInterval(async () => { // tasdiqlangan zahoti sahifa o'zi yangilanadi
      if (!box.isConnected) return clearInterval(payBox.t);
      const n = document.hidden ? null : await api('pay-info').catch(() => null);
      if (!n || !box.isConnected || n.mine?.status === 'pending') return;
      clearInterval(payBox.t); await refreshMe(); if ((me?.until || 0) > was || me?.premium) route(); else payBox();
    }, 15000);
    return;
  }
  if (!plans.some((x) => x.d === payPlan)) payPlan = (plans.find((x) => x.d === 90) || plans[0]).d;
  const cur = () => plans.find((x) => x.d === payPlan), one = plans.length === 1;
  box.innerHTML = `${mine?.status === 'rejected' ? `<div class="paystate bad" role="status"><b>Oldingi chek qabul qilinmadi${mine.note ? ': ' + esc(mine.note) : ''}.</b> To'g'ri chekni qayta yuboring.</div>` : ''}
    <section class="pay-s"><h2><i>1</i>${one ? 'Tarif' : 'Tarifni tanlang'}</h2>${planCards(plans, payPlan, !one)}</section>
    ${me ? `<div class="pay-two"><section class="pay-s"><h2><i>2</i>Pulni o'tkazing</h2>
        <div class="paycard"><span>Summa</span><b class="pc-sum"><span id="paysum">${som(cur().p)}</span> so'm</b>
          <span>Karta raqami</span><div class="cardno"><b id="cardno">${esc(info.card)}</b><button type="button" id="copy">Nusxa olish</button></div>
          ${info.holder ? `<span>Karta egasi</span><b>${esc(info.holder)}</b>` : ''}</div>
        <p class="mute">Payme, Click, Paynet yoki bank ilovasidan.</p></section>
      <section class="pay-s"><h2><i>3</i>Chekni yuboring</h2>
        <label class="upload" id="up"><input type="file" id="receipt" accept="image/*,.pdf"><span class="up-t"><b>Chek rasmini tanlang</b><small>Skrinshot yoki PDF, 8 MB gacha</small></span></label>
        <button class="btn primary lg" id="sendpay">Chekni yuborish</button><div class="err" role="alert"></div></section></div>`
      : `<a class="btn primary lg" href="#/signin">Saytga kirib, to'lash</a>`}${help}`;
  $$('[name=plan]').forEach((r) => (r.onchange = () => { payPlan = +r.value; $$('.tarif').forEach((l) => l.classList.toggle('on', l.contains(r))); if ($('#paysum')) $('#paysum').textContent = som(cur().p); }));
  if (!me) return;
  $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(info.card.replace(/\s/g, '')); $('#copy').textContent = 'Nusxa olindi'; setTimeout(() => { if ($('#copy')) $('#copy').textContent = 'Nusxa olish'; }, 2500); } catch {} };
  const err = (t) => ($('#paybox .err').textContent = t), send = $('#sendpay');
  $('#receipt').onchange = (e) => {
    const f = e.target.files[0]; err(''); $('#up img')?.remove(); $('#up').classList.toggle('has', !!f);
    $('.up-t').innerHTML = f ? `<b>${esc(f.name)}</b><small>Boshqasini tanlash uchun bosing</small>` : '<b>Chek rasmini tanlang</b><small>Skrinshot yoki PDF, 8 MB gacha</small>';
    if (f?.type.startsWith('image/')) { const im = new Image(); im.alt = ''; im.onload = im.onerror = () => URL.revokeObjectURL(im.src); im.src = URL.createObjectURL(f); $('#up').prepend(im); }
  };
  send.onclick = async () => {
    const f = $('#receipt').files[0];
    if (!f) return err('Avval chek rasmini tanlang');
    if (f.size > 8e6) return err('Fayl 8 MB dan katta. Kichikroq skrinshot yuboring.');
    send.disabled = true; send.textContent = 'Yuborilmoqda...'; err('');
    const r = await fetch(`/api/payments?plan=${payPlan}&ext=` + encodeURIComponent(f.name.split('.').pop()), { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: f }).catch(() => null);
    if (!r?.ok) { err((await r?.json().catch(() => ({})))?.error || "Yuborilmadi. Internetni tekshirib, yana bir urinib ko'ring."); send.disabled = false; send.textContent = 'Chekni yuborish'; return; }
    await payBox(); $('.paystate')?.scrollIntoView({ block: 'center' });
  };
}
async function premium() {
  await refreshMe().catch(() => {});
  if (me?.premium) {
    const forever = me.admin || me.until > 4e12, dl = daysLeft(me.until);
    app.innerHTML = `${pHero('', 'Sizda Premium bor', forever ? 'Sizga hammasi doim ochiq.' : `${untilText(me.until)} amal qiladi, ${dl} kun qoldi.`)}
      ${forever ? '' : `<section class="renew"><h2 class="sec">Obunani uzaytirish</h2><p class="mute">Hozir uzaytirsangiz, qolgan ${dl} kuningiz ham saqlanib qoladi.</p><div class="buy" id="paybox"></div></section>`}
      <h2 class="sec">Sizga ochiq</h2>${perkCards()}`;
    if (!forever) payBox();
    return;
  }
  const [qz, mk, cl] = await Promise.all([api('quizzes').catch(() => []), api('mocks').catch(() => ({ sets: [] })), api('colloc').catch(() => ({}))]), d = { quizzes: qz, mocks: mk.sets, colloc: cl.total || 0, locked: cl.locked || 0 };
  app.innerHTML = (me?.until > 0 ? `<div class="expwarn off">${ic('clock', 18)}<span><b>Premium muddati tugagan</b><small>${new Date(me.until).toLocaleDateString('uz-UZ')} da tugadi, natijalaringiz saqlangan, obunani yangilang</small></span></div>` : '') + offerHTML(d);
  $('#pxgo').onclick = (e) => { e.preventDefault(); $('#paybox').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  payBox();
}

// ---------- Admin: materiallar va a'zolar ----------
const adminTabs = (on) => `<div class="stats" id="astats"></div><div class="tabs">${[['tests', 'Writing'], ['quizzes', 'Reading/Listening/Speaking'], ['materials', 'Premium materiallar'], ['colloc', 'Collocations'], ['payments', "To'lovlar"], ['broadcast', 'Xabar yuborish'], ['dates', 'Imtihon sanalari'], ['users', "A'zolar"], ['results', 'Natijalar']]
  .map(([k, n]) => `<a class="btn${on === k ? ' primary' : ''}" href="#/admin/${k}">${n}</a>`).join('')}</div>`;

// Admin: o'quvchilar natijalari (sertifikat) va fikrlari — kirish sahifasida ko'rinadi
async function adminResults() {
  const list = await api('testimonials');
  const bandIn = (k) => `<label class="bi"><span>${BK[k]}</span><input name="${k}0" inputmode="decimal" placeholder="oldin"><em>›</em><input name="${k}1" inputmode="decimal" placeholder="keyin"></label>`;
  app.innerHTML = `${adminTabs('results')}
    <p class="mute">Bu yerda qo'shilganlar kirish sahifasidagi "O'quvchilarimiz natijalari" va "O'quvchilar fikri" bo'limlarida aylanib ko'rinadi. Sertifikat rasmini qo'yishdan oldin o'quvchidan ruxsat oling va <b>tug'ilgan sana, pasport, candidate number</b> kabi shaxsiy ma'lumotlarni yopib (qirqib) qo'ying.</p>
    <div class="ares">
      <form class="panel" id="resForm"><h3 style="margin-top:0">${ic('trophy', 18)} Natija qo'shish</h3>
        <label>Ism familiya</label><input name="name" required maxlength="80">
        <label>Umumiy band (Overall)</label><input name="overall" required inputmode="decimal" placeholder="7.5">
        <label>Bo'limlar (ixtiyoriy, "oldin" bo'sh qolsa faqat natija chiqadi)</label><div class="bands-in">${['L', 'R', 'W', 'S'].map(bandIn).join('')}</div>
        <label>Fikri (ixtiyoriy)</label><textarea name="quote" rows="3" maxlength="1200"></textarea>
        <label>Sertifikat rasmi (JPG/PNG, ixtiyoriy)</label><input type="file" name="img" accept="image/jpeg,image/png,image/webp">
        <button class="primary">Qo'shish</button><div class="err"></div></form>
      <form class="panel" id="revForm"><h3 style="margin-top:0">${ic('send', 18)} Fikr qo'shish</h3>
        <label>Ism</label><input name="name" required maxlength="80">
        <label>Fikr matni</label><textarea name="quote" rows="6" required maxlength="1200"></textarea>
        <button class="primary">Qo'shish</button><div class="err"></div></form>
    </div>
    <h2 class="sec">Qo'shilganlar (${list.length})</h2>
    <div class="ares-list">${list.map((t) => `<div class="panel row">${t.image ? `<img class="athumb" src="/uploads/${esc(t.image)}" alt="">` : `<span class="av">${esc(initials(t.name))}</span>`}
      <span class="grow"><b>${esc(t.name)}</b> ${t.kind === 'result' ? `<span class="badge gold">Band ${fmtB(t.overall)}</span>` : '<span class="badge">Fikr</span>'}<br><span class="mute small">${esc((t.quote || '').slice(0, 110))}</span></span>
      ${t.kind === 'result' ? `<label class="btn timg">${t.image ? 'Rasmni almashtirish' : 'Rasm qo\'yish'}<input type="file" accept="image/jpeg,image/png,image/webp" data-timg="${t.id}" hidden></label>` : ''}<button data-tdel="${t.id}">O'chirish</button></div>`).join('') || '<p class="mute">Hali hech narsa qo\'shilmagan.</p>'}</div>`;
  const fail = (f, m) => { f.querySelector('.err').textContent = m; };
  $('#resForm').onsubmit = async (e) => {
    e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f)), btn = f.querySelector('button'); fail(f, ''); btn.disabled = true;
    try {
      let image = null; const file = f.img.files[0];
      if (file) { const r = await fetch('/api/admin/timg', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: file }); const j = await r.json(); if (!r.ok) throw new Error(j.error); image = j.file; }
      const n = (v) => String(v || '').replace(',', '.').trim();
      await api('admin/testimonials', { kind: 'result', name: d.name, overall: n(d.overall), quote: d.quote, image, bands: Object.fromEntries(['L', 'R', 'W', 'S'].map((k) => [k, [n(d[k + '0']), n(d[k + '1'])]])) });
      adminResults();
    } catch (x) { fail(f, x.message); btn.disabled = false; }
  };
  $('#revForm').onsubmit = async (e) => {
    e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f)); fail(f, '');
    try { await api('admin/testimonials', { kind: 'review', name: d.name, quote: d.quote }); adminResults(); } catch (x) { fail(f, x.message); }
  };
  $$('[data-timg]').forEach((inp) => (inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return; inp.closest('label').firstChild.textContent = 'Yuklanmoqda…';
    try { const r = await fetch('/api/admin/timg', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: f }); const j = await r.json(); if (!r.ok) throw new Error(j.error);
      await api(`admin/testimonials/${inp.dataset.timg}/image`, { image: j.file }); adminResults(); } catch (x) { alert(x.message); adminResults(); }
  }));
  $$('[data-tdel]').forEach((b) => (b.onclick = async () => { if (await ask("O'chirilsinmi?")) { await api(`admin/testimonials/${b.dataset.tdel}/delete`, {}); adminResults(); } }));
}

async function adminMaterials() {
  const all = await api('materials');
  app.innerHTML = `${adminTabs('materials')}
  <div class="panel"><label>Bo'lim</label><select id="section">${[...SECTIONS, ['free-articles', '', 'Articles (ochiq)'], ['podcasts', '', 'Podcast (ochiq)'], ['lessons', '', 'Lessons (premium)'], ['idp', '', "IDP / imtihon sanalari (ochiq)"]].map(([k, , n]) => `<option value="${k}">${n}</option>`).join('')}</select>
    <label>Fayllar (bir nechtasini birga tanlash mumkin: PDF, HTML, MP3, MP4, rasm, DOCX, ZIP)</label><input type="file" id="files" multiple>
    <button class="primary wide" id="upload">Fayllarni yuklash</button><div class="mute" id="state"></div></div>
  <form class="panel"><label>Yoki matnli post: sarlavha</label><input name="title" required><label>Matn</label><textarea name="body" rows="6" required></textarea>
    <button class="primary wide">Postni qo'shish (yuqorida tanlangan bo'limga)</button></form>
  <div class="err"></div>
  ${all.map((m) => `<div class="panel row"><span>${esc(m.title)}<br><span class="mute">${esc(SECTIONS.find((s) => s[0] === m.section)?.[2] || m.section)}</span></span><button data-del="${m.id}">O'chirish</button></div>`).join('')}`;
  const sel = $('#section');
  sel.value = store.get('admin:section') || SECTIONS[0][0];
  sel.onchange = () => store.set('admin:section', sel.value);
  $('#upload').onclick = async (e) => {
    const files = [...$('#files').files];
    if (!files.length) return;
    e.target.disabled = true;
    const errors = [];
    for (const [i, f] of files.entries()) {
      $('#state').textContent = `Yuklanmoqda ${i + 1}/${files.length}: ${f.name}`;
      try {
        const r = await fetch(`/api/admin/upload?section=${sel.value}&name=${encodeURIComponent(f.name)}`, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: f });
        if (!r.ok) errors.push(f.name + ': ' + (await r.json()).error);
      } catch { errors.push(f.name + ': yuklanmadi'); }
    }
    await adminMaterials();
    $('.err').textContent = errors.join('; ');
  };
  $('form').onsubmit = async (e) => {
    e.preventDefault();
    try { await api('admin/posts', { section: sel.value, ...Object.fromEntries(new FormData(e.target)) }); await adminMaterials(); }
    catch (x) { $('.err').textContent = x.message; }
  };
  $$('[data-del]').forEach((b) => (b.onclick = async () => {
    if ((await ask("O'chirilsinmi?"))) { await api(`admin/materials/${b.dataset.del}/delete`, {}); await adminMaterials(); }
  }));
}

let ufilter = 'all';
async function adminUsers() {
  const users = await api('admin/users'), now = Date.now();
  const st = (u) => u.premium_until > 4e12 ? 'forever' : u.premium_until > now ? (u.premium_until - now < 7 * 864e5 ? 'soon' : 'active') : u.premium_until > 0 ? 'expired' : 'free';
  const F = [['all', 'Hammasi'], ['prem', 'Premium'], ['soon', '7 kunda tugaydi'], ['expired', 'Muddati tugagan'], ['free', 'Bepul']];
  const match = { all: () => true, prem: (u) => ['forever', 'active', 'soon'].includes(st(u)), soon: (u) => st(u) === 'soon', expired: (u) => st(u) === 'expired', free: (u) => st(u) === 'free' };
  const cnt = Object.fromEntries(F.map(([k]) => [k, users.filter(match[k]).length]));
  const total = users.reduce((a, u) => a + u.paid, 0);
  app.innerHTML = `${adminTabs('users')}
    <div class="ufilters"><input id="find" placeholder="Ism yoki login bo'yicha qidirish">
      <div class="tabs">${F.map(([k, n]) => `<button data-f="${k}" class="${ufilter === k ? 'on' : ''}">${n} <small>${cnt[k]}</small></button>`).join('')}</div></div>
    <p class="mute small">Jami tasdiqlangan to'lovlar: <b>${som(total)} so'm</b></p><div id="list"></div>`;
  const tag = (u) => ({ forever: '<span class="badge gold">Doimiy</span>', active: `<span class="badge free">Premium, ${daysLeft(u.premium_until)} kun</span>`, soon: `<span class="badge warn">${daysLeft(u.premium_until)} kun qoldi</span>`, expired: '<span class="badge bad">Tugagan</span>', free: '<span class="badge">Bepul</span>' })[st(u)];
  const ago = (t) => { if (!t) return '—'; const d = Math.floor((now - t) / 864e5); return d < 1 ? 'bugun' : d === 1 ? 'kecha' : `${d} kun oldin`; };
  const draw = () => {
    const text = $('#find').value.toLowerCase().replace(/^@/, '');
    const list = users.filter(match[ufilter]).filter((u) => (u.username + ' ' + u.login).toLowerCase().includes(text));
    $('#list').innerHTML = list.slice(0, 300).map((u) => `<div class="panel urow" data-u="${u.id}">
      <div class="uhead"><span><b>${esc(u.username)}</b> ${tag(u)}<br><span class="mute small">Premium: ${u.premium_until > 0 ? untilText(u.premium_until) : 'yo\'q'}, Ro'yxatdan: ${new Date(u.created).toLocaleDateString('uz-UZ')}, Oxirgi kirish: ${ago(u.last_seen)}</span></span>
        <span class="ustats"><span><b>${u.tests}</b> test</span><span><b>${fmtT(u.sec)}</b></span><span><b>${som(u.paid)}</b> so'm</span></span>
        <button class="link" data-open="${u.id}">Batafsil</button></div>
      <div class="ubody" hidden></div></div>`).join('') + (list.length > 300 ? `<p class="mute">Yana ${list.length - 300} ta — qidiruvdan foydalaning.</p>` : '') || '<p class="mute">Foydalanuvchi topilmadi.</p>';
    $$('[data-open]').forEach((b) => (b.onclick = () => openUser(b.closest('.urow'))));
  };
  async function openUser(row) {
    const body = row.querySelector('.ubody');
    if (!body.hidden) { body.hidden = true; return; }
    body.hidden = false; body.innerHTML = '<p class="mute">Yuklanmoqda…</p>';
    const d = await api('admin/users/' + row.dataset.u);
    const ps = { pending: 'kutilmoqda', approved: 'tasdiqlangan', rejected: 'rad etilgan' };
    body.innerHTML = `<div class="ugrid">
      <div><h4>Premium boshqaruvi</h4>
        <p class="mute small">Hozir: ${d.premium_until > now ? untilText(d.premium_until) : 'Premium yo\'q'}${d.premium_until > now && d.premium_until < 4e12 ? ` (${daysLeft(d.premium_until)} kun)` : ''}</p>
        <div class="ubtns">${[[30, '+1 oy'], [90, '+3 oy'], [180, '+6 oy'], [365, '+1 yil'], [-1, 'Doimiy']].map(([v, n]) => `<button data-days="${v}">${n}</button>`).join('')}<button data-days="0" class="dangerb">Bekor qilish</button></div>
        <div class="udate"><input type="date" value="${d.premium_until > now && d.premium_until < 4e12 ? new Date(d.premium_until + 5 * 36e5).toISOString().slice(0, 10) : ''}"><button data-setdate>Sanani belgilash</button></div>
        <label class="small"><input type="checkbox" data-notify checked> O'quvchiga botda xabar yuborilsin</label></div>
      <div><h4>To'lovlar</h4>${d.payments.map((p) => `<div class="small">#${p.id}, ${new Date(p.created).toLocaleDateString('uz-UZ')}, ${planName(p.plan_days ?? 0)}${p.amount ? ', ' + som(p.amount) + " so'm" : ''}, <b>${ps[p.status] || p.status}</b></div>`).join('') || '<p class="mute small">To\'lov yo\'q</p>'}
        <h4>Faollik</h4><div class="small">Bugun ${fmtT(d.time.today)}, bu hafta ${fmtT(d.time.week)}, jami ${fmtT(d.time.total)}${d.goal ? `, Maqsad: band ${d.goal}` : ''}${d.exam_date ? `, Imtihon: ${d.exam_date}` : ''}</div>
        ${d.attempts.map((a) => `<div class="small mute">${esc(a.title || 'Test')}, ${a.band != null ? 'band ' + a.band : a.status}, ${new Date(a.created).toLocaleDateString('uz-UZ')}</div>`).join('')}</div></div>`;
    const go = async (payload, msg) => {
      if (msg && !(await ask(msg))) return;
      await api(`admin/users/${row.dataset.u}/premium`, { ...payload, notify: body.querySelector('[data-notify]').checked });
      const keep = row.dataset.u; await adminUsers(); adminStats();
      const r = document.querySelector(`.urow[data-u="${keep}"]`); if (r) openUser(r);
    };
    body.querySelectorAll('[data-days]').forEach((b) => (b.onclick = () => go({ days: +b.dataset.days }, b.dataset.days === '0' ? 'Premium bekor qilinsinmi? Materiallar darhol yopiladi.' : null)));
    body.querySelector('[data-setdate]').onclick = () => { const v = body.querySelector('[type=date]').value; if (v) go({ until: v }); };
  }
  $('#find').oninput = draw;
  $$('[data-f]').forEach((b) => (b.onclick = () => { ufilter = b.dataset.f; $$('[data-f]').forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
  draw();
}

// ---------- marshrut ----------
const fail = (e) => { failView(e); if (e.net) waitNet(); };
// aloqa qaytishi bilan sahifa o'zi ochiladi
function waitNet() { const box = $('.netfail'), T = setInterval(async () => { if (!box?.isConnected) return clearInterval(T); try { if ((await fetch('/api/me', { cache: 'no-store' })).ok) { clearInterval(T); if (box.isConnected) location.reload(); } } catch {} }, 4000); }
const failView = (e) => (app.innerHTML = e.net ? `<div class="empty netfail"><b>${esc(e.message)}</b><span>Aloqa qaytishi bilan sahifa o'zi ochiladi.</span><div class="cta"><button type="button" class="primary" onclick="location.reload()">Qayta yuklash</button></div></div>` : e.channel
  ? `<div class="auth"><div class="auth-card"><h2>Kanalga a'zo bo'ling</h2>
      <p class="mute">Bepul testlar <b>${esc(e.channel)}</b> kanali a'zolari uchun. Kanalda har kuni foydali narsalar chiqadi.</p>
      <a class="btn primary lg wide" href="https://t.me/${esc(e.channel.replace(/^@/, ''))}" target="_blank" rel="noopener">Kanalga o'tish</a>
      <button class="wide" onclick="route()">A'zo bo'ldim, tekshirish</button>
      <p class="mute small">Premium olganlar a'zo bo'lishi shart emas.</p></div></div>`
  : `<div class="empty"><b>${esc(e.message)}</b><span>Havola eskirgan bo'lishi mumkin. Sahifani yangilang yoki bosh sahifaga qayting.</span><div class="cta"><a class="btn primary" href="#/">Bosh sahifa</a><button type="button" onclick="route()">Qayta yuklash</button></div></div>`);
// yuklanguncha sahifaning taxminiy shakli ko'rinadi
const skeleton = (h) => `<div class="sk" aria-hidden="true">${!h || h === 'about' ? '<i class="sk-h"></i>' : '<i class="sk-t"></i><i class="sk-p"></i>'}${/^(practice\/|mock|mistakes|progress|leaderboard)/.test(h) ? '<i class="sk-r"></i>'.repeat(6) : '<div><i></i><i></i><i></i></div><i class="sk-r"></i><i class="sk-r"></i>'}</div>`;
async function route() {
  cleanup?.(); cleanup = null;
  if (TG?.BackButton) { if (location.hash.length > 2) TG.BackButton.show(); else TG.BackButton.hide(); }
  const view = (app = document.createElement('div'));
  root.replaceChildren(view);
  const loading = setTimeout(() => { if (!view.childNodes.length) view.innerHTML = skeleton(location.hash.slice(2)); }, 90);
  root.classList.remove('enter'); void root.offsetWidth; root.classList.add('enter');
  scrollTo(0, 0);
  const [page, a, b, c] = location.hash.slice(2).split('/');
  if (TRACK_PAGES[page] && TRACK_PAGES[page] !== track) setTrack(TRACK_PAGES[page]);
  document.body.classList.toggle('at-home', !page || page === 'about' || (['practice', 'tkt'].includes(page) && !a));
  const nav = page === 'tkt' && a === 'terms' ? 'terms' : page === 'practice' ? ({ collocations: 'collocations', premium: 'premium' }[a] ?? 'practice')
    : { '': 'home', words: 'collocations', test: c ? 'mock' : 'practice', quiz: b ? 'mock' : window.QSKILL === 'tkt' ? 'tkt' : 'practice', result: 'progress', materials: 'practice', typing: 'practice', profile: 'profile', plan: 'home', start: 'home', fix: 'mistakes' }[page || ''] ?? page;
  const meNav = ['progress', 'mistakes', 'leaderboard'].includes(nav);
  const tab = meNav ? 'me' : nav;
  document.querySelectorAll('[data-nav]').forEach((x) => x.classList.toggle('on', x.dataset.nav === nav || (meNav && x.dataset.nav === 'progress')));
  document.getElementById('premLink')?.toggleAttribute('hidden', !!me?.premium);
  document.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('on', x.dataset.tab === tab));
  const pages = {
    tkt: () => (a === 'terms' ? tktTerms() : tktPage()), typing: typingPage, words: wordsPage, profile: profilePage, plan: planPage, start: startPage, 'tkt-reg': tktRegPage, about: aboutPage, '': () => (track === 'tkt' ? tktHome() : home()), signin, progress, materials: () => location.replace('#/practice/articles'), leaderboard: leaderboardPage,
    mistakes: () => mistakesPage(a), fix: () => (me ? fixRun(+a, +b || 0) : signin()), mock: () => (a === 'run' ? mockRun(+b) : mockPage()),
    idp: examPage,
    practice: async () => { if (!a) return hubPage();
      const k = { 'cd-tests': 'listening', 'writing-questions': 'writing' }[a || ''] ?? a;
      return ['listening', 'reading', 'speaking'].includes(k) ? skillTests(k) : k === 'writing' ? practice() : k === 'premium' ? (await refreshMe(), premium()) : TABS.some((t) => t[0] === k) ? sectionPage(k) : skillTests('listening'); },
    test: () => (me ? exam(+a, +b || 0, c) : signin()),
    quiz: () => (me ? quiz(+a, b) : signin()),
    result: () => (me ? result(+a) : signin()),
    premium: () => { location.replace('#/practice/premium' + (a ? '/' + a : '')); },
    admin: async () => { if (!me?.admin) return signin(); await ({ colloc: async () => { app.innerHTML = adminTabs('colloc') + '<div id="cadm"></div>'; await adminColloc($('#cadm')); }, materials: adminMaterials, users: adminUsers, quizzes: adminQuizzes, dates: adminDates, payments: adminPayments, results: adminResults, broadcast: adminBroadcast }[a] || admin)(); adminStats(); },
  };
  try { await (pages[page || ''] || home)(); } catch (e) { fail(e); } finally { clearTimeout(loading); }
}
const setTheme = (t) => { document.documentElement.dataset.theme = t; store.set('theme', t); tintApp(); };
// telefon va Telegram oynasining yuqori qismi ham sayt rangida bo'ladi
function tintApp() {
  const c = document.documentElement.dataset.theme === 'dark' ? '#17111f' : '#ffffff', tg = window.Telegram?.WebApp; document.querySelector('meta[name=theme-color]')?.setAttribute('content', c);
  if (tg?.initData && tg.isVersionAtLeast?.('6.9')) try { tg.setHeaderColor(c); tg.setBackgroundColor(c); if (tg.isVersionAtLeast('7.10')) tg.setBottomBarColor(c); } catch {}
}
// Telegram ichida: orqaga tugmasi, bosilganda yengil tebranish, testda oyna surilib yopilib ketmaydi
function tgFeel(tg) {
  const v = (x) => tg.isVersionAtLeast?.(x);
  if (v('7.7')) try { tg.disableVerticalSwipes(); } catch {}
  if (v('6.1')) {
    const B = tg.BackButton, upd = () => (location.hash.replace(/^#\/?/, '') ? B.show() : B.hide());
    B.onClick(() => { const b = document.querySelector('.hx-back,#back'); if (b) return b.click(); if (/^#\/(quiz|test|fix)\//.test(location.hash)) location.hash = '#/practice'; else history.length > 1 ? history.back() : (location.hash = '#/'); });
    addEventListener('hashchange', upd); upd();
    document.addEventListener('click', (e) => { if (e.target.closest?.('.tabbar a,.ptabs a,.seg button,.rg button,.btn')) tg.HapticFeedback?.impactOccurred('light'); }, true);
  }
}
// "Ilova qilib o'rnatish" taklifi: telefonda, o'rnatilmagan bo'lsa
let instEvt = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); instEvt = e; drawInst(); });
addEventListener('appinstalled', () => { store.set('inst', 1); drawInst(); });
function drawInst() {
  const box = document.getElementById('inst'); if (!box) return;
  const tg = window.Telegram?.WebApp, inTg = !!tg?.initData, own = matchMedia('(display-mode:standalone)').matches || navigator.standalone;
  const ios = !inTg && /iPhone|iPad/.test(navigator.userAgent), can = inTg ? tg.isVersionAtLeast?.('8.0') : !!instEvt;
  if (own || store.get('inst') || innerWidth > 820 || !(can || ios)) { box.innerHTML = ''; return; }
  box.innerHTML = `<section class="inst"><img src="/app-192.png" alt=""><div><b>Telefonga ilova qilib qo'ying</b><p>${can ? "Bosh ekrandan bir bosishda ochiladi." : `Safari'da "Ulashish" tugmasini, keyin "Bosh ekranga qo'shish"ni bosing.`}</p></div>${can ? '<button class="btn" id="insty">O\'rnatish</button>' : ''}<button class="inst-x" aria-label="Yopish">×</button></section>`;
  box.querySelector('.inst-x').onclick = () => { store.set('inst', 1); drawInst(); };
  if (can) box.querySelector('#insty').onclick = async () => { if (inTg) return tg.addToHomeScreen(); const e = instEvt; instEvt = null; e.prompt(); await e.userChoice.catch(() => {}); drawInst(); };
}
setTheme(store.get('theme') || 'light');
document.getElementById('theme').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
addEventListener('hashchange', route);
async function start() {
  const tg = window.Telegram?.WebApp;
  if (tg?.initData) {
    tg.ready(); tg.expand();
    if (!store.get('theme') && tg.colorScheme === 'dark') setTheme('dark');
    document.documentElement.dataset.miniapp = '1';
    tintApp(); tgFeel(tg);
    try { await api('tg-login', { initData: tg.initData }); } catch (e) { console.warn(e.message); }
  }
  await refreshMe();
  if (me?.ask && location.hash.length < 3) history.replaceState(null, '', '#/start');
  await route();
}
start().catch(fail);

// --- faol mashq vaqtini hisoblash: sahifa ochiq va oxirgi 2 daqiqada harakat bo'lsa (test/mock oynasida esa doim)
(() => {
  let acc = 0, lastAct = Date.now();
  const act = () => { lastAct = Date.now(); };
  ['pointerdown', 'keydown', 'scroll', 'touchstart', 'mousemove'].forEach((e) => addEventListener(e, act, { passive: true, capture: true }));
  addEventListener('message', (e) => { if (e.data?.tx && e.data.t === 'act') act(); }); // tayyor HTML test ichidagi harakat
  const examPage = () => /^#\/(quiz|test|mock|fix)\//.test(location.hash), playing = () => [...document.querySelectorAll('audio,video')].some((m) => !m.paused);
  setInterval(() => {
    if (!me || document.hidden) return;
    if (Date.now() - lastAct < (examPage() ? 600000 : 120000) || playing()) acc++;
  }, 1000);
  const flush = (keep) => {
    if (!me || acc < 5) return;
    const sec = Math.min(acc, 60); acc -= sec;
    fetch('/api/ping', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sec }), keepalive: !!keep, credentials: 'same-origin' })
      .then((r) => r.json()).then((r) => { if (r.ok && me?.time) { me.time.today += r.added; me.time.week += r.added; } }).catch(() => {});
  };
  setInterval(() => flush(), 30000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(true); });
  addEventListener('pagehide', () => flush(true));
})();

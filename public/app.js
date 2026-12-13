const app = document.getElementById('app');
let me = null, cleanup = null;
const SECTIONS = [
  ['cd-tests', '💻', 'CD IELTS Tests'], ['support', '🤝', 'IDP & BC IELTS 24/7 Support'], ['collocations', '🔤', 'Collocations with Uzbek Translations'],
  ['books', '📚', 'TBV Publishing Books'], ['writing-questions', '✍️', 'Real Exam Writing Questions'], ['shadowing', '🎙', 'Shadowing'],
  ['articles', '📰', 'Article Challenge'], ['listening', '🎧', 'Listening Stop-Repeat-Write: 27-Day Challenge'], ['bonus', '🎁', 'Bonus'],
];
const linkify = (s) => esc(s).replace(/https?:\/\/[^\s<]+/g, (u) => `<a href="${u}" target="_blank" rel="noopener"><u>${u}</u></a>`);
const filters = { q: '', part: 0, type: '', real: false, sort: 'old' };

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, el = app) => el.querySelector(s);
const $$ = (s, el = app) => [...el.querySelectorAll(s)];
const words = (s) => (s.trim().match(/[A-Za-z0-9’'\-.,%]*[A-Za-z0-9][A-Za-z0-9’'\-.,%]*/g) || []).length;
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} },
};

async function api(url, body) {
  const r = await fetch('/api/' + url, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Xatolik yuz berdi');
  return j;
}

async function refreshMe() {
  me = (await api('me')).user;
  document.getElementById('adminLink').hidden = !me?.admin;
  const box = document.getElementById('account');
  box.innerHTML = me
    ? `<b>${esc(me.username)}</b><div class="mute">Bugun AI tekshiruv: ${me.admin ? 'cheksiz' : me.left + ' ta qoldi'}</div><div class="mute">${me.premium ? ic('premium', 13) + ' Premium' : 'Oddiy hisob'}</div><button class="wide">Chiqish</button>`
    : `<div class="mute">Natijalar saqlanishi uchun kiring</div><a class="btn primary wide" href="#/signin">Kirish</a>`;
  const out = box.querySelector('button');
  if (out) out.onclick = async () => { await api('logout', {}); await refreshMe(); location.hash = '#/'; route(); };
}

// ---------- Practice ----------
async function practice() {
  const tests = await api('tests');
  const types = [...new Set(tests.flatMap((t) => [t.task1_type, t.task2_type]).filter(Boolean))].sort();
  app.innerHTML = `
  ${skillTabs('writing-questions')}
  <div class="tools">
    <input id="q" placeholder="Test nomi bo'yicha qidirish" value="${esc(filters.q)}">
    <div class="tabs">${['Full test', 'Task 1', 'Task 2'].map((n, i) => `<button data-part="${i}">${n}</button>`).join('')}</div>
    <select id="type"><option value="">Barcha turlar</option>${types.map((t) => `<option ${t === filters.type ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>
    <select id="sort"><option value="old">Tartib bo'yicha</option><option value="new">Yangilari oldin</option></select>
  </div>
  ${tabHero('writing-questions', '<p id="count" class="mute"></p>')}
  <div class="tabs"><button data-real="0">Hammasi</button><button data-real="1">${ic('crown', 15)} Real Exam</button></div>
  <div class="grid" id="grid"></div><h2 class="sec" style="margin-top:28px">Fayllar</h2><div id="mat"></div>`;
  materialsBlock('writing-questions').then((h) => { if ($('#mat')) $('#mat').innerHTML = h; });
  $('#sort').value = filters.sort;

  const draw = () => {
    const part = filters.part;
    let list = tests.filter((t) => (!filters.real || t.real_exam)
      && t.title.toLowerCase().includes(filters.q.toLowerCase())
      && (part === 0 ? true : t['task' + part])
      && (!filters.type || (part !== 2 && t.task1_type === filters.type) || (part !== 1 && t.task2_type === filters.type)));
    if (filters.sort === 'new') list = [...list].reverse();
    $('#count').textContent = list.length + ' ta test';
    $$('[data-part]').forEach((b) => b.classList.toggle('on', +b.dataset.part === part));
    $$('[data-real]').forEach((b) => b.classList.toggle('on', !!+b.dataset.real === filters.real));
    $('#grid').innerHTML = list.map((t) => {
      const show1 = part !== 2 && t.task1, show2 = part !== 1 && t.task2;
      const n = (show1 ? 1 : 0) + (show2 ? 1 : 0);
      return `<div class="card">
        <div class="card-head"><span class="tile sm">${ic('writing')}</span><span class="badge">${show1 && show2 ? 'Full test' : show1 ? 'Task 1' : 'Task 2'}</span><span class="badge ${t.premium ? 'gold' : 'free'}">${t.premium ? 'Premium' : 'Free'}</span></div><h3>${esc(t.title)}</h3>
        <div class="mute">Writing · ${n} task · ${show1 && show2 ? 60 : show1 ? 20 : 40} min</div>
        <div>${[show1 && t.task1_type, show2 && t.task2_type].filter(Boolean).map((x) => `<span class="chip">${esc(x)}</span>`).join('')}</div>
        ${show1 ? `<div class="clamp"><b>Task 1:</b> ${esc(t.task1)}</div>` : ''}
        ${show2 ? `<div class="clamp"><b>Task 2:</b> ${esc(t.task2)}</div>` : ''}
        <a class="btn" href="${!me ? '#/signin' : t.locked ? '#/practice/premium' : `#/test/${t.id}/${part}`}">${!me ? 'Boshlash uchun kiring' : t.locked ? 'Premium uchun' : 'Boshlash'}</a>
      </div>`;
    }).join('') || '<p class="mute">Test topilmadi.</p>';
  };
  $('#q').oninput = (e) => { filters.q = e.target.value; draw(); };
  $('#type').onchange = (e) => { filters.type = e.target.value; draw(); };
  $('#sort').onchange = (e) => { filters.sort = e.target.value; draw(); };
  $$('[data-part]').forEach((b) => (b.onclick = () => { filters.part = +b.dataset.part; draw(); }));
  $$('[data-real]').forEach((b) => (b.onclick = () => { filters.real = !!+b.dataset.real; draw(); }));
  draw();
}

// ---------- Kirish ----------
function signin() {
  app.innerHTML = `<form class="box panel">
    <h2>Kirish / ro'yxatdan o'tish</h2>
    <input name="username" placeholder="Login" autocomplete="username" required>
    <input name="password" type="password" placeholder="Parol (kamida 8 belgi)" autocomplete="current-password" required>
    <button class="primary wide" value="login">Kirish</button>
    <button class="wide" value="register">Yangi hisob ochish</button>
    <div class="err"></div></form>`;
  $('form').onsubmit = async (e) => {
    e.preventDefault();
    try {
      await api(e.submitter.value, Object.fromEntries(new FormData(e.target)));
      await refreshMe(); location.hash = '#/';
    } catch (x) { $('.err').textContent = x.message; }
  };
}

// ---------- Test ishlash ----------
async function exam(id, part) {
  const t = await api('tests/' + id);
  const tasks = [1, 2].filter((n) => t['task' + n] && (!part || part === n));
  if (!tasks.length) throw new Error('Bu testda bunday task yo\'q');
  const limit = (tasks.length === 2 ? 60 : tasks[0] === 1 ? 20 : 40) * 60;
  const key = `draft:${me.username}:${id}:${part}`;
  const draft = store.get(key) || { start: Date.now(), answer1: '', answer2: '' };
  let cur = tasks[0];
  app.innerHTML = `
  <div class="exam-top">
    <a class="btn" href="#/">← Chiqish</a>
    <div class="tabs">${tasks.map((n) => `<button data-t="${n}">Task ${n}</button>`).join('')}</div>
    <span class="timer"></span>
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
  const elapsed = () => Math.round((Date.now() - draft.start) / 1000);
  const tick = () => {
    const left = limit - elapsed(), a = Math.abs(left);
    const el = $('.timer');
    el.textContent = (left < 0 ? '+' : '') + Math.floor(a / 60) + ':' + String(a % 60).padStart(2, '0');
    el.classList.toggle('over', left < 0);
  };
  store.set(key, draft);
  const timer = setInterval(tick, 1000);
  cleanup = () => clearInterval(timer);
  $('#submit').onclick = async (e) => {
    const short = tasks.filter((n) => words(draft['answer' + n]) < (n === 1 ? 150 : 250));
    if (!confirm(short.length ? `Task ${short.join(' va ')} da so'z soni yetarli emas. Baribir topshirasizmi?` : 'Javoblarni topshirasizmi?')) return;
    e.target.disabled = true;
    try {
      const r = await api('attempts', { testId: id, part, answer1: draft.answer1, answer2: draft.answer2, seconds: elapsed() });
      store.del(key); await refreshMe(); location.hash = '#/result/' + r.id;
    } catch (x) { $('.err').textContent = x.message; e.target.disabled = false; }
  };
  show(cur); tick();
}

// ---------- Natija ----------
const STATUS = {
  pending: 'AI javobingizni tekshiryapti. Bu odatda bir necha daqiqagacha vaqt oladi...',
  error: "Tekshirishda xatolik bo'ldi. Javobingiz saqlangan.",
  limit: 'Bugungi AI tekshiruv limiti tugadi. Javobingiz saqlangan, ertaga tekshirtirishingiz mumkin.',
  nokey: 'AI tekshiruv hali yoqilmagan. Javobingiz saqlangan.',
};
async function result(id) {
  let timer, alive = true;
  cleanup = () => { alive = false; clearTimeout(timer); };
  const load = async () => {
    const a = await api('attempts/' + id);
    if (!alive) return;
    const names = { task: 'Task response', coherence: 'Coherence', lexis: 'Vocabulary', grammar: 'Grammar' };
    const list = (title, items) => (items?.length ? `<h4>${title}</h4><ul>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
    if (a.skill === 'reading' || a.skill === 'listening') {
      app.innerHTML = `<a class="btn" href="#/progress">← Natijalar</a><h2>${esc(a.snapshot.title)}</h2>
        <div class="panel"><div class="mute">Taxminiy band</div><div class="band">${Number(a.band)}</div><b>${a.result.correct} / ${a.result.total} to'g'ri</b></div>
        ${a.result.rows.map((r) => `<div class="panel row"><span><b>${r.n}.</b> ${esc(r.given) || '—'} ${r.ok ? '' : `→ <b>${esc(r.answer)}</b>`}<br><span class="mute">${esc(r.type)}</span></span><span>${r.ok ? '✅' : '❌'}</span></div>`).join('')}`;
      return;
    }
    if (a.skill === 'speaking') {
      const r = a.result?.speaking, said = JSON.parse(a.answer1);
      app.innerHTML = `<a class="btn" href="#/progress">← Natijalar</a><h2>${esc(a.snapshot.title)}</h2>
        ${r ? `<div class="panel"><div class="mute">AI taxmini (talaffuz baholanmaydi)</div><div class="band">${Number(r.band)}</div><p>${esc(r.summary)}</p>
          <div class="scores">${['fluency', 'lexis', 'grammar'].map((k) => `<div><b>${esc(r.criteria[k])}</b><span class="mute">${k}</span></div>`).join('')}</div>
          ${list('Yaxshi tomonlari', r.strengths)}${list('Nimani yaxshilash kerak', r.improvements)}
          ${(r.corrections || []).map((c) => `<div class="fix"><s>${esc(c.original)}</s><br><b>${esc(c.better)}</b><div class="mute">${esc(c.why)}</div></div>`).join('')}</div>`
          : `<div class="panel">${STATUS[a.status] || ''}${a.status !== 'pending' ? ' <button id="retry">Tekshirish</button>' : ''}</div>`}
        ${a.snapshot.questions.map((x, i) => `<div class="panel"><b>${esc(x)}</b><p class="pre">${esc(said[i]) || '—'}</p></div>`).join('')}`;
      const again = $('#retry');
      if (again) again.onclick = async () => { await api(`attempts/${id}/grade`, {}); load(); };
      if (a.status === 'pending') timer = setTimeout(() => load().catch(fail), 4000);
      return;
    }
    const block = (n) => {
      const prompt = a.snapshot['task' + n];
      if (!prompt) return '';
      const r = a.result?.['task' + n];
      return `<div class="panel"><div class="row"><h3>Task ${n}</h3>${r ? `<span class="band">${Number(r.band)}</span>` : ''}</div>
        ${r ? `<p>${esc(r.summary)}</p>
          <div class="scores">${Object.entries(names).map(([k, v]) => `<div><b>${esc(r.criteria?.[k] ?? '—')}</b><span class="mute">${v}</span></div>`).join('')}</div>
          ${list('Yaxshi tomonlari', r.strengths)}${list('Nimani yaxshilash kerak', r.improvements)}
          ${r.corrections?.length ? '<h4>Tuzatishlar</h4>' + r.corrections.map((c) => `<div class="fix"><s>${esc(c.original)}</s><br><b>${esc(c.better)}</b><div class="mute">${esc(c.why)}</div></div>`).join('') : ''}` : ''}
        <details><summary>Savol va javobingiz</summary><p class="pre mute">${esc(prompt)}</p><p class="pre">${esc(a['answer' + n]) || '—'}</p><p class="mute">${words(a['answer' + n])} so'z</p></details></div>`;
    };
    const open = $$('details').map((d) => d.open);
    app.innerHTML = `<a class="btn" href="#/progress">← Natijalar</a>
      <h2>${esc(a.snapshot.title)}</h2>
      ${a.status === 'done' ? `<div class="panel"><div class="mute">Umumiy Writing band (AI taxmini, rasmiy IELTS bahosi emas)</div><div class="band">${Number(a.band)}</div></div>`
        : `<div class="panel">${STATUS[a.status] || ''}${a.status !== 'pending' ? ' <button id="retry">Tekshirish</button>' : ''}</div>`}
      ${block(1)}${block(2)}`;
    $$('details').forEach((d, i) => (d.open = !!open[i]));
    const retry = $('#retry');
    if (retry) retry.onclick = async () => { await api(`attempts/${id}/grade`, {}); await refreshMe(); load(); };
    if (a.status === 'pending') timer = setTimeout(() => load().catch(fail), 4000);
    else refreshMe();
  };
  await load();
}

async function progress() {
  if (!me) return signin();
  const list = await api('attempts');
  const label = { pending: 'tekshirilmoqda', error: 'xatolik', limit: 'limit', nokey: 'tekshirilmagan' };
  const chart = ['listening', 'reading', 'writing', 'speaking'].map((k) => {
    const pts = list.filter((a) => a.skill === k && a.status === 'done').map((a) => a.band).reverse().slice(-20);
    if (!pts.length) return '';
    const xy = pts.map((v, i) => `${pts.length === 1 ? 100 : 5 + (i * 190) / (pts.length - 1)},${75 - (v / 9) * 70}`);
    return `<div class="panel" style="margin:0"><b>${k}</b> · oxirgi band ${pts.at(-1)}<svg viewBox="0 0 200 80" style="width:100%"><polyline fill="none" stroke="var(--accent)" stroke-width="2" points="${xy.join(' ')}"/>${xy.map((p) => `<circle r="3" fill="var(--accent)" cx="${p.split(',')[0]}" cy="${p.split(',')[1]}"/>`).join('')}</svg></div>`;
  }).join('');
  const byType = {};
  list.flatMap((a) => a.rows || []).forEach(([t, ok]) => { byType[t] ||= [0, 0]; byType[t][0] += ok ? 1 : 0; byType[t][1]++; });
  const types = Object.entries(byType).map(([t, [ok, n]]) => `<div class="row"><span>${esc(t)}</span><b>${Math.round((ok / n) * 100)}%</b></div><progress max="${n}" value="${ok}" style="width:100%"></progress>`).join('');
  app.innerHTML = `<h2>Natijalarim</h2><div class="grid" style="margin-bottom:14px">${chart}</div>${types ? `<div class="panel"><h3>Savol turlari bo'yicha aniqlik</h3>${types}</div>` : ''}` + (list.map((a) => `<a class="panel row" href="#/result/${a.id}">
    <span><b>${esc(a.title)}</b><br><span class="mute">${new Date(a.created).toLocaleString('uz-UZ')}</span></span>
    <b>${a.status === 'done' ? 'Band ' + Number(a.band) : label[a.status] || ''}</b></a>`).join('') || '<p class="mute">Hali test ishlamagansiz.</p>');
}

// ---------- Admin ----------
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
    if (confirm("Test o'chirilsinmi?")) { await api(`admin/tests/${b.dataset.del}/delete`, {}); await admin(); }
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
async function premium(section) {
  if (!me) return signin();
  const head = skillTabs('premium');
  const hero = (p) => `<div class="hero hero-sm"><span class="tile">${ic('premium', 26)}</span><div><h1>TBV Premium</h1><p>${p}</p></div></div>`;
  const tile = (k, n, sub, link) => `<${link ? `a href="${link}"` : 'div'} class="card"><div class="card-head"><span class="tile sm">${ic(SECTION_IC[k])}</span><span class="badge gold">Premium</span></div><h3>${n}</h3><div class="meta">${sub}</div></${link ? 'a' : 'div'}>`;
  if (!me.premium) {
    app.innerHTML = head + hero(`Bu materiallar faqat Premium a'zolar uchun. A'zo bo'lish uchun administratorga login nomingizni yuboring: <b>${esc(me.username)}</b>`)
      + `<div class="grid">${SECTIONS.map(([k, , n]) => tile(k, n, 'Yopiq')).join('')}</div>`;
    return;
  }
  const all = await api('materials');
  const s = SECTIONS.find((x) => x[0] === section);
  if (!s) {
    app.innerHTML = head + hero('Barcha premium materiallar bir joyda')
      + `<div class="grid">${SECTIONS.map(([k, , n]) => tile(k, n, `${all.filter((m) => m.section === k).length} ta material`, `#/practice/${k === 'listening' ? 'stop-repeat-write' : k}`)).join('')}</div>`;
    return;
  }
  const items = all.filter((m) => m.section === section);
  app.innerHTML = `${head}<div class="hero hero-sm"><span class="tile">${ic(SECTION_IC[section], 26)}</span><div><h1>${esc(s[2])}</h1><p><a href="#/practice/premium">← Premium</a></p></div></div>
    <input id="find" placeholder="Qidirish" style="max-width:320px;margin-bottom:14px"><div id="list"></div>`;
  const draw = (text = '') => ($('#list').innerHTML = items.filter((m) => (m.title + ' ' + (m.body || '')).toLowerCase().includes(text.toLowerCase()))
    .map((m) => `<div class="panel"><h3 style="margin-top:0">${esc(m.title)}</h3>${mediaOf(m)}</div>`).join('') || '<p class="mute">Hozircha material yo\'q.</p>');
  $('#find').oninput = (e) => draw(e.target.value);
  draw();
}

// ---------- Admin: materiallar va a'zolar ----------
const adminTabs = (on) => `<div class="tabs">${[['tests', 'Writing'], ['quizzes', 'Reading/Listening/Speaking'], ['materials', 'Premium materiallar'], ['dates', 'Imtihon sanalari'], ['users', "A'zolar"]]
  .map(([k, n]) => `<a class="btn${on === k ? ' primary' : ''}" href="#/admin/${k}">${n}</a>`).join('')}</div>`;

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
    if (confirm("O'chirilsinmi?")) { await api(`admin/materials/${b.dataset.del}/delete`, {}); await adminMaterials(); }
  }));
}

async function adminUsers() {
  const users = await api('admin/users');
  app.innerHTML = `${adminTabs('users')}<input id="find" placeholder="Login bo'yicha qidirish" style="max-width:320px;margin-bottom:14px"><div id="list"></div>`;
  const draw = (text = '') => {
    $('#list').innerHTML = users.filter((u) => u.username.toLowerCase().includes(text.toLowerCase().replace(/^@/, ''))).map((u) => `<div class="panel row" style="flex-wrap:wrap">
      <span><b>${esc(u.username)}</b><br><span class="mute">${u.premium_until > Date.now() ? '⭐ ' + new Date(u.premium_until).toLocaleDateString('uz-UZ') + ' gacha' : 'Premium emas'}</span></span>
      <span>${[[30, '+30 kun'], [90, '+90 kun'], [365, '+1 yil'], [0, 'Bekor qilish']].map(([d, n]) => `<button data-id="${u.id}" data-days="${d}">${n}</button>`).join(' ')}</span></div>`).join('') || '<p class="mute">Foydalanuvchi yo\'q.</p>';
    $$('[data-days]').forEach((b) => (b.onclick = async () => {
      if (b.dataset.days === '0' && !confirm('Premium bekor qilinsinmi?')) return;
      await api(`admin/users/${b.dataset.id}/premium`, { days: +b.dataset.days }); await adminUsers();
    }));
  };
  $('#find').oninput = (e) => draw(e.target.value);
  draw();
}

// ---------- marshrut ----------
const fail = (e) => (app.innerHTML = `<p class="err">${esc(e.message)}</p><a class="btn" href="#/">Bosh sahifa</a>`);
async function route() {
  cleanup?.(); cleanup = null;
  const [page, a, b] = location.hash.slice(2).split('/');
  const nav = page === 'practice' ? ({ listening: 'cd-tests', reading: 'cd-tests', speaking: 'cd-tests', writing: 'writing-questions', premium: '' }[a] ?? (a || 'cd-tests'))
    : { '': 'home', test: 'writing-questions', quiz: 'cd-tests', result: 'progress' }[page || ''] ?? page;
  document.querySelectorAll('[data-nav]').forEach((x) => x.classList.toggle('on', x.dataset.nav === nav));
  const pages = {
    '': home, signin, progress,
    idp: examPage,
    practice: async () => (!a || a === 'cd-tests' ? cdTests('') : ['listening', 'reading', 'speaking'].includes(a) ? cdTests(a) : a === 'writing' || a === 'writing-questions' ? practice() : TABS.some((t) => t[0] === a) ? sectionPage(a) : a === 'premium' ? (await refreshMe(), premium(b)) : cdTests('')),
    test: () => (me ? exam(+a, +b || 0) : signin()),
    quiz: () => (me ? quiz(+a) : signin()),
    result: () => (me ? result(+a) : signin()),
    premium: () => { location.replace('#/practice/premium' + (a ? '/' + a : '')); },
    admin: () => (!me?.admin ? signin() : ({ materials: adminMaterials, users: adminUsers, quizzes: adminQuizzes, dates: adminDates }[a] || admin)()),
  };
  try { await (pages[page || ''] || home)(); } catch (e) { fail(e); }
}
const setTheme = (t) => { document.documentElement.dataset.theme = t; store.set('theme', t); };
setTheme(store.get('theme') || 'light');
document.getElementById('theme').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
addEventListener('hashchange', route);
async function start() {
  const tg = window.Telegram?.WebApp;
  if (tg?.initData) {
    tg.ready(); tg.expand();
    document.documentElement.dataset.miniapp = '1';
    try { await api('tg-login', { initData: tg.initData }); } catch (e) { console.warn(e.message); }
  }
  await refreshMe(); await route();
}
start().catch(fail);

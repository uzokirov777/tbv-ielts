// Xatolar daftari, savol turlari tahlili, Mock exam va natija rasmi (sertifikat)

// ---------- Savol turlari: nom, maslahat ----------
const typeKey = (t) => String(t || 'Other').toLowerCase().replace(/\s+/g, ' ').trim();
const TYPE_TIPS = [
  [/not given/, "Matndagi fikrni savol bilan so'zma-so'z solishtiring. Matnda umuman gap yo'q bo'lsa — NOT GIVEN, teskari aytilgan bo'lsa — FALSE/NO."],
  [/heading/, "Avval har bir paragrafning birinchi va oxirgi gapini o'qing: asosiy g'oya shu yerda bo'ladi. Detalga emas, umumiy mavzuga qarang."],
  [/matching|match/, "Kalit so'zlarning sinonimlarini qidiring: matnda savoldagi so'zning o'zi kamdan-kam takrorlanadi."],
  [/multiple|choice/, "Har bir variantni matn bilan tekshiring. Matndagi so'z bor, lekin ma'nosi boshqa bo'lgan variantlar — eng ko'p uchraydigan tuzoq."],
  [/completion|gap|fill|note|summary|sentence|table|form|flow|diagram/, "So'z chegarasini (NO MORE THAN TWO WORDS) va grammatikani tekshiring: bo'sh joyga qaysi so'z turkumi (ot, fe'l) kerakligini oldindan aniqlang."],
  [/map|plan/, "Audio boshlanishidan oldin xaritadagi kirish joyi va yo'nalishlarni belgilab oling: left, right, opposite, next to."],
  [/short answer|question/, "Savoldagi so'roq so'zga (who, when, how many) qarab javob turini oldindan biling."],
];
const tipFor = (t) => (TYPE_TIPS.find(([re]) => re.test(typeKey(t))) || [0, "Xatolar daftarida shu turdagi savollarni qayta ishlab, to'g'ri javob nima uchun to'g'ri ekanini o'qing."])[1];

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
  box.innerHTML = `<div class="panel ta"><div class="row"><h3 style="margin:0">Savol turlari bo'yicha tahlil</h3><a class="link" href="#/mistakes">${ic('notebook', 15)} Xatolar daftari</a></div>
    <p class="mute small" style="margin:6px 0 12px">Barcha Reading va Listening testlaringiz bo'yicha. Eng zaif tomoningiz yuqorida.</p>
    ${rows.map((x) => { const [c, l] = level(x.pct); return `<div class="trow2"><span class="tn">${esc(x.name)}${x.n < 3 ? ' <small class="mute">(kam ma\'lumot)</small>' : ''}</span>
      <span class="bar ${c}"><i style="width:${Math.max(x.pct, 3)}%"></i></span><b>${x.pct}%</b><small class="lvl ${c}">${l}</small><small class="mute cnt">${x.ok}/${x.n}</small></div>`; }).join('')}
    <div id="trec"></div></div>`;
  if (!weak) {
    if (strong) $('#trec').innerHTML = `<div class="tip good">${ic('check', 18)}<div><b>Ajoyib!</b> Barcha savol turlarida natijangiz yaxshi. Eng kuchli tomoningiz — ${esc(strong.name)} (${strong.pct}%).</div></div>`;
    return;
  }
  const quizzes = await api('quizzes').catch(() => []);
  const done = new Set(attempts.map((a) => a.title));
  const recs = quizzes.filter((t) => (t.types || []).some((y) => typeKey(y) === typeKey(weak.name)))
    .sort((a, b) => done.has(a.title) - done.has(b.title) || a.locked - b.locked).slice(0, 3);
  if (!$('#trec')) return;
  $('#trec').innerHTML = `<div class="tip">${ic('target', 20)}<div><b>Eng zaif tomoningiz: ${esc(weak.name)} — ${weak.pct}%</b>
    <p>${esc(tipFor(weak.name))}</p>
    <div class="cta"><a class="btn primary" href="#/mistakes" data-type="${esc(typeKey(weak.name))}">Shu turdagi xatolarni qayta ishlash</a>
    ${recs.map((t) => `<a class="btn" href="${t.locked ? '#/practice/premium' : '#/quiz/' + t.id}">${ic(t.skill, 15)} ${esc(t.title)}${done.has(t.title) ? '' : ' <span class="badge">yangi</span>'}</a>`).join('')}</div></div></div>`;
  $$('#trec [data-type]').forEach((a) => (a.onclick = () => store.set('mfilter', a.dataset.type)));
}

// ---------- Xatolar daftari ----------
// "Mening natijalarim": bitta sahifa, uchta tab
const meTabs = (on) => `<h1 class="me-h">Mening natijalarim</h1><div class="tabs me-tabs">${[['progress', 'progress', 'Natijalar va tahlil'], ['mistakes', 'notebook', 'Xatolar daftari'], ['leaderboard', 'trophy', 'Reyting']]
  .map(([k, i, n]) => `<a class="${k === on ? 'on' : ''}" href="#/${k}">${ic(i, 15)} ${n}</a>`).join('')}</div>`;

// Bosh sahifa: tugallanmagan ishlar
async function resumeBlock() {
  const box = $('#resume');
  if (!box || !me) return;
  const items = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      const pre = `quiz:${me.username}:`, m = k && k.startsWith(pre) && /^\d+$/.test(k.slice(pre.length)) ? [0, k.slice(pre.length)] : null;
      if (m) items.push({ kind: 'quiz', id: +m[1] });
    }
  } catch {}
  const [quizzes, mocks] = await Promise.all([items.length ? api('quizzes').catch(() => []) : [], api('mocks').catch(() => ({ runs: [] }))]);
  const cards = [];
  (mocks.runs || []).filter((r) => r.next).slice(0, 1).forEach((r) => cards.push(`<a class="resume" href="#/mock/run/${r.id}"><span class="tile sm">${ic('target', 18)}</span><span><b>${esc(r.title)}</b><small class="mute">Mock exam · keyingi bosqich: ${SKILL_UZ[r.next]}</small></span><span class="btn primary">Davom ettirish</span></a>`));
  items.forEach((x) => { const t = quizzes.find((q) => q.id === x.id); if (t) cards.push(`<a class="resume" href="#/quiz/${t.id}"><span class="tile sm">${ic(t.skill, 18)}</span><span><b>${esc(t.title)}</b><small class="mute">Tugallanmagan test · javoblaringiz saqlangan</small></span><span class="btn primary">Davom ettirish</span></a>`); });
  if (!box.isConnected || !cards.length) return;
  box.innerHTML = `<h2 class="sec" style="margin-top:0">Davom ettirish</h2>${cards.slice(0, 3).join('')}`;
}

async function mistakesPage(mode) {
  if (!me) return signin();
  const list = await api('mistakes');
  if (mode === 'practice') return mistakesPractice(list);
  let filter = store.get('mfilter') || '';
  if (filter && !list.some((x) => typeKey(x.type) === filter)) filter = '';
  const types = [...new Map(list.map((x) => [typeKey(x.type), x.type])).entries()];
  const draw = () => {
    const items = list.filter((x) => !filter || typeKey(x.type) === filter);
    app.innerHTML = `${meTabs('mistakes')}
      <p class="mute">Reading, Listening va TKT testlarida xato qilgan savollaringiz shu yerga avtomatik yig'iladi. Qayta ishlab, to'g'ri topsangiz — daftardan o'chadi.</p>
      ${list.length ? `<div class="mk-top"><div class="tabs">${[['', `Hammasi (${list.length})`], ...types.map(([k, n]) => [k, `${n} (${list.filter((x) => typeKey(x.type) === k).length})`])]
        .map(([k, n]) => `<button data-f="${esc(k)}" class="${k === filter ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>
        <a class="btn primary" href="#/mistakes/practice">${ic('arrow', 16)} Xatolarimni qayta ishlash (${items.length})</a></div>
      ${items.map((x) => `<div class="panel mk"><div class="mk-meta"><span class="badge">${esc(x.skill === 'reading' ? 'Reading' : 'Listening')}</span><span class="badge">${esc(x.type)}</span><span class="mute">${esc(x.title)} · ${x.n}-savol</span></div>
        <p class="mk-q">${esc(x.q)}</p>
        <div class="mk-ans"><span class="bad">${ic('x', 14)} Sizning javobingiz: <b>${esc(x.given) || '—'}</b></span></div>
        <details><summary>To'g'ri javobni ko'rish</summary><p class="good">${ic('check', 14)} <b>${esc(x.answer)}</b></p>${x.explain ? `<p class="mute">${esc(x.explain)}</p>` : ''}</details></div>`).join('')}`
      : empty('check', "Xatolar daftari bo'sh", "Reading yoki Listening test ishlang — xato qilgan savollaringiz shu yerga tushadi. Hammasini to'g'ri topsangiz, bu yer bo'sh qoladi 🎉")}`;
    $$('[data-f]').forEach((b) => (b.onclick = () => { filter = b.dataset.f; store.set('mfilter', filter); draw(); }));
  };
  draw();
}

async function mistakesPractice(all) {
  const filter = store.get('mfilter') || '';
  const list = all.filter((x) => !filter || typeKey(x.type) === filter);
  if (!list.length) return (location.hash = '#/mistakes');
  const quizCache = {};
  let i = 0, fixedN = 0;
  document.body.classList.add('in-exam');
  cleanup = () => document.body.classList.remove('in-exam');
  const draw = async () => {
    const x = list[i];
    if (!x) {
      app.innerHTML = `<div class="panel mk-done"><span class="tile">${ic('check', 28)}</span><h2>Mashq tugadi!</h2>
        <p>${fixedN} / ${list.length} ta savolni to'g'ri topdingiz${fixedN ? " — ular daftardan o'chirildi" : ''}.</p>
        <div class="cta"><a class="btn primary" href="#/mistakes">Xatolar daftari</a><a class="btn" href="#/practice/reading">Yangi test ishlash</a></div></div>`;
      return;
    }
    const t = quizCache[x.quiz] ||= await api('quizzes/' + x.quiz).catch(() => null);
    const part = t?.parts?.[x.pi];
    const reading = x.skill === 'reading' && part?.text?.trim();
    const input = x.options?.length
      ? x.options.map((o) => `<label class="opt"><input type="radio" name="ans" value="${esc(o)}"> ${esc(o)}</label>`).join('')
      : `<input name="ans" autocomplete="off" spellcheck="false" placeholder="Javobingiz">`;
    app.innerHTML = `<div class="exam-top"><a class="btn" href="#/mistakes">← Chiqish</a><b>Xatolar ustida ishlash</b><span class="mute">${i + 1} / ${list.length}</span></div>
      <div class="mk-prog"><i style="width:${(i / list.length) * 100}%"></i></div>
      <div class="${reading ? 'split' : ''}">
        ${reading ? `<div class="panel passage"><h3>${esc(part.title)}</h3><div class="pre">${esc(part.text.trim())}</div></div>` : ''}
        <form class="panel mk-card" id="mf"><div class="mk-meta"><span class="badge">${esc(x.type)}</span><span class="mute">${esc(x.title)} · ${x.n}-savol</span></div>
          ${x.skill === 'listening' && t?.audio?.length ? `<p class="mute small">Audio (kerakli joyni topib tinglang):</p>${t.audio.map((a) => `<audio controls preload="none" src="/audio/${esc(a)}" style="width:100%"></audio>`).join('')}` : ''}
          <p class="mk-q">${esc(x.q)}</p>${input}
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
          ${r.ok ? '' : `<div>To'g'ri javob: <b>${esc(r.answer)}</b></div>`}${r.explain ? `<div class="mute">${esc(r.explain)}</div>` : ''}</div></div>`;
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
const SKILL_MIN = { listening: '≈ 30 daqiqa', reading: '≈ 20 daqiqa / passage', writing: '60 daqiqa' };
const stageHref = (s, run) => (s.skill === 'writing' ? `#/test/${s.test}/0/mock-${run}` : `#/quiz/${s.test}/mock-${run}`);

async function mockPage() {
  const { sets, runs } = await api('mocks');
  app.innerHTML = `<section class="hero-sm"><span class="tile">${ic('target', 24)}</span><div><h1>Mock exam</h1>
      <p class="mute">Haqiqiy imtihondek: Listening → Reading → Writing ketma-ket, vaqt bilan. Oxirida umumiy band va do'stlaringizga ulashish mumkin bo'lgan natija rasmi.</p></div></section>
    <div class="mock-how">${['Listening', 'Reading', 'Writing', 'Umumiy band'].map((s, i) => `<span><b>${i + 1}</b>${s}</span>`).join(`<i>${ic('arrow', 14)}</i>`)}</div>
    ${sets.length ? `<div class="grid">${sets.map((m) => `<div class="card"><div class="card-head"><span class="tile sm">${ic('target')}</span>${m.premium || m.locked ? '<span class="badge gold">Premium</span>' : '<span class="badge">Bepul</span>'}</div>
      <h3>${esc(m.title)}</h3><div class="mock-sk">${m.skills.map((s) => `<span>${ic(s, 14)} ${SKILL_UZ[s]} <small class="mute">${SKILL_MIN[s]}</small></span>`).join('')}</div>
      <button class="btn go${m.locked ? '' : ' primary'}" data-start="${m.id}" data-locked="${m.locked ? 1 : ''}">${!me ? 'Boshlash uchun kiring' : m.locked ? 'Premium uchun' : 'Boshlash'}</button></div>`).join('')}</div>`
      : empty('target', "Hozircha mock exam yo'q", "Tez orada qo'shiladi. Hozircha alohida testlarni ishlab turing.")}
    ${runs.length ? `<h2 class="sec">Mening mock'larim</h2>${runs.map((r) => `<a class="panel row" href="#/mock/run/${r.id}"><span><b>${esc(r.title)}</b><br><span class="mute">${new Date(r.created).toLocaleDateString('uz-UZ')} · ${r.stages.map((s) => `${SKILL_UZ[s.skill][0]}: ${s.band ?? '—'}`).join(' · ')}</span></span>
      <b>${r.finished ? 'Band ' + (r.overall ?? '—') : r.waiting ? 'tekshirilmoqda' : 'davom etish →'}</b></a>`).join('')}` : ''}`;
  $$('[data-start]').forEach((b) => (b.onclick = async () => {
    if (!me) return (location.hash = '#/signin');
    if (b.dataset.locked) return (location.hash = '#/practice/premium');
    if (!(await ask("Mock exam boshlansinmi? Har bir bo'limdan keyin shu sahifaga qaytasiz va keyingisini boshlaysiz."))) return;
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
    if (next) main = `<div class="panel mnext"><span class="mute">Keyingi bosqich</span><h2>${ic(next.skill, 22)} ${SKILL_UZ[next.skill]}</h2><p class="mute">${esc(next.title)} · ${SKILL_MIN[next.skill]}</p>
      <ul class="mute small"><li>Tinch joy toping, telefon bildirishnomalarini o'chiring.</li><li>Vaqt tugaganda ham javoblaringiz saqlanadi — "Topshirish"ni bosing.</li>${next.skill === 'listening' ? '<li>Quloqchin taqing. Haqiqiy imtihonda audio faqat bir marta eshittiriladi.</li>' : ''}${next.skill === 'writing' ? "<li>Task 1 — kamida 150, Task 2 — kamida 250 so'z.</li>" : ''}</ul>
      <a class="btn primary wide" href="${stageHref(next, v.id)}">${SKILL_UZ[next.skill]}ni boshlash ${ic('arrow', 16)}</a></div>`;
    else if (v.waiting) main = `<div class="panel mnext"><div class="loading"><span></span><span></span><span></span></div><h3>AI Writing javobingizni tekshiryapti…</h3><p class="mute">Odatda 1–2 daqiqa. Sahifa o'zi yangilanadi.</p></div>`;
    else main = `<div class="panel mres"><span class="mute">Umumiy band${v.stages.some((s) => s.band == null) ? ' (baholangan bo\'limlar bo\'yicha)' : ''}</span><div class="band big">${v.overall ?? '—'}</div>
      <p class="mute small">Taxminiy natija · Speaking kirmagan · rasmiy IELTS bahosi emas</p>
      <canvas id="cert" width="1080" height="1350"></canvas>
      <div class="cta" id="certbtns"><button class="primary" id="tg">${ic('send', 16)} Telegram'ga yuborish</button><button id="dl">Rasmni yuklab olish</button>${navigator.canShare ? '<button id="sh">Ulashish</button>' : ''}</div>
      <p class="mute small" id="certmsg">Rasmni Instagram story yoki Telegram'ga joylang — do'stlaringiz ham sinab ko'rsin!</p></div>`;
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
  try { await Promise.all(['800 40px "Plus Jakarta Sans"', '600 20px "Plus Jakarta Sans"'].map((f) => document.fonts.load(f))); } catch {}
  const c = cv.getContext('2d'), W = 1080, H = 1350, F = '"Plus Jakarta Sans", system-ui, sans-serif';
  const rr = (x, y, w, h, r) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); };
  let g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#2f1252'); g.addColorStop(0.55, '#552583'); g.addColorStop(1, '#7a3fb0');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.globalAlpha = 0.08; c.fillStyle = '#fff';
  [[960, 140, 260], [80, 1240, 300], [1000, 1150, 120]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });
  c.globalAlpha = 1;
  // logo
  const logo = await new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = '/logo.png'; });
  c.save(); c.beginPath(); c.arc(128, 128, 50, 0, 7); c.closePath(); c.fillStyle = '#fdb927'; c.fill(); if (logo) { c.clip(); c.drawImage(logo, 78, 78, 100, 100); } c.restore();
  c.beginPath(); c.arc(128, 128, 50, 0, 7); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 3; c.stroke();
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.font = `800 34px ${F}`; c.fillText('Topic Based Vocabulary', 200, 122);
  c.font = `500 24px ${F}`; c.fillStyle = 'rgba(255,255,255,.75)'; c.fillText('IELTS tayyorlov platformasi', 200, 158);
  // sarlavha
  c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.8)'; c.font = `700 26px ${F}`;
  c.letterSpacing = '6px'; c.fillText('MOCK EXAM NATIJASI', W / 2, 290); c.letterSpacing = '0px';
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
  c.font = `700 26px ${F}`; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillText('OVERALL BAND', cx, cy + 80); c.textBaseline = 'alphabetic';
  // bo'limlar
  const st = v.stages, bw = 260, gap = 30, total = st.length * bw + (st.length - 1) * gap;
  st.forEach((s, i) => {
    const x = (W - total) / 2 + i * (bw + gap), y = 860;
    rr(x, y, bw, 170, 28); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill();
    c.fillStyle = '#552583'; c.font = `800 72px ${F}`; c.fillText(s.band != null ? String(s.band) : '—', x + bw / 2, y + 95);
    c.fillStyle = '#475569'; c.font = `700 26px ${F}`; c.fillText(SKILL_UZ[s.skill], x + bw / 2, y + 140);
  });
  c.fillStyle = 'rgba(255,255,255,.85)'; c.font = `600 28px ${F}`;
  const d = new Date(), MON = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  let title = v.title; while (c.measureText(title).width > W - 200 && title.length > 3) title = title.slice(0, -2);
  c.fillText(`${title} · ${d.getDate()}-${MON[d.getMonth()]}, ${d.getFullYear()}`, W / 2, 1100);
  // pastki qism
  rr(80, 1160, W - 160, 110, 30); c.fillStyle = 'rgba(255,255,255,.14)'; c.fill();
  c.fillStyle = '#fff'; c.font = `800 34px ${F}`; c.fillText('@topic_based_vocabulary', W / 2, 1212);
  c.fillStyle = 'rgba(255,255,255,.7)'; c.font = `italic 500 21px Georgia, serif`; c.fillText("Read. Think. Grow. · Taxminiy natija · rasmiy IELTS sertifikati emas · Siz ham sinab ko'ring!", W / 2, 1247);

  const blob = () => new Promise((res) => cv.toBlob(res, 'image/png'));
  const msg = (t) => ($('#certmsg').textContent = t);
  $('#dl').onclick = () => { const a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = 'TBV-mock-natija.png'; a.click(); };
  if ($('#sh')) $('#sh').onclick = async () => {
    const f = new File([await blob()], 'TBV-mock-natija.png', { type: 'image/png' });
    if (!navigator.canShare({ files: [f] })) return msg("Bu qurilmada rasm ulashib bo'lmaydi — yuklab oling.");
    try { await navigator.share({ files: [f], text: `IELTS Mock exam: umumiy band ${v.overall} 🎓 @topic_based_vocabulary` }); } catch {}
  };
  $('#tg').onclick = async (e) => {
    e.target.disabled = true; msg('Yuborilmoqda…');
    try {
      const r = await fetch(`/api/mock-runs/${v.id}/cert`, { method: 'POST', headers: { 'Content-Type': 'image/png' }, body: await blob() });
      const j = await r.json(); if (!r.ok) throw new Error(j.error);
      msg('✓ Rasm botga yuborildi — Telegram chatini oching va do\'stlaringizga forward qiling!');
    } catch (x) { msg(x.message); e.target.disabled = false; }
  };
}

// ---------- Admin: mock to'plamlari ----------
async function adminMocks(box) {
  if (!box) return;
  const [{ sets }, quizzes, tests] = await Promise.all([api('mocks'), api('quizzes'), api('tests')]);
  const opt = (arr) => `<option value="">— yo'q —</option>` + arr.map((t) => `<option value="${t.id}">${esc(t.title)}</option>`).join('');
  box.innerHTML = `<h2>Mock exam to'plamlari</h2>
    <form class="panel" id="mockForm"><label>Nomi</label><input name="title" required placeholder="Masalan: Mock Test 1 — Dekabr">
      <div class="grid3"><div><label>Listening</label><select name="listening">${opt(quizzes.filter((t) => t.skill === 'listening'))}</select></div>
      <div><label>Reading</label><select name="reading">${opt(quizzes.filter((t) => t.skill === 'reading'))}</select></div>
      <div><label>Writing (Task 1 + Task 2)</label><select name="writing">${opt(tests.filter((t) => t.task1 && t.task2))}</select></div></div>
      <label><input type="checkbox" name="premium" style="width:auto"> Faqat Premium</label>
      <p class="mute small">Kamida 2 ta bo'lim tanlang. Testning o'zi Premium bo'lsa, mock ham avtomatik Premium bo'ladi.</p>
      <button class="primary">Mock qo'shish</button><div class="err"></div></form>
    ${sets.map((m) => `<div class="panel row"><span>${esc(m.title)} <span class="mute">${m.skills.map((s) => SKILL_UZ[s]).join(' + ')}${m.premium ? ' · Premium' : ''}</span></span><button data-mdel="${m.id}">O'chirish</button></div>`).join('')}`;
  $('#mockForm').onsubmit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    try { await api('admin/mocks', { ...d, premium: !!d.premium }); adminMocks(box); }
    catch (x) { $('#mockForm .err').textContent = x.message; }
  };
  $$('[data-mdel]').forEach((b) => (b.onclick = async () => { if ((await ask("Mock o'chirilsinmi? O'quvchilarning natijalari saqlanib qoladi."))) { await api(`admin/mocks/${b.dataset.mdel}/delete`, {}); adminMocks(box); } }));
}

// ---------- Bosh sahifa paneli: bugungi reja, maqsad, yangi qo'shilganlar ----------
const BANDS = [5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5];
const daysTo = (d) => Math.ceil((Date.parse(d + 'T00:00:00+05:00') - Date.now()) / 864e5);
const SKILL_COLOR = { listening: '#552583', reading: '#2f8a6e', writing: '#e9a50f', speaking: '#c9573a' };
const tabOfSection = (sec) => Object.entries(TAB_SECTION).find(([, v]) => v === sec)?.[0] || sec;

async function dashboard() {
  const box = $('#dash');
  if (!box || !me) return;
  const [h, attempts] = await Promise.all([api('home'), api('attempts')]);
  if (!box.isConnected) return;
  const done = attempts.filter((a) => a.status === 'done' && a.band != null);
  const current = done.length ? ieltsRoundC(done.slice(0, 5).reduce((n, a) => n + a.band, 0) / Math.min(done.length, 5)) : null;

  // Bugungi reja
  const tasks = [
    [h.today.quiz, 'practice', 'Bitta Reading yoki Listening test ishlang', '#/practice/reading'],
    [h.today.writing, 'writing', "Writing'dan bitta Task yozing", '#/practice/writing'],
  ];
  if (h.mistakes || h.today.fixed) tasks.push([h.today.fixed > 0, 'notebook', `Xatolar daftaridan bitta savolni tuzating${h.mistakes ? ` (${h.mistakes} ta bor)` : ''}`, '#/mistakes/practice']);
  const nDone = tasks.filter((t) => t[0]).length, all = nDone === tasks.length;
  const DOWS = ['Ya', 'Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh'];
  const week = (me.week || []).map((on, i) => `<span class="wd${on ? ' on' : ''}${i === 6 ? ' now' : ''}" title="${DOWS[new Date(Date.now() - (6 - i) * 864e5).getDay()]}"></span>`).join('');
  const plan = `<div class="panel plan${all ? ' all' : ''}"><div class="row"><div><h3>${all ? '🎉 Bugungi reja bajarildi!' : 'Bugungi reja'}</h3>
      <div class="pstreak"><span class="fire">🔥 ${me.streak || 0} kun</span><span class="wds">${week}</span>${me.best > 1 ? `<small class="mute">rekord ${me.best}</small>` : ''}${me.time ? `<a class="ptime" href="#/leaderboard" onclick="lbMode='time'">⏱ bugun ${fmtT(me.time.today)}</a>` : ''}</div></div>
      <span class="pring" style="--p:${(nDone / tasks.length) * 100}"><b>${nDone}/${tasks.length}</b></span></div>
    ${tasks.map(([ok, i, t, href]) => `<a class="task${ok ? ' ok' : ''}" href="${href}"><span class="chk">${ok ? ic('check', 14) : ''}</span>${ic(i, 16)}<span>${t}</span>${ok ? '' : ic('arrow', 14)}</a>`).join('')}
    <p class="mute small" style="margin:8px 0 0">${all ? "Ertaga yangi reja chiqadi. Streak'ingiz davom etmoqda 🔥" : "Reja har kuni yangilanadi. Bitta test ham streak'ni saqlaydi."}</p></div>`;

  // Maqsad va imtihon sanasi
  let goal;
  if (me.goal) {
    const left = me.exam ? daysTo(me.exam) : null, pct = current ? Math.min(100, Math.round((current / me.goal) * 100)) : 0;
    goal = `<div class="panel goal"><div class="row"><h3>Maqsadim</h3><button class="link small" id="editGoal">O'zgartirish</button></div>
      <div class="gnums"><div><b>${me.goal.toFixed(1)}</b><small>maqsad band</small></div><div><b>${current != null ? current.toFixed(1) : '—'}</b><small>hozirgi daraja</small></div>
        <div><b>${left == null ? '—' : left > 0 ? left : left === 0 ? 'Bugun' : '✓'}</b><small>${left == null ? 'imtihon sanasi yo\'q' : left > 0 ? 'kun qoldi' : left === 0 ? 'imtihon kuni!' : 'imtihon o\'tdi'}</small></div></div>
      <div class="gbar"><i style="width:${pct}%"></i></div>
      <p class="mute small" style="margin:8px 0 0">${current == null ? "Hozirgi darajani bilish uchun bitta test ishlang." : current >= me.goal ? "Maqsadga yetdingiz! Natijani mustahkamlang yoki maqsadni oshiring 💪" : `Maqsadgacha ${(me.goal - current).toFixed(1)} band. Xatolar daftari va zaif savol turlariga e'tibor bering.`}
      ${!me.exam || left < 0 ? ` <a href="#/idp">IELTS imtihon sanalarini ko'rish →</a>` : ''}</p></div>`;
  } else {
    goal = `<form class="panel goal" id="goalForm"><h3>Maqsadingizni belgilang</h3><p class="mute small">Platforma sizga mos reja va sanoq ko'rsatadi.</p>
      <label>Maqsad band</label><div class="bandpick">${BANDS.map((b) => `<label><input type="radio" name="goal" value="${b}"${b === 6.5 ? ' checked' : ''}><span>${b.toFixed(1)}</span></label>`).join('')}</div>
      <label>Imtihon sanasi <span class="mute">(ixtiyoriy)</span></label><input type="date" name="exam" min="${new Date().toISOString().slice(0, 10)}">
      <button class="primary wide">Saqlash</button><div class="err"></div></form>`;
  }

  // Yangi qo'shilganlar
  const link = (r) => r.locked ? '#/practice/premium' : r.kind === 'quiz' ? '#/quiz/' + r.id : r.kind === 'test' ? '#/test/' + r.id : '#/practice/' + tabOfSection(r.section);
  const recent = h.recent.length ? `<h2 class="sec">Yangi qo'shilganlar</h2><div class="recent">${h.recent.map((r) => `<a class="rc" href="${link(r)}">
      <span class="dot" style="background:${SKILL_COLOR[r.skill] || 'var(--accent)'}"></span><span><b>${esc(r.title)}</b><small class="mute">${r.kind === 'material' ? 'Material' : SKILL_UZ[r.skill] || r.skill}${r.created ? ' · ' + new Date(r.created).toLocaleDateString('uz-UZ') : ''}</small></span>
      ${r.locked ? `<span class="badge gold">${ic('premium', 11)} Premium</span>` : ic('arrow', 15)}</a>`).join('')}</div>` : '';

  box.innerHTML = `<div class="dash2">${plan}${goal}</div>`;
  const feats = $('#feats'); if (feats && done.length < 3) feats.innerHTML = featuresGrid();
  const rbox = $('#recent'); if (rbox) rbox.innerHTML = recent;

  const gf = $('#goalForm');
  if (gf) gf.onsubmit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(gf));
    try { await api('profile', d); await refreshMe(); dashboard(); } catch (x) { gf.querySelector('.err').textContent = x.message; }
  };
  const eg = $('#editGoal');
  if (eg) eg.onclick = async () => { me.goal = null; await dashboard(); const f = $('#goalForm'); if (f) { const cur = await api('me'); f.querySelector(`[value="${cur.user.goal}"]`)?.click(); if (cur.user.exam) f.exam.value = cur.user.exam; } };
}
const ieltsRoundC = (x) => Math.round(x * 2) / 2;

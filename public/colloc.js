// Collocations trener: kartochkalar (takrorlash tizimi), bo'sh joyni to'ldirish, AI bilan gap tuzish

const BOX_NAMES = ['Yangi', 'Boshlandi', "O'rganilmoqda", "O'rganilmoqda", 'Yaxshi biladi', "O'zlashtirdi"];
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
const hl = (sentence, phrase) => {
  const words = phrase.split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/(e?s|ed|ing)$/i, ''));
  const re = new RegExp(`(${words.map((w) => w + '\\w*').join('\\W+(?:\\w+\\W+)?')})`, 'i');
  return esc(sentence).replace(re, '<mark>$1</mark>');
};

const TGROUP = [["Odamlar", ['Family', 'Friends', 'Childhood', 'Generation gap', 'Famous people', 'Feelings and emotions', 'Ambitions', 'Advice', 'Decision making']], ['Hayot', ['Food', 'Cooking', 'Free time', 'Books', 'Comedy', 'Festivals', 'Being busy', 'Adjectives for Speaking']], ['Joylar', ['Neighbourhood and upbringing', 'Cities', 'Countryside', 'Buildings and architecture']], ['Jamiyat', ['Education', 'Nations and culture', 'Art', 'Globalisation', 'Crime', 'Advertisements', 'Computers', 'Artificial intelligence']], ['Tabiat', ['Animals', 'Environment', 'Renewable energy', 'Protecting wild animals']], ['Ish va pul', ['Personal finance', 'Economy', 'Business', 'Business people']]];
const tGroup = (n) => TGROUP.find((g) => g[1].includes(n))?.[0] || 'Boshqa';
async function collocPage() {
  const d = await api('colloc');
  const row = (x) => `<details class="citem"><summary><span class="cbox b${x.box}" title="${BOX_NAMES[x.box]}"></span><b lang="en">${esc(x.phrase)}</b><span class="mute">${esc(x.uz || '')}</span></summary>
        ${x.examples.length ? `<ul>${exHtml(x)}</ul>` : '<p class="mute small">Misollar tayyorlanmoqda…</p>'}</details>`;
  const draw = () => {
    const items = d.items;
    const now = Date.now(), due = items.filter((x) => x.seen && x.due <= now && x.box < 5).length;
    const fresh = items.filter((x) => !x.seen).length, learned = items.filter((x) => x.box >= 3).length;
    const due10 = d.items.filter((x) => !x.seen || (x.due <= now && x.box < 5)), allL = d.items.filter((x) => x.box >= 3).length, show = d.items.filter((x) => x.phrase && x.uz).slice(0, 4);
    const gs = [...TGROUP.map((g) => g[0]), 'Boshqa'].filter((g) => d.topics.some((t) => tGroup(t.name) === g));
    const by = (t) => d.items.filter((x) => x.topic === t), SKIN = ['#552583', '#17705a', '#b0356f', '#1f5fae', '#a66a00', '#3d1a68'];
    app.innerHTML = `<section class="mx cx${window.TEN ? ' solo' : ''}">${sceneBg(6)}<div><h1>Collocations</h1><p>IELTS'da ko'p uchraydigan iboralar, o'zbekcha tarjimasi va misoli bilan. Kuniga 10 tadan yodlaysiz, vaqti kelganda yana chiqadi.</p>
        <div class="px-c">${d.total ? `<button type="button" class="btn" id="cxgo">${due10.length ? `Bugungi ${Math.min(10, due10.length)} ta ibora` : 'Takrorlash'}${ic('arrow', 18)}</button>` : `<a class="btn" href="#/words">Mening lug'atim${ic('arrow', 18)}</a>`}</div>
        ${d.total ? `<dl><div><dt>yodlandi</dt><dd>${allL}<small>/${d.items.length}</small></dd></div><div><dt>bugun takrorlash</dt><dd>${d.items.filter((x) => x.seen && x.due <= now && x.box < 5).length}</dd></div></dl>` : ''}</div>
      ${window.TEN ? '' : `<div class="cx-a" aria-hidden="true">${(show.length ? show : [{ phrase: 'raise awareness', uz: "xabardorlikni oshirmoq" }, { phrase: 'take responsibility', uz: "mas'uliyatni o'z zimmasiga olmoq" }, { phrase: 'play a key role', uz: "muhim rol o'ynamoq" }]).map((x, k, a) => `<div style="--i:${k};--n:${a.length}"><b lang="en" data-raw>${esc(x.phrase)}</b><span data-raw>${esc(x.uz)}</span></div>`).join('')}</div>`}</section>
      <a class="wdl" href="#/words">${ic('notebook', 20)}<span><b>Mening lug'atim</b><small>Test matnidan saqlagan so'zlaringiz</small></span>${ic('arrow', 18)}</a>
      ${!d.total ? empty('words', "Iboralar tez orada qo'shiladi", "Iboralarni tayyorlayapmiz. Kartochka va mashqlar ham shu yerda bo'ladi.", go('typing')) : `
      <div class="cs"><label>${ic('search', 20)}<input id="cfind" type="search" autocomplete="off" placeholder="Mavzu yoki ibora qidiring"></label></div>
      <div class="clist" id="clist" hidden></div>
      <div id="cmain">
      ${d.topics.length ? `<h2 class="sec">Mavzular</h2>${gs.length > 2 ? `<nav class="ts" aria-label="Mavzu guruhlari">${['Hammasi', ...gs].map((g, i) => `<button type="button" data-g="${i ? esc(g) : ''}" aria-pressed="${!i}">${g}</button>`).join('')}</nav>` : ''}<div class="ct">${d.topics.map((t, k) => { const o = by(t.name), l = o.filter((x) => x.box >= 3).length, shut = !o.length; return `<button type="button" data-t="${esc(t.name)}" data-gr="${esc(tGroup(t.name))}" class="${shut ? 'lk' : ''}" style="--c:${SKIN[k % 6]}"><b data-raw>${esc(t.name)}</b><span>${t.uz ? `<em data-raw>${esc(t.uz)}</em>` : ''}${t.n} ta ibora</span>${shut ? `<i class="ct-k">${ic('lock', 15)}</i>` : `<i class="ct-b"><i style="width:${Math.max(l ? 4 : 0, (l / o.length) * 100)}%"></i></i><small>${t.boss ? '<u>Yakunlandi</u> ' : ''}${t.stars ? `★ ${t.stars} ` : ''}${l}/${o.length}</small>`}</button>`; }).join('')}</div>` : ''}
      <h2 class="sec" id="cwork">Aralash mashq</h2>
      <div class="cmodes">
        <button class="cmode" data-m="cards">${ic('words', 24)}<span><b>Kartochkalar</b><small>${due ? `${due} ta takrorlash kutmoqda` : 'Ibora, tarjimasi va misollari'}</small></span></button>
        <button class="cmode" data-m="quiz">${ic('writing', 24)}<span><b>Bo'sh joyni to'ldirish</b><small>IELTS'dagidek gaplar, 10 ta savol</small></span></button>
        ${d.ai ? `<button class="cmode" data-m="write">${ic('speaking', 24)}<span><b>O'z gapingizni tuzing</b><small>AI tekshiradi va tuzatadi</small></span></button>` : ''}
      </div>
      </div>
      ${d.locked ? premWall(d.locked, 'ibora', `<div class="clist">${['a', 'b', 'c', 'd', 'e', 'f'].map((k, n) => `<div class="citem"><p><b>${'sample phrase '.repeat(1 + (n % 2))}</b></p></div>`).join('')}</div>`, 'slim') : ''}`}`;
    if ($('#cxgo')) $('#cxgo').onclick = () => { if (!me) return (location.hash = '#/signin'); collocCards(due10.length ? due10 : d.items, 10); };
    $$('#app [data-t]').forEach((b) => (b.onclick = () => { location.hash = '#/topic/' + encodeURIComponent(b.dataset.t); }));
    $$('[data-m]').forEach((b) => (b.onclick = () => {
      if (!me) return (location.hash = '#/signin');
      if (!items.length) return;
      ({ cards: collocCards, quiz: collocQuiz, write: collocWrite })[b.dataset.m](items, d);
    }));
    $$('#app [data-g]').forEach((b) => (b.onclick = () => { $$('#app [data-g]').forEach((x) => x.setAttribute('aria-pressed', x === b)); $$('.ct [data-gr]').forEach((x) => (x.hidden = !!b.dataset.g && x.dataset.gr !== b.dataset.g)); }));
    // qidiruv: mavzu nomi ham, ochiq iboralar ham bir joydan chiqadi
    const f = $('#cfind');
    if (f) f.oninput = () => {
      const v = f.value.trim().toLowerCase(), on = v.length > 1, L = $('#clist'); L.hidden = !on; $('#cmain').hidden = on; if (!on) return;
      const tp = d.topics.filter((t) => (t.name + ' ' + (t.uz || '')).toLowerCase().includes(v)), hit = items.filter((x) => (x.phrase + ' ' + (x.uz || '')).toLowerCase().includes(v)).slice(0, 40);
      L.innerHTML = tp.map((t) => `<a class="ctl" href="#/topic/${encodeURIComponent(t.name)}"><b data-raw>${esc(t.name)}</b><span class="mute" data-raw>${esc(t.uz || '')}</span>${ic('arrow', 18)}</a>`).join('') + hit.map(row).join('') || `<p class="mute cno">Hech narsa topilmadi. Boshqa so'z yozib ko'ring.</p>`;
    };
  };
  if (store.get('cgo')) { store.set('cgo', 0); const need = d.items.filter((x) => !x.seen || (x.due <= Date.now() && x.box < 5)); if (me && need.length) { draw(); return collocCards(need, 10); } } // kunlik vazifadan kelgan
  draw();
}

const inTopic = () => location.hash.startsWith('#/topic/'), cBack = () => (inTopic() || location.hash === '#/tkt/terms' ? location.hash : '#/practice/collocations');
// misol: o'rgatilayotgan so'z belgilanadi, tarjimasi ostida
const exHtml = (x) => x.examples.map((e, i) => `<li><span lang="en" data-raw>${x.ans && e.includes(x.ans) ? esc(e).replace(esc(x.ans), (m) => `<mark>${m}</mark>`) : hl(e, x.phrase)}</span>${x.exu?.[i] ? `<small data-raw>${esc(x.exu[i])}</small>` : ''}</li>`).join('');
// Mashq oynasi umumiy ramkasi
function cframe(title, i, n) {
  document.body.classList.add('in-exam');
  cleanup = () => document.body.classList.remove('in-exam');
  return `<div class="exam-top"><a class="btn" href="${cBack()}" onclick="setTimeout(()=>route(),0)">←<span class="hide-m"> Chiqish</span></a><b>${title}</b><span class="mute">${Math.min(i + 1, n)} / ${n}</span></div>
    <div class="mk-prog"><i style="width:${(i / n) * 100}%"></i></div>`;
}
function cdone(text, again) {
  app.innerHTML = `<div class="panel mk-done"><h2>Barakalla!</h2><p>${text}</p><p class="cp" id="cpts" ${cPts ? '' : 'hidden'}>+${cPts} ball</p>
    <div class="cta"><button class="primary" id="again">Yana mashq</button><a class="btn" href="${cBack()}" onclick="setTimeout(()=>route(),0)">${inTopic() ? 'Mavzuga qaytish' : 'Collocations'}</a></div></div>`;
  $('#again').onclick = again;
}

// 1. Kartochkalar: takrorlash kerak bo'lganlar, keyin yangilar
function collocCards(items, max = 20) {
  cPts = 0;
  const now = Date.now();
  const queue = [...shuffle(items.filter((x) => x.seen && x.due <= now && x.box < 5)), ...items.filter((x) => !x.seen)].slice(0, max);
  const list = queue.length ? queue : shuffle(items).slice(0, max);
  let i = 0, known = 0;
  const show = () => {
    const x = list[i];
    if (!x) return cdone(`${list.length} ta iboradan ${known} tasini bildingiz. Bilmaganlaringiz ertaga yana chiqadi.`, () => collocCards(items));
    app.innerHTML = `${cframe('Kartochkalar', i, list.length)}
      <div class="fcard" id="fc"><div class="front"><small class="mute">${esc(x.topic)}</small><h2>${esc(x.phrase)}</h2><p class="mute">Avval ma'nosini eslab ko'ring, keyin oching</p></div>
        <div class="back" hidden><h2>${esc(x.phrase)}</h2>${x.ipa ? `<p class="mute" data-raw>${esc(x.ipa)}</p>` : ''}<p class="uz">${esc(x.uz || '')}</p>${x.examples.length ? `<ul>${exHtml(x)}</ul>` : ''}</div></div>
      <div class="cta fbtns"><button class="primary wide" id="flip">Kartani ochish</button></div>`;
    const flip = () => { $('#fc').classList.add('open'); flipCard($('#fc'), () => { if (!$('#fc .front')) return; $('#fc .front').hidden = true; $('#fc .back').hidden = false; });
      $('.fbtns').innerHTML = `<p class="fc-h">Kartani suring: o'ngga bilaman, chapga takrorlash</p><button id="no">${ic('x', 16)} Takrorlash kerak</button><button class="primary" id="yes">${ic('check', 16)} Bilaman</button>`;
      $('#no').onclick = () => grade(false); $('#yes').onclick = () => grade(true); };
    const grade = async (ok) => { if (ok) known++; TG?.HapticFeedback?.impactOccurred(ok ? 'light' : 'soft'); api(`colloc/${x.id}/grade`, { ok }).then((r) => { x.box = r.box; x.seen = true; x.due = Date.now() + 864e5; }).catch(() => {}); i++; show(); };
    // ochilgan karta barmoq bilan suriladi: o'ngga bilaman, chapga takrorlash
    const card = $('#fc'); let x0 = null, dx = 0;
    card.onpointerdown = (e) => { if (card.classList.contains('open')) { x0 = e.clientX; card.style.transition = 'none'; } };
    card.onpointermove = (e) => { if (x0 == null) return; dx = e.clientX - x0; if (Math.abs(dx) < 6) return; card.style.transform = `translateX(${dx}px) rotate(${dx / 26}deg)`; card.dataset.go = dx > 70 ? 'yes' : dx < -70 ? 'no' : ''; };
    card.onpointerup = card.onpointercancel = (e) => { if (x0 == null) return; const d = dx; x0 = null; dx = 0; card.style.transition = 'transform .22s ease-out,opacity .22s'; if (e.type === 'pointerup' && Math.abs(d) > 70) { card.style.transform = `translateX(${d > 0 ? 130 : -130}%) rotate(${d > 0 ? 14 : -14}deg)`; card.style.opacity = 0; setTimeout(() => grade(d > 0), 190); } else { card.style.transform = ''; card.dataset.go = ''; } };
    $('#flip').onclick = flip; $('#fc').onclick = () => !$('#fc').classList.contains('open') && flip();
  };
  show();
}

// mashqdagi javob: takrorlash jadvali va ball
let cPts = 0;
const cGrade = (x, ok) => api(`colloc/${x.id}/grade`, { ok, q: 1 }).then((r) => { cPts += r.pts || 0; x.box = r.box; x.seen = true; const p = $('#cpts'); if (p && cPts) { p.hidden = false; p.textContent = `+${cPts} ball`; } }).catch(() => {});
// 2. Bo'sh joyni to'ldirish (yoki tarjima bo'yicha tanlash)
function collocQuiz(items) {
  if (items.length < 4) return ask("Mashq uchun kamida 4 ta ibora kerak.", 'Yaxshi', 'Yopish');
  const list = shuffle(items).slice(0, 10);
  let i = 0, score = 0; cPts = 0;
  const show = () => {
    const x = list[i];
    if (!x) return cdone(`${list.length} tadan ${score} ta to'g'ri javob.`, () => collocQuiz(items));
    const opts = shuffle([x, ...shuffle(items.filter((y) => y.id !== x.id)).slice(0, 3)]);
    const q = x.gap ? `<p class="gapq">${esc(x.gap).replace('____', '<span class="blank">______</span>')}</p>${x.gapuz ? `<p class="gapuz" data-raw>${esc(x.gapuz)}</p>` : ''}<p class="mute small">Bo'sh joyga qaysi ibora mos keladi?</p>`
      : `<p class="gapq">«${esc(x.uz || '')}»</p><p class="mute small">${window.TEN && /^TKT: /.test(x.topic || '') ? 'Which term is this?' : 'Inglizchasi qaysi?'}</p>`;
    app.innerHTML = `${cframe("Bo'sh joyni to'ldirish", i, list.length)}<div class="panel cq">${q}
      <div class="copts">${opts.map((o) => `<button data-o="${o.id}">${esc(o.phrase)}</button>`).join('')}</div><div id="fb"></div></div>`;
    $$('[data-o]').forEach((b) => (b.onclick = () => {
      const ok = +b.dataset.o === x.id;
      if (ok) score++;
      $$('[data-o]').forEach((o) => { o.disabled = true; if (+o.dataset.o === x.id) o.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      TG?.HapticFeedback?.notificationOccurred(ok ? 'success' : 'error');
      cGrade(x, ok);
      $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}">${ic(ok ? 'check' : 'x', 18)}<div><b>${ok ? "To'g'ri!" : `To'g'ri javob: ${esc(x.phrase)}`}</b><div class="mute">${esc(x.uz || '')}</div></div></div>
        <button class="primary wide" id="next">${i === list.length - 1 ? 'Natija' : 'Keyingi →'}</button>`;
      $('#next').onclick = () => { i++; show(); };
    }));
  };
  show();
}

// 3. O'z gapini tuzish, AI tekshiradi
function collocWrite(items, d) {
  if (!d.ai) return ask("AI tekshiruv tez orada ishga tushadi!", 'Yaxshi', 'Yopish');
  const list = shuffle(items).slice(0, 5);
  let i = 0, good = 0;
  const show = () => {
    const x = list[i];
    if (!x) return cdone(`${list.length} ta gapdan ${good} tasi to'g'ri chiqdi.`, () => collocWrite(items, d));
    app.innerHTML = `${cframe("O'z gapingizni tuzing", i, list.length)}<form class="panel cq" id="wf">
      <p class="mute small">Shu ibora bilan bitta gap yozing:</p><h2 style="margin:4px 0">${esc(x.phrase)}</h2><p class="uz">${esc(x.uz || '')}</p>
      <textarea name="s" rows="3" maxlength="400" placeholder="Masalan: Governments should ${esc(x.phrase)} …"></textarea>
      <div id="fb"></div><div class="cta"><button class="primary" id="chk">${ic('check', 16)} AI tekshirsin</button><button type="button" id="skip">O'tkazib yuborish</button></div></form>`;
    $('#wf textarea').focus();
    $('#skip').onclick = () => { i++; show(); };
    $('#wf').onsubmit = async (e) => {
      e.preventDefault();
      const s = $('#wf textarea').value.trim();
      if (s.split(/\s+/).length < 4) return ($('#fb').innerHTML = `<p class="err">Kamida 4 so'zdan iborat gap yozing</p>`);
      $('#chk').disabled = true; $('#fb').innerHTML = '<div class="loading"><span></span><span></span><span></span></div>';
      try {
        const r = await api(`colloc/${x.id}/check`, { sentence: s });
        if (r.ok) good++;
        TG?.HapticFeedback?.notificationOccurred(r.ok ? 'success' : 'warning');
        $('#fb').innerHTML = `<div class="fb ${r.ok ? 'ok' : 'no'}">${ic(r.ok ? 'check' : 'x', 18)}<div><b>${r.ok ? "Zo'r! Ibora to'g'ri ishlatilgan." : 'Yana biroz ishlash kerak'}</b><div>${esc(r.feedback)}</div>
          ${r.better ? `<div class="better">${ic('writing', 14)} ${hl(r.better, x.phrase)}</div>` : ''}<small class="mute">Bugun yana ${r.left} ta AI tekshiruv qoldi</small></div></div>`;
        $('#chk').hidden = true; $('#skip').textContent = i === list.length - 1 ? 'Yakunlash' : 'Keyingi →'; $('#skip').classList.add('primary');
      } catch (x2) { $('#fb').innerHTML = `<p class="err">${esc(x2.message)}</p>`; $('#chk').disabled = false; }
    };
  };
  show();
}

// Admin: iboralarni ommaviy qo'shish

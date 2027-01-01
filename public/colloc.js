// Collocations trener: kartochkalar (takrorlash tizimi), bo'sh joyni to'ldirish, AI bilan gap tuzish

const BOX_NAMES = ['Yangi', 'Boshlandi', "O'rganilmoqda", "O'rganilmoqda", 'Yaxshi biladi', "O'zlashtirdi"];
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
const hl = (sentence, phrase) => {
  const words = phrase.split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/(e?s|ed|ing)$/i, ''));
  const re = new RegExp(`(${words.map((w) => w + '\\w*').join('\\W+(?:\\w+\\W+)?')})`, 'i');
  return esc(sentence).replace(re, '<mark>$1</mark>');
};

async function collocPage() {
  const d = await api('colloc');
  let topic = store.get('ctopic') || '';
  if (topic && !d.topics.some((t) => t.name === topic)) topic = '';
  const draw = () => {
    const items = d.items.filter((x) => !topic || x.topic === topic);
    const now = Date.now(), due = items.filter((x) => x.seen && x.due <= now && x.box < 5).length;
    const fresh = items.filter((x) => !x.seen).length, learned = items.filter((x) => x.box >= 3).length;
    app.innerHTML = `${tabHero('collocations')}<a class="wdl" href="#/words">${ic('notebook', 20)}<span><b>Mening lug'atim</b><small>Test matnidan saqlagan so'zlaringiz</small></span>${ic('arrow', 18)}</a>
      ${!d.total ? empty('words', "Iboralar tez orada qo'shiladi", "Iboralarni tayyorlayapmiz. Kartochka va mashqlar ham shu yerda bo'ladi.", go('typing')) : `
      <div class="cstats"><div><b>${items.length}</b><span>ibora</span></div><div><b>${learned}</b><span>o'rganilgan</span></div><div><b>${due}</b><span>bugun takrorlash</span></div><div><b>${fresh}</b><span>yangi</span></div></div>
      ${d.topics.length > 1 ? `<div class="tabs ctopics">${[['', `Hammasi (${d.items.length})`], ...d.topics.map((t) => [t.name, `${t.name} (${t.n})`])].map(([k, n]) => `<button data-t="${esc(k)}" class="${k === topic ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>` : ''}
      <div class="cmodes">
        <button class="cmode" data-m="cards"><b>Kartochkalar</b><small>${due ? `${due} ta takrorlash kutmoqda` : 'Ibora, tarjimasi va misollari'}</small></button>
        <button class="cmode" data-m="quiz"><b>Bo'sh joyni to'ldirish</b><small>IELTS'dagidek gaplar, 10 ta savol</small></button>
        ${d.ai ? `<button class="cmode" data-m="write"><b>O'z gapingizni tuzing</b><small>AI tekshiradi va tuzatadi</small></button>` : ''}
      </div>
      ${d.locked ? `<a class="pmini" href="#/practice/premium"><span><b>Yana ${d.locked} ta ibora Premium'da</b><small>Hamma mavzular ochiladi</small></span><span class="go">Batafsil</span></a>` : ''}
      <div class="tools" style="margin-top:18px"><input id="cfind" placeholder="Ibora yoki tarjima bo'yicha qidirish"><span class="mute">${items.length} ta ibora</span></div>
      <div class="clist">${items.map((x) => `<details class="citem"><summary><span class="cbox b${x.box}" title="${BOX_NAMES[x.box]}"></span><b lang="en">${esc(x.phrase)}</b><span class="mute">${esc(x.uz || '')}</span></summary>
        ${x.examples.length ? `<ul>${x.examples.map((e) => `<li lang="en">${hl(e, x.phrase)}</li>`).join('')}</ul>` : '<p class="mute small">Misollar tayyorlanmoqda…</p>'}</details>`).join('')}</div>`}`;
    $$('.ctopics [data-t]').forEach((b) => (b.onclick = () => { topic = b.dataset.t; store.set('ctopic', topic); draw(); }));
    $$('[data-m]').forEach((b) => (b.onclick = () => {
      if (!me) return (location.hash = '#/signin');
      if (!items.length) return;
      ({ cards: collocCards, quiz: collocQuiz, write: collocWrite })[b.dataset.m](items, d);
    }));
    const f = $('#cfind');
    if (f) f.oninput = () => $$('.citem').forEach((el) => (el.hidden = !el.textContent.toLowerCase().includes(f.value.toLowerCase())));
  };
  if (store.get('cgo')) { store.set('cgo', 0); const need = d.items.filter((x) => !x.seen || (x.due <= Date.now() && x.box < 5)); if (me && need.length) { draw(); return collocCards(need, 10); } } // kunlik vazifadan kelgan
  draw();
}

// Mashq oynasi umumiy ramkasi
function cframe(title, i, n) {
  document.body.classList.add('in-exam');
  cleanup = () => document.body.classList.remove('in-exam');
  return `<div class="exam-top"><a class="btn" href="#/practice/collocations" onclick="setTimeout(()=>route(),0)">←<span class="hide-m"> Chiqish</span></a><b>${title}</b><span class="mute">${Math.min(i + 1, n)} / ${n}</span></div>
    <div class="mk-prog"><i style="width:${(i / n) * 100}%"></i></div>`;
}
function cdone(text, again) {
  app.innerHTML = `<div class="panel mk-done"><h2>Barakalla!</h2><p>${text}</p>
    <div class="cta"><button class="primary" id="again">Yana mashq</button><a class="btn" href="#/practice/collocations" onclick="setTimeout(()=>route(),0)">Collocations</a></div></div>`;
  $('#again').onclick = again;
}

// 1. Kartochkalar: takrorlash kerak bo'lganlar, keyin yangilar
function collocCards(items, max = 20) {
  const now = Date.now();
  const queue = [...shuffle(items.filter((x) => x.seen && x.due <= now && x.box < 5)), ...items.filter((x) => !x.seen)].slice(0, max);
  const list = queue.length ? queue : shuffle(items).slice(0, max);
  let i = 0, known = 0;
  const show = () => {
    const x = list[i];
    if (!x) return cdone(`${list.length} ta iboradan ${known} tasini bildingiz. Bilmaganlaringiz ertaga yana chiqadi.`, () => collocCards(items));
    app.innerHTML = `${cframe('Kartochkalar', i, list.length)}
      <div class="fcard" id="fc"><div class="front"><small class="mute">${esc(x.topic)}</small><h2>${esc(x.phrase)}</h2><p class="mute">Avval ma'nosini eslab ko'ring, keyin oching</p></div>
        <div class="back" hidden><h2>${esc(x.phrase)}</h2><p class="uz">${esc(x.uz || '')}</p>${x.examples.length ? `<ul>${x.examples.map((e) => `<li lang="en">${hl(e, x.phrase)}</li>`).join('')}</ul>` : ''}</div></div>
      <div class="cta fbtns"><button class="primary wide" id="flip">Kartani ochish</button></div>`;
    const flip = () => { $('#fc').classList.add('open'); flipCard($('#fc'), () => { if (!$('#fc .front')) return; $('#fc .front').hidden = true; $('#fc .back').hidden = false; });
      $('.fbtns').innerHTML = `<button id="no">${ic('x', 16)} Takrorlash kerak</button><button class="primary" id="yes">${ic('check', 16)} Bilaman</button>`;
      $('#no').onclick = () => grade(false); $('#yes').onclick = () => grade(true); };
    const grade = async (ok) => { if (ok) known++; TG?.HapticFeedback?.impactOccurred(ok ? 'light' : 'soft'); api(`colloc/${x.id}/grade`, { ok }).then((r) => { x.box = r.box; x.seen = true; x.due = Date.now() + 864e5; }).catch(() => {}); i++; show(); };
    $('#flip').onclick = flip; $('#fc').onclick = () => !$('#fc').classList.contains('open') && flip();
  };
  show();
}

// 2. Bo'sh joyni to'ldirish (yoki tarjima bo'yicha tanlash)
function collocQuiz(items) {
  if (items.length < 4) return ask("Mashq uchun kamida 4 ta ibora kerak.", 'Yaxshi', 'Yopish');
  const list = shuffle(items).slice(0, 10);
  let i = 0, score = 0;
  const show = () => {
    const x = list[i];
    if (!x) return cdone(`${list.length} tadan ${score} ta to'g'ri javob.`, () => collocQuiz(items));
    const opts = shuffle([x, ...shuffle(items.filter((y) => y.id !== x.id)).slice(0, 3)]);
    const q = x.gap ? `<p class="gapq">${esc(x.gap).replace('____', '<span class="blank">______</span>')}</p><p class="mute small">Bo'sh joyga qaysi ibora mos keladi?</p>`
      : `<p class="gapq">«${esc(x.uz || '')}»</p><p class="mute small">Inglizchasi qaysi?</p>`;
    app.innerHTML = `${cframe("Bo'sh joyni to'ldirish", i, list.length)}<div class="panel cq">${q}
      <div class="copts">${opts.map((o) => `<button data-o="${o.id}">${esc(o.phrase)}</button>`).join('')}</div><div id="fb"></div></div>`;
    $$('[data-o]').forEach((b) => (b.onclick = () => {
      const ok = +b.dataset.o === x.id;
      if (ok) score++;
      $$('[data-o]').forEach((o) => { o.disabled = true; if (+o.dataset.o === x.id) o.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      TG?.HapticFeedback?.notificationOccurred(ok ? 'success' : 'error');
      api(`colloc/${x.id}/grade`, { ok }).catch(() => {});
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
async function adminColloc(box) {
  if (!box) return;
  const d = await api('admin/colloc');
  const done = d.rows.filter((r) => r.done).length;
  box.innerHTML = `<h2>Collocations trener</h2>
    <form class="panel" id="cform"><p class="mute small" style="margin-top:0">Har bir qatorda: <b>ibora — tarjima</b>. Mavzuni <b># Mavzu nomi</b> qatori bilan ajrating. Takroriy iboralar o'tkazib yuboriladi.</p>
      <textarea name="text" rows="8" placeholder="# Environment&#10;tackle climate change — iqlim o'zgarishiga qarshi kurashmoq&#10;renewable energy sources — qayta tiklanadigan energiya manbalari"></textarea>
      <button class="primary">Qo'shish</button> <span class="mute small" id="cres"></span></form>
    <div class="panel"><div class="row"><b>${d.rows.length} ta ibora, ${done} tasiga AI misollar tayyor</b>${d.ai ? `<button id="cenrich">Misollarni qayta yaratish</button>` : '<span class="mute small">AI kalit kiritilmagan — misollar va mashq gaplari kalit qo\'shilgach yaratiladi</span>'}</div>
      ${d.enriching ? '<p class="mute small">AI hozir misollar yozmoqda…</p>' : ''}
      <div class="clist">${d.rows.slice(0, 300).map((r) => `<div class="crow"><span class="cbox ${r.done ? 'b5' : 'b0'}"></span><b>${esc(r.phrase)}</b><span class="mute">${esc(r.uz || '')}, ${esc(r.topic || 'Umumiy')}</span><button class="link" data-cdel="${r.id}">O'chirish</button></div>`).join('')}</div></div>`;
  $('#cform').onsubmit = async (e) => {
    e.preventDefault();
    const r = await api('admin/colloc', { text: e.target.text.value });
    $('#cres').textContent = `✓ ${r.added} ta qo'shildi${r.skipped ? `, ${r.skipped} ta o'tkazildi` : ''}${r.ai ? '. AI misollarni tayyorlamoqda…' : ''}`;
    setTimeout(() => adminColloc(box), 1500);
  };
  if ($('#cenrich')) $('#cenrich').onclick = async () => { await api('admin/colloc/enrich', {}); adminColloc(box); };
  $$('[data-cdel]').forEach((b) => (b.onclick = async () => { if (await ask("Ibora o'chirilsinmi?")) { await api(`admin/colloc/${b.dataset.cdel}/delete`, {}); adminColloc(box); } }));
}

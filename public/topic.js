// Bitta mavzu sahifasi: o'yin yo'li (bosqichlar, yulduzlar, yakuniy sinov), so'zlar va hikoya
const VOICE = false; // inglizcha talaffuz o'chirilgan; tayyor audio qo'yilsa yoqiladi
const canSay = () => VOICE && !!window.speechSynthesis;
const sayEn = (t) => { if (!canSay()) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.replace(/\b(someone|something)\b/g, '').trim() || t), v = speechSynthesis.getVoices().find((x) => /en[-_]GB/.test(x.lang)); u.lang = 'en-GB'; if (v) u.voice = v; u.rate = 0.9; speechSynthesis.speak(u); };
async function topicPage(raw) {
  const name = decodeURIComponent(raw || ''), d = await api('topic?name=' + encodeURIComponent(name)), its = d.items, of = (id) => its.find((x) => x.id === +id);
  const tk = name.startsWith('TKT: '), tkE = tk && window.TEN, label = tk ? name.slice(5) : d.name; if (tk !== (track === 'tkt')) setTrack(tk ? 'tkt' : 'ielts');
  const top = (inner) => `<a class="link" href="${tk ? '#/tkt/' + tkBack(name) : '#/practice/collocations'}">← Mavzular</a><section class="mx tp">${sceneBg(6)}<div><h1 data-raw>${esc(label)}</h1>${d.uz ? `<p class="tp-u" data-raw>${esc(d.uz)}</p>` : ''}${inner}</div></section>`;
  if (d.locked) { app.innerHTML = `${top(`<p>${d.n} ta ibora, o'zbekcha tarjimasi, misollari va o'yinlari bilan.</p>`)}${premWall(d.n, 'ibora', `<div class="tw">${Array.from({ length: 6 }, (_, i) => `<article><b>${'sample phrase '.repeat(1 + (i % 2))}</b><p>namuna tarjima matni</p></article>`).join('')}</div>`, 'slim')}`; return; }
  const L = d.levels, S = d.stars, got = L.reduce((n, _, i) => n + (S[i] || 0), 0), next = L.findIndex((_, i) => !S[i]), boss = next < 0, done = S[-1] || 0, tabs = [['play', "O'yin"], ['words', `So'zlar (${its.length})`], ...(d.story ? [['story', 'Hikoya']] : [])];
  let tab = topicPage.tab && topicPage.name === name ? topicPage.tab : 'play'; topicPage.name = name;
  const play = (fn) => { if (!me) return (location.hash = '#/signin'); document.querySelector('.tst')?.remove(); scrollTo(0, 0); fn(); };
  const lesson = (i) => play(() => topicPlay(d, i)), stars = (n, k = 3) => `<span class="st3" aria-label="${n} ta yulduz">${Array.from({ length: k }, (_, j) => `<i class="${j < n ? 'on' : ''}">${ic('star', 17)}</i>`).join('')}</span>`;
  const draw = () => {
    topicPage.tab = tab;
    app.innerHTML = `${top(`<div class="tp-s"><div><b>${got}<small>/${L.length * 3}</small></b><span>yulduz</span></div><div><b>${L.length - (boss ? 0 : L.length - next)}<small>/${L.length}</small></b><span>bosqich</span></div><div><b>${S[-2] || 0}</b><span>tezkor rekord</span></div></div>
        <div class="px-c"><button type="button" class="btn" id="tgo">${done ? "Yana o'ynash" : boss ? 'Yakuniy sinov' : next ? `${next + 1}-bosqich` : "O'yinni boshlash"}${ic('arrow', 18)}</button></div>`)}
      <nav class="tt" role="tablist">${tabs.map(([k, t]) => `<button type="button" role="tab" aria-selected="${k === tab}" data-tt="${k}">${t}</button>`).join('')}</nav><div id="tb"></div>`;
    $('#tgo').onclick = () => lesson(boss ? -1 : next); $$('[data-tt]').forEach((b) => (b.onclick = () => { tab = b.dataset.tt; const y = scrollY; draw(); scrollTo(0, y); }));
    ({ play: drawPlay, words: drawWords, story: drawStory })[tab]();
  };
  const drawPlay = () => {
    $('#tb').innerHTML = `<div class="tg">${[['speed', 'bolt', 'Tezkor raund', '60 soniya, kombo bilan'], ['match', 'shuffle', 'Juftini topish', tkE ? 'Term and meaning' : 'Ibora va tarjimasi'], ['cards', 'words', 'Kartochkalar', 'Surib takrorlaysiz'], ['gap', 'writing', "Bo'sh joy", "Gapni to'ldirasiz"]].map(([k, i, t, s]) => `<button type="button" data-go="${k}">${ic(i, 24)}<b>${t}</b><small>${s}</small></button>`).join('')}</div>
      <ol class="pa">${L.map((l, i) => { const s = S[i] || 0, now = i === next, shut = !boss && i > next; return `<li style="--k:${[0, 1, 1.5, 1, 0, -1, -1.5, -1][i % 8]}" class="${s ? 'ok' : now ? 'now' : 'shut'}"><button type="button" data-lv="${i}" ${shut ? 'aria-disabled="true"' : ''} aria-label="${i + 1}-bosqich: ${esc(l.sec)}">${shut ? ic('lock', 26) : s ? ic('check', 32) : `<b>${i + 1}</b>`}</button>${now ? '<em>Boshlash</em>' : ''}<div><b>${esc(l.sec || 'Iboralar')}${l.part ? ' ' + l.part : ''}</b>${s ? stars(s) : `<small>${l.ids.length} ta ibora</small>`}</div></li>`; }).join('')}
        <li class="bs ${done ? 'ok' : boss ? 'now' : 'shut'}" style="--k:0"><button type="button" data-lv="-1" ${boss ? '' : 'aria-disabled="true"'} aria-label="Yakuniy sinov">${ic('crown', 40)}</button><div><b>Yakuniy sinov</b>${done ? stars(done) : '<small>Hamma bosqichdan 15 ta savol</small>'}</div></li></ol>`;
    $$('[data-lv]').forEach((b) => (b.onclick = () => { if (b.getAttribute('aria-disabled')) { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); return toastT(+b.dataset.lv < 0 ? 'Avval hamma bosqichni tugating' : `Avval ${next + 1}-bosqichni tugating`); } lesson(+b.dataset.lv); }));
    $$('#tb [data-go]').forEach((b) => (b.onclick = () => play({ speed: () => topicSpeed(d), cards: () => collocCards(its, 10), match: () => topicMatch(its), gap: () => collocQuiz(its.filter((x) => x.gap)) }[b.dataset.go])));
  };
  let si = 0; // so'zlar: bitta bo'lim bir ekranda, misol bosilganda ochiladi
  const drawWords = () => {
    const secs = d.secs.length ? d.secs : [''], group = (s) => its.filter((x) => (x.sec || '') === s), hide = store.get('wHide') === 1, ex = store.get('wEx') === 1; if (si >= secs.length) si = 0; const g = group(secs[si]);
    $('#tb').innerHTML = `${secs.length > 1 ? `<nav class="ts" aria-label="Bo'limlar">${secs.map((s, i) => `<button type="button" data-s="${i}" aria-pressed="${i === si}">${esc(s)}<i>${group(s).length}</i></button>`).join('')}</nav>` : ''}
      <div class="tl-o"><button type="button" id="whide" aria-pressed="${hide}">${tkE ? 'Hide meanings' : 'Tarjimani yashirish'}</button><button type="button" id="wex" aria-pressed="${ex}">Misollar</button></div>
      <div class="tl${hide ? ' hide' : ''}">${g.map((x) => `<article class="${ex ? 'on' : ''}"><div class="tl-r"><button type="button" class="tl-m" aria-expanded="${ex}"><b lang="en" data-raw>${esc(x.phrase)}</b>${x.ipa ? `<small data-raw>${esc(x.ipa)}</small>` : ''}<span data-raw>${esc(x.uz || '')}</span></button>${canSay() ? `<button type="button" class="tw-p" data-say="${x.id}" aria-label="Talaffuzini eshitish">${ic('sound', 20)}</button>` : ''}<button type="button" class="tw-s" data-save="${x.id}" aria-label="Lug'atga qo'shish">${ic('notebook', 20)}</button></div>${x.examples.length ? `<ul>${exHtml(x)}</ul>` : ''}</article>`).join('')}</div>
      ${secs.length > 1 ? `<div class="tl-n"><button type="button" data-s="${si - 1}" ${si ? '' : 'disabled'}>← Oldingi</button><span class="mute">${si + 1} / ${secs.length}</span><button type="button" class="primary" data-s="${si + 1}" ${si < secs.length - 1 ? '' : 'disabled'}>Keyingi bo'lim →</button></div>` : ''}`;
    $$('[data-say]').forEach((b) => (b.onclick = () => sayEn(of(b.dataset.say).phrase)));
    $$('.tl-m').forEach((b) => (b.onclick = () => b.setAttribute('aria-expanded', b.closest('article').classList.toggle('on'))));
    $('#whide').onclick = () => { store.set('wHide', hide ? 0 : 1); drawWords(); }; $('#wex').onclick = () => { store.set('wEx', ex ? 0 : 1); drawWords(); };
    $$('.tl [data-save]').forEach((b) => (b.onclick = async () => { if (!me) return (location.hash = '#/signin'); const x = of(b.dataset.save); try { await api('words', { word: x.phrase, meaning: x.uz, ctx: x.examples[0] || '', src: d.name }); b.classList.add('on'); b.innerHTML = ic('check', 20); b.setAttribute('aria-label', "Lug'atda"); } catch (e) { ask(e.message, 'Yaxshi', 'Yopish'); } }));
    $$('#tb [data-s]').forEach((b) => (b.onclick = () => { si = +b.dataset.s; drawWords(); $('.tt').scrollIntoView({ block: 'start' }); }));
    const on = $('.ts [aria-pressed=true]'); if (on) on.parentElement.scrollLeft = on.offsetLeft - 60;
  };
  const drawStory = () => {
    $('#tb').innerHTML = `<div class="tr"><div class="tr-h"><b lang="en" data-raw>${esc(d.story.t)}</b>${canSay() ? `<button type="button" id="trsay">${ic('sound', 18)} Eshitish</button>` : ''}<button type="button" id="truz" aria-pressed="false">Tarjimasi</button></div><p class="mute small">Gapni bossangiz, tarjimasi ochiladi.</p>${d.story.s.map(([e, u]) => `<button type="button" class="tr-s"><span lang="en" data-raw>${esc(e)}</span><small data-raw>${esc(u)}</small></button>`).join('')}</div>`;
    $$('.tr-s').forEach((b) => (b.onclick = () => b.classList.toggle('on')));
    if ($('#trsay')) $('#trsay').onclick = () => sayEn(d.story.s.map((x) => x[0]).join(' '));
    $('#truz').onclick = (e) => { const on = e.target.getAttribute('aria-pressed') !== 'true'; e.target.setAttribute('aria-pressed', on); $$('.tr-s').forEach((b) => b.classList.toggle('on', on)); };
  };
  draw(); cleanup = () => window.speechSynthesis?.cancel();
}
const toastT = (t) => { document.querySelector('.tst')?.remove(); const e = document.createElement('div'); e.className = 'tst'; e.setAttribute('role', 'status'); e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 2200); };
// qisqa tovushlar (fayl yuklanmaydi), o'yin ichida o'chirsa bo'ladi
let sfxC; const sfxOn = () => store.get('sfx') !== 0;
const sfx = (k) => { if (!sfxOn()) return; try { sfxC ||= new (window.AudioContext || window.webkitAudioContext)(); sfxC.resume?.(); const t = sfxC.currentTime; ({ ok: [[660, 0], [990, 0.09]], no: [[220, 0], [165, 0.12]], win: [[523, 0], [659, 0.11], [784, 0.22], [1047, 0.33]], tick: [[880, 0]] })[k].forEach(([f, at]) => { const o = sfxC.createOscillator(), g = sfxC.createGain(); o.type = k === 'no' ? 'triangle' : 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(0.13, t + at + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + at + 0.2); o.connect(g).connect(sfxC.destination); o.start(t + at); o.stop(t + at + 0.22); }); } catch {} };
// ma'nosi ustma-ust tushadigan iboralar bir savolda uchramaydi
const gloss = (x) => (x.uz || '').toLowerCase().replace(/\(.*?\)/g, '').split(/[,;]/).map((w) => w.trim()).filter(Boolean);
const alike = (a, b) => a.phrase === b.phrase || gloss(a).some((w) => gloss(b).includes(w));
const buzz = (ok) => TG?.HapticFeedback?.notificationOccurred(ok ? 'success' : 'error');
const nrm = (s) => s.toLowerCase().replace(/[‘’ʻ`]/g, "'").replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
const near1 = (a, b) => { if (Math.abs(a.length - b.length) > 1 || b.length < 6) return false; let i = 0, j = 0, e = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; } else { if (e++) return false; if (a.length > b.length) i++; else if (a.length < b.length) j++; else { i++; j++; } } } return e + (a.length - i) + (b.length - j) <= 1; };

// Bosqich: tanishuv, tanlash, eshitish, juftlash, gap tuzish, yozish. Xato qilingan savol oxirida yana keladi
function topicPlay(d, lv) {
  const tkE = window.TEN && d.name.startsWith('TKT: '), last = lv === -1, all = d.items, W = last ? shuffle(all).slice(0, 15) : d.levels[lv].ids.map((i) => all.find((x) => x.id === i)), LIVES = last ? 3 : 4, name = last ? 'Yakuniy sinov' : `${lv + 1}-bosqich`;
  const hard = (x, k) => { const w = (x.examples[0] || '').split(' ').length, o = []; if (x.exu?.[0] && w >= 4 && w <= 10) o.push('build'); if (x.gap && x.ans && x.ans.split(' ').length <= 3) o.push('type'); if (x.gap) o.push('gap'); return o.length ? o[k % o.length] : 'en'; };
  const easy = (k) => ['uz', canSay() ? 'hear' : 'en', 'en'][k % 3], Q = [];
  if (last) W.forEach((x, k) => Q.push({ t: k % 3 === 0 ? easy(k / 3) : hard(x, k), x }));
  else { for (let i = 0; i < W.length; i += 3) { const g = W.slice(i, i + 3); g.filter((x) => !x.seen).forEach((x) => Q.push({ t: 'learn', x })); shuffle(g).forEach((x, k) => Q.push({ t: easy(i + k), x })); } if (W.length > 3) Q.push({ t: 'match', w: shuffle(W).slice(0, 5) }); shuffle(W).forEach((x, k) => Q.push({ t: hard(x, k), x })); }
  const total = Q.length, first = new Map(); let i = 0, good = 0, life = LIVES, combo = 0, top = 0, miss = 0, alive = true, saves = []; cPts = 0;
  document.body.classList.add('in-exam'); cleanup = () => { alive = false; removeEventListener('keydown', keys); window.speechSynthesis?.cancel(); document.body.classList.remove('in-exam'); };
  const keys = (e) => { if (e.ctrlKey || e.metaKey) return; if (e.key === 'Enter') { const n = $('#tn') || (!$('.tx-i') && $('#tc:not(:disabled)')); if (n) { e.preventDefault(); n.click(); } } else if (/^[1-4]$/.test(e.key) && !$('.tx-i')) $$('.to button')[e.key - 1]?.click(); }; addEventListener('keydown', keys);
  const frame = (ask, body, foot = '') => {
    app.innerHTML = `<div class="tx"><header class="tx-h"><button type="button" id="tq" aria-label="Chiqish">${ic('x', 22)}</button><div class="tx-p" role="progressbar" aria-valuenow="${good}" aria-valuemax="${total}"><i style="width:${(good / total) * 100}%"></i></div><span class="tx-l" aria-label="${life} ta jon qoldi">${ic('heart', 22)}<b>${life}</b></span><button type="button" id="tm" aria-label="Tovush">${ic(sfxOn() ? 'sound' : 'mute', 20)}</button></header>
      <main class="tx-b">${combo > 2 ? `<span class="tx-c">${ic('flame', 18)} ${combo} ta ketma-ket</span>` : ''}<p class="tx-q">${ask}</p>${body}</main><footer class="tx-f">${foot}</footer></div>`;
    $('#tq').onclick = async () => { if (!good || await ask2()) { route(); } }; $('#tm').onclick = (e) => { store.set('sfx', sfxOn() ? 0 : 1); $('#tm').innerHTML = ic(sfxOn() ? 'sound' : 'mute', 20); }; scrollTo(0, 0);
  };
  const ask2 = () => ask("O'yindan chiqasizmi? Bu bosqich saqlanmaydi.", 'Chiqish', "O'ynashda davom etish");
  const say = (x) => canSay() ? `<button type="button" class="tx-s" id="ts" aria-label="Eshitish">${ic('sound', 26)}</button>` : '';
  const step = () => { if (!alive) return; const c = Q[i]; if (!c) return finish(); VIEW[c.t](c); if ($('#ts')) $('#ts').onclick = () => sayEn(c.x.phrase); };
  const go = () => { i++; step(); };
  const verdict = (c, ok, note = '') => {
    const x = c.x; if (ok) { combo++; top = Math.max(top, combo); } else { combo = 0; miss++; life--; Q.push({ ...c, again: 1 }); } if (ok) good++;
    if (!first.has(x.id) || first.get(x.id)) { const had = first.has(x.id); first.set(x.id, ok); if (!had || !ok) saves.push(cGrade(x, ok)); }
    sfx(ok ? 'ok' : 'no'); buzz(ok); $$('.tx-b button,.tx-b input').forEach((b) => (b.disabled = true)); if (c.t !== 'hear' && ok) setTimeout(() => sayEn(x.phrase), 260);
    $('.tx-p i').style.width = (good / total) * 100 + '%'; if (!ok) { $('.tx-l b').textContent = life; $('.tx-l').classList.add('hit'); }
    const say1 = ok ? (combo > 0 && combo % 5 === 0 ? `${combo} ta ketma-ket!` : ["To'g'ri!", 'Zo\'r!', 'Barakalla!', 'Aynan shunday!'][good % 4]) : "To'g'ri javob:";
    $('.tx-f').className = `tx-f ${ok ? 'ok' : 'no'}`; $('.tx-f').innerHTML = `<div><b>${ic(ok ? 'check' : 'x', 22)}${say1}</b>${note ? `<small>${note}</small>` : ''}<p><span lang="en" data-raw>${esc(['gap', 'build', 'type'].includes(c.t) ? x.examples[0] : x.phrase)}</span> <i data-raw>${esc(['gap', 'build', 'type'].includes(c.t) ? x.gapuz || x.uz : x.uz)}</i></p></div><button type="button" class="primary" id="tn">Davom etish</button>`;
    $('#tn').onclick = () => (life <= 0 ? over() : go()); $('#tn').focus({ preventScroll: true });
  };
  const opts = (c, k) => { const x = c.x, pool = all.filter((y) => y.id !== x.id && !alike(x, y)), same = pool.filter((y) => y.sec === x.sec), o = shuffle([x, ...shuffle(same.length > 4 ? same : pool).slice(0, 3)]); return { html: `<div class="to">${o.map((y, n) => `<button type="button" data-o="${y.id}"><u>${n + 1}</u><span data-raw>${esc(y[k])}</span></button>`).join('')}</div>`, bind: () => $$('.to button').forEach((b) => (b.onclick = () => { const ok = +b.dataset.o === x.id; if (!ok) b.classList.add('wrong'); $(`.to [data-o="${x.id}"]`).classList.add('right'); verdict(c, ok); })) }; };
  const VIEW = {
    learn(c) { const x = c.x; frame(d.name.startsWith('TKT: ') ? 'Yangi atama' : 'Yangi ibora', `<div class="tx-n">${say(x)}<h2 lang="en" data-raw>${esc(x.phrase)}</h2>${x.ipa ? `<small data-raw>${esc(x.ipa)}</small>` : ''}<p class="tx-u" data-raw>${esc(x.uz)}</p>${x.examples.length ? `<ul class="tq-e">${exHtml({ ...x, examples: x.examples.slice(0, 1) })}</ul>` : ''}</div>`, '<button type="button" class="primary" id="tn">Tushundim</button>'); setTimeout(() => alive && Q[i] === c && sayEn(x.phrase), 300); $('#tn').onclick = () => { good++; go(); }; },
    uz(c) { const o = opts(c, 'uz'); frame(tkE ? 'What does it mean?' : 'Tarjimasi qaysi?', `<div class="tx-w">${say(c.x)}<h2 lang="en" data-raw>${esc(c.x.phrase)}</h2></div>${o.html}`); o.bind(); },
    en(c) { const o = opts(c, 'phrase'); frame(tkE ? 'Which term is this?' : 'Inglizchasi qaysi?', `<div class="tx-w"><h2 data-raw>${esc(c.x.uz)}</h2></div>${o.html}`); o.bind(); },
    hear(c) { const o = opts(c, 'phrase'); frame('Eshiting va tanlang', `<div class="tx-w big">${say(c.x)}<button type="button" class="link" id="tno">Hozir eshita olmayman</button></div>${o.html}`); o.bind(); setTimeout(() => alive && Q[i] === c && sayEn(c.x.phrase), 350); $('#tno').onclick = () => { c.t = 'en'; for (const z of Q.slice(i)) if (z.t === 'hear') z.t = 'en'; step(); }; },
    gap(c) { const o = opts(c, 'phrase'); frame("Bo'sh joyga qaysi ibora mos?", `<div class="tx-w l"><h3 lang="en" data-raw>${esc(c.x.gap).replace('____', '<span class="blank">______</span>')}</h3><p data-raw>${esc(c.x.gapuz || '')}</p></div>${o.html}`); o.bind(); },
    type(c) {
      const x = c.x, hint = x.ans.split(' ').map((w) => w[0] + '_'.repeat(Math.max(0, w.length - 1))).join(' ');
      frame("Bo'sh joyni yozib to'ldiring", `<div class="tx-w l"><h3 lang="en" data-raw>${esc(x.gap).replace('____', '<span class="blank">______</span>')}</h3><p data-raw>${esc(x.gapuz || '')}</p></div><form id="tf"><input class="tx-i" lang="en" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Javob" placeholder="${esc(hint)}"></form>`, '<button type="button" class="primary" id="tc" disabled>Tekshirish</button>');
      const f = $('.tx-i'), chk = () => { const a = nrm(f.value), w = nrm(x.ans); if (!a) return; const ok = a === w || near1(a, w); f.classList.add(ok ? 'right' : 'wrong'); verdict(c, ok, ok && a !== w ? 'Imlosiga qarang' : ''); }; f.oninput = () => ($('#tc').disabled = !nrm(f.value)); $('#tc').onclick = chk; $('#tf').onsubmit = (e) => { e.preventDefault(); if ($('#tc')) chk(); }; f.focus({ preventScroll: true });
    },
    build(c) {
      const x = c.x, words = x.examples[0].replace(/[.!?]$/, '').split(' '), put = []; let bank = shuffle(words.map((w, k) => ({ w, k }))); if (bank.every((b, k) => b.k === k)) bank.reverse();
      frame('Gapni inglizcha tuzing', `<div class="tx-w l"><p class="tx-u" data-raw>${esc(x.exu[0])}</p></div><div class="tx-o" aria-label="Sizning gapingiz"></div><div class="tx-k">${bank.map((b) => `<button type="button" data-k="${b.k}" lang="en" data-raw>${esc(b.w)}</button>`).join('')}</div>`, '<button type="button" class="primary" id="tc" disabled>Tekshirish</button>');
      const sync = () => { $('.tx-o').innerHTML = put.map((k) => `<button type="button" data-p="${k}" lang="en" data-raw>${esc(words[k])}</button>`).join(''); $$('.tx-k button').forEach((b) => b.classList.toggle('used', put.includes(+b.dataset.k))); $('#tc').disabled = put.length !== words.length; $$('.tx-o button').forEach((b) => (b.onclick = () => { put.splice(put.indexOf(+b.dataset.p), 1); sync(); })); };
      $$('.tx-k button').forEach((b) => (b.onclick = () => { if (put.includes(+b.dataset.k)) return; put.push(+b.dataset.k); sfx('tick'); sync(); })); sync();
      $('#tc').onclick = () => { const ok = put.map((k) => words[k]).join(' ') === words.join(' '); $('.tx-o').classList.add(ok ? 'right' : 'wrong'); verdict(c, ok); };
    },
    match(c) {
      const w = c.w.filter((x, k, a) => a.findIndex((y) => y.uz === x.uz) === k), side = (k, a) => `<div>${a.map((x) => `<button type="button" data-k="${k}" data-i="${x.id}" data-raw>${esc(k === 'e' ? x.phrase : x.uz)}</button>`).join('')}</div>`; let sel = null, left = w.length, slips = 0;
      frame('Juftini toping', `<div class="tm">${side('e', shuffle(w))}${side('u', shuffle(w))}</div>`);
      $$('.tm button').forEach((b) => (b.onclick = () => {
        if (!sel || sel.dataset.k === b.dataset.k) { sel?.classList.remove('sel'); sel = sel === b ? null : b; sel?.classList.add('sel'); return; }
        const a = sel; sel = null; a.classList.remove('sel');
        if (a.dataset.i !== b.dataset.i) { slips++; sfx('no'); [a, b].forEach((z) => { z.classList.add('bad0'); setTimeout(() => z.classList.remove('bad0'), 450); }); return; }
        [a, b].forEach((z) => { z.disabled = true; z.classList.add('hit'); }); sfx('ok'); if (--left) return;
        good++; $('.tx-p i').style.width = (good / total) * 100 + '%'; $('.tx-f').className = 'tx-f ok'; $('.tx-f').innerHTML = `<div><b>${ic('check', 22)}${slips ? 'Hammasini topdingiz' : 'Xatosiz!'}</b></div><button type="button" class="primary" id="tn">Davom etish</button>`; $('#tn').onclick = go;
      }));
    },
  };
  const over = () => { app.innerHTML = `<div class="tx-e"><span class="tx-x">${ic('heart', 54)}</span><h1>Jonlar tugadi</h1><p>${good} ta savolga javob berdingiz. So'zlar eslab qolindi, endi osonroq bo'ladi.</p><div class="cta"><button type="button" class="primary" id="ta">Qayta urinish</button><button type="button" id="tb0">Mavzuga qaytish</button></div></div>`; $('#ta').onclick = async () => { await Promise.allSettled(saves); cleanup(); topicPlay(d, lv); }; $('#tb0').onclick = () => route(); };
  const finish = async () => {
    if ($('#tn')) $('#tn').disabled = true;
    const n = miss === 0 ? 3 : miss <= 2 ? 2 : 1; await Promise.allSettled(saves); let r = {}, err = ''; try { r = await api('topic/done', { name: d.name, lv, stars: n }); } catch (e) { err = e.message; } if (!alive) return;
    d.stars[lv] = Math.max(n, d.stars[lv] || 0); const nx = last ? null : lv + 1 < d.levels.length ? lv + 1 : -1, pts = cPts + (r.pts || 0), pct = Math.round(([...first.values()].filter(Boolean).length / Math.max(1, first.size)) * 100);
    app.innerHTML = `<div class="tx-e win">${last ? `<span class="tx-x cr">${ic('crown', 58)}</span>` : ''}<div class="tx-3">${[0, 1, 2].map((k) => `<i class="${k < n ? 'on' : ''}" style="--i:${k}">${ic('star', k === 1 ? 84 : 62)}</i>`).join('')}</div><h1>${last ? `${esc(d.name.replace(/^TKT: /, ''))} yakunlandi!` : n === 3 ? 'Xatosiz!' : n === 2 ? "Zo'r natija!" : 'Bosqich tugadi!'}</h1>
      <dl><div><dt>ball</dt><dd>+${pts}</dd></div><div><dt>aniqlik</dt><dd>${pct}%</dd></div><div><dt>eng uzun kombo</dt><dd>${top}</dd></div></dl>${err ? `<p class="err">${esc(err)}</p>` : n < 3 ? '<p>Xatosiz o\'tsangiz, 3 ta yulduz olasiz.</p>' : ''}
      <div class="cta">${nx != null ? `<button type="button" class="primary" id="ta">${nx < 0 ? 'Yakuniy sinov' : 'Keyingi bosqich'}</button>` : ''}<button type="button" id="tb0">Mavzuga qaytish</button></div></div>`;
    sfx('win'); buzz(true); confetti($('.tx-e'), 50, 30, last ? 70 : 44); removeEventListener('keydown', keys); $('#tb0').onclick = () => { topicPage.tab = 'play'; route(); }; if ($('#ta')) $('#ta').onclick = () => { cleanup(); topicPlay(d, nx); };
  };
  step();
}
// Tezkor raund: 60 soniya, tarjima to'g'rimi yoki yo'q. Ketma-ket to'g'ri javob ballni ko'paytiradi
function topicSpeed(d) {
  const all = d.items.filter((x) => x.uz), rec = d.stars[-2] || 0; let score = 0, combo = 0, n = 0, left = 60, ok = 0, cur, deck = [], lock = false, tm;
  document.body.classList.add('in-exam'); const stop = () => { clearInterval(tm); removeEventListener('keydown', key); }; cleanup = () => { stop(); document.body.classList.remove('in-exam'); };
  const key = (e) => { if (e.key === 'ArrowRight') $('#sy')?.click(); if (e.key === 'ArrowLeft') $('#sn')?.click(); }; addEventListener('keydown', key);
  app.innerHTML = `<div class="tx sp"><header class="tx-h"><button type="button" id="tq" aria-label="Chiqish">${ic('x', 22)}</button><div class="tx-p"><i style="width:100%"></i></div><span class="sp-t">60</span></header><main class="tx-b"><div class="sp-s"><b>0</b><span></span></div><div class="sp-c"></div></main><footer class="tx-f"><button type="button" id="sn">${ic('x', 22)} Noto'g'ri</button><button type="button" id="sy">${ic('check', 22)} To'g'ri</button></footer></div>`; $('#tq').onclick = () => route();
  const mult = () => (combo >= 10 ? 3 : combo >= 5 ? 2 : 1);
  const show = () => { if (!deck.length) deck = shuffle(all); const x = deck.pop(), yes = Math.random() < 0.5, o = yes ? x : shuffle(all.filter((y) => !alike(x, y)))[0]; cur = { x, yes: yes || !o }; $('.sp-c').innerHTML = `<div><h2 lang="en" data-raw>${esc(x.phrase)}</h2><p data-raw>${esc((o || x).uz)}</p></div>`; $('.sp-s b').textContent = score; $('.sp-s span').textContent = mult() > 1 ? `×${mult()} kombo` : ''; lock = false; };
  const hit = (v) => { if (lock || left <= 0) return; lock = true; n++; const r = v === cur.yes; if (r) { ok++; combo++; score += mult(); } else combo = 0; sfx(r ? 'tick' : 'no'); TG?.HapticFeedback?.impactOccurred(r ? 'light' : 'heavy'); $('.sp-c>div').classList.add(r ? 'r' : 'w'); if (!r) $('.sp-c p').textContent = cur.x.uz; setTimeout(() => left > 0 && $('.sp-c') && show(), r ? 170 : 900); };
  $('#sy').onclick = () => hit(true); $('#sn').onclick = () => hit(false); show();
  const end0 = Date.now() + 60000; tm = setInterval(async () => {
    left = Math.max(0, Math.ceil((end0 - Date.now()) / 1000)); const t = $('.sp-t'); if (!t) return stop(); t.textContent = left; t.classList.toggle('low', left <= 10); $('.tx-p i').style.width = (left / 60) * 100 + '%'; if (left) return;
    stop(); try { await api('topic/done', { name: d.name, lv: -2, stars: score }); } catch {} d.stars[-2] = Math.max(rec, score); if (!$('.sp')) return; const best = score > rec;
    app.innerHTML = `<div class="tx-e ${best ? 'win' : ''}"><span class="tx-x cr">${ic('bolt', 54)}</span><h1>${best ? 'Yangi rekord!' : 'Vaqt tugadi'}</h1><dl><div><dt>natija</dt><dd>${score}</dd></div><div><dt>to'g'ri</dt><dd>${ok}/${n}</dd></div><div><dt>rekord</dt><dd>${Math.max(rec, score)}</dd></div></dl><div class="cta"><button type="button" class="primary" id="ta">Yana bir marta</button><button type="button" id="tb0">Mavzuga qaytish</button></div></div>`;
    sfx(best ? 'win' : 'ok'); if (best && score) confetti($('.tx-e'), 50, 30, 44); $('#ta').onclick = () => { cleanup(); topicSpeed(d); }; $('#tb0').onclick = () => route();
  }, 250);
}
// Juftini topish: 2 bosqich, har birida 5 juft
function topicMatch(items) {
  if (items.length < 5) return ask('Mashq uchun kamida 5 ta ibora kerak.', 'Yaxshi', 'Yopish');
  const seenUz = new Set(), list = shuffle(items).filter((x) => x.uz && !seenUz.has(x.uz) && seenUz.add(x.uz)).slice(0, 10), rounds = list.length >= 10 ? 2 : 1, t0 = Date.now(); let r = 0, miss = 0; cPts = 0;
  const show = () => {
    const now = list.slice(r * 5, r * 5 + 5); if (r >= rounds) return cdone(`${rounds * 5} juftni ${Math.round((Date.now() - t0) / 1000)} soniyada topdingiz${miss ? `, ${miss} ta xato bilan` : ', xatosiz'}.`, () => topicMatch(items));
    const side = (k, a) => `<div>${a.map((x) => `<button type="button" data-k="${k}" data-i="${x.id}" data-raw>${esc(k === 'e' ? x.phrase : x.uz)}</button>`).join('')}</div>`, bad = new Set(); let sel = null, left = now.length;
    app.innerHTML = `${cframe('Juftini topish', r, rounds)}<div class="tm">${side('e', shuffle(now))}${side('u', shuffle(now))}</div>`;
    $$('.tm button').forEach((b) => (b.onclick = () => {
      if (!sel || sel.dataset.k === b.dataset.k) { sel?.classList.remove('sel'); sel = sel === b ? null : b; sel?.classList.add('sel'); return; }
      const a = sel, ok = a.dataset.i === b.dataset.i; sel = null; a.classList.remove('sel');
      if (!ok) { miss++; bad.add(a.dataset.i).add(b.dataset.i); [a, b].forEach((z) => { z.classList.add('bad0'); setTimeout(() => z.classList.remove('bad0'), 450); }); TG?.HapticFeedback?.notificationOccurred('error'); return; }
      [a, b].forEach((z) => { z.disabled = true; z.classList.add('hit'); }); TG?.HapticFeedback?.impactOccurred('light');
      const x = now.find((y) => y.id === +a.dataset.i); cGrade(x, !bad.has(a.dataset.i)); if (!--left) setTimeout(() => { r++; show(); }, 600);
    }));
  };
  show();
}

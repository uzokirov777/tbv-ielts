// Typing trener: IELTS Writing (kompyuterda topshirish) uchun tez va aniq yozish mashqi

const TY_SENTENCES = [
  "Many people believe that technology has made our lives easier, but it has also created new problems that we must deal with.",
  "In my opinion, governments should invest more money in public transport instead of building new roads.",
  "Young people today spend a large amount of time online, which can have both positive and negative effects on their health.",
  "There are several reasons why students find it difficult to concentrate during long lectures.",
  "On the one hand, working from home saves time and money; on the other hand, it can make people feel isolated.",
  "It is often argued that children should start learning a foreign language at primary school.",
  "A growing number of people are moving from villages to big cities in search of better job opportunities.",
  "The chart shows that the number of visitors increased steadily over the ten year period.",
  "Overall, the figures for electricity consumption rose sharply, while the use of coal declined slightly.",
  "To sum up, I strongly believe that the advantages of this development outweigh the disadvantages.",
  "Some people prefer to live in a quiet area, whereas others enjoy the energy and convenience of city life.",
  "Regular exercise plays a vital role in maintaining both physical and mental well-being.",
  "Universities should focus on practical skills that will help graduates find employment after their studies.",
  "One possible solution to this problem is to introduce stricter laws and raise public awareness through education.",
  "Air pollution is one of the most serious environmental issues facing large cities around the world.",
  "Online learning gives students the flexibility to study at their own pace and in their own time.",
  "In many countries, the average age of the population is rising because people are living longer.",
  "It is undeniable that tourism brings economic benefits, yet it may also damage the local culture and environment.",
  "Parents have a responsibility to teach their children good manners and respect for other people.",
  "The graph illustrates how the price of oil changed between the years two thousand and two thousand ten.",
  "Despite the high cost of living, many young professionals choose to rent a flat in the city centre.",
  "Companies should provide their employees with regular training to improve their skills and productivity.",
  "A balanced diet and enough sleep are essential for anyone who wants to perform well at school or at work.",
  "Some experts claim that social media makes it easier for people to stay in touch with friends and family.",
  "The proportion of women in senior positions has grown significantly over the past two decades.",
  "In addition, individuals can reduce their carbon footprint by recycling, saving energy and using public transport.",
  "Reading books from an early age helps children to develop their imagination and expand their vocabulary.",
  "It would be better for the government to encourage companies to use renewable sources of energy.",
  "Although some people disagree, I think that school uniforms create a sense of equality among students.",
  "The main advantage of studying abroad is the opportunity to experience a different culture and improve language skills.",
  "As far as I am concerned, teachers play a more important role in a child's development than parents do.",
  "Traffic congestion has become a daily problem in many cities, causing stress and wasting valuable time.",
  "The majority of respondents said that they would be willing to pay more for products that are environmentally friendly.",
  "Taking everything into account, a combination of traditional and modern methods seems to be the most effective approach.",
  "With the development of science, people can now communicate with anyone in the world within a few seconds.",
  "Many employers value experience more highly than academic qualifications when they recruit new staff.",
  "Fast food is cheap and convenient, but eating it too often can lead to serious health problems.",
  "A significant number of students prefer to take notes by hand because it helps them remember information better.",
  "In recent years, the popularity of electric cars has increased as people become more aware of climate change.",
  "To conclude, there is no doubt that education is the key to a successful and prosperous society.",
  "It is widely accepted that a good command of English opens the door to better careers and international opportunities.",
];
const TY_MODES = { t30: ['30 soniya', 'time', 30], t60: ['60 soniya', 'time', 60], w50: ['50 so\'z', 'words', 50], w250: ["250 so'z (Task 2)", 'words', 250] };
const tyShuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
function tyText(mode) {
  const [, kind, n] = TY_MODES[mode], need = kind === 'time' ? 160 : n;
  let words = [];
  while (words.length < need) for (const s of tyShuffle(TY_SENTENCES)) { words = words.concat(s.split(' ')); if (words.length >= need) break; }
  return words.slice(0, need).join(' ');
}

async function typingPage() {
  if (!me) return signin();
  let mode = store.get('ty:mode');
  if (!TY_MODES[mode]) mode = 't60';
  let size = store.get('ty:size'); if (!['s', 'm', 'l'].includes(size)) size = 'm';
  let hist = { best: {}, recent: [], total: 0 };
  try { hist = await api('typing'); } catch {}
  const touch = matchMedia('(pointer:coarse)').matches;
  app.innerHTML = `${practiceTabs('writing')}
    <div class="phero"><span class="tile">${ic('writing', 28)}</span><div><h1>Typing trener</h1><p>Kompyuterdagi IELTS Writing uchun tez va xatosiz yozishni mashq qiling</p></div></div>
    ${touch ? `<div class="panel mute">Bu mashq klaviatura uchun mo'ljallangan. Kompyuterda urinib ko'ring.</div>` : ''}
    <div class="ty" id="tyroot" data-size="${size}">
      <div class="ty-modes">${Object.entries(TY_MODES).map(([k, v]) => `<button data-m="${k}" class="${k === mode ? 'on' : ''}">${v[0]}</button>`).join('')}<span class="grow"></span><span class="mute" id="tybest"></span><div class="ty-size" title="Harf o'lchami">${[['s', 'A'], ['m', 'A'], ['l', 'A']].map(([k, l], i) => `<button data-sz="${k}" class="${k === size ? 'on' : ''}" style="font-size:${12 + i * 3}px">${l}</button>`).join('')}</div></div>
      <div class="ty-live"><b id="tytime">—</b><span id="tywpm"></span></div>
      <div class="ty-box" id="tybox" tabindex="0"><div class="ty-view" id="tyview"><div class="ty-text" id="tytext"></div></div></div>
      <textarea id="tyin" class="ty-in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Yozing"></textarea>
      <p class="mute small" id="tyhint">Matnni bosing va yozishni boshlang, vaqt birinchi harfdan boshlanadi. <kbd>Esc</kbd> — qaytadan.</p>
      <div id="tyres"></div>
      <div id="tyhist"></div>
    </div>`;
  const box = $('#tybox'), view = $('#tyview'), ta = $('#tyin'), textEl = $('#tytext');
  const follow = () => { const cur = spans[Math.min(ta.value.length, spans.length - 1)]; if (!cur) return; const lh = parseFloat(getComputedStyle(textEl).lineHeight) || 32; view.scrollTop = Math.max(0, (Math.round(cur.offsetTop / lh) - 2) * lh); };
  let T = '', spans = [], prev = 0, started = 0, total = 0, wrong = 0, done = false, timer = 0;
  const paintBest = () => { const b = hist.best?.[mode]; $('#tybest').textContent = b ? `Rekord: ${Math.round(b)} so'z/daq` : ''; };
  const paintHist = () => {
    const r = (hist.recent || []).filter((x) => x.mode === mode).slice(0, 20).reverse();
    $('#tyhist').innerHTML = r.length ? `<h2 class="sec">Oxirgi natijalar (${TY_MODES[mode][0]})</h2><div class="tychart">${r.map((x) => `<span title="${Math.round(x.wpm)} so'z/daq · ${Math.round(x.acc)}%" style="height:${Math.max(6, Math.min(100, x.wpm / 1.2))}%"><i>${Math.round(x.wpm)}</i></span>`).join('')}</div>` : '';
  };
  const reset = () => {
    clearInterval(timer); T = tyText(mode); prev = 0; started = 0; total = 0; wrong = 0; done = false; ta.value = ''; ta.disabled = false;
    textEl.innerHTML = [...T].map((c) => `<span>${c === ' ' ? ' ' : esc(c)}</span>`).join(''); spans = [...textEl.children]; spans[0].className = 'cur';
    view.scrollTop = 0; $('#tyres').innerHTML = ''; $('#tytime').textContent = TY_MODES[mode][1] === 'time' ? TY_MODES[mode][2] + ' s' : '0 s'; $('#tywpm').textContent = '';
    $('#tyhint').hidden = false; paintBest(); paintHist(); ta.focus(); setFocus(document.activeElement === ta);
  };
  const stats = (sec) => {
    const v = ta.value; let ok = 0; for (let i = 0; i < v.length; i++) if (v[i] === T[i]) ok++;
    return { wpm: sec > 0 ? (ok / 5) / (sec / 60) : 0, acc: total ? ((total - wrong) / total) * 100 : 100 };
  };
  const finish = async () => {
    if (done) return; done = true; clearInterval(timer); ta.disabled = true;
    const sec = Math.max(1, (Date.now() - started) / 1000), s = stats(sec), isTime = TY_MODES[mode][1] === 'time';
    const useSec = isTime ? TY_MODES[mode][2] : sec;
    const w = isTime ? stats(useSec).wpm : s.wpm;
    $('#tyres').innerHTML = `<div class="ty-res"><div><b>${Math.round(w)}</b><span>so'z/daq</span></div><div><b>${Math.round(s.acc)}%</b><span>aniqlik</span></div><div><b>${wrong}</b><span>xato</span></div><div><b>${Math.round(useSec)} s</b><span>vaqt</span></div></div>
      <div class="row" style="gap:10px;margin-top:12px"><button class="primary" id="tyagain">Yana bir marta</button><span class="mute" id="tysave">Saqlanmoqda…</span></div>`;
    $('#tyagain').onclick = reset; $('#tyagain').focus();
    try {
      const r = await api('typing', { mode, wpm: +w.toFixed(1), acc: +s.acc.toFixed(1), errors: wrong, sec: +useSec.toFixed(1) });
      $('#tysave').textContent = r.record ? '🏆 Yangi rekord!' : 'Saqlandi';
      hist = await api('typing'); paintBest(); paintHist();
    } catch (e) { const el = $('#tysave'); if (el) el.textContent = e.message || 'Saqlanmadi'; }
  };
  const tick = () => {
    const sec = (Date.now() - started) / 1000, [, kind, n] = TY_MODES[mode];
    $('#tytime').textContent = kind === 'time' ? Math.max(0, Math.ceil(n - sec)) + ' s' : Math.floor(sec) + ' s';
    $('#tywpm').textContent = Math.round(stats(Math.max(sec, 1)).wpm) + ' so\'z/daq';
    if (kind === 'time' && sec >= n) finish();
  };
  ta.addEventListener('paste', (e) => e.preventDefault());
  ta.addEventListener('input', (e) => {
    if (done) return;
    let v = ta.value.replace(/\n/g, ' '); if (v.length > T.length) v = v.slice(0, T.length); if (v !== ta.value) ta.value = v;
    if (!started && v.length) { started = Date.now(); $('#tyhint').hidden = true; timer = setInterval(tick, 200); }
    if (e.inputType && e.inputType.startsWith('insert') && v.length > prev) { total += v.length - prev; for (let i = prev; i < v.length; i++) if (v[i] !== T[i]) wrong++; }
    const lo = Math.min(prev, v.length) - 1, hi = Math.max(prev, v.length);
    for (let i = Math.max(0, lo); i <= Math.min(hi, T.length - 1); i++) spans[i].className = i < v.length ? (v[i] === T[i] ? 'ok' : 'bad') : i === v.length ? 'cur' : '';
    prev = v.length;
    follow();
    if (TY_MODES[mode][1] === 'words' && v.length >= T.length) finish();
  });
  ta.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); reset(); } else if (e.key === 'Enter') e.preventDefault(); });
  box.addEventListener('click', () => ta.focus());
  const setFocus = (f) => { box.classList.toggle('focus', f); box.classList.toggle('blur', !f && !done); };
  ta.addEventListener('focus', () => setFocus(true)); ta.addEventListener('blur', () => setFocus(false));
  $$('.ty-size [data-sz]').forEach((b) => (b.onclick = () => { size = b.dataset.sz; store.set('ty:size', size); $('#tyroot').dataset.size = size; $$('.ty-size [data-sz]').forEach((x) => x.classList.toggle('on', x === b)); ta.focus(); follow(); }));
  addEventListener('keydown', function esc2(e) { if (!document.getElementById('tyin')) return removeEventListener('keydown', esc2); if (e.key === 'Escape') { e.preventDefault(); reset(); } });
  $$('.ty-modes [data-m]').forEach((b) => (b.onclick = () => { mode = b.dataset.m; store.set('ty:mode', mode); $$('.ty-modes [data-m]').forEach((x) => x.classList.toggle('on', x === b)); reset(); }));
  cleanup = () => clearInterval(timer);
  reset();
}

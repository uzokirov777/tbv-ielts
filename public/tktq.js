// TKT test oynasi: boshlash sahifasi, imtihon va mashq rejimi, bir ekranda bitta topshiriq, pastda yurish tugmalari
function tktQuiz(t, auto) { // auto: 'study' yoki 'exam' — rejim kartada tanlangan
  const key = `quiz:${me.username}:${t.id}`, mk = key + ':m', fk = key + ':flags', P = t.parts, Q = P.flatMap((p, pi) => p.items.map((x) => ({ ...x, pi }))), N = Q.length, at = []; P.reduce((n, p, i) => { at[i] = n; return n + p.items.length; }, 0);
  let A = store.get(key) || {}, M = store.get(mk), flags = new Set(store.get(fk) || []), cur = 0, clock = null, stopMarks = null, offTools = null, offMain = null, busy = false;
  const has = (i) => !!A['a' + i], cnt = () => Q.filter((_, i) => has(i)).length, of = (pi) => P[pi].items.map((_, j) => at[pi] + j), full = (pi) => of(pi).every(has), study = () => M?.mode === 'study', seen = (pi) => M?.c?.[pi];
  const wipe = () => { [key, mk, fk].forEach((k) => store.del(k)); store.del(key + ':t'); };
  const stop = () => { clock?.stop(); stopMarks?.(); offTools?.(); offMain?.(); clock = stopMarks = offTools = offMain = null; document.querySelector('.tz-s')?.remove(); removeEventListener('keydown', onKey); };
  if (track !== 'tkt') { setTrack('tkt'); document.querySelectorAll('[data-nav]').forEach((x) => x.classList.toggle('on', x.dataset.nav === 'tkt')); document.querySelectorAll('[data-tab]').forEach((x) => x.classList.toggle('on', x.dataset.tab === 'tkt')); }
  cleanup = () => { stop(); document.body.classList.remove('in-exam'); };
  // --- boshlash sahifasi
  const intro = () => {
    stop(); document.body.classList.remove('in-exam');
    const going = M && cnt(), mod = tktMod(t.title), mc = (m, i, b, s) => `<button type="button" data-mode="${m}">${ic(i, 26)}<span><b>${b}</b><small>${s}</small></span>${ic('arrow', 20)}</button>`;
    app.innerHTML = `<a class="link" href="${mod ? '#/tkt/' + mod : '#/tkt'}">← Testlar</a><section class="mx tk tz-i">${sceneBg(6)}<div><h1>${esc(t.title)}</h1><p>${t.tkt === 'level' ? 'Uch moduldan aralash savollar. Qaysi modulni kuchaytirish kerakligini bilib olasiz.' : TKT_INFO.find(([k]) => k === mod)?.[3] || ''}</p><dl><div><dt>savol</dt><dd>${N}</dd></div><div><dt>daqiqa</dt><dd>${N}</dd></div><div><dt>topshiriq</dt><dd>${P.length}</dd></div></dl></div></section>
      ${going ? `<div class="tz-m one">${mc('go', study() ? 'writing' : 'clock', 'Davom ettirish', `${study() ? 'Mashq rejimi' : 'Imtihon rejimi'}, ${cnt()} / ${N} javob berilgan`)}</div><p class="mute tz-r">Yoki boshidan boshlang, avvalgi javoblar o'chadi:</p>` : ''}
      <div class="tz-m">${mc('exam', 'clock', 'Imtihon rejimi', `${N} daqiqa vaqt, javoblar oxirida chiqadi`)}${mc('study', 'writing', 'Mashq rejimi', "Vaqt cheklanmaydi, har topshiriqdan keyin javobi va izohi chiqadi")}</div><div class="err"></div>`;
    if (auto) { const b = going ? null : $(`[data-mode=${auto}]`); auto = null; if (b) setTimeout(() => b.click(), 0); }
    $$('[data-mode]').forEach((b) => (b.onclick = async () => {
      const m = b.dataset.mode; if (m === 'go') return run();
      if (going && !(await ask("Avvalgi javoblaringiz o'chib ketadi. Boshidan boshlaysizmi?", 'Boshidan', 'Bekor qilish', true))) return;
      wipe(); A = {}; flags = new Set(); if (m === 'study') try { await api(`quizzes/${t.id}/check`, { reset: 1 }); } catch (e) { return ($('.err').textContent = e.message); }
      M = { mode: m, c: {} }; store.set(mk, M); cur = 0; run();
    }));
    scrollTo(0, 0);
  };
  // --- test
  const run = () => {
    document.body.classList.add('in-exam'); cur = Math.max(0, P.findIndex((_, i) => (study() ? !seen(i) : !full(i)))); if (cur < 0) cur = 0;
    app.innerHTML = `<div class="tz"><header class="tz-h"><button type="button" id="tzq" aria-label="Chiqish">${ic('x', 22)}</button><div class="tz-t"><b>${esc(t.title)}</b><small></small></div>${study() ? '<span class="tz-y">Mashq</span>' : '<span class="timer" aria-label="Qolgan vaqt"></span>'}<button type="button" class="tz-g" id="submit">${study() ? 'Yakunlash' : 'Topshirish'}</button><div class="tz-p">${P.map((p, i) => `<i style="flex:${p.items.length}" data-i="${i}"></i>`).join('')}</div></header>
      <main class="tz-b"></main><footer class="tz-f"><button type="button" id="tzb" aria-label="Oldingi topshiriq">${ic('arrow', 20)}</button><button type="button" id="tzmap"><b></b><small>javob berildi</small></button><button type="button" class="primary" id="tzn"></button></footer></div>`;
    clock = examClock(key); clock.run(study() ? 0 : N * 60); offTools = bindExamTools(); stopMarks = highlighter($('.tz-b')); offMain = tgMain('Topshirish', () => $('#submit').click());
    $('#tzq').onclick = () => { stop(); intro(); }; $('#tzmap').onclick = map; $('#tzb').onclick = () => go(cur - 1); $('#tzn').onclick = next; $('#submit').onclick = () => finish(); addEventListener('keydown', onKey); draw();
  };
  function onKey(e) { if (e.key === 'Escape') document.querySelector('.tz-s')?.remove(); }
  const go = (i, q) => { if (i < 0 || i >= P.length) return; cur = i; draw(); const el = q != null && $(`#tq${q}`); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('hit'); } else scrollTo(0, 0); };
  const draw = () => {
    const p = P[cur], opts = p.opts && Object.entries(p.opts), cards = !opts || opts.length < 4, r = seen(cur);
    const item = (x, j) => { const i = at[cur] + j, v = A['a' + i], R = r?.[j], st = (o) => (R ? (o === R.answer ? ' right' : o === R.given ? ' wrong' : '') : '');
      const body = cards ? `<div class="tz-o" role="radiogroup" aria-label="${i + 1}-savol">${x.options.map((o) => `<label class="${v === o ? 'on' : ''}${st(o)}"><input type="radio" name="a${i}" value="${esc(o)}" ${v === o ? 'checked' : ''} ${R ? 'disabled' : ''}><u>${esc(o[0])}</u><span lang="en">${rich(o.slice(3))}</span></label>`).join('')}</div>`
        : `<button type="button" class="tz-c${v ? ' on' : ''}${R ? (R.ok ? ' right' : ' wrong') : ''}" data-c="${i}" ${R ? 'disabled' : ''}>${v ? `<u>${esc(v[0])}</u><span lang="en">${rich(v.slice(3))}</span>` : `<u>?</u><span>Javobni tanlang</span>`}${ic('arrow', 18)}</button>`;
      return `<section class="tz-q${flags.has(i) ? ' fl' : ''}" id="tq${i}"><div class="tz-n"><b>${i + 1}</b><p lang="en">${rich(x.q)}</p><button type="button" class="tz-w" data-flag="${i}" aria-pressed="${flags.has(i)}" aria-label="Keyinroq qaytish uchun belgilash">${ic('flag', 18)}</button></div>${body}${R ? `<div class="tz-e ${R.ok ? 'ok' : 'no'}"><b>${ic(R.ok ? 'check' : 'x', 18)}${R.ok ? "To'g'ri" : R.given ? 'Xato' : 'Javob berilmagan'}</b>${!cards && !R.ok ? `<p>To'g'ri javob: <b lang="en">${rich(R.answer)}</b></p>` : ''}${R.explain ? `<p lang="en">${rich(R.explain)}</p>` : ''}${tkRepBtn(t.id, i)}</div>` : ''}</section>`; };
    const list = opts && !cards ? `<div class="tz-l" lang="en">${p.box ? `<b>${esc(p.box)}</b>` : ''}<ul>${opts.map(([k, v]) => `<li data-k="${esc(k)}"><u>${esc(k)}</u><span>${rich(v)}</span></li>`).join('')}</ul></div>` : '';
    $('.tz-b').innerHTML = `<div class="tz-d"><small>${cur + 1}-topshiriq, ${esc(p.title)}</small><h2 lang="en">${rich(p.instr)}</h2>${p.text ? `<div class="tq-x" lang="en">${rich(p.text).replace(/\n/g, '<br>')}</div>` : ''}</div><div class="tz-2${list ? ' two' : ''}"><div>${p.items.map(item).join('')}</div>${list}</div>`;
    $$('.tz-o input').forEach((b) => (b.onchange = () => { $$(`.tz-o input[name=${b.name}]`).forEach((x) => x.parentElement.classList.toggle('on', x.checked)); put(+b.name.slice(1), b.value); }));
    $$('[data-c]').forEach((b) => (b.onclick = () => pick(+b.dataset.c)));
    $$('[data-flag]').forEach((b) => (b.onclick = () => { const i = +b.dataset.flag, on = !flags.has(i); on ? flags.add(i) : flags.delete(i); store.set(fk, [...flags]); b.setAttribute('aria-pressed', on); b.closest('.tz-q').classList.toggle('fl', on); TG?.HapticFeedback?.selectionChanged(); }));
    bar();
  };
  const bar = () => {
    const last = cur === P.length - 1, r = seen(cur), left = of(cur).filter((i) => !has(i)).length, a = at[cur] + 1, b = at[cur] + P[cur].items.length;
    $('.tz-t small').textContent = a === b ? `${a}-savol` : `${a}–${b}-savollar`; $('#tzmap b').textContent = `${cnt()} / ${N}`; $('#tzb').disabled = !cur;
    $$('.tz-p i').forEach((x, i) => { x.style.setProperty('--w', (of(i).filter(has).length / P[i].items.length) * 100 + '%'); x.classList.toggle('now', i === cur); });
    const n = $('#tzn'); n.disabled = false; n.innerHTML = study() && !r ? (left ? `Yana ${left} ta javob` : 'Tekshirish') : last ? (study() ? 'Yakunlash' : 'Topshirish') : `Keyingi${ic('arrow', 18)}`; if (study() && !r && left) n.disabled = true;
    $$('.tz-l li').forEach((li) => li.classList.toggle('use', of(cur).some((i) => A['a' + i]?.[0] === li.dataset.k)));
  };
  const put = (i, v) => { A['a' + i] = v; store.set(key, A); TG?.HapticFeedback?.selectionChanged(); bar(); };
  const next = async () => {
    if (study() && !seen(cur)) {
      if (busy) return; busy = true; try { const r = await api(`quizzes/${t.id}/check`, { part: cur, answers: of(cur).map((i) => A['a' + i] || '') }); M.c[cur] = r.rows; of(cur).forEach((i, j) => { if (r.rows[j].given) A['a' + i] = r.rows[j].given; }); store.set(key, A); store.set(mk, M); const ok = r.rows.filter((x) => x.ok).length; buzz(ok === r.rows.length); draw(); toastT(`${r.rows.length} tadan ${ok} tasi to'g'ri`); $('.tz-2').scrollIntoView({ block: 'start' }); } catch (e) { ask(e.message, 'Yaxshi', 'Yopish'); } busy = false; return;
    }
    cur === P.length - 1 ? finish() : go(cur + 1);
  };
  // --- pastdan chiqadigan oynalar
  const sheet = (html) => { document.querySelector('.tz-s')?.remove(); document.querySelector('.tst')?.remove(); const d = document.createElement('div'); d.className = 'tz-s'; d.innerHTML = `<div role="dialog" aria-modal="true">${html}</div>`; d.onclick = (e) => { if (e.target === d || e.target.closest('.tz-x')) d.remove(); }; document.body.append(d); return d; };
  const pick = (i) => {
    const x = Q[i], used = new Map(of(Q[i].pi).filter((j) => j !== i && has(j)).map((j) => [A['a' + j][0], j + 1]));
    const d = sheet(`<header><b>${i + 1}-savol</b><button type="button" class="tz-x" aria-label="Yopish">${ic('x', 20)}</button></header><p lang="en">${rich(x.q)}</p><ul>${x.options.map((o) => `<li><button type="button" data-v="${esc(o)}" class="${A['a' + i] === o ? 'on' : ''}"><u>${esc(o[0])}</u><span lang="en">${rich(o.slice(3))}</span>${used.has(o[0]) ? `<small>${used.get(o[0])}-savolda</small>` : ''}</button></li>`).join('')}</ul>`);
    d.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => { put(i, b.dataset.v); d.remove(); const c = $(`[data-c="${i}"]`); c.classList.add('on'); c.querySelector('u').textContent = b.dataset.v[0]; c.querySelector('span').innerHTML = rich(b.dataset.v.slice(3)); c.querySelector('span').lang = 'en'; c.focus({ preventScroll: true }); }));
    (d.querySelector('.on') || d.querySelector('[data-v]')).focus({ preventScroll: true });
  };
  const map = () => {
    const d = sheet(`<header><b>Savollar</b><button type="button" class="tz-x" aria-label="Yopish">${ic('x', 20)}</button></header><p class="tz-k"><i class="d"></i>javob berilgan<i></i>javobsiz<i class="f"></i>belgilangan</p><div class="tz-a">${P.map((p, pi) => `<section><small>${pi + 1}. ${esc(p.title)}</small><div>${of(pi).map((i) => { const R = seen(pi)?.[i - at[pi]]; return `<button type="button" data-j="${i}" class="${R ? (R.ok ? 'ok' : 'no') : has(i) ? 'd' : ''}${flags.has(i) ? ' f' : ''}${pi === cur ? ' now' : ''}">${i + 1}</button>`; }).join('')}</div></section>`).join('')}</div><footer><span>Yozuv kattaligi</span><button type="button" data-z="-1" aria-label="Kichikroq">A−</button><button type="button" data-z="1" aria-label="Kattaroq">A+</button></footer>`);
    d.querySelectorAll('[data-j]').forEach((b) => (b.onclick = () => { d.remove(); go(Q[b.dataset.j].pi, +b.dataset.j); }));
    d.querySelectorAll('[data-z]').forEach((b) => (b.onclick = () => { const v = Math.min(24, Math.max(13, (store.get('efs') || 16) + 2 * b.dataset.z)); store.set('efs', v); document.body.style.setProperty('--efs', v + 'px'); }));
    d.querySelector('.now')?.scrollIntoView({ block: 'center' });
  };
  const finish = async () => {
    const empty = Q.map((_, i) => i).filter((i) => !has(i)), b = $('#submit'), now = b.dataset.now; delete b.dataset.now;
    if (!now) { const ok = await new Promise((res) => {
      const d = sheet(`<header><b>${study() ? 'Mashqni yakunlaysizmi?' : 'Testni topshirasizmi?'}</b><button type="button" class="tz-x" aria-label="Yopish">${ic('x', 20)}</button></header><p>${empty.length ? `${N} ta savoldan ${empty.length} tasi javobsiz qoldi.` : 'Hamma savolga javob berdingiz.'}${flags.size ? ` ${flags.size} ta savolni belgilab qo'ygansiz.` : ''}</p><div class="tz-z">${empty.length ? '<button type="button" id="tze">Javobsiz savolga qaytish</button>' : flags.size ? '<button type="button" id="tze">Belgilanganiga qaytish</button>' : ''}<button type="button" class="primary" id="tzy">${study() ? 'Yakunlash' : 'Topshirish'}</button></div>`);
      d.querySelector('#tzy').onclick = () => { d.remove(); res(true); }; const e = d.querySelector('#tze'); if (e) e.onclick = () => { d.remove(); const i = empty.length ? empty[0] : Math.min(...flags); go(Q[i].pi, i); res(false); };
    }); if (!ok) return; }
    b.disabled = true; $('#tzn').disabled = true;
    try { const r = await api(`quizzes/${t.id}/submit`, { answers: Q.map((_, i) => A['a' + i] || ''), seconds: clock.spent(), mode: M.mode }); wipe(); TG?.HapticFeedback?.notificationOccurred('success'); location.hash = '#/result/' + r.id; }
    catch (x) { b.disabled = false; bar(); ask(x.message, 'Yaxshi', 'Yopish'); }
  };
  if (!M && cnt()) { M = { mode: 'exam', c: {} }; store.set(mk, M); } // eski oynada boshlangan test
  intro();
}

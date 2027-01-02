// TKT: mavzu bo'yicha qisqa mashq, zaif joylar, xato savol haqida xabar, tayyorlik va yutuq rasmi
const tkDrill = (t, m) => `#/tkt/mashq/${t ? encodeURIComponent(t) : 'zaif'}${m ? '/' + m : ''}`;
const tkWord = (p) => (p >= 75 ? 'good' : p >= 50 ? 'mid' : 'weak');
const tkSheet = (html) => { document.querySelector('.tz-s')?.remove(); const d = document.createElement('div'); d.className = 'tz-s'; d.innerHTML = `<div role="dialog" aria-modal="true">${html}</div>`; const off = () => { d.remove(); removeEventListener('keydown', k); removeEventListener('hashchange', off); }, k = (e) => e.key === 'Escape' && off(); addEventListener('keydown', k); addEventListener('hashchange', off); d.onclick = (e) => { if (e.target === d || e.target.closest('.tz-x')) off(); }; d.off = off; document.body.append(d); return d; };
// --- mavzu tanlash sahifasi
async function tktDrills(mod) {
  const goal = tkGoal();
  const [r, now] = await Promise.all([api('tkt/topics' + (goal ? '?goal=' + goal : '')), me ? api('tkt/today' + (goal ? '?mod=' + goal : '')).catch(() => null) : null]), T = r.topics; let k = /^m[123]$/.test(mod || '') ? mod : goal || store.get('tktmod') || 'm1';
  const weak = r.weak, n = T.reduce((x, t) => x + t.seen, 0);
  app.innerHTML = `<section class="mx cx tk tp-w">${sceneBg(6)}<div><h1>${weak.length ? 'Zaif joylaringizdan 15 ta savol' : "Mavzu bo'yicha qisqa mashq"}</h1>
      <p>${weak.length ? 'Eng ko\'p xato qilgan mavzularingizdan tuzildi:' : n ? `Zaif mavzungiz hozircha yo'q. ${goal ? `Module ${goal[1]} bo'yicha` : 'Har moduldan'} aralash savollar bilan o'zingizni tekshiring.` : "10 ta savol, 5–7 daqiqa. Javobi va izohi darrov chiqadi."}</p>
      ${weak.length ? `<ul class="tp-k">${weak.map((x) => `<li><b>${x.pct}%</b>${esc(x.type)}</li>`).join('')}</ul>` : ''}
      <div class="px-c"><a class="btn" href="${me ? tkDrill('', goal) : '#/signin'}">${weak.length ? 'Mashqni boshlash' : me ? 'Aralash 15 ta savol' : 'Bepul boshlash'}${ic('arrow', 18)}</a></div></div></section>
    ${now?.due ? `<section class="tkd tp-v"><ol><li><a href="#/tkt/mashq/takror${goal ? '/' + goal : ''}"><i>${Math.min(15, now.due)}</i><span><b>Eski xatolarni takrorlash</b><small>Xato qilgan savollaringiz 1, 3 va 7 kundan keyin qaytadi</small></span>${ic('arrow', 18)}</a></li></ol></section>` : ''}<h2 class="sec">Mavzuni o'zingiz tanlang</h2><nav class="ts tkg" aria-label="Modullar">${TKT_INFO.map(([x, t]) => `<button type="button" data-dm="${x}">${t}<i>${T.filter((y) => y.m === x).length} mavzu</i></button>`).join('')}</nav><div class="tp-l" id="tpl"></div>`;
  const draw = () => { $$('[data-dm]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.dm === k));
    const L = T.filter((t) => t.m === k).sort((a, b) => TK_TYPE[k].indexOf(a.type) - TK_TYPE[k].indexOf(b.type));
    $('#tpl').innerHTML = L.length ? L.map((t) => `<a href="${me ? tkDrill(t.type, k) : '#/signin'}" style="--c:${TKT_SKIN[k]}"><span><b>${esc(t.type)}</b><small>${t.seen ? `${t.seen} ta savol ishlagansiz` : 'Hali ishlamagansiz'}</small></span>${t.pct == null ? '<em>yangi</em>' : `<em class="${tkWord(t.pct)}">${t.pct}%</em>`}${t.pct == null ? '' : `<i class="ct-b"><i style="width:${t.pct}%"></i></i>`}</a>`).join('') : empty('cap', 'Testlar tez orada', "Savollarni joylayapmiz."); };
  $$('[data-dm]').forEach((b) => (b.onclick = () => { k = b.dataset.dm; if (me) store.set('tktmod', k); draw(); })); draw();
}
// --- mashqning o'zi: bir ekranda bitta savol
async function tktDrillRun(type, mod) {
  if (!me) return (location.hash = '#/signin');
  const rev = type === 'takror', auto = rev || type === 'zaif', back = '#/tkt/mashq' + (mod ? '/' + mod : ''), r = await api(`tkt/practice?n=${auto ? 15 : 10}${rev ? '&rev=1' : auto ? '' : '&type=' + encodeURIComponent(type)}${mod ? '&mod=' + mod : ''}`), Q = r.items;
  if (!Q.length && rev) return (app.innerHTML = empty('check', 'Bugun takrorlaydigan savol yo\'q', 'Xato qilgan savollaringiz vaqti kelganda shu yerda chiqadi.', '<a class="btn primary" href="#/tkt/mashq">Boshqa mashqlar</a>'));
  if (!Q.length) return (app.innerHTML = `<a class="link" href="${back}">← Mavzular</a>${empty('cap', 'Savol topilmadi', 'Boshqa mavzuni tanlab ko\'ring.')}`);
  let i = 0, pts = 0, run = 0, best = 0, busy = false; const res = [], view = app; document.body.classList.add('in-exam');
  const onKey = (e) => { if (e.target.closest?.('input,textarea') || document.querySelector('.tz-s')) return; if (e.key === 'Enter' && $('#tpn')) { e.preventDefault(); $('#tpn').click(); return; } const o = $$('.tp [data-o]').find((b) => b.dataset.o[0].toLowerCase() === e.key.toLowerCase()); if (o) o.click(); };
  addEventListener('keydown', onKey); cleanup = () => { removeEventListener('keydown', onKey); document.body.classList.remove('in-exam'); document.querySelector('.tz-s')?.remove(); };
  const draw = () => {
    const x = Q[i]; if (!x) return end();
    view.innerHTML = `<div class="tz tp"><header class="tz-h"><a class="tp-q" href="${back}" aria-label="Chiqish">${ic('x', 22)}</a><div class="tz-t"><b>${rev ? 'Xatolarni takrorlash' : auto ? 'Zaif joylar mashqi' : esc(type)}</b><small>${auto ? esc(x.type) : `${i + 1} / ${Q.length}`}</small></div>${run > 1 ? `<span class="tp-f">${run} ta ketma-ket</span>` : ''}<div class="tz-p">${Q.map((_, j) => `<i class="${res[j] ? (res[j].ok ? 'r' : 'w') : j === i ? 'now' : ''}"></i>`).join('')}</div></header>
      <main class="tz-b"><div class="tz-d"><h2 lang="en">${rich(x.instr)}</h2>${x.text ? `<div class="tq-x" lang="en">${rich(x.text).replace(/\n/g, '<br>')}</div>` : ''}</div>
      <section class="tz-q"><div class="tz-n"><b>${i + 1}</b><p lang="en">${rich(x.q)}</p></div><div class="tz-o">${x.options.map((o) => `<label data-o="${esc(o)}" tabindex="0" role="button"><u>${esc(o[0])}</u><span lang="en">${rich(o.slice(3))}</span></label>`).join('')}</div><div class="tp-e" role="status"></div></section></main></div>`;
    $$('.tp [data-o]').forEach((b) => { b.onclick = () => pick(b); b.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); pick(b); } }; }); scrollTo(0, 0);
  };
  const pick = async (b) => {
    if (busy || res[i]) return; busy = true; const x = Q[i]; b.classList.add('on');
    try { const c = await api('tkt/practice', { quiz: x.quiz, idx: x.idx, answer: b.dataset.o }); if (!view.isConnected) return; res[i] = { ok: c.ok, type: x.type }; pts += c.pts || 0; run = c.ok ? run + 1 : 0; best = Math.max(best, run); b.classList.remove('on'); b.parentElement.classList.add('done');
      $$('.tp [data-o]').forEach((y) => { if (y.dataset.o === c.answer) y.classList.add('right'); else if (y === b) y.classList.add('wrong'); }); $$('.tp .tz-p i')[i].className = c.ok ? 'r' : 'w'; buzz(c.ok);
      $('.tp-e').innerHTML = `<div class="tz-e ${c.ok ? 'ok' : 'no'}"><b>${ic(c.ok ? 'check' : 'x', 18)}${c.ok ? "To'g'ri" : 'Xato'}</b>${rev ? `<p class="mute">${c.again ? (c.again === 1 ? 'Ertaga yana chiqadi.' : `${c.again} kundan keyin yana chiqadi.`) : 'Bu savolni o\'zlashtirdingiz, boshqa chiqmaydi.'}</p>` : ''}${c.explain ? `<p lang="en">${rich(c.explain)}</p>` : ''}${tkRepBtn(x.quiz, x.idx)}</div><button type="button" class="primary" id="tpn">${i === Q.length - 1 ? "Natijani ko'rish" : 'Keyingi savol'}${ic('arrow', 18)}</button>`;
      $('#tpn').onclick = () => { i++; draw(); }; $('#tpn').focus({ preventScroll: true }); $('#tpn').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } catch (e) { b.classList.remove('on'); ask(e.message, 'Yaxshi', 'Yopish'); } busy = false;
  };
  const end = () => {
    document.body.classList.remove('in-exam'); const ok = res.filter((x) => x.ok).length, p = Math.round((ok / res.length) * 100), by = new Map(); res.forEach((x) => { const v = by.get(x.type) || [0, 0]; v[0] += x.ok; v[1]++; by.set(x.type, v); });
    const low = [...by].filter(([, v]) => v[0] / v[1] < 0.7).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]), term = low.find(([t]) => TK_TERMS[t])?.[0];
    view.innerHTML = `<section class="mx tk tp-end">${sceneBg(6)}<div><p class="tp-r"><b>${ok}</b><small>/${res.length}</small></p><h1>${p === 100 ? 'Hammasini topdingiz!' : p >= 70 ? 'Yaxshi natija' : 'Bu mavzuni yana ishlash kerak'}</h1><p>${[best > 2 ? `Eng uzuni: ${best} ta ketma-ket to'g'ri javob.` : '', pts ? `+${pts} ball oldingiz.` : '', ok < res.length ? "Xatolaringiz Xatolar daftariga tushdi." : ''].filter(Boolean).join(' ')}</p>
      <div class="px-c">${rev ? `<a class="btn" href="#/">Bugungi rejaga qaytish${ic('arrow', 18)}</a>` : `<button type="button" class="btn" id="tpre">Yana ${auto ? 15 : 10} ta savol${ic('arrow', 18)}</button>`}</div></div></section>
      ${by.size > 1 ? `<section class="panel"><h3 style="margin-top:0">Mavzular bo'yicha</h3>${[...by].map(([t, v]) => { const q = Math.round((v[0] / v[1]) * 100); return `<div class="trow2"><span class="tn">${esc(t)}</span><span class="bar ${tkWord(q)}"><i style="width:${Math.max(3, q)}%"></i></span><b>${v[0]}/${v[1]}</b></div>`; }).join('')}</section>` : ''}
      <section class="tkd"><h2 class="sec">Endi nima qilamiz</h2><ol>${[term && [tkTermUrl(TK_TERMS[term]), `${TK_TERMS[term]} atamalari`, "Shu mavzudagi atamalarni o'yin bilan takrorlang"], ok < res.length && ['#/mistakes', 'Xatolar daftari', 'Topolmagan savollaringiz shu yerda'], [back, 'Boshqa mavzu', "Modul bo'yicha hamma mavzular"]].filter(Boolean).map(([h, t, s], j) => `<li><a href="${h}"><i>${j + 1}</i><span><b>${esc(t)}</b><small>${s}</small></span>${ic('arrow', 18)}</a></li>`).join('')}</ol></section>`;
    if ($('#tpre')) $('#tpre').onclick = () => route(); scrollTo(0, 0); if (p >= 80) { const b = $('.tp-end'); if (b) confetti(b, 50, 40, 46); }
  };
  draw();
}
// --- "savolda xato bor"
const tkRepBtn = (quiz, idx) => `<button type="button" class="tk-rep" data-rep="${quiz}:${idx}">${ic('flag', 15)}Savolda xato bormi?</button>`;
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-rep]'); if (!b) return; e.preventDefault(); const [quiz, idx] = b.dataset.rep.split(':').map(Number);
  const d = tkSheet(`<header><b>Savolda nima xato?</b><button type="button" class="tz-x" aria-label="Yopish">${ic('x', 20)}</button></header><ul class="tp-o">${["Javobi noto'g'ri", 'Ikkita javob ham to\'g\'ri', 'Izohi tushunarsiz', 'Imlo yoki matn xatosi'].map((t) => `<li><button type="button" data-v="${esc(t)}"><span>${t}</span></button></li>`).join('')}</ul><textarea rows="2" maxlength="300" placeholder="Izoh (ixtiyoriy)" aria-label="Izoh"></textarea><div class="err"></div><div class="tz-z"><button type="button" class="primary" id="tprs" disabled>Yuborish</button></div>`); let why = '';
  const go = d.querySelector('#tprs'); d.querySelectorAll('[data-v]').forEach((x) => (x.onclick = () => { why = x.dataset.v; d.querySelectorAll('[data-v]').forEach((y) => y.classList.toggle('on', y === x)); go.disabled = false; }));
  go.onclick = async () => { go.disabled = true; try { await api('tkt/report', { quiz, idx, reason: why, note: d.querySelector('textarea').value }); d.off(); b.disabled = true; b.innerHTML = `${ic('check', 15)}Yuborildi, rahmat`; } catch (x) { d.querySelector('.err').textContent = x.message; go.disabled = false; } };
});
// --- tayyorlik: modul bo'yicha oxirgi testlar va mavzular. Band emas: Cambridge ball chegarasini e'lon qilmaydi
const tkFull = (a) => a.rows.filter((x) => x[2] !== 0).length * 2 >= a.rows.length; // yarmidan ko'pi ishlangan test
const TK_GOAL = { n: 10, p: 70 };
function tkReady(list, mod) {
  const rows = TKT_INFO.filter(([k]) => !mod || k === mod).map(([k, n]) => {
    const own = list.filter((a) => a.status === 'done' && a.rows?.length && tktMod(a.title) === k && tkFull(a)).sort((a, b) => b.created - a.created), last = own.slice(0, 5), avg = last.length ? Math.round(last.reduce((s, a) => s + tkPct([a]), 0) / last.length) : 0, best = new Map(); own.forEach((a) => best.set(a.title, Math.max(best.get(a.title) || 0, tkPct([a]))));
    const ty = new Map(); last.forEach((a) => a.rows.forEach(([t, ok, gv]) => { if (!t || t === 'Other' || gv === 0) return; const v = ty.get(t) || [0, 0]; v[0] += ok ? 1 : 0; v[1]++; ty.set(t, v); })); const w = [...ty].filter(([, v]) => v[1] >= 3).map(([t, v]) => [t, Math.round((v[0] / v[1]) * 100)]).sort((a, b) => a[1] - b[1])[0];
    const top = best.size ? Math.round([...best.values()].reduce((a, b) => a + b, 0) / best.size) : 0, few = best.size < 3;
    return { k, n, avg, few, cnt: best.size, w, top, won: best.size >= TK_GOAL.n && top >= TK_GOAL.p, word: !best.size ? 'Boshlanmagan' : few ? "Ma'lumot kam" : avg >= 85 ? 'Juda yaxshi' : avg >= 70 ? 'Yaxshi' : avg >= 50 ? "O'rtacha" : 'Hali erta', say: !best.size ? "3 ta test ishlang, baho chiqadi." : few ? `Yana ${3 - best.size} ta test ishlang, baho chiqadi.` : w && w[1] < 75 ? `Eng ko'p ball yo'qotayotgan mavzu: ${w[0]}, ${w[1]}%.` : 'Mavzular bir tekis. Imtihon rejimida ishlab turing.' };
  });
  return `<section class="panel tkrd"><h3>Imtihonga tayyorligingiz</h3>${rows.map((r) => `<div class="tkrd-m" style="--c:${TKT_SKIN[r.k]}"><header><b>${r.n}</b><strong class="${r.few ? '' : tkWord(r.avg)}">${r.word}</strong></header><div class="tkrd-b"><i style="width:${r.few ? 0 : r.avg}%"></i><u style="left:70%"></u></div><p>${esc(r.say)}</p><div class="tkrd-a">${!r.few && r.w && r.w[1] < 75 ? `<a href="${esc(tkDrill(r.w[0], r.k))}">10 ta savol ishlash</a>` : `<a href="#/tkt/${r.k}">${r.cnt ? 'Testlarga o\'tish' : 'Birinchi test'}</a>`}${r.won ? `<button type="button" data-win="${r.k}">${ic('trophy', 16)}Yutuq rasmi</button>` : r.cnt ? `<small>Yutuq rasmi: ${Math.min(r.cnt, TK_GOAL.n)}/${TK_GOAL.n} test, o'rtacha ${r.top}% (${TK_GOAL.p}% kerak)</small>` : ''}</div></div>`).join('')}<p class="mute small">Oxirgi 5 testingiz o'rtachasi, yarmidan kami ishlangan testlar kirmaydi. Chiziq 70% ni ko'rsatadi. Bu rasmiy Band emas: Cambridge qaysi Band uchun nechta ball kerakligini e'lon qilmaydi.</p></section>`;
}
const bindWin = (box, list) => box.querySelectorAll('[data-win]').forEach((b) => (b.onclick = () => tkWin(b.dataset.win, list)));
async function tkWin(k, list) {
  const own = list.filter((a) => a.status === 'done' && a.rows?.length && tktMod(a.title) === k && tkFull(a)), best = new Map(); own.forEach((a) => best.set(a.title, Math.max(best.get(a.title) || 0, tkPct([a])))); const avg = Math.round([...best.values()].reduce((a, b) => a + b, 0) / best.size), info = TKT_INFO.find(([x]) => x === k);
  const d = tkSheet(`<header><b>Yutuq rasmi</b><button type="button" class="tz-x" aria-label="Yopish">${ic('x', 20)}</button></header><label class="tp-nm">Rasmdagi ism<input maxlength="40" value="${esc(store.get('tkwin:' + me.username + ':') || me.username)}"></label><canvas class="tp-cv" width="1080" height="1350"></canvas><div class="tz-z"><button type="button" data-s hidden>Ulashish</button><button type="button" class="primary" data-d>Yuklab olish</button></div>`), cv = d.querySelector('canvas'), inp = d.querySelector('input');
  const F = getComputedStyle(document.body).fontFamily, img = await new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = '/icon.png'; }); await Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 40px ${F}`, "Aa0o'").catch(() => {})));
  const draw = () => { const c = cv.getContext('2d'), W = 1080, H = 1350, font = (w, s) => (c.font = `${w} ${s}px ${F}`), fit = (t, w, s, max) => { font(w, s); while (c.measureText(t).width > max && s > 28) font(w, (s -= 3)); };
    c.fillStyle = TKT_SKIN[k]; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W, 0, 0, W, 0, 1200); g.addColorStop(0, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = 0.12; c.fillStyle = '#fff'; font(700, 900); c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.fillText(k[1], W + 40, H - 120); c.restore(); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
    if (img) { c.save(); c.beginPath(); c.roundRect ? c.roundRect(80, 84, 92, 92, 24) : c.rect(80, 84, 92, 92); c.clip(); c.drawImage(img, 80, 84, 92, 92); c.restore(); } c.fillStyle = '#fff'; font(700, 42); c.fillText('Top Exams', 196, 146);
    c.fillStyle = '#fdc741'; font(600, 44); c.fillText(`TKT ${info[1]} mashqlari`, 80, 380); c.fillStyle = '#fff'; fit(inp.value.trim() || me.username, 700, 92, W - 160); c.fillText(inp.value.trim() || me.username, 80, 490);
    c.fillStyle = '#fdc741'; font(700, 250); c.fillText(avg + '%', 68, 800); font(600, 42); c.fillStyle = '#fff'; c.fillText("eng yaxshi natijalar o'rtachasi", 80, 866);
    font(700, 110); c.fillText(String(best.size), 80, 1050); const bw = c.measureText(String(best.size)).width; font(600, 42); c.fillText("ta to'liq test ishladi", 104 + bw, 1046);
    font(400, 30); c.fillStyle = 'rgba(255,255,255,.8)'; c.fillText("Saytdagi mashq natijasi, Cambridge sertifikati emas.", 80, 1206); font(700, 40); c.fillStyle = '#fdc741'; c.fillText('topexams.uz', 80, 1274); };
  draw(); inp.oninput = () => { store.set('tkwin:' + me.username + ':', inp.value.trim()); draw(); };
  const blob = () => new Promise((r) => cv.toBlob(r, 'image/png')), name = `topexams-tkt-module-${k[1]}.png`, s = d.querySelector('[data-s]');
  if (navigator.canShare?.({ files: [new File([await blob()], name, { type: 'image/png' })] })) { s.hidden = false; s.onclick = async () => navigator.share({ files: [new File([await blob()], name, { type: 'image/png' })], text: 'topexams.uz' }).catch(() => {}); }
  d.querySelector('[data-d]').onclick = async () => { const l = document.createElement('a'); l.href = URL.createObjectURL(await blob()); l.download = name; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 9e3); };
}
// --- yozilish yo'li: qaysi qadamgacha kelgani sanaladi, har qadam bir kirishda bir marta
const tkEvs = new Set(), tkEv = (k) => { const key = (me?.username || '') + k; if (tkEvs.has(key) || me?.admin) return; tkEvs.add(key); let g; if (!me) { try { g = localStorage.getItem('tkg') || 'g_' + Array.from(crypto.getRandomValues(new Uint8Array(12)), (x) => (x % 36).toString(36)).join(''); localStorage.setItem('tkg', g); } catch { return; } } fetch('/api/tkt/ev', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ k, g }) }).catch(() => {}); };
document.addEventListener('click', (e) => { const a = e.target.closest?.('a[href]'); if (!a) return; if (a.href.includes('edu-action.uk')) tkEv('web'); else if (a.href.includes('tktregbot')) tkEv('bot'); else if (a.id === 'tktadm') tkEv('adm'); }, true);
// yozilish ochiq sanalar tugma bo'lib chiqadi: hali yozilmagan odam ham mo'ljalini tanlaydi
async function tkSessions(box, pick) {
  const { dates } = await api('tkt/dates').catch(() => ({ dates: [] })); if (!box?.isConnected || !dates.length) return;
  box.innerHTML = `<p class="tkses"><span>Qaysi imtihonni mo'ljallayapsiz?</span>${dates.slice(0, 4).map((d) => { const [, m, x] = d.day.split('-').map(Number); return `<button type="button" data-ses="${d.day}">${x}-${TK_MON[m - 1]}</button>`; }).join('')}</p>`;
  box.querySelectorAll('[data-ses]').forEach((b) => (b.onclick = () => pick(b.dataset.ses)));
}
// --- imtihon sanalari: yozilish hali ochiq bo'lganlari
const TK_MON = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'], TK_DAY = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'];
const TK_CITY = { Toshkent: 'Tashkent', Samarqand: 'Samarkand', Andijon: 'Andijan', "Farg'ona": 'Fergana', "Qo'qon": 'Kokand', Buxoro: 'Bukhara', Navoiy: 'Navoi', Qarshi: 'Karshi', Termiz: 'Termez', Urganch: 'Urgench', Jizzax: 'Jizzakh', Guliston: 'Gulistan' }, tkCity = (c) => (window.LANG === 'en' && TK_CITY[c]) || c;
async function tkDates(box, page) {
  const { dates: L } = await api('tkt/dates').catch(() => ({ dates: [] })); if (!box?.isConnected || !L.length) return;
  const day0 = Date.parse(new Date(Date.now() + 5 * 36e5).toISOString().slice(0, 10)), cities = [...new Set(L.flatMap((d) => d.cities))].sort((a, b) => (b === 'Toshkent') - (a === 'Toshkent') || a.localeCompare(b)), kc = me ? `tkcity:${me.username}:` : ''; let city = (kc && store.get(kc)) || ''; if (!cities.includes(city)) city = '';
  const draw = () => {
    const S = (city ? L.filter((d) => d.cities.includes(city)) : L).slice(0, page ? 12 : 3);
    box.innerHTML = `<section class="tkdt"><header><div><h2>Yaqin TKT imtihonlari</h2><p>Uchala modul ham bor. Joylar cheklangan, ro'yxatdan o'tish imtihondan bir oy oldin yopiladi.</p></div><label>Shahringiz<select id="tkcity"><option value="">Hamma shaharlar</option>${cities.map((c) => `<option data-raw value="${esc(c)}" ${c === city ? 'selected' : ''}>${esc(tkCity(c))}</option>`).join('')}</select></label></header>
      <ol>${S.map((d) => { const [, m, x] = d.day.split('-').map(Number), [t, h] = d.till.split('T'), [, tm, tx] = t.split('-').map(Number), left = Math.round((Date.parse(t) - day0) / 864e5);
        return `<li><a href="${page ? TKT_REG.web : '#/tkt-reg'}" ${page ? 'target="_blank" rel="noopener"' : ''}><span class="tkdt-c"><small>${TK_MON[m - 1]}</small><b>${x}</b></span><span class="tkdt-t"><b>${TK_DAY[new Date(d.day).getUTCDay()]}</b><small>Ro'yxatdan o'tish: ${tx}-${TK_MON[tm - 1]}, ${h} gacha</small><em class="${left <= 7 ? 'hot' : ''}">${left > 0 ? `${left} kun qoldi` : 'Bugun oxirgi kun'}</em></span>${page ? `<span class="tkdt-x" data-raw>${esc(d.cities.map(tkCity).join(', '))}</span>` : ''}</a></li>`; }).join('')}</ol>${page ? '' : `<a class="tkdt-g" href="https://edu-action.uk/?pr=Reg_TKT" target="_blank" rel="noopener">TKT'ga ro'yxatdan o'tish${ic('arrow', 18)}</a>`}</section>`;
    $('#tkcity').onchange = (e) => { city = e.target.value; if (kc) store.set(kc, city); draw(); };
  };
  draw();
}

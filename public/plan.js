// Sizga tavsiya va haftalik reja (hisob-kitob serverda: /api/plan)
const PLAN_DAYS = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
const planTask = (t, p) => ({
  daily: ['Kunlik vazifa: passage, iboralar va eski xatolar', '#/'],
  reading: [t.need ? 'Bitta Reading passage' : 'Reading testi', t.title ? '#/quiz/' + t.id : '#/practice/reading'],
  listening: ['Listening testi', t.title ? '#/quiz/' + t.id : '#/practice/listening'],
  writing: [`Writing Task ${t.part}`, '#/practice/writing'],
  mock: ["Mock exam, to'liq", '#/mock'],
  mistakes: [t.need ? `${t.need} ta eski xatoni tuzatish` : 'Xatolar daftari', t.go ? `#/fix/${t.go}/${Math.max(1, t.need - t.n)}` : '#/mistakes'],
  colloc: [`${t.need || p.collocN} ta collocation takrorlash`, '#/practice/collocations'],
  typing: ['Typing trener, bitta mashq', '#/typing'],
}[t.kind]);
const taskRow = (t, p, link = true) => { const [name, href] = planTask(t, p); const body = `<span>${name}${t.title && !t.done ? `<small>${esc(t.title)}</small>` : ''}</span>`;
  return link ? `<a class="task${t.done ? ' ok' : ''}" href="${href}"><span class="chk">${t.done ? ic('check', 14) : ''}</span>${body}</a>` : `<li>${body}</li>`; };

function recWhy(p) {
  const r = p.rec, sk = SKILL_UZ[r.skill], again = r.again ? " Yangi test qolmadi, eskisini qayta ishlang." : '';
  return ({
    weak: () => `${esc(p.weak.name)} savollarida ko'p adashyapsiz: ${p.weak.n} tadan ${p.weak.ok} tasi to'g'ri. Bu testda shunday savol ${r.has} ta.`,
    first: () => "Shu testdan boshlang. Tugatganingizdan keyin qayerda qiynalayotganingizni ko'rsatamiz.",
    untried: () => `${sk}'dan hali test ishlamagansiz. Bittasini ishlab ko'ring, keyin aniqroq maslahat beramiz.`,
    other: () => `${esc(p.weak.name)} sizga qiyin kelyapti (${p.weak.pct}%), lekin bunday savolli yangi test hozircha yo'q. Hozircha ${sk} ishlang, xatolar daftariga ham qarab turing.`,
    keep: () => `Yaxshi ketyapsiz! Navbatdagi ${sk} testi shu.`,
  }[r.why])() + again;
}
const recCard = (p, title = 'Sizga tavsiya') => (p?.rec ? `<section class="reco"><div><h2>${title}</h2><b class="reco-t">${esc(p.rec.title)}</b><span class="mute">${SKILL_UZ[p.rec.skill]}, ${p.rec.count} ta savol</span>
  <p>${recWhy(p)}</p></div><div class="reco-b"><a class="btn primary" href="#/quiz/${p.rec.id}">${p.rec.again ? 'Qayta ishlash' : 'Testni boshlash'}</a>${p.weak && p.mistakes ? `<a href="#/mistakes" data-weak>Shu xatolarim</a>` : ''}</div></section>` : '');
function bindRec(p) { $$('[data-weak]').forEach((a) => (a.onclick = () => store.set('mfilter', typeKey(p.weak.name)))); }

// natija sahifasi ostidagi "keyingi mashq"
async function nextStep(box) {
  const p = await api('plan').catch(() => null);
  if (!p || !box?.isConnected) return;
  box.innerHTML = recCard(p, 'Keyingi mashq'); bindRec(p);
}

async function planPage() {
  if (!me) return signin();
  const p = await api('plan'), dt = (d) => `${+d.slice(8)}.${d.slice(5, 7)}`;
  const facts = [p.goal ? ['Maqsad', `band ${p.goal.toFixed(1)}`] : null, ['Hozirgi daraja', p.current != null ? `band ${p.current.toFixed(1)}, oxirgi testlaringiz bo'yicha` : "hali bilmaymiz, bitta test ishlang"],
    p.exam && p.left != null ? ['Imtihon', p.left ? `${p.left} kun qoldi` : 'bugun'] : null, p.weak ? ['Zaif savol turi', `${esc(p.weak.name)}, ${p.weak.pct}% to'g'ri`] : null].filter(Boolean);
  const why = `Har kuni 25–30 daqiqalik kunlik vazifa bor. ${p.load === 3 ? (p.left != null && p.left <= 30 ? "Imtihonga 30 kun ham qolmadi, shuning uchun unga katta testlar ham qo'shildi." : "Maqsadgacha hali 1.5 band bor, shuning uchun unga katta testlar ham qo'shildi.") : "Ba'zi kunlari unga Listening, Writing yoki Mock exam qo'shiladi."}`;
  const ask = !p.goal || p.left == null;
  app.innerHTML = `${pHero('plan', 'Haftalik reja', "Natijangiz, maqsadingiz va imtihon sanasiga qarab tuzildi. Test ishlaganingiz sari o'zgarib boradi.")}
  <section class="psec"><h2>Nimaga qarab</h2><div><dl class="dl">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p class="mute">${why}</p>
    <p><a href="#/" data-goal>${ask ? (p.goal ? 'Imtihon sanasini kiritish' : 'Maqsad va imtihon sanasini kiritish') : "Maqsad yoki sanani o'zgartirish"}</a></p></div></section>
  ${p.days.map((d, i) => `<section class="psec pday${i ? '' : ' now'}"><h2>${i === 0 ? 'Bugun' : i === 1 ? 'Ertaga' : PLAN_DAYS[d.dow]}<small>${dt(d.date)}</small></h2><div>${d.exam ? "<p><b>Imtihon kuni.</b> Bugun dars yo'q. Pasportni unutmang, markazga ertaroq boring.</p>"
    : !d.tasks.length ? '<p class="mute">Dam olish kuni.</p>' : i ? `<ul class="pul">${d.tasks.map((t) => taskRow(t, p, false)).join('')}</ul>` : d.tasks.map((t) => taskRow(t, p)).join('')}</div></section>`).join('')}`;
  $('[data-goal]').onclick = () => store.set('editgoal', 1);
}

// Birinchi kirish: 3 ta savol, keyin shaxsiy reja. Profil orqali istalgan payt qayta ochiladi
async function startPage(from) {
  if (!me) return signin();
  const first = me.ask, MON = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
  const now = new Date(), months = Array.from({ length: 12 }, (_, i) => new Date(now.getFullYear(), now.getMonth() + i, 1));
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const v = { goal: me.goal, exam: me.exam, focus: ['skip', null].includes(me.focus) ? null : me.focus };
  const F = [['listening', 'Listening', "audioga ulgurish"], ['reading', 'Reading', "matnga vaqt yetmaydi"], ['writing', 'Writing', "esse va grafik yozish"], ['speaking', 'Speaking', "ravon gapirish"]];
  document.body.classList.add('in-start'); cleanup = () => document.body.classList.remove('in-start');
  let n = from === 'tkt' ? 9 : first ? -1 : 0, tm = '';
  const shell = (h, sub, body) => {
    app.innerHTML = `<div class="st"><div class="st-top"><span class="st-dots" role="img" aria-label="${(n > 8 ? n - 9 : Math.max(n, 0)) + 1}-savol, jami ${n > 8 ? 2 : 3} ta">${(n > 8 ? [9, 10] : [0, 1, 2]).map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>
        <a class="st-skip" href="#/">${first ? "O'tkazib yuborish" : 'Yopish'}</a></div>
      <h1 tabindex="-1">${h}</h1><p class="mute">${sub}</p>${body}<div class="err" role="alert"></div>${n > (first ? -1 : 0) ? '<button type="button" class="st-back">← Orqaga</button>' : ''}</div>`;
    if ($('.st-back')) $('.st-back').onclick = () => { n--; step(); };
    if (first) $('.st-skip').onclick = async (e) => { e.preventDefault(); await api('start', { skip: 1 }).catch(() => {}); await refreshMe(); location.hash = '#/'; };
    $('.st h1').focus({ preventScroll: true });
  };
  const step = () => {
    if (n === -1) {
      shell('Qaysi imtihonga tayyorlanasiz?', "Keyin menyudan istalgan payt almashtirasiz.", `<div class="st-skills st-exam"><button type="button" data-t="ielts">${ib('practice')}<b>IELTS</b><span>To'rt bo'lim, mock imtihon va band</span></button><button type="button" data-t="tkt">${ib('tkt')}<b>TKT</b><span>Ingliz tili o'qituvchilari uchun</span></button></div>`);
      $$('[data-t]').forEach((b) => (b.onclick = () => { setTrack(b.dataset.t); n = b.dataset.t === 'tkt' ? 9 : 0; step(); }));
    } else if (n === 9) {
      shell('Qaysi moduldan boshlaysiz?', "Modullarni alohida-alohida topshirsa ham bo'ladi.", `<div class="st-skills st-mods">${TKT_INFO.map(([k, t, h]) => `<button type="button" data-m="${k}"><b>${t}</b><span>${h}</span></button>`).join('')}</div><button type="button" class="st-alt" data-m="">Hali bilmayman</button>`);
      $('.st-back').onclick = () => { if (from === 'tkt') return (location.hash = '#/'); n = -1; step(); };
      $$('[data-m]').forEach((b) => (b.onclick = () => { tm = b.dataset.m; store.set('tktmod', tm); n = 10; step(); }));
    } else if (n === 0) {
      shell('Qaysi band kerak?', 'Shunga qarab reja tuzamiz. Keyin o\'zgartirsangiz ham bo\'ladi.', `<div class="st-bands">${[5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5].map((b) => `<button type="button" data-v="${b}" class="${v.goal === b ? 'on' : ''}">${b.toFixed(1)}</button>`).join('')}</div><button type="button" class="st-alt" data-v="">Hali bilmayman</button>`);
      $$('[data-v]').forEach((b) => (b.onclick = () => { v.goal = b.dataset.v ? +b.dataset.v : null; n = 1; step(); }));
    } else if (n === 1 || n === 10) { const tk = n === 10, fin = async (date) => { store.set(tkKey(), { date, mod: tm }); if (first) { await api('start', { skip: 1 }).catch(() => {}); await refreshMe(); } setTrack('tkt'); location.hash = '#/'; };
      const [em, ed] = v.exam ? [v.exam.slice(0, 7), +v.exam.slice(8)] : ['', 0];
      shell('Imtihon qachon?', tk ? 'Kuniga nechta test kerakligini hisoblab beramiz.' : "Yaqin qolgan bo'lsa, ko'proq topshiriq beramiz.", `<div class="st-date"><label>Oy<select id="sm"><option value="">Tanlang</option>${months.map((m) => `<option value="${iso(m)}"${iso(m) === em ? ' selected' : ''}>${MON[m.getMonth()]} ${m.getFullYear()}</option>`).join('')}</select></label>
        <label>Kun<select id="sd"></select></label></div><button type="button" class="btn primary lg" id="sn" disabled>${tk ? 'Rejani tuzish' : 'Davom etish'}</button><button type="button" class="st-alt" id="sx">${tk ? 'Hali aniq emas' : "Hali ro'yxatdan o'tmaganman"}</button>`);
      if (tk) { const bx = document.createElement('div'); $('.st-date').before(bx); tkSessions(bx, fin); }
      const days = () => { const m = $('#sm').value, sel = +$('#sd').value || ed, last = m ? new Date(+m.slice(0, 4), +m.slice(5), 0).getDate() : 31, from = m === iso(now) ? now.getDate() : 1;
        $('#sd').innerHTML = '<option value="">Tanlang</option>' + Array.from({ length: last - from + 1 }, (_, i) => from + i).map((d) => `<option${d === sel ? ' selected' : ''}>${d}</option>`).join(''); ok(); };
      const ok = () => { $('#sn').disabled = !($('#sm').value && $('#sd').value); };
      $('#sm').onchange = days; $('#sd').onchange = ok; days();
      $('#sn').onclick = () => { v.exam = `${$('#sm').value}-${String($('#sd').value).padStart(2, '0')}`; if (tk) return fin(v.exam); n = 2; step(); };
      $('#sx').onclick = () => { if (tk) return fin(''); v.exam = null; n = 2; step(); };
    } else {
      shell("Qaysi bo'lim qiyinroq?", "Shunga ko'proq vaqt ajratamiz. Keyin reja natijalaringizga qarab o'zgaradi.", `<div class="st-skills">${F.map(([k, t, d]) => `<button type="button" data-f="${k}" class="${v.focus === k ? 'on' : ''}"><b>${t}</b><span>${d}</span></button>`).join('')}</div><button type="button" class="st-alt" data-f="none">Bilmayman, testda ko'ramiz</button>`);
      $$('[data-f]').forEach((b) => (b.onclick = async () => {
        v.focus = b.dataset.f; $$('[data-f]').forEach((x) => (x.disabled = true));
        try { await api('start', v); await refreshMe(); await ready(); } catch (x) { $('.st .err').textContent = x.message; $$('[data-f]').forEach((y) => (y.disabled = false)); }
      }));
    }
  };
  const ready = async () => {
    const p = await api('plan'), r = p.rec, d = p.days[0], nm = SKILL_UZ[v.focus] || (v.focus === 'speaking' ? 'Speaking' : '');
    const facts = [v.goal ? `Maqsad: band ${v.goal.toFixed(1)}` : '', p.left != null ? (p.left ? `Imtihongacha ${p.left} kun` : 'Imtihon bugun') : '', nm ? `Qiyin bo'lim: ${nm}` : ''].filter(Boolean);
    const note = v.focus === 'writing' ? "Haftada 3 kun Writing bor." : v.focus === 'speaking' ? "Speaking testlari hali tayyor emas. Hozircha boshqa bo'limlardan boshlaymiz."
      : v.focus === 'listening' && r && r.skill !== 'listening' ? "Listening testlari hali kam, shuning uchun Reading'dan boshlaymiz." : '';
    app.innerHTML = `<div class="st st-done"><div class="st-top"><span class="st-dots"><i class="on"></i><i class="on"></i><i class="on"></i></span></div>
      <h1 tabindex="-1">Rejangiz tayyor</h1>${facts.length ? `<ul class="st-facts">${facts.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}${note ? `<p class="mute">${note}</p>` : ''}
      ${r ? `<section class="reco"><div><h2>Birinchi qadam</h2><b class="reco-t">${esc(r.title)}</b><span class="mute">${SKILL_UZ[r.skill]}, ${r.count} ta savol</span><p>${recWhy(p)}</p></div><div class="reco-b"><a class="btn primary" href="#/quiz/${r.id}">Testni boshlash</a></div></section>` : ''}
      <h2 class="sec">Bugun</h2>${d?.exam ? "<p>Imtihon kuni. Omad!</p>" : (d?.tasks || []).map((t) => taskRow(t, p)).join('')}
      <p class="st-links"><a href="#/plan">Haftalik rejani ko'rish</a><a href="#/">Bosh sahifa</a></p></div>`;
    $('.st h1').focus({ preventScroll: true }); scrollTo(0, 0);
  };
  step();
}

// ---------- Kunlik vazifa: bitta passage, 10 ta ibora, 3 ta eski xato
const DAILY_IC = { reading: 'reading', colloc: 'words', mistakes: 'notebook', typing: 'writing' };
function dailyBlock(p) {
  const d = p.daily, day = p.days[0], more = day.tasks.filter((t) => t.more), W = p.words || { n: 0, due: 0 };
  if (day.exam) return `<section class="dy"><header><div><h2>Bugun imtihon</h2><p>Bugun dars qilmang, omad!</p></div></header></section>`;
  const sub = { reading: (t) => (t.title ? esc(t.title) : '20 daqiqa'), colloc: () => "Kartochkada ko'rib chiqasiz", mistakes: () => "O'sha testning o'zida", typing: () => 'Bitta mashq' };
  const first = d.tasks.findIndex((t) => !t.done);
  return `<section class="dy${d.all ? ' all' : ''}" id="daily"><header><div><h2>${d.all ? 'Kunlik vazifa bajarildi!' : 'Kunlik vazifa'}</h2><p>${d.all ? `+${d.pts} ball oldingiz. Ertaga yangisi tayyor bo'ladi.` : `25–30 daqiqa. Hammasini bajarsangiz, +${d.pts} ball.`}</p></div><b class="dy-n">${d.done}<small>/${d.tasks.length}</small></b></header>
    <div class="dy-g" style="--n:${d.tasks.length}">${d.tasks.map((t, i) => { const [name, href] = planTask(t, p);
      return `<a class="dy-t${t.done ? ' ok' : i === first ? ' now' : ''}" href="${href}" data-k="${t.kind}"><span class="dy-i">${ic(t.done ? 'check' : DAILY_IC[t.kind], 22)}</span><b>${name}</b><span>${sub[t.kind](t)}</span>${t.need > 1 ? `<i class="dy-b"><i style="width:${(t.n / t.need) * 100}%"></i></i><small>${t.n}/${t.need}</small>` : ''}</a>`; }).join('')}</div>
    <footer>${more.length ? `<span>Vaqtingiz bo'lsa: ${more.map((t) => { const [n, h] = planTask(t, p); return `<a href="${h}"${t.done ? ' class="ok"' : ''}>${n}</a>`; }).join(', ')}</span>` : ''}${W.due ? `<a href="#/words">Lug'atingizda ${W.due} ta so'z takrorlashga tayyor</a>` : ''}<a href="#/plan">Haftalik reja</a>${me.time ? `<a href="#/leaderboard">Bugun ${fmtT(me.time.today)} shug'ullandingiz</a>` : ''}</footer></section>`;
}
function dailyLive(p) {
  const s = $('#daily'); if (!s) return;
  const c = s.querySelector('[data-k=colloc]'); if (c) c.onclick = () => store.set('cgo', 1);
  const day = new Date().toDateString(); if (p.daily.all && store.get('dydone') !== day) { store.set('dydone', day); setTimeout(() => confetti(s, 50, 40, 50), 350); }
}

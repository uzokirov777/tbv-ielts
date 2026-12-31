// Sizga tavsiya va haftalik reja (hisob-kitob serverda: /api/plan)
const PLAN_DAYS = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
const planTask = (t, p) => ({
  reading: ['Reading testi', t.title ? '#/quiz/' + t.id : '#/practice/reading'],
  listening: ['Listening testi', t.title ? '#/quiz/' + t.id : '#/practice/listening'],
  writing: [`Writing Task ${t.part}`, '#/practice/writing'],
  mock: ["Mock exam, to'liq", '#/mock'],
  mistakes: ["Xatolar daftaridan savol tuzatish", '#/mistakes/practice'],
  colloc: [`${p.collocN} ta collocation takrorlash`, '#/practice/collocations'],
  typing: ['Typing trener, bitta mashq', '#/typing'],
}[t.kind]);
const taskRow = (t, p, link = true) => { const [name, href] = planTask(t, p); const body = `<span>${name}${t.title && !t.done ? `<small>${esc(t.title)}</small>` : ''}</span>`;
  return link ? `<a class="task${t.done ? ' ok' : ''}" href="${href}"><span class="chk">${t.done ? ic('check', 14) : ''}</span>${body}</a>` : `<li>${body}</li>`; };

function recWhy(p) {
  const r = p.rec, sk = SKILL_UZ[r.skill], again = r.again ? " Yangi test qolmagani uchun avval ishlaganingizni takrorlaysiz." : '';
  return ({
    weak: () => `Eng ko'p xato ${esc(p.weak.name)} savollarida: ${p.weak.n} tadan ${p.weak.ok} tasi to'g'ri. Bu testda shu turdan ${r.has} ta savol bor.`,
    first: () => "Hali test ishlamagansiz. Shu testdan keyin qaysi savol turlarida qiynalishingizni ko'rsatamiz.",
    untried: () => `${sk} bo'yicha hali natijangiz yo'q. Bitta test ishlasangiz, tahlil to'liqroq bo'ladi.`,
    other: () => `Zaif turingiz ${esc(p.weak.name)} (${p.weak.pct}%), lekin bu turdagi yangi test hozircha yo'q. ${sk} bilan davom eting, xatolar daftarini ham ko'ring.`,
    keep: () => `Savol turlarida katta zaiflik ko'rinmayapti. Darajani ushlab turish uchun navbatdagi ${sk} testi.`,
  }[r.why])() + again;
}
const recCard = (p, title = 'Sizga tavsiya') => (p?.rec ? `<section class="reco"><div><h2>${title}</h2><b class="reco-t">${esc(p.rec.title)}</b><span class="mute">${SKILL_UZ[p.rec.skill]}, ${p.rec.count} ta savol</span>
  <p>${recWhy(p)}</p></div><div class="reco-b"><a class="btn primary" href="#/quiz/${p.rec.id}">${p.rec.again ? 'Qayta ishlash' : 'Testni boshlash'}</a>${p.weak && p.mistakes ? `<a href="#/mistakes" data-weak>Shu turdagi xatolarim</a>` : ''}</div></section>` : '');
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
  const facts = [p.goal ? ['Maqsad', `band ${p.goal.toFixed(1)}`] : null, ['Hozirgi daraja', p.current != null ? `band ${p.current.toFixed(1)}, oxirgi natijalar o'rtachasi` : "hali noma'lum, bitta test ishlang"],
    p.exam && p.left != null ? ['Imtihon', p.left ? `${p.left} kun qoldi` : 'bugun'] : null, p.weak ? ['Zaif savol turi', `${esc(p.weak.name)}, ${p.weak.pct}% to'g'ri`] : null].filter(Boolean);
  const why = p.load === 3 ? (p.left != null && p.left <= 30 ? "Imtihonga 30 kundan kam qolgani uchun mashq kunlariga odatda 3 tadan topshiriq qo'yildi." : "Maqsadgacha 1.5 band yoki undan ko'p qolgani uchun mashq kunlariga odatda 3 tadan topshiriq qo'yildi.") : 'Kuniga odatda 2 ta topshiriq: bitta asosiy, bitta qisqa.';
  const ask = !p.goal || p.left == null;
  app.innerHTML = `${pHero('', 'Haftalik reja', "Natijalaringiz, maqsad band va imtihon sanasiga qarab tuziladi. Yangi test ishlasangiz, ertangi kunlar yangilanadi.")}
  <section class="psec"><h2>Asos</h2><div><dl class="dl">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p class="mute">${why}</p>
    <p><a href="#/" data-goal>${ask ? (p.goal ? 'Imtihon sanasini kiritish' : 'Maqsad va imtihon sanasini kiritish') : "Maqsad yoki sanani o'zgartirish"}</a></p></div></section>
  ${p.days.map((d, i) => `<section class="psec pday${i ? '' : ' now'}"><h2>${i === 0 ? 'Bugun' : i === 1 ? 'Ertaga' : PLAN_DAYS[d.dow]}<small>${dt(d.date)}</small></h2><div>${d.exam ? "<p><b>Imtihon kuni.</b> Yangi mashq yo'q. Pasportni oling va markazga vaqtliroq boring.</p>"
    : !d.tasks.length ? '<p class="mute">Dam olish kuni.</p>' : i ? `<ul class="pul">${d.tasks.map((t) => taskRow(t, p, false)).join('')}</ul>` : d.tasks.map((t) => taskRow(t, p)).join('')}</div></section>`).join('')}`;
  $('[data-goal]').onclick = () => store.set('editgoal', 1);
}

// Birinchi kirish: 3 ta savol, keyin shaxsiy reja. Profil orqali istalgan payt qayta ochiladi
async function startPage() {
  if (!me) return signin();
  const first = me.ask, MON = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
  const now = new Date(), months = Array.from({ length: 12 }, (_, i) => new Date(now.getFullYear(), now.getMonth() + i, 1));
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const v = { goal: me.goal, exam: me.exam, focus: ['skip', null].includes(me.focus) ? null : me.focus };
  const F = [['listening', 'Listening', 'audioni kuzatib borish'], ['reading', 'Reading', 'matn va vaqt'], ['writing', 'Writing', 'esse va grafik'], ['speaking', 'Speaking', "fikrni og'zaki aytish"]];
  document.body.classList.add('in-start'); cleanup = () => document.body.classList.remove('in-start');
  let n = 0;
  const shell = (h, sub, body) => {
    app.innerHTML = `<div class="st"><div class="st-top"><span class="st-dots" role="img" aria-label="${n + 1}-savol, jami 3 ta">${[0, 1, 2].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>
        <a class="st-skip" href="#/">${first ? "O'tkazib yuborish" : 'Yopish'}</a></div>
      <h1 tabindex="-1">${h}</h1><p class="mute">${sub}</p>${body}<div class="err" role="alert"></div>${n ? '<button type="button" class="st-back">← Orqaga</button>' : ''}</div>`;
    if ($('.st-back')) $('.st-back').onclick = () => { n--; step(); };
    if (first) $('.st-skip').onclick = async (e) => { e.preventDefault(); await api('start', { skip: 1 }).catch(() => {}); await refreshMe(); location.hash = '#/'; };
    $('.st h1').focus({ preventScroll: true });
  };
  const step = () => {
    if (n === 0) {
      shell('Qaysi band kerak?', 'Reja shu maqsadga qarab tuziladi. Keyin o\'zgartirsa bo\'ladi.', `<div class="st-bands">${[5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5].map((b) => `<button type="button" data-v="${b}" class="${v.goal === b ? 'on' : ''}">${b.toFixed(1)}</button>`).join('')}</div><button type="button" class="st-alt" data-v="">Hali bilmayman</button>`);
      $$('[data-v]').forEach((b) => (b.onclick = () => { v.goal = b.dataset.v ? +b.dataset.v : null; n = 1; step(); }));
    } else if (n === 1) {
      const [em, ed] = v.exam ? [v.exam.slice(0, 7), +v.exam.slice(8)] : ['', 0];
      shell('Imtihon qachon?', "Yaqin bo'lsa, kunlik topshiriqlar ko'payadi.", `<div class="st-date"><label>Oy<select id="sm"><option value="">Tanlang</option>${months.map((m) => `<option value="${iso(m)}"${iso(m) === em ? ' selected' : ''}>${MON[m.getMonth()]} ${m.getFullYear()}</option>`).join('')}</select></label>
        <label>Kun<select id="sd"></select></label></div><button type="button" class="btn primary lg" id="sn" disabled>Davom etish</button><button type="button" class="st-alt" id="sx">Hali sana olmaganman</button>`);
      const days = () => { const m = $('#sm').value, sel = +$('#sd').value || ed, last = m ? new Date(+m.slice(0, 4), +m.slice(5), 0).getDate() : 31, from = m === iso(now) ? now.getDate() : 1;
        $('#sd').innerHTML = '<option value="">Tanlang</option>' + Array.from({ length: last - from + 1 }, (_, i) => from + i).map((d) => `<option${d === sel ? ' selected' : ''}>${d}</option>`).join(''); ok(); };
      const ok = () => { $('#sn').disabled = !($('#sm').value && $('#sd').value); };
      $('#sm').onchange = days; $('#sd').onchange = ok; days();
      $('#sn').onclick = () => { v.exam = `${$('#sm').value}-${String($('#sd').value).padStart(2, '0')}`; n = 2; step(); };
      $('#sx').onclick = () => { v.exam = null; n = 2; step(); };
    } else {
      shell("Qaysi bo'lim qiyinroq?", "Rejada shu bo'limga ko'proq joy beramiz. Test ishlaganingizdan keyin reja natijangizga qarab o'zgaradi.", `<div class="st-skills">${F.map(([k, t, d]) => `<button type="button" data-f="${k}" class="${v.focus === k ? 'on' : ''}"><b>${t}</b><span>${d}</span></button>`).join('')}</div><button type="button" class="st-alt" data-f="none">Bilmayman, test ko'rsatsin</button>`);
      $$('[data-f]').forEach((b) => (b.onclick = async () => {
        v.focus = b.dataset.f; $$('[data-f]').forEach((x) => (x.disabled = true));
        try { await api('start', v); await refreshMe(); await ready(); } catch (x) { $('.st .err').textContent = x.message; $$('[data-f]').forEach((y) => (y.disabled = false)); }
      }));
    }
  };
  const ready = async () => {
    const p = await api('plan'), r = p.rec, d = p.days[0], nm = SKILL_UZ[v.focus] || (v.focus === 'speaking' ? 'Speaking' : '');
    const facts = [v.goal ? `Maqsad: band ${v.goal.toFixed(1)}` : '', p.left != null ? (p.left ? `Imtihongacha ${p.left} kun` : 'Imtihon bugun') : '', nm ? `Qiyin bo'lim: ${nm}` : ''].filter(Boolean);
    const note = v.focus === 'writing' ? "Writing'ga haftada 3 kun ajratildi." : v.focus === 'speaking' ? "Speaking testlari hali qo'shilmagan. Hozircha boshqa bo'limlardan boshlaymiz."
      : v.focus === 'listening' && r && r.skill !== 'listening' ? "Listening testlari hozircha kam, shuning uchun Reading'dan boshlaymiz." : '';
    app.innerHTML = `<div class="st st-done"><div class="st-top"><span class="st-dots"><i class="on"></i><i class="on"></i><i class="on"></i></span></div>
      <h1 tabindex="-1">Rejangiz tayyor</h1>${facts.length ? `<ul class="st-facts">${facts.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''}${note ? `<p class="mute">${note}</p>` : ''}
      ${r ? `<section class="reco"><div><h2>Birinchi qadam</h2><b class="reco-t">${esc(r.title)}</b><span class="mute">${SKILL_UZ[r.skill]}, ${r.count} ta savol</span><p>${recWhy(p)}</p></div><div class="reco-b"><a class="btn primary" href="#/quiz/${r.id}">Testni boshlash</a></div></section>` : ''}
      <h2 class="sec">Bugun</h2>${d?.exam ? "<p>Imtihon kuni. Omad!</p>" : (d?.tasks || []).map((t) => taskRow(t, p)).join('')}
      <p class="st-links"><a href="#/plan">Haftalik rejani ko'rish</a><a href="#/">Bosh sahifa</a></p></div>`;
    $('.st h1').focus({ preventScroll: true }); scrollTo(0, 0);
  };
  step();
}

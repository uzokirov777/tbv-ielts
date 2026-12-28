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

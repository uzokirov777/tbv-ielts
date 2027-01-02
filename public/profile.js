// Profilim: shaxsiy ma'lumotlar, obuna, to'lovlar tarixi, statistika
async function profilePage() {
  if (!me) { location.hash = '#/signin'; return; }
  const d = await api('profile');
  const now = Date.now(), forever = d.until > 4e12, active = d.until > now;
  const left = active && !forever ? daysLeft(d.until) : 0;
  const st = { pending: '<span class="badge gold">Kutilmoqda</span>', approved: '<span class="badge free">Tasdiqlandi</span>', rejected: '<span class="badge bad">Rad etildi</span>' };
  const dt = (t) => new Date(t).toLocaleDateString('uz-UZ');
  const hm = (s) => { const m = Math.round((s || 0) / 60); return m >= 60 ? `${Math.floor(m / 60)} soat ${m % 60} daq` : `${m} daq`; };
  const pend = d.payments.some((p) => p.status === 'pending');
  const info = [['Kirish usuli', [d.tg && 'Telegram', d.email && 'Gmail', !d.tg && !d.viaGoogle && 'Login va parol'].filter(Boolean).join(', ')], ['Gmail', d.email ? esc(d.email) : ''], ["Ro'yxatdan o'tgan", d.created ? dt(d.created) : ''], ['Maqsad band', d.goal ? Number(d.goal).toFixed(1) : ''], ['Imtihon sanasi', d.exam ? esc(String(d.exam)) : ''], ["Qiyin bo'lim", { listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking' }[d.focus] || '']].filter((x) => x[1]);
  const dl = (rows) => `<dl class="dl">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  const L = d.level, ini = (d.name || '?').replace(/^@/, '').split(/[\s_]+/).map((w) => w[0] || '').join('').slice(0, 2).toUpperCase();
  const AW = [['practice', 'Birinchi test', d.tests, 1], ['target', 'Birinchi mock', d.mocks, 1], ['clock', '7 kun ketma-ket', d.best, 7], ['reading', '25 ta test', d.tests, 25], ['notebook', '50 ta xato tuzatildi', d.fixed, 50], ['words', '50 ta ibora yodlandi', d.colloc, 50], ['plan', '10 ta kunlik vazifa', d.daily, 10], ['trophy', 'Band 7.0', d.band || 0, 7]], got = AW.filter((a) => a[2] >= a[3]).length;
  const prem = d.admin || forever || active;
  app.innerHTML = `
  <section class="pf">${sceneBg(5)}<div class="pf-a${prem ? ' pr' : ''}"><span>${esc(ini)}</span>${prem ? `<i>${ic('premium', 17)}</i>` : ''}</div>
    <div class="pf-n"><h1 data-raw>${esc(d.name)}</h1><p><span class="lb-lev l${L.i}">${L.name}</span>${d.points} ball</p></div>
    <div class="pf-l"><div><i style="width:${L.next ? Math.max(3, ((d.points - L.from) / (L.next - L.from)) * 100) : 100}%"></i></div><small>${L.next ? `${L.nextName} darajasigacha ${L.next - d.points} ball` : 'Eng yuqori daraja'}</small></div>
    <dl>${[['ketma-ket kun', d.streak || 0], ['ishlangan test', d.tests || 0], ['eng yaxshi band', d.band != null ? Number(d.band).toFixed(1) : '—'], ['jami mashq', hm(d.time?.total)]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></section>
  <section class="pf-p${prem ? ' on' : ''}"><span class="pf-i">${ic('premium', 24)}</span><div><b>${d.admin ? 'Siz adminsiz' : forever ? 'Doimiy Premium' : active ? `Premium: ${left} kun qoldi` : d.until > 0 ? 'Premium muddati tugagan' : 'Hozir bepul foydalanyapsiz'}</b><small>${d.admin || forever ? 'Hammasi ochiq.' : pend ? 'Chekingizni tekshiryapmiz, botdan xabar beramiz.' : active ? `${dt(d.until)} gacha. Uzaytirsangiz, yangi kunlar shunga qo'shiladi.` : d.until > 0 ? `${dt(d.until)} kuni tugagan. Natijalaringiz joyida.` : 'Premium bilan hamma test va materiallar ochiladi.'}</small></div>${d.admin || forever || pend ? '' : `<a class="btn primary" href="#/practice/premium">${active ? 'Uzaytirish' : 'Premium olish'}</a>`}</section>
  <section class="aw"><h2>Yutuqlar <small>${got}/${AW.length}</small></h2><ul>${AW.map(([k, t, n, need]) => { const ok = n >= need; return `<li class="${ok ? 'ok' : ''}"><span>${ic(ok ? k : 'lock', ok ? 26 : 19)}</span><b>${t}</b>${ok ? '' : `<small>${need === 7 && k === 'trophy' ? (n ? `hozir ${Number(n).toFixed(1)}` : 'hali test yo\'q') : `${n}/${need}`}</small>`}</li>`; }).join('')}</ul><a href="#/progress">Hamma natijalarim</a></section>
  ${d.tg ? `<section class="pf-r"><div><b>Kechki eslatma</b><small>Kunlik vazifa qolib ketsa, soat 19 dan keyin bot yozadi.</small></div><button type="button" role="switch" id="nudge" aria-checked="${d.nudge}" aria-label="Kechki eslatma"><i></i></button></section>` : ''}
  <section class="psec"><h2>To'lovlar tarixi</h2><div>
    ${d.payments.length ? `<table class="ptab"><thead><tr><th>Sana</th><th>Tarif</th><th>Summa</th><th>Holat</th></tr></thead><tbody>${d.payments.map((p) => `<tr><td>${dt(p.created)}</td><td>${planName(p.plan_days ?? 0)}</td><td>${p.amount ? som(p.amount) + " so'm" : p.plan_days === -1 ? 'Bepul' : p.amount === 0 ? 'IELTS bonusi' : ''}</td><td>${st[p.status] || ''}</td></tr>`).join('')}</tbody></table>` : `<p class="mute">Hali to'lov qilmagansiz.</p>`}</div></section>
  <section class="psec"><h2>Ma'lumotlar</h2><div>${dl(info)}${window.GOOGLE && !d.email ? '<p class="mute">Gmail ulasangiz, Telegram ochilmay qolganda ham shu hisobga kirasiz.</p><div id="glink"></div>' : ''}<div class="err"></div><p class="pbtns"><a class="btn" href="#/start">Maqsad va rejani yangilash</a> <button type="button" class="btn" id="pout">Hisobdan chiqish</button></p></div></section>`;
  googleButton($('#glink'), true, profilePage);
  if ($('#nudge')) $('#nudge').onclick = async (e) => { const b = e.currentTarget, on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', on); try { await api('nudge', { on }); } catch { b.setAttribute('aria-checked', !on); } };
  $('#pout').onclick = () => document.querySelector('#account button.link').click();
}

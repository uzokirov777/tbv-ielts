// Profilim: shaxsiy ma'lumotlar, obuna, to'lovlar tarixi, statistika
async function profilePage() {
  if (!me) { location.hash = '#/signin'; return; }
  const d = await api('profile');
  const now = Date.now(), forever = d.until > 4e12, active = d.until > now;
  const left = active && !forever ? daysLeft(d.until) : 0;
  const state = d.admin ? '<span class="badge gold">Admin</span>' : forever ? '<span class="badge gold">Doimiy Premium</span>' : active ? (left <= 7 ? `<span class="badge warn">${left} kun qoldi</span>` : '<span class="badge free">Premium faol</span>') : d.until > 0 ? '<span class="badge bad">Muddati tugagan</span>' : '<span class="badge">Bepul</span>';
  const st = { pending: '<span class="badge gold">Kutilmoqda</span>', approved: '<span class="badge free">Tasdiqlandi</span>', rejected: '<span class="badge bad">Rad etildi</span>' };
  const dt = (t) => new Date(t).toLocaleDateString('uz-UZ');
  const hm = (s) => { const m = Math.round((s || 0) / 60); return m >= 60 ? `${Math.floor(m / 60)} soat ${m % 60} daq` : `${m} daq`; };
  const pend = d.payments.some((p) => p.status === 'pending');
  const info = [['Kirish usuli', [d.tg && 'Telegram', d.email && 'Gmail', !d.tg && !d.viaGoogle && 'Login va parol'].filter(Boolean).join(', ')], ['Gmail', d.email ? esc(d.email) : ''], ["Ro'yxatdan o'tgan", d.created ? dt(d.created) : ''], ['Maqsad band', d.goal ? Number(d.goal).toFixed(1) : ''], ['Imtihon sanasi', d.exam ? esc(String(d.exam)) : ''], ["Qiyin bo'lim", { listening: 'Listening', reading: 'Reading', writing: 'Writing', speaking: 'Speaking' }[d.focus] || '']].filter((x) => x[1]);
  const stat = [['Bugun', hm(d.time?.today)], ['Shu hafta', hm(d.time?.week)], ['Jami', hm(d.time?.total)], ['Streak', `${d.streak || 0} kun`], ['Eng uzun streak', `${d.best || 0} kun`], ['Ishlangan test', `${d.tests || 0} ta`], ['Mock exam', `${d.mocks || 0} marta`]];
  const dl = (rows) => `<dl class="dl">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  app.innerHTML = `
  <header class="phead"><div><h1>Profilim</h1><p>${esc(d.name)}</p></div></header>
  <section class="psec"><h2>Obuna</h2><div>
    <p>${state} ${d.admin ? 'Siz adminsiz, hamma narsa ochiq.'
      : forever ? 'Hamma narsa siz uchun doim ochiq.'
      : active ? `<b>${dt(d.until)}</b> gacha, <b>${left}</b> kun qoldi. Uzaytirsangiz, shu kunlar ustiga qo'shiladi.`
      : d.until > 0 ? `Premium <b>${dt(d.until)}</b> kuni tugagan.` : 'Hozircha bepul foydalanyapsiz.'}</p>
    ${d.admin || forever ? '' : pend ? '<p class="mute">Chekingizni tekshiryapmiz, tayyor bo\'lsa botda xabar beramiz.</p>' : '<a class="btn primary" href="#/practice/premium">' + (active ? 'Uzaytirish' : 'Premium olish') + '</a>'}</div></section>
  <section class="psec"><h2>Mashq</h2><div class="nums">${dl(stat)}<p><a href="#/progress">Hamma natijalarim</a></p></div></section>
  <section class="psec"><h2>To'lovlar tarixi</h2><div>
    ${d.payments.length ? `<table class="ptab"><thead><tr><th>Sana</th><th>Tarif</th><th>Summa</th><th>Holat</th></tr></thead><tbody>${d.payments.map((p) => `<tr><td>${dt(p.created)}</td><td>${planName(p.plan_days ?? 0)}</td><td>${p.amount ? som(p.amount) + " so'm" : p.amount === 0 ? 'IELTS bonusi' : ''}</td><td>${st[p.status] || ''}</td></tr>`).join('')}</tbody></table>` : `<p class="mute">Hali to'lov qilmagansiz.</p>`}</div></section>
  <section class="psec"><h2>Ma'lumotlar</h2><div>${dl(info)}${window.GOOGLE && !d.email ? '<p class="mute">Gmail ulasangiz, Telegram ochilmay qolganda ham shu hisobga kirasiz.</p><div id="glink"></div>' : ''}<div class="err"></div><p class="pbtns"><a class="btn" href="#/start">Maqsad va rejani yangilash</a> <button type="button" class="btn" id="pout">Hisobdan chiqish</button></p></div></section>`;
  googleButton($('#glink'), true, profilePage);
  $('#pout').onclick = () => document.querySelector('#account button.link').click();
}

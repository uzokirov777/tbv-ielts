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
  app.innerHTML = `
  <h1>Profilim</h1>
  <section class="panel">
    <h2 style="margin-top:0">${esc(d.name)}</h2>
    <p class="mute">${d.tg ? 'Telegram orqali kirgan' : 'Login orqali kirgan'} · Ro'yxatdan o'tgan: ${d.created ? dt(d.created) : '—'}${d.exam ? ` · Imtihon sanasi: ${esc(String(d.exam))}` : ''}${d.goal ? ` · Maqsad: band ${esc(String(d.goal))}` : ''}</p>
  </section>
  <section class="panel">
    <h2 style="margin-top:0">Obuna ${state}</h2>
    ${d.admin ? '<p>Admin sifatida barcha materiallar ochiq.</p>'
      : forever ? '<p>Barcha materiallar doimiy ochiq.</p>'
      : active ? `<p>Tugash sanasi: <b>${dt(d.until)}</b> · <b>${left}</b> kun qoldi</p><p class="mute small">Uzaytirsangiz, yangi muddat hozirgisining ustiga qo'shiladi.</p>`
      : d.until > 0 ? `<p>Premium muddati <b>${dt(d.until)}</b> kuni tugagan.</p>` : '<p>Hozircha bepul tarifdasiz.</p>'}
    ${d.admin || forever ? '' : pend ? '<p class="mute">Chekingiz tekshirilmoqda ⏳</p>' : '<a class="btn primary" href="#/practice/premium">' + (active ? 'Uzaytirish' : 'Premium olish') + '</a>'}
  </section>
  <section class="panel">
    <h2 style="margin-top:0">Statistika</h2>
    <p>🔥 Streak: <b>${d.streak || 0}</b> kun (eng uzun: ${d.best || 0}) · Bugun: ${hm(d.time?.today)} · Shu hafta: ${hm(d.time?.week)} · Jami: ${hm(d.time?.total)}</p>
    <p class="mute">Writing urinishlari: ${d.writings || 0} · Mock exam: ${d.mocks || 0} · <a href="#/progress">Natijalarim →</a></p>
  </section>
  <section class="panel">
    <h2 style="margin-top:0">To'lovlar tarixi</h2>
    ${d.payments.length ? d.payments.map((p) => `<div class="uhead" style="padding:8px 0;border-top:1px solid var(--line)"><span><b>${planName(p.plan_days ?? 0)}</b>${p.amount ? ' · ' + som(p.amount) + " so'm" : ''}<br><span class="mute small">#${p.id} · ${new Date(p.created).toLocaleString('uz-UZ')}</span></span>${st[p.status] || ''}</div>`).join('') : '<p class="mute">Hozircha to\'lov yo\'q.</p>'}
  </section>`;
}

// Admin sahifalari: faqat admin ochganda yuklanadi
const adminTabs = (on) => `<div class="stats" id="astats"></div><div class="tabs">${[['tests', 'Writing'], ['quizzes', 'Reading/Listening/Speaking'], ['materials', 'Premium materiallar'], ['colloc', 'Collocations'], ['funnel', "TKT ro'yxati"], ['reports', 'Xato savollar'], ['payments', "To'lovlar"], ['broadcast', 'Xabar yuborish'], ['dates', 'Imtihon sanalari'], ['users', "A'zolar"], ['results', 'Natijalar'], ['backup', 'Zaxira']]
  .map(([k, n]) => `<a class="btn${on === k ? ' primary' : ''}" href="#/admin/${k}">${n}</a>`).join('')}</div>`;
let fnDays = 30;
async function adminFunnel() {
  const F = await api('admin/tkt-funnel?days=' + fnDays), N = ["TKT bo'limiga kirdi", 'Modul tanladi', 'Test yoki mashq ishladi', "Ro'yxatdan o'tish sahifasini ochdi", "Ro'yxatdan o'tish havolasini bosdi", 'Tasdiq yubordi', 'Testlari ochildi'], top = Math.max(1, ...F.steps), dt = (s) => s.slice(8, 10) + '.' + s.slice(5, 7);
  // eng ko'p odam ketib qolgan joy: kamida 5 kishi bo'lsa
  const key = [0, 2, 3, 4, 5], drop = key.slice(1).map((i, j) => ({ a: key[j], b: i, n: F.steps[key[j]] - F.steps[i], p: F.steps[key[j]] ? 1 - F.steps[i] / F.steps[key[j]] : 0 })).filter((x) => F.steps[x.a] >= 5 && x.n > 0).sort((x, y) => y.p - x.p)[0];
  app.innerHTML = `${adminTabs('funnel')}<h2>TKT: kirishdan ro'yxatdan o'tishgacha</h2><div class="tabs">${[[7, '7 kun'], [30, '30 kun'], [0, 'Hammasi']].map(([d, n]) => `<button type="button" class="btn${d === fnDays ? ' primary' : ''}" data-fd="${d}">${n}</button>`).join('')}</div>
    <section class="panel fn">${F.steps.map((n, i) => `<div><span>${N[i]}</span><i><i style="width:${n ? Math.max(2, (n / top) * 100) : 0}%"></i></i><b>${n}</b></div>`).join('')}
      ${drop ? `<p><b>Eng ko'p odam shu yerda qolyapti:</b> "${N[drop.a]}" va "${N[drop.b]}" orasida. ${F.steps[drop.a]} kishidan ${F.steps[drop.b]} tasi o'tgan.</p>` : '<p class="mute">Xulosa chiqarish uchun hali odam kam.</p>'}</section>
    <div class="fn-g"><section class="panel"><h3>Qaysi yo'l bilan</h3><p>Sayt orqali: <b>${F.ways.web}</b></p><p>Bot orqali: <b>${F.ways.bot}</b></p><p>Admin orqali: <b>${F.ways.adm}</b></p></section>
      <section class="panel"><h3>Kirmagan mehmonlar</h3><p>TKT'ni ko'rdi: <b>${F.guests.open}</b></p><p>Ro'yxatdan o'tish sahifasi: <b>${F.guests.reg}</b></p><p>Havolani bosdi: <b>${F.guests.go}</b></p></section>
      <section class="panel"><h3>Maqsad modul</h3>${F.mods.map((n, i) => `<p>Module ${i + 1}: <b>${n}</b></p>`).join('')}</section>
      <section class="panel"><h3>Mo'ljallagan sanasi</h3>${F.dates.map((d) => `<p>${dt(d.day)}: <b>${d.n}</b> <span class="mute small">ro'yxatdan o'tish ${dt(d.till)} gacha</span></p>`).join('') || '<p class="mute">Sana kiritilmagan</p>'}<p class="mute small">Bot eslatmasi ketgan: ${F.told}</p></section></div>
    <h2>Qiziqqan, lekin tasdiq yubormagan (${F.near.length})</h2>${F.near.map((u) => `<div class="panel row"><span><b>${esc(u.name)}</b> ${u.go ? '<span class="badge gold">havolani bosgan</span>' : ''}<br><span class="mute small">${[u.mod && 'Module ' + u.mod[1], u.date && 'imtihon ' + dt(u.date), u.seen && 'oxirgi kirgani ' + new Date(u.seen).toLocaleDateString('uz')].filter(Boolean).join(', ')}</span></span>${u.tg ? `<a class="btn" href="tg://user?id=${u.tg}">Telegramda yozish</a>` : ''}</div>`).join('') || '<p class="mute">Hozircha hech kim yo\'q.</p>'}
    <p class="mute small">Sahifa ochish va havola bosish ${F.since ? new Date(F.since).toLocaleDateString('uz') + ' dan' : 'bugundan'} sanaladi, undan oldingisi yozilmagan. Havolani bosgan odam hamkor saytda ro'yxatdan o'tganini bu yerdan bilib bo'lmaydi, faqat tasdiq yuborsa ko'rinadi.</p>`;
  $$('[data-fd]').forEach((b) => (b.onclick = async () => { fnDays = +b.dataset.fd; await adminFunnel(); adminStats(); }));
}
async function adminReports() {
  const L = await api('admin/reports');
  app.innerHTML = `${adminTabs('reports')}<h2>O'quvchilar xato deb belgilagan TKT savollari</h2>${L.map((r) => `<div class="panel" data-rr="${r.id}"><b>${esc(r.title || '')}, ${r.n}-savol</b> <span class="badge bad">${esc(r.reason)}</span><p class="mute small">${esc(r.who)}, ${new Date(r.created).toLocaleString('uz')}</p>${r.note ? `<p>Izohi: ${esc(r.note)}</p>` : ''}${r.q ? `<p lang="en">${rich(r.q)}</p><p lang="en">${(r.options || []).map((o) => (o === r.answer ? `<b>${rich(o)} ✓</b>` : rich(o))).join('<br>')}</p>${r.explain ? `<p class="mute">${rich(r.explain)}</p>` : ''}` : ''}<button type="button" class="btn" data-rok="${r.id}">Ko'rib chiqdim</button></div>`).join('') || '<p class="mute">Hozircha xabar yo\'q.</p>'}<p class="mute small">Savolni tuzatish uchun test faylini to'g'rilab, Reading/Listening/Speaking bo'limidan qayta yuklang.</p>`;
  $$('[data-rok]').forEach((b) => (b.onclick = async () => { b.disabled = true; await api(`admin/reports/${b.dataset.rok}/done`, {}); adminReports(); }));
}
async function adminPayments() {
  const [list, info] = await Promise.all([api('admin/payments'), api('pay-info')]);
  const label = { pending: '<span class="badge gold">Kutilmoqda</span>', approved: '<span class="badge free">Tasdiqlandi</span>', rejected: '<span class="badge bad">Rad etildi</span>' };
  app.innerHTML = `${adminTabs('payments')}
    <form class="panel" id="planform"><h3 style="margin-top:0">Tariflar</h3>
      <p class="mute">O'quvchi tarifni tanlab to'laydi. Chek tasdiqlansa, Premium shu muddatga yoqiladi. Muddat tugagach, premium materiallar o'zi yopiladi. Narxi bo'sh qoldirilgan tarif ko'rsatilmaydi.</p>
      <div class="planset">${[[30, '1 oy'], [90, '3 oy'], [180, '6 oy'], [365, '1 yil'], [0, 'Doimiy']].map(([d, n]) => `<label><span>${n}</span><input name="p${d}" inputmode="numeric" placeholder="narx, so'm" value="${(info.plans.find((x) => x.d === d) || {}).p || ''}"></label>`).join('')}</div>
      <button class="primary wide">Tariflarni saqlash</button><span class="mute" id="psaved"></span><div class="err" id="perr"></div></form>
    <form class="panel" id="cardform"><h3 style="margin-top:0">To'lov kartasi</h3>
      <p class="mute">O'quvchilar shu kartaga tanlagan tarif summasini o'tkazadi va chek yuboradi.</p>
      <label>Karta raqami</label><input name="card" value="${esc(info.card)}" placeholder="8600 0000 0000 0000" inputmode="numeric">
      <label>Karta egasining ismi</label><input name="holder" value="${esc(info.holder)}" placeholder="Ism Familiya">
      <button class="primary wide">Saqlash</button><span class="mute" id="saved"></span></form>
    <h2>Cheklar</h2>
    ${list.map((p) => `<div class="panel pay">
      <a href="/api/admin/receipt/${p.id}" target="_blank" rel="noopener" class="thumb">${/\.pdf$/.test(p.file) ? 'PDF' : `<img src="/api/admin/receipt/${p.id}" alt="Chek #${p.id}" loading="lazy">`}</a>
      <div><b>${esc(p.who)}</b> ${label[p.status] || ''}<div class="mute">#${p.id}, ${new Date(p.created).toLocaleString('uz-UZ')}, <b>${planName(p.plan_days ?? 0)}</b>${p.amount ? ', ' + som(p.amount) + " so'm" : p.plan_days === -1 ? ', 🎓 TKT\'ga ro\'yxatdan o\'tgan (hamkor kabinetida tekshiring)' : p.amount === 0 ? ', 🎁 IELTS bonusi (hamkor kabinetida tekshiring)' : ''}${p.note ? ', ' + esc(p.note) : ''}</div>
        ${p.status === 'pending' && p.plan_days !== -1 && p.premium_until > Date.now() ? `<div class="mute small">Hozir Premium: ${untilText(p.premium_until)} — yangi muddat ustiga qo'shiladi</div>` : ''}
        ${p.status === 'pending' ? `<div class="paybtns"><button class="primary" data-ok="${p.id}">${p.plan_days === -1 ? 'Tasdiqlash (TKT testlarini ochish)' : `Tasdiqlash (${planName(p.plan_days ?? 0)} Premium)`}</button><button data-no="${p.id}" ${p.plan_days === -1 ? 'data-nt="1"' : ''}>Rad etish</button></div>` : ''}</div></div>`).join('') || empty('premium', "Hozircha chek yo'q", "O'quvchilar chek yuborganda shu yerda va botda ko'rinadi.")}`;
  $('#cardform').onsubmit = async (e) => { e.preventDefault(); await api('admin/settings', Object.fromEntries(new FormData(e.target))); $('#saved').textContent = ' Saqlandi'; };
  $('#planform').onsubmit = async (e) => {
    e.preventDefault(); $('#perr').textContent = ''; $('#psaved').textContent = '';
    const plans = [...new FormData(e.target)].filter(([, v]) => v.trim()).map(([k, v]) => ({ d: +k.slice(1), p: +v.replace(/\D/g, '') }));
    try { await api('admin/settings', { plans }); $('#psaved').textContent = ' Saqlandi'; refreshMe(); } catch (x) { $('#perr').textContent = x.message; }
  };
  $$('[data-ok]').forEach((b) => (b.onclick = async () => { b.disabled = true; await api(`admin/payments/${b.dataset.ok}`, { action: 'approve' }); await adminPayments(); adminStats(); }));
  $$('[data-no]').forEach((b) => (b.onclick = async () => {
    const note = prompt('Sababi (foydalanuvchiga yuboriladi):', b.dataset.nt ? "Bizning havola orqali ro'yxatdan o'tganingiz topilmadi" : "Summa yoki chek mos kelmadi");
    if (note === null) return;
    await api(`admin/payments/${b.dataset.no}`, { action: 'reject', note }); await adminPayments(); adminStats();
  }));
}
async function adminBroadcast() {
  app.innerHTML = `${adminTabs('broadcast')}<form class="panel" id="bc"><h3 style="margin-top:0">Bot orqali xabar yuborish</h3>
    <p class="mute">Xabar Telegram orqali kirgan o'quvchilarga @${esc(window.BOT || 'bot')} dan boradi.</p>
    <label>Kimga</label><select name="to"><option value="all">Hammaga</option><option value="free">Premium bo'lmaganlarga</option><option value="premium">Faqat Premium a'zolarga</option></select>
    <label>Xabar</label><textarea name="text" rows="6" required placeholder="Masalan: Yangi Reading test qo'shildi! Ishlab ko'ring 💪"></textarea>
    <label class="opt"><input type="checkbox" name="button" checked> "Platformani ochish" tugmasini qo'shish</label>
    <button class="primary wide">Yuborish</button><div class="err"></div><p class="mute" id="bcres"></p></form>
    <div class="panel"><h3 style="margin-top:0">🏆 Haftalik reyting</h3><p class="mute">Har dushanba soat 10:00 da o'tgan hafta g'oliblari kanalga avtomatik joylanadi. Buning uchun botga kanalda <b>"Post messages"</b> huquqi kerak, aks holda matn sizga yuboriladi.</p>
      <div class="cta"><button id="wkNow">Bu haftaning reytingini hozir joylash</button><button id="wkLast">O'tgan hafta g'oliblarini joylash</button></div><p class="mute" id="wkres"></p></div>`;
  const wk = (current) => async () => {
    if (!(await ask('Reyting kanalga joylansinmi?'))) return;
    try { const r = await api('admin/weekly', { current }); $('#wkres').textContent = !r.count ? "Bu davrda hali hech kim test ishlamagan." : r.ok ? `✓ Kanalga joylandi (${r.count} kishi).` : "Kanalga joylab bo'lmadi — matn sizga botda yuborildi."; }
    catch (x) { $('#wkres').textContent = x.message; }
  };
  $('#wkNow').onclick = wk(true); $('#wkLast').onclick = wk(false);
  $('#bc').onsubmit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    if (!(await ask('Xabar yuborilsinmi?'))) return;
    try { const r = await api('admin/broadcast', { ...d, button: !!d.button }); $('#bcres').textContent = `✓ ${r.sent} ta o'quvchiga yuborilmoqda.`; e.target.text.value = ''; }
    catch (x) { $('#bc .err').textContent = x.message; }
  };
}
async function adminBackup() {
  app.innerHTML = `${adminTabs('backup')}<div id="bk">${skeleton ? skeleton() : ''}</div>`;
  const mb = (n) => (n < 1e6 ? Math.max(1, Math.round(n / 1e3)) + ' KB' : (n / 1e6).toFixed(n < 1e7 ? 1 : 0) + ' MB');
  const draw = (d) => {
    const box = $('#bk'); if (!box) return; const last = d.list[0];
    box.innerHTML = `<div class="panel"><h3 style="margin-top:0">Zaxira nusxa</h3>
      <p class="mute">O'quvchilar, natijalar, to'lovlar va testlar har kuni ertalab alohida omborga ko'chiriladi. Oxirgi 14 kun va har oyning birinchi nusxasi saqlanadi.</p>
      <p>${last ? `Oxirgi nusxa: <b>${new Date(last.at).toLocaleString('uz-UZ')}</b>` : '<b>Hali nusxa olinmagan.</b>'}<br>Audio, test fayllari va cheklar: <b>${d.total} tadan ${d.files} tasi</b> ko'chirilgan${d.files < d.total ? ", qolgani o'zi davom etadi" : ''} (${mb(d.bytes)})</p>
      <div class="cta"><button class="primary" id="bknow">Hozir nusxa olish</button></div><div class="err" id="bkerr"></div><p class="mute" id="bkres"></p></div>
      ${d.list.map((x) => `<div class="panel" style="display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;justify-content:space-between"><div><b>${esc(x.name.length > 10 ? x.name.slice(0, 10) + ', qaytarishdan oldingi holat' : x.name)}</b><div class="mute small">${x.users ?? 0} o'quvchi, ${x.attempts ?? 0} natija, ${x.payments ?? 0} chek, ${mb(x.size)}</div></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn" href="/api/admin/backup/file?name=${encodeURIComponent(x.name)}" download>Yuklab olish</a><button data-back="${esc(x.name)}">Shu holatga qaytarish</button></div></div>`).join('')}
      <p class="mute small">Yuklab olingan faylda o'quvchilarning shaxsiy ma'lumotlari bor, uni hech kimga yubormang.</p>`;
    const go = async (b, fn) => { $$('#bk button').forEach((x) => (x.disabled = true)); b.textContent = 'Kuting…'; try { await fn(); } catch (x) { draw(d); if ($('#bkerr')) $('#bkerr').textContent = x.message; } };
    $('#bknow').onclick = (e) => go(e.target, async () => { draw(await api('admin/backup', {})); $('#bkres').textContent = '✓ Nusxa olindi va tekshirildi.'; });
    $$('[data-back]').forEach((b) => (b.onclick = () => {
      const w = prompt(`Sayt ${b.dataset.back.slice(0, 10)} kungi holatga qaytadi. Undan keyingi natijalar, yangi o'quvchilar va to'lovlar yo'qoladi (hozirgi holat ham alohida nusxa qilib qo'yiladi).\n\nRozi bo'lsangiz, QAYTARISH deb yozing:`);
      if (w === null) return;
      go(b, async () => { const r = await api('admin/backup/restore', { name: b.dataset.back, confirm: w.trim() }); draw(await api('admin/backup')); $('#bkres').textContent = `✓ Qaytarildi: ${r.users} o'quvchi, ${r.attempts} natija${r.files ? `, ${r.files} fayl` : ''}.`; adminStats(); });
    }));
  };
  try { draw(await api('admin/backup')); } catch (x) { $('#bk').innerHTML = `<div class="err">${esc(x.message)}</div>`; }
}
async function adminStats() {
  try {
    const s = await api('admin/stats');
    const box = $('#astats');
    if (box) box.innerHTML = [[s.pending, "tekshirilmagan chek"], [s.users, "o'quvchi"], [s.premium, 'premium a\'zo'], [s.expiring, '7 kunda tugaydi'], [s.newUsers, "bugun ro'yxatdan o'tdi"]].map(([v, t]) => `<div><b>${v}</b><span>${t}</span></div>`).join('');
  } catch {}
}
async function admin() {
  if (!me?.admin) return signin();
  const tests = await api('tests');
  const select = (name, items) => `<select name="${name}">${items.map((x) => `<option>${x}</option>`).join('')}</select>`;
  app.innerHTML = `${adminTabs('tests')}<h2>Yangi test qo'shish</h2>
  <form class="panel">
    <label>Test nomi</label><input name="title" required placeholder="Writing Test 1">
    <label>Task 1 matni</label><textarea name="task1" rows="4"></textarea>
    <label>Task 1 turi</label>${select('task1_type', ['Line graph', 'Bar chart', 'Pie chart', 'Table', 'Process', 'Map', 'Mixed'])}
    <label>Task 1 rasmi (PNG, JPG, WEBP, 4 MB gacha)</label><input type="file" name="file" accept="image/png,image/jpeg,image/webp">
    <label>Task 2 matni</label><textarea name="task2" rows="4"></textarea>
    <label>Task 2 turi</label>${select('task2_type', ['Opinion', 'Discussion', 'Advantages–disadvantages', 'Problem–solution', 'Two-part question'])}
    <label><input type="checkbox" name="real_exam" style="width:auto"> Real Exam savoli</label>
    <label><input type="checkbox" name="premium" style="width:auto"> Faqat Premium uchun</label>
    <button class="primary">Qo'shish</button><div class="err"></div>
  </form>
  <h2>Testlar (${tests.length})</h2>
  ${tests.map((t) => `<div class="panel row"><span>${esc(t.title)}</span><button data-del="${t.id}">O'chirish</button></div>`).join('')}`;
  $('form').onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target, data = Object.fromEntries(new FormData(f));
    const file = f.file.files[0];
    delete data.file;
    try {
      if (file) data.image = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(file); });
      await api('admin/tests', data); await admin();
    } catch (x) { $('.err').textContent = x.message; }
  };
  $$('[data-del]').forEach((b) => (b.onclick = async () => {
    if ((await ask("Test o'chirilsinmi?"))) { await api(`admin/tests/${b.dataset.del}/delete`, {}); await admin(); }
  }));
}
async function adminResults() {
  const list = await api('testimonials');
  const bandIn = (k) => `<label class="bi"><span>${BK[k]}</span><input name="${k}0" inputmode="decimal" placeholder="oldin"><em>›</em><input name="${k}1" inputmode="decimal" placeholder="keyin"></label>`;
  app.innerHTML = `${adminTabs('results')}
    <p class="mute">Bu yerda qo'shilganlar kirish sahifasidagi "O'quvchilarimiz natijalari" va "O'quvchilar fikri" bo'limlarida aylanib ko'rinadi. Sertifikat rasmini qo'yishdan oldin o'quvchidan ruxsat oling va <b>tug'ilgan sana, pasport, candidate number</b> kabi shaxsiy ma'lumotlarni yopib (qirqib) qo'ying.</p>
    <div class="ares">
      <form class="panel" id="resForm"><h3 style="margin-top:0">${ic('trophy', 18)} Natija qo'shish</h3>
        <label>Ism familiya</label><input name="name" required maxlength="80">
        <label>Umumiy band (Overall)</label><input name="overall" required inputmode="decimal" placeholder="7.5">
        <label>Bo'limlar (ixtiyoriy, "oldin" bo'sh qolsa faqat natija chiqadi)</label><div class="bands-in">${['L', 'R', 'W', 'S'].map(bandIn).join('')}</div>
        <label>Fikri (ixtiyoriy)</label><textarea name="quote" rows="3" maxlength="1200"></textarea>
        <label>Sertifikat rasmi (JPG/PNG, ixtiyoriy)</label><input type="file" name="img" accept="image/jpeg,image/png,image/webp">
        <button class="primary">Qo'shish</button><div class="err"></div></form>
      <form class="panel" id="revForm"><h3 style="margin-top:0">${ic('send', 18)} Fikr qo'shish</h3>
        <label>Ism</label><input name="name" required maxlength="80">
        <label>Fikr matni</label><textarea name="quote" rows="6" required maxlength="1200"></textarea>
        <button class="primary">Qo'shish</button><div class="err"></div></form>
    </div>
    <h2 class="sec">Qo'shilganlar (${list.length})</h2>
    <div class="ares-list">${list.map((t) => `<div class="panel row">${t.image ? `<img class="athumb" src="/uploads/${esc(t.image)}" alt="">` : `<span class="av">${esc(initials(t.name))}</span>`}
      <span class="grow"><b>${esc(t.name)}</b> ${t.kind === 'result' ? `<span class="badge gold">Band ${fmtB(t.overall)}</span>` : '<span class="badge">Fikr</span>'}<br><span class="mute small">${esc((t.quote || '').slice(0, 110))}</span></span>
      ${t.kind === 'result' ? `<label class="btn timg">${t.image ? 'Rasmni almashtirish' : 'Rasm qo\'yish'}<input type="file" accept="image/jpeg,image/png,image/webp" data-timg="${t.id}" hidden></label>` : ''}<button data-tdel="${t.id}">O'chirish</button></div>`).join('') || '<p class="mute">Hali hech narsa qo\'shilmagan.</p>'}</div>`;
  const fail = (f, m) => { f.querySelector('.err').textContent = m; };
  $('#resForm').onsubmit = async (e) => {
    e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f)), btn = f.querySelector('button'); fail(f, ''); btn.disabled = true;
    try {
      let image = null; const file = f.img.files[0];
      if (file) { const r = await fetch('/api/admin/timg', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: file }); const j = await r.json(); if (!r.ok) throw new Error(j.error); image = j.file; }
      const n = (v) => String(v || '').replace(',', '.').trim();
      await api('admin/testimonials', { kind: 'result', name: d.name, overall: n(d.overall), quote: d.quote, image, bands: Object.fromEntries(['L', 'R', 'W', 'S'].map((k) => [k, [n(d[k + '0']), n(d[k + '1'])]])) });
      adminResults();
    } catch (x) { fail(f, x.message); btn.disabled = false; }
  };
  $('#revForm').onsubmit = async (e) => {
    e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f)); fail(f, '');
    try { await api('admin/testimonials', { kind: 'review', name: d.name, quote: d.quote }); adminResults(); } catch (x) { fail(f, x.message); }
  };
  $$('[data-timg]').forEach((inp) => (inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return; inp.closest('label').firstChild.textContent = 'Yuklanmoqda…';
    try { const r = await fetch('/api/admin/timg', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: f }); const j = await r.json(); if (!r.ok) throw new Error(j.error);
      await api(`admin/testimonials/${inp.dataset.timg}/image`, { image: j.file }); adminResults(); } catch (x) { alert(x.message); adminResults(); }
  }));
  $$('[data-tdel]').forEach((b) => (b.onclick = async () => { if (await ask("O'chirilsinmi?")) { await api(`admin/testimonials/${b.dataset.tdel}/delete`, {}); adminResults(); } }));
}
async function adminMaterials() {
  const all = await api('materials');
  app.innerHTML = `${adminTabs('materials')}
  <div class="panel"><label>Bo'lim</label><select id="section">${[...SECTIONS, ['free-articles', '', 'Articles (ochiq)'], ['podcasts', '', 'Podcast (ochiq)'], ['lessons', '', 'Lessons (premium)'], ['idp', '', "IDP / imtihon sanalari (ochiq)"]].map(([k, , n]) => `<option value="${k}">${n}</option>`).join('')}</select>
    <label>Fayllar (bir nechtasini birga tanlash mumkin: PDF, HTML, MP3, MP4, rasm, DOCX, ZIP; har biri 95 MB gacha)</label><input type="file" id="files" multiple>
    <button class="primary wide" id="upload">Fayllarni yuklash</button><div class="mute" id="state"></div></div>
  <form class="panel"><label>Yoki matnli post: sarlavha</label><input name="title" required><label>Matn</label><textarea name="body" rows="6" required></textarea>
    <button class="primary wide">Postni qo'shish (yuqorida tanlangan bo'limga)</button></form>
  <div class="err"></div>
  ${[...new Set(all.map((m) => m.section))].map((k) => { const l = all.filter((m) => m.section === k); return `<details class="panel"${k === store.get('admin:section') ? ' open' : ''}><summary><b>${esc(SECTIONS.find((s) => s[0] === k)?.[2] || k)}</b> <span class="mute">${l.length} ta</span></summary>${l.map((m) => `<div class="row" style="padding:8px 0"><span>${esc(m.title)}</span><button data-del="${m.id}">O'chirish</button></div>`).join('')}</details>`; }).join('')}`;
  const sel = $('#section');
  sel.value = store.get('admin:section') || SECTIONS[0][0];
  sel.onchange = () => store.set('admin:section', sel.value);
  $('#upload').onclick = async (e) => {
    const files = [...$('#files').files];
    if (!files.length) return;
    e.target.disabled = true;
    const errors = []; let add = 0, upd = 0;
    for (const [i, f] of files.entries()) {
      $('#state').textContent = `Yuklanmoqda ${i + 1}/${files.length}: ${f.name}`;
      try {
        const r = await fetch(`/api/admin/upload?section=${sel.value}&name=${encodeURIComponent(f.name)}`, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: f });
        const j = await r.json(); if (!r.ok) errors.push(f.name + ': ' + j.error); else if (j.updated) upd++; else add++;
      } catch { errors.push(f.name + ': yuklanmadi'); }
    }
    await adminMaterials();
    $('#state').textContent = `${add} ta fayl qo'shildi${upd ? `, ${upd} tasi yangilandi` : ''}${errors.length ? `, ${errors.length} tasi yuklanmadi` : ''}.`;
    $('.err').textContent = errors.join('; ');
  };
  $('form').onsubmit = async (e) => {
    e.preventDefault();
    try { await api('admin/posts', { section: sel.value, ...Object.fromEntries(new FormData(e.target)) }); await adminMaterials(); }
    catch (x) { $('.err').textContent = x.message; }
  };
  $$('[data-del]').forEach((b) => (b.onclick = async () => {
    if ((await ask("O'chirilsinmi?"))) { await api(`admin/materials/${b.dataset.del}/delete`, {}); await adminMaterials(); }
  }));
}
async function adminUsers() {
  const users = await api('admin/users'), now = Date.now();
  const st = (u) => u.premium_until > 4e12 ? 'forever' : u.premium_until > now ? (u.premium_until - now < 7 * 864e5 ? 'soon' : 'active') : u.premium_until > 0 ? 'expired' : 'free';
  const F = [['all', 'Hammasi'], ['prem', 'Premium'], ['soon', '7 kunda tugaydi'], ['expired', 'Muddati tugagan'], ['free', 'Bepul']];
  const match = { all: () => true, prem: (u) => ['forever', 'active', 'soon'].includes(st(u)), soon: (u) => st(u) === 'soon', expired: (u) => st(u) === 'expired', free: (u) => st(u) === 'free' };
  const cnt = Object.fromEntries(F.map(([k]) => [k, users.filter(match[k]).length]));
  const total = users.reduce((a, u) => a + u.paid, 0);
  app.innerHTML = `${adminTabs('users')}
    <div class="ufilters"><input id="find" placeholder="Ism yoki login bo'yicha qidirish">
      <div class="tabs">${F.map(([k, n]) => `<button data-f="${k}" class="${ufilter === k ? 'on' : ''}">${n} <small>${cnt[k]}</small></button>`).join('')}</div></div>
    <p class="mute small">Jami tasdiqlangan to'lovlar: <b>${som(total)} so'm</b></p><div id="list"></div>`;
  const tag = (u) => ({ forever: '<span class="badge gold">Doimiy</span>', active: `<span class="badge free">Premium, ${daysLeft(u.premium_until)} kun</span>`, soon: `<span class="badge warn">${daysLeft(u.premium_until)} kun qoldi</span>`, expired: '<span class="badge bad">Tugagan</span>', free: '<span class="badge">Bepul</span>' })[st(u)];
  const ago = (t) => { if (!t) return '—'; const d = Math.floor((now - t) / 864e5); return d < 1 ? 'bugun' : d === 1 ? 'kecha' : `${d} kun oldin`; };
  const draw = () => {
    const text = $('#find').value.toLowerCase().replace(/^@/, '');
    const list = users.filter(match[ufilter]).filter((u) => (u.username + ' ' + u.login).toLowerCase().includes(text));
    $('#list').innerHTML = list.slice(0, 300).map((u) => `<div class="panel urow" data-u="${u.id}">
      <div class="uhead"><span><b>${esc(u.username)}</b> ${tag(u)}<br><span class="mute small">Premium: ${u.premium_until > 0 ? untilText(u.premium_until) : 'yo\'q'}, Ro'yxatdan: ${new Date(u.created).toLocaleDateString('uz-UZ')}, Oxirgi kirish: ${ago(u.last_seen)}</span></span>
        <span class="ustats"><span><b>${u.tests}</b> test</span><span><b>${fmtT(u.sec)}</b></span><span><b>${som(u.paid)}</b> so'm</span></span>
        <button class="link" data-open="${u.id}">Batafsil</button></div>
      <div class="ubody" hidden></div></div>`).join('') + (list.length > 300 ? `<p class="mute">Yana ${list.length - 300} ta — qidiruvdan foydalaning.</p>` : '') || '<p class="mute">Foydalanuvchi topilmadi.</p>';
    $$('[data-open]').forEach((b) => (b.onclick = () => openUser(b.closest('.urow'))));
  };
  async function openUser(row) {
    const body = row.querySelector('.ubody');
    if (!body.hidden) { body.hidden = true; return; }
    body.hidden = false; body.innerHTML = '<p class="mute">Yuklanmoqda…</p>';
    const d = await api('admin/users/' + row.dataset.u);
    const ps = { pending: 'kutilmoqda', approved: 'tasdiqlangan', rejected: 'rad etilgan' };
    body.innerHTML = `<div class="ugrid">
      <div><h4>Premium boshqaruvi</h4>
        <p class="mute small">Hozir: ${d.premium_until > now ? untilText(d.premium_until) : 'Premium yo\'q'}${d.premium_until > now && d.premium_until < 4e12 ? ` (${daysLeft(d.premium_until)} kun)` : ''}</p>
        <div class="ubtns">${[[30, '+1 oy'], [90, '+3 oy'], [180, '+6 oy'], [365, '+1 yil'], [-1, 'Doimiy']].map(([v, n]) => `<button data-days="${v}">${n}</button>`).join('')}<button data-days="0" class="dangerb">Bekor qilish</button></div>
        <div class="udate"><input type="date" value="${d.premium_until > now && d.premium_until < 4e12 ? new Date(d.premium_until + 5 * 36e5).toISOString().slice(0, 10) : ''}"><button data-setdate>Sanani belgilash</button></div>
        <label class="small"><input type="checkbox" data-notify checked> O'quvchiga botda xabar yuborilsin</label>
        <h4>TKT testlari</h4><p class="mute small">${d.tkt_open ? `Hammasi ochilgan, ${new Date(d.tkt_open).toLocaleDateString('uz-UZ')}` : "Faqat boshidagi testlar ochiq. TKT'ga siz orqali ro'yxatdan o'tgan bo'lsa, oching."}</p><button data-tkt="${d.tkt_open ? 0 : 1}" class="${d.tkt_open ? 'dangerb' : ''}">${d.tkt_open ? 'Yopish' : 'Hamma TKT testini ochish'}</button></div>
      <div><h4>To'lovlar</h4>${d.payments.map((p) => `<div class="small">#${p.id}, ${new Date(p.created).toLocaleDateString('uz-UZ')}, ${planName(p.plan_days ?? 0)}${p.amount ? ', ' + som(p.amount) + " so'm" : ''}, <b>${ps[p.status] || p.status}</b></div>`).join('') || '<p class="mute small">To\'lov yo\'q</p>'}
        <h4>Faollik</h4><div class="small">Bugun ${fmtT(d.time.today)}, bu hafta ${fmtT(d.time.week)}, jami ${fmtT(d.time.total)}${d.goal ? `, Maqsad: band ${d.goal}` : ''}${d.exam_date ? `, Imtihon: ${d.exam_date}` : ''}</div>
        ${d.attempts.map((a) => `<div class="small mute">${esc(a.title || 'Test')}, ${a.band != null ? 'band ' + a.band : a.status}, ${new Date(a.created).toLocaleDateString('uz-UZ')}</div>`).join('')}</div></div>`;
    const go = async (payload, msg) => {
      if (msg && !(await ask(msg))) return;
      await api(`admin/users/${row.dataset.u}/premium`, { ...payload, notify: body.querySelector('[data-notify]').checked });
      const keep = row.dataset.u; await adminUsers(); adminStats();
      const r = document.querySelector(`.urow[data-u="${keep}"]`); if (r) openUser(r);
    };
    body.querySelectorAll('[data-days]').forEach((b) => (b.onclick = () => go({ days: +b.dataset.days }, b.dataset.days === '0' ? 'Premium bekor qilinsinmi? Materiallar darhol yopiladi.' : null)));
    body.querySelector('[data-tkt]').onclick = async (e) => { const on = e.target.dataset.tkt === '1'; if (!on && !(await ask('TKT testlari yopilsinmi?'))) return; await api(`admin/users/${row.dataset.u}/tkt`, { on }); body.hidden = true; openUser(row); };
    body.querySelector('[data-setdate]').onclick = () => { const v = body.querySelector('[type=date]').value; if (v) go({ until: v }); };
  }
  $('#find').oninput = draw;
  $$('[data-f]').forEach((b) => (b.onclick = () => { ufilter = b.dataset.f; $$('[data-f]').forEach((x) => x.classList.toggle('on', x === b)); draw(); }));
  draw();
}
async function adminQuizzes() {
  const list = await api('quizzes');
  const fr = (await api('pay-info')).free, cnt = (f) => list.filter(f).length;
  app.innerHTML = `${adminTabs('quizzes')}<form class="panel" id="freeForm"><h3 style="margin-top:0">Bepul testlar soni</h3><p class="mute">Boshidagi shuncha test bepul, qolgani qulflanib, Premium bilan ochiladi. TKT testlari Premium bilan emas, TKT'ga biz orqali ro'yxatdan o'tganlarga ochiladi. Hozir bepul: ${cnt((t) => t.skill === 'reading' && t.parts.length < 3 && !t.premium)} passage, ${cnt((t) => t.skill === 'listening' && !t.premium)} Listening.</p>
      <div class="planset">${[['reading', 'Reading passage'], ['listening', 'Listening test'], ['mock', 'Mock exam'], ['tkt', 'TKT, har modulda']].map(([k, n]) => `<label><span>${n}</span><input name="${k}" type="number" min="0" max="1000" required value="${fr[k]}"></label>`).join('')}</div><button class="primary wide">Saqlash</button><div class="err"></div></form><div id="hup"></div><h2>Reading / Listening / Speaking / TKT testi</h2>
    <div class="panel"><b>Tayyor TKT testlari fayli</b><p class="mute small">topexams-tkt.json faylini tanlang. Qayta yuklansa, testlar yangilanadi, o'quvchilarning natijasi saqlanadi.</p><input type="file" id="tkfile" accept=".json,application/json"><p class="mute" id="tkres" role="status"></p></div>
    <form class="panel" id="quizForm"><label>Tur</label><select name="skill"><option value="reading">Reading</option><option value="listening">Listening</option><option value="speaking">Speaking</option><option value="tkt">TKT exam</option></select>
      <label>Nomi</label><input name="title" required>
      <label>Listening audio (MP3/M4A/OGG, bir nechta bo'lishi mumkin)</label><input type="file" name="audio" multiple accept=".mp3,.m4a,.ogg">
      <label>Test matni. Speaking uchun: '=== Part 1' dan keyin har qatorga bitta savol.</label><textarea name="source" rows="14" required placeholder="${esc(EXAMPLE)}"></textarea>
      <label><input type="checkbox" name="real_exam" style="width:auto"> Real Exam</label><label><input type="checkbox" name="premium" style="width:auto"> Faqat Premium</label>
      <button class="primary">Qo'shish</button><div class="err"></div></form>
    ${list.map((t) => `<div class="panel row"><span>${esc(t.title)} <span class="mute">${esc(t.skill)}, ${t.count} savol</span></span><button data-del="${t.id}">O'chirish</button></div>`).join('')}
    <div id="mockAdmin"></div>
    <h2>Akademik so'z to'plami</h2><form class="panel" id="setForm"><input name="title" placeholder="To'plam nomi" required><label>Har qatorda: word - tarjima</label><textarea name="source" rows="6" required></textarea><button class="primary wide">Qo'shish</button></form>`;
  htmlUploader($('#hup'));
  $('#freeForm').onsubmit = async (e) => { e.preventDefault(); try { await api('admin/settings', { free: Object.fromEntries(new FormData(e.target)) }); adminQuizzes(); } catch (x) { $('#freeForm .err').textContent = x.message; } };
  $('#tkfile').onchange = async (e) => { const f = e.target.files[0], out = $('#tkres'); if (!f) return; try { const j = JSON.parse(await f.text()); if (j.topexams !== 'tkt') throw new Error('Bu TKT testlari fayli emas'); let a = 0, u = 0;
    for (let i = 0; i < j.quizzes.length; i += 12) { out.textContent = `Yuklanmoqda: ${i} / ${j.quizzes.length}`; const r = await api('admin/tkt/import', { topexams: 'tkt', quizzes: j.quizzes.slice(i, i + 12), last: i + 12 >= j.quizzes.length }); a += r.added; u += r.updated; }
    await adminQuizzes(); $('#tkres').textContent = `✓ ${a} ta test qo'shildi, ${u} tasi yangilandi.`; } catch (x) { out.textContent = x instanceof SyntaxError ? "Faylni o'qib bo'lmadi" : x.message; } };
  $('#quizForm').onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target, data = Object.fromEntries(new FormData(f)), button = e.submitter;
    button.disabled = true;
    try {
      const audio = [];
      for (const file of data.skill === 'listening' ? [...f.audio.files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })) : []) {
        const r = await fetch('/api/admin/audio?name=' + encodeURIComponent(file.name), { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: file });
        const j = await r.json(); if (!r.ok) throw new Error(j.error); audio.push(j.file);
      }
      await api('admin/quizzes', { ...data, audio }); await adminQuizzes();
    } catch (x) { $('#quizForm .err').textContent = x.message; button.disabled = false; }
  };
  adminMocks($('#mockAdmin'));
  $('#setForm').onsubmit = async (e) => { e.preventDefault(); await api('admin/sets', Object.fromEntries(new FormData(e.target))); e.target.reset(); alert("To'plam qo'shildi"); };
  $$('[data-del]').forEach((b) => (b.onclick = async () => { if ((await ask("O'chirilsinmi?"))) { await api(`admin/quizzes/${b.dataset.del}/delete`, {}); await adminQuizzes(); } }));
}
async function adminDates() {
  const [{ dates }, tk] = await Promise.all([api('dates'), api('admin/tkt-dates')]);
  app.innerHTML = `${adminTabs('dates')}<h2>TKT sanalari</h2><form class="panel" id="tkdf"><label>Har qatorda: imtihon sanasi | ro'yxatdan o'tishning oxirgi kuni | shaharlar</label>
      <textarea name="source" rows="6" placeholder="2027-03-07 | 2027-02-07 16:00 | Toshkent, Samarqand, Qarshi">${esc(tk.source)}</textarea><p class="mute small">TKT bosh sahifasi va ro'yxatdan o'tish sahifasida chiqadi. Muddati o'tgani o'zi yo'qoladi.</p><button class="primary wide">Saqlash</button><span class="mute" id="tkds"></span><div class="err"></div></form>
    <h2>IELTS sanalarini kiritish</h2>
    <form class="panel" id="ieldf"><label>Tashkilot</label><select name="provider"><option value="idp">IDP IELTS</option><option value="bc">British Council</option></select>
      <label>Shahar</label><select name="city">${CITIES.map((c) => `<option>${c}</option>`).join('')}</select>
      <label>Har qatorda bitta sana. Vaqtlarni yozmasangiz, uchalasi ham bo'sh deb olinadi.</label>
      <textarea name="source" rows="7" required placeholder="2026-12-16 morning afternoon evening&#10;2026-12-17 morning&#10;2026-12-18"></textarea>
      <button class="primary wide">Saqlash</button><div class="err"></div></form>
    <h2>Kiritilgan sanalar (${dates.length})</h2>
    ${dates.map((d) => `<div class="panel row"><span><b>${esc(d.day)}</b>, ${esc(d.city)}, ${d.provider === 'idp' ? 'IDP' : 'British Council'}<br><span class="mute">${d.slots.split(',').map((x) => SLOT_NAME[x]).join(', ')}</span></span><button data-del="${d.id}">O'chirish</button></div>`).join('')}`;
  const sel = $('[name=city]');
  sel.value = store.get('admin:city') || 'Tashkent';
  sel.onchange = () => store.set('admin:city', sel.value);
  $('#tkdf').onsubmit = async (e) => { e.preventDefault(); const er = e.target.querySelector('.err'); er.textContent = ''; $('#tkds').textContent = ''; try { const r = await api('admin/tkt-dates', { source: e.target.source.value }); $('#tkds').textContent = ` Saqlandi: ${r.n} ta sana`; } catch (x) { er.textContent = x.message; } };
  $('#ieldf').onsubmit = async (e) => {
    e.preventDefault();
    try { await api('admin/dates', Object.fromEntries(new FormData(e.target))); await adminDates(); }
    catch (x) { $('#ieldf .err').textContent = x.message; }
  };
  $$('[data-del]').forEach((b) => (b.onclick = async () => { await api(`admin/dates/${b.dataset.del}/delete`, {}); await adminDates(); }));
}
async function adminMocks(box) {
  if (!box) return;
  const [{ sets }, quizzes, tests] = await Promise.all([api('mocks'), api('quizzes'), api('tests')]);
  const opt = (arr) => `<option value="">— yo'q —</option>` + arr.map((t) => `<option value="${t.id}">${esc(t.title)}</option>`).join('');
  box.innerHTML = `<h2>Mock exam to'plamlari</h2>
    <form class="panel" id="mockForm"><label>Nomi</label><input name="title" required placeholder="Masalan: Mock Test 1 — Dekabr">
      <div class="grid3"><div><label>Listening</label><select name="listening">${opt(quizzes.filter((t) => t.skill === 'listening'))}</select></div>
      <div><label>Reading</label><select name="reading">${opt(quizzes.filter((t) => t.skill === 'reading'))}</select></div>
      <div><label>Writing (Task 1 + Task 2)</label><select name="writing">${opt(tests.filter((t) => t.task1 && t.task2))}</select></div></div>
      <label><input type="checkbox" name="premium" style="width:auto"> Faqat Premium</label>
      <p class="mute small">Kamida 2 ta bo'lim tanlang. Testning o'zi Premium bo'lsa, mock ham avtomatik Premium bo'ladi.</p>
      <button class="primary">Mock qo'shish</button><div class="err"></div></form>
    ${sets.map((m) => `<div class="panel row"><span>${esc(m.title)} <span class="mute">${m.skills.map((s) => SKILL_UZ[s]).join(' + ')}${m.premium ? ', Premium' : ''}</span></span><button data-mdel="${m.id}">O'chirish</button></div>`).join('')}`;
  $('#mockForm').onsubmit = async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    try { await api('admin/mocks', { ...d, premium: !!d.premium }); adminMocks(box); }
    catch (x) { $('#mockForm .err').textContent = x.message; }
  };
  $$('[data-mdel]').forEach((b) => (b.onclick = async () => { if ((await ask("Mock o'chirilsinmi? O'quvchilarning natijalari saqlanib qoladi."))) { await api(`admin/mocks/${b.dataset.mdel}/delete`, {}); adminMocks(box); } }));
}
async function adminColloc(box) {
  if (!box) return;
  const d = await api('admin/colloc');
  const done = d.rows.filter((r) => r.done).length, meta = new Map(d.topics.map((t) => [t.name, t])), by = new Map();
  for (const r of [...d.rows].reverse()) { const t = r.topic || 'Umumiy'; if (!by.has(t)) by.set(t, []); by.get(t).push(r); }
  box.innerHTML = `<h2>Collocations trener</h2>
    <form class="panel" id="cform"><p class="mute small" style="margin-top:0">Har bir qatorda: <b>ibora — tarjima</b>. Mavzuni <b># Mavzu nomi</b> qatori bilan ajrating. Takroriy iboralar o'tkazib yuboriladi.</p>
      <textarea name="text" rows="8" placeholder="# Environment&#10;tackle climate change — iqlim o'zgarishiga qarshi kurashmoq&#10;renewable energy sources — qayta tiklanadigan energiya manbalari"></textarea>
      <button class="primary">Qo'shish</button> <span class="mute small" id="cres"></span></form>
    <div class="panel"><b>Tayyor lug'at fayli</b><p class="mute small">Mavzular, tarjimalar, misollar va hikoyalar bitta faylda. Qayta yuklansa, matnlar yangilanadi, o'quvchilarning natijasi saqlanadi.</p><input type="file" id="cfile" accept=".json,application/json"><p class="mute" id="cfres" role="status"></p></div>
    <h2>Mavzular</h2>
    ${by.size ? `<p class="mute">${by.size} ta mavzu, ${d.rows.length} ta ibora. Mavzuni bossangiz, ichidagi iboralar ochiladi.</p>` : '<p class="mute">Hali mavzu yo\'q. Yuqoridan fayl yoki matn bilan qo\'shing.</p>'}
    ${d.enriching ? '<p class="mute small">AI hozir misollar yozmoqda…</p>' : done < d.rows.length ? `<p class="mute small">${d.rows.length - done} ta iborada misol yo'q. ${d.ai ? '<button class="link" id="cenrich">AI misollarni yozsin</button>' : ''}</p>` : ''}
    ${[...by].map(([name, rows]) => { const m = meta.get(name) || {}; return `<details class="panel ca" data-ca="${esc(name)}"><summary><span><b>${esc(name)}</b>${m.uz ? ` <em>${esc(m.uz)}</em>` : ''}<small>${rows.length} ta ibora</small></span>
        <button type="button" class="ca-f${m.free ? ' on' : ''}" data-free="${esc(name)}" aria-pressed="${!!m.free}">${m.free ? 'Bepul' : 'Premium'}</button><button type="button" class="ca-d" data-tdel="${esc(name)}">O'chirish</button></summary><div class="ca-l"></div></details>`; }).join('')}`;
  $('#cform').onsubmit = async (e) => {
    e.preventDefault();
    const r = await api('admin/colloc', { text: e.target.text.value });
    $('#cres').textContent = `✓ ${r.added} ta qo'shildi${r.skipped ? `, ${r.skipped} ta o'tkazildi` : ''}${r.ai ? '. AI misollarni tayyorlamoqda…' : ''}`;
    setTimeout(() => adminColloc(box), 1500);
  };
  $('#cfile').onchange = async (e) => { const f = e.target.files[0], out = $('#cfres'); if (!f) return; out.textContent = 'Yuklanmoqda…'; try { const r = await api('admin/colloc/import', JSON.parse(await f.text())); await adminColloc(box); $('#cfres').textContent = `✓ ${r.topics} ta mavzu: ${r.added} ta ibora qo'shildi, ${r.updated} tasi yangilandi.`; } catch (x) { out.textContent = x instanceof SyntaxError ? "Bu lug'at fayli emas" : x.message; } };
  if ($('#cenrich')) $('#cenrich').onclick = async () => { await api('admin/colloc/enrich', {}); adminColloc(box); };
  $$('.ca').forEach((el) => (el.ontoggle = () => { // iboralar faqat ochilganda chiziladi
    const l = el.querySelector('.ca-l'); if (!el.open || l.childElementCount) return;
    l.innerHTML = by.get(el.dataset.ca).map((r) => `<div><b>${esc(r.phrase)}</b><span class="mute">${esc(r.uz || '')}</span><button type="button" class="link" data-cdel="${r.id}">O'chirish</button></div>`).join('');
    l.querySelectorAll('[data-cdel]').forEach((b) => (b.onclick = async () => { if (await ask("Ibora o'chirilsinmi?")) { await api(`admin/colloc/${b.dataset.cdel}/delete`, {}); b.parentElement.remove(); } }));
  }));
  $$('[data-free]').forEach((b) => (b.onclick = async (e) => { e.preventDefault(); const free = !b.classList.contains('on'); b.disabled = true; try { await api('admin/colloc/topic', { name: b.dataset.free, free }); b.classList.toggle('on', free); b.setAttribute('aria-pressed', free); b.textContent = free ? 'Bepul' : 'Premium'; } catch (x) { ask(x.message, 'Yaxshi', 'Yopish'); } b.disabled = false; }));
  $$('[data-tdel]').forEach((b) => (b.onclick = async (e) => { e.preventDefault(); const t = b.dataset.tdel; if (!(await ask(`"${t}" mavzusi ${by.get(t).length} ta iborasi bilan o'chirilsinmi? O'quvchilarning shu mavzudagi yulduzlari ham o'chadi.`, "O'chirish", 'Bekor qilish', true))) return; await api('admin/colloc/topic/delete', { name: t }); adminColloc(box); }));
}
// ---------- admin: bir nechta HTML faylni birdan yuklash
const HT = '<script src="/ht.js"></scr' + 'ipt>';
const htWrap = (h) => { h = /<head[^>]*>/i.test(h) ? h.replace(/<head[^>]*>/i, (m) => m + HT) : HT + h; const i = h.toLowerCase().lastIndexOf('</body>'); return i < 0 ? h + HT : h.slice(0, i) + HT + h.slice(i); };
async function htmlImport(file, note) {
  let s = await file.text();
  if (s.length < 500) throw new Error("Fayl bo'sh");
  const up = async (bytes, url) => { const r = await fetch('/api/admin/' + url, { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: bytes }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'Yuklanmadi'); return j.file; };
  // 1. ichidagi audio (base64) alohida faylga chiqariladi
  const auds = []; let out = '', from = 0;
  const take = (start, end) => { const b = atob(s.slice(start, end)), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); auds.push(u); return `@@AUD${auds.length - 1}@@`; };
  const endOf = (i) => { const re = /[^A-Za-z0-9+/=]/g; re.lastIndex = i; const m = re.exec(s); return m ? m.index : s.length; };
  s = s.replace(/'data:audio\/[\w-]+;base64,'\s*\+\s*AUDIO_B64/, 'AUDIO_B64'); // ba'zi shablonda audio alohida o'zgaruvchida
  const re = /data:audio\/[\w.+-]+;base64,|AUDIO_B64\s*=\s*['"]/g; let m;
  while ((m = re.exec(s))) { const a = m.index + m[0].length, b = endOf(a); if (b - a < 1000) continue; out += s.slice(from, m[0].startsWith('data') ? m.index : a) + take(a, b); from = b; re.lastIndex = b; }
  s = out + s.slice(from);
  // 2. ko'prik ulanadi (to'rt bo'lakli testda har bo'lakka ham)
  s = s.replace(/(<script id="parts-data" type="application\/json">)([\s\S]*?)(<\/script>)/, (_, a, j, z) => a + JSON.stringify(JSON.parse(j).map((p) => ({ ...p, html: htWrap(p.html) }))).replace(/<\//g, '<\\/') + z);
  s = htWrap(s);
  // 3. savollar va javob kaliti testning o'zidan o'qiladi
  const meta = await new Promise((ok, no) => {
    const f = document.createElement('iframe'); f.sandbox = 'allow-scripts'; f.style.cssText = 'position:fixed;left:-3000px;width:1200px;height:800px';
    const end = (fn, v) => { clearTimeout(T); removeEventListener('message', h); f.remove(); fn(v); }, T = setTimeout(() => end(no, new Error("Test o'qilmadi (vaqt tugadi)")), 60000);
    const h = (e) => { if (e.source !== f.contentWindow || !e.data?.tx) return; if (e.data.t === 'ready') e.data.ok ? setTimeout(() => f.contentWindow?.postMessage({ tx: 1, t: 'meta' }, '*'), 200) : end(no, new Error('Bu shablon test sifatida tanilmadi')); if (e.data.t === 'meta') end(ok, e.data); };
    addEventListener('message', h); f.srcdoc = s.replace(/@@AUD\d+@@/g, 'about:blank'); document.body.append(f);
  });
  const items = meta.items.filter((x) => x.answers.length); if (!items.length) throw new Error('Savollar topilmadi');
  // 4. tur, bo'laklar va nom
  const listening = auds.length > 0, heads = (meta.heads || []).filter((h) => h.title), first = items[0].n, last = items[items.length - 1].n;
  const name = file.name.replace(/\.html?$/i, '').replace(/@\w+|\(\d+\)|\b\d+\.\s*(?=P\d)/g, ' ').replace(/^IELTS|Listening|Reading|Passage\s*\d?|\bP\d\b/gi, ' ').replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
  let parts, title;
  const range = (a, b) => items.filter((x) => x.n >= a && x.n <= b);
  if (listening) {
    const ps = [1, 2, 3, 4].map((k) => ({ k, items: range(k * 10 - 9, k * 10) })).filter((p) => p.items.length);
    parts = ps.map((p) => ({ title: `Part ${p.k}${meta.parts?.[p.k - 1] ? ': ' + meta.parts[p.k - 1] : ''}`, items: p.items }));
    title = ps.length === 1 ? `Part ${ps[0].k}: ${name}` : '';
  } else if (heads.length > 1) parts = heads.map((h, i) => ({ title: `Passage ${i + 1}: ${h.title}`, items: range(h.a || 1, i === heads.length - 1 ? 99 : h.b || 99) }));
  else { const h = heads[0], no = h?.no || (first >= 27 ? 3 : first >= 14 ? 2 : 1); parts = [{ title: `Passage ${no}: ${h?.title || name}`, items }]; title = h?.title || name; }
  if (heads.length === 3 && parts.flatMap((p) => p.items).length !== items.length) parts = heads.map((h, i) => ({ title: `Passage ${i + 1}: ${h.title}`, items: range([1, 14, 27][i], [13, 26, 99][i]) }));
  if (parts.flatMap((p) => p.items).length !== items.length) throw new Error("Savollar bo'laklarga to'g'ri bo'linmadi");
  if (!title) { const ex = (await api('quizzes')).filter((q) => q.skill === (listening ? 'listening' : 'reading')).map((q) => +(/^Full Test (\d+)$/.exec(q.title)?.[1] || 0)); title = `Full Test ${Math.max(0, ...ex) + 1}`; }
  // 5. saqlash
  for (let i = 0; i < auds.length; i++) { note(`audio ${i + 1}/${auds.length}`); const u = auds[i], ext = String.fromCharCode(...u.slice(4, 8)) === 'ftyp' ? 'm4a' : String.fromCharCode(...u.slice(0, 4)) === 'OggS' ? 'ogg' : 'mp3'; auds[i] = '/audio/' + (await up(u, 'audio?name=a.' + ext)); }
  s = s.replace(/@@AUD(\d+)@@/g, (_, i) => auds[i]);
  const page = await up(new TextEncoder().encode(s), 'html');
  await api('admin/quizzes/html', { skill: listening ? 'listening' : 'reading', title, file: page, src: file.name, parts, premium: false });
  return { title, skill: listening ? 'Listening' : 'Reading', n: items.length, a: first, b: last };
}
// yuklangan testlarning savol matnini HTML faylning o'zidan qayta o'qish (admin): refreshTexts()
async function refreshTexts(ids) {
  const log = [];
  for (const t of (await api('quizzes')).filter((x) => !ids || ids.includes(x.id))) {
    const r = await new Promise((ok) => { const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:-3000px;width:1200px;height:800px'; const end = (v) => { clearTimeout(T); removeEventListener('message', h); f.remove(); ok(v); }, T = setTimeout(() => end(null), 40000), h = (e) => { if (e.source !== f.contentWindow || !e.data?.tx) return; if (e.data.t === 'ready') setTimeout(() => f.contentWindow?.postMessage({ tx: 1, t: 'meta' }, '*'), 200); if (e.data.t === 'meta') end(e.data.items); }; addEventListener('message', h); f.onload = () => { setTimeout(() => { if (f.contentWindow && !f.dataset.r) end(null); }, 38000); }; f.src = `/api/quizzes/${t.id}/page`; document.body.append(f); });
    if (r) { const j = await api(`admin/quizzes/${t.id}/texts`, { items: r.map(({ n, q }) => ({ n, q })) }); if (j.n) log.push([t.id, t.title, j.n]); } else log.push([t.id, t.title, 'o\'qilmadi']);
  }
  return log;
}
// zip ichidagi HTML fayllar: ro'yxat oxiridagi jadvaldan o'qiladi, har fayl navbati kelganda ochiladi
async function unzipList(z) {
  const tail = new DataView(await z.slice(Math.max(0, z.size - 66000)).arrayBuffer()); let e = tail.byteLength - 22; while (e >= 0 && tail.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error("Zip fayl ochilmadi (chala yuklab olingan bo'lishi mumkin)");
  const n = tail.getUint16(e + 10, true), size = tail.getUint32(e + 12, true), at = tail.getUint32(e + 16, true), d = new DataView(await z.slice(at, at + size).arrayBuffer()), out = []; let p = 0;
  for (let i = 0; i < n && d.getUint32(p, true) === 0x02014b50; i++) {
    const how = d.getUint16(p + 10, true), len = d.getUint32(p + 20, true), nl = d.getUint16(p + 28, true), skip = d.getUint16(p + 30, true) + d.getUint16(p + 32, true), pos = d.getUint32(p + 42, true);
    const name = new TextDecoder().decode(new Uint8Array(d.buffer, p + 46, nl)).split('/').pop(); p += 46 + nl + skip;
    if (!/\.html?$/i.test(name)) continue;
    out.push({ name, text: async () => { const h = new DataView(await z.slice(pos, pos + 30).arrayBuffer()), from = pos + 30 + h.getUint16(26, true) + h.getUint16(28, true), b = z.slice(from, from + len); return new Response(how === 8 ? b.stream().pipeThrough(new DecompressionStream('deflate-raw')) : b).text(); } });
  }
  return out;
}
function htmlUploader(box) {
  box.innerHTML = `<section class="panel"><h3 style="margin-top:0">HTML testlarni yuklash</h3><p class="mute">Zip faylni yoki HTML fayllarning o'zini tanlang. Savollar, javob kaliti va audio o'zi ajratiladi, test bepul bo'lib qo'shiladi.</p>
    <input type="file" id="hfiles" multiple accept=".zip,.html,.htm"><p id="hsum" role="status"></p><div class="hlog"></div></section>`;
  $('#hfiles').onchange = async (e) => {
    let picked = []; try { for (const f of e.target.files) /\.zip$/i.test(f.name) ? picked.push(...await unzipList(f)) : picked.push(f); } catch (x) { $('#hsum').textContent = x.message; return; }
    const files = picked.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })), log = $('.hlog'), sum = $('#hsum'); let ok = 0, bad = 0; e.target.disabled = true; onbeforeunload = () => true;
    const had = new Set((await api('admin/quizzes/src')).map((x) => x.src));
    for (const [i, f] of files.entries()) {
      sum.innerHTML = `<b>${i + 1} / ${files.length}</b> ${esc(f.name)}. Sahifani yopmang.`;
      const row = document.createElement('div'); row.className = 'hrow'; log.prepend(row); const put = (c, t) => { row.className = 'hrow ' + c; row.innerHTML = `<b>${esc(f.name)}</b><span>${esc(t)}</span>`; }; put('', "o'qilyapti");
      if (had.has(f.name)) { put('mute', 'avval yuklangan'); continue; }
      try { const r = await htmlImport(f, (t) => put('', t)); ok++; put('ok', `${r.skill}: ${r.title}, ${r.n} savol`); } catch (x) { bad++; put('bad', x.message); }
    }
    onbeforeunload = null; e.target.disabled = false; e.target.value = ''; sum.innerHTML = `<b>Tayyor:</b> ${ok} ta test qo'shildi${bad ? `, ${bad} tasi o'tmadi` : ''}.`;
  };
}

// Tayyor HTML testlar: o'quvchi oynasi va admin yuklash oynasi. Ichidagi ko'prik: ht.js
async function htmlQuiz(t, mock) {
  const n = t.parts.reduce((s, p) => s + p.items.length, 0), items = t.parts.flatMap((p) => p.items), key = `quiz:${me.username}:${mock ? 'm' + mock + '-' : ''}${t.id}`, clock = examClock(key);
  const back = mock ? '#/mock/run/' + mock : t.skill === 'reading' && t.parts.length >= 3 ? '#/mock' : '#/practice/' + t.skill;
  app.innerHTML = `<div class="hx"><div class="hx-top"><a class="btn" href="${back}" aria-label="Chiqish">←<span class="hide-m"> Chiqish</span></a><b>${esc(t.title)}</b><span class="hx-say mute" role="status"></span><button class="primary" id="hsend">Topshirish</button></div>
    <div class="hx-f"><div class="loading"><span></span><span></span><span></span></div><iframe title="${esc(t.title)}" allow="autoplay; fullscreen" allowfullscreen src="/api/quizzes/${t.id}/page?lang=${window.LANG || 'uz'}"></iframe></div><div class="err"></div></div>`;
  document.body.classList.add('in-exam', 'in-html');
  const f = $('.hx iframe'), say = $('.hx-say'), btn = $('#hsend'), send = (m) => f.contentWindow?.postMessage({ tx: 1, ...m }, '*');
  let counted = null; const left = () => new Promise((r) => { const T = setTimeout(() => r(0), 2500); counted = (k) => { clearTimeout(T); counted = null; r(k == null ? 0 : Math.max(0, n - k)); }; send({ t: 'count' }); });
  let state = store.get(key), saved = false, ready = false, waiting = null;
  const submit = async (rows) => {
    rows = rows.filter((r) => items.some((x) => x.n === r.n)); // bitta passage bo'lsa, faqat o'sha savollar
    if (saved) return; saved = true; $('.hx')?.classList.remove('one'); btn.hidden = false; btn.disabled = true; say.textContent = 'Saqlanyapti...';
    const by = new Map(rows.map((r) => [r.n, r]));
    try {
      const r = await api(`quizzes/${t.id}/submit`, { answers: items.map((x) => String(by.get(x.n)?.given ?? '')), oks: items.map((x) => by.get(x.n)?.ok === true), seconds: clock.spent(), mock });
      store.del(key); store.del(key + ':hl'); clock.clear(); refreshMe();
      if (!btn.isConnected) return;
      if (t.only || mock) return (location.hash = mock ? '#/mock/run/' + mock : '#/result/' + r.id);
      const c = rows.filter((x) => x.ok).length;
      say.textContent = `Saqlandi: ${n} tadan ${c} tasi to'g'ri`; btn.disabled = false; btn.textContent = mock ? 'Keyingi bosqich' : "Natijani ko'rish"; btn.onclick = () => { location.hash = mock ? '#/mock/run/' + mock : '#/result/' + r.id; };
    } catch (x) { saved = false; btn.disabled = false; say.textContent = ''; $('.hx .err').textContent = x.message; waiting = rows; }
  };
  const onMsg = (e) => {
    const m = e.data; if (e.source !== f.contentWindow || !m?.tx) return;
    if (m.t === 'ready') { ready = true; btn.hidden = !m.parts && !m.keep && innerWidth > 820; $('.hx .loading')?.remove(); send({ t: 'enter', state: state?.s, hl: store.get(key + ':hl') }); clock.run(0); }
    if (m.t === 'bar') $('.hx')?.classList.add('one');
    if (m.t === 'hl' && !saved) store.set(key + ':hl', m.h);
    if (m.t === 'back') location.hash = back;
    if (m.t === 'word') saveWord(m, t.title, send);
    if (m.t === 'ask') btn.onclick();
    if (m.t === 'count' && counted) counted(m.n);
    if (m.t === 'state' && !saved) { state = { s: m.s }; store.set(key, state); }
    if (m.t === 'result') submit(m.rows);
  };
  addEventListener('message', onMsg);
  btn.onclick = async () => { if (waiting) return submit(waiting); if (!ready) return; const no = await left(); if (await ask(no ? `${no} ta savolga javob bermadingiz. Baribir topshirasizmi?` : 'Testni topshirasizmi?', 'Topshirish', 'Davom etish', true)) send({ t: 'submit' }); };
  f.onload = () => { $('.hx .loading')?.remove(); };
  cleanup = () => { removeEventListener('message', onMsg); clock.stop(); document.body.classList.remove('in-exam', 'in-html'); };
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

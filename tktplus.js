// TKT qo'shimchalari: mavzu bo'yicha qisqa mashq, zaif joy mashqi, bugungi ish, xato savol haqida xabar
module.exports = ({ db, q, str, fail, isCorrect, quizItems, shut, addPts, tday, mistakes, botSend, tgIdOf }) => {
  db.exec(`CREATE TABLE IF NOT EXISTS tkt_practice(user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, quiz_id INTEGER NOT NULL, idx INTEGER NOT NULL, type TEXT, ok INTEGER, given TEXT, created INTEGER, PRIMARY KEY(user_id, quiz_id, idx));
    CREATE TABLE IF NOT EXISTS tkt_rev(user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, quiz_id INTEGER NOT NULL, idx INTEGER NOT NULL, stage INTEGER NOT NULL DEFAULT 0, due INTEGER NOT NULL, last INTEGER, PRIMARY KEY(user_id, quiz_id, idx));
    CREATE TABLE IF NOT EXISTS tkt_reports(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, quiz_id INTEGER NOT NULL, idx INTEGER NOT NULL, reason TEXT, note TEXT, created INTEGER, done INTEGER DEFAULT 0);`);
  const MAX = 20; // mashqdan kuniga ko'pi bilan shuncha ball
  let index = null; // savollar ko'rsatkichi: turi, moduli, qaysi testda (matni xotirada turmaydi)
  const build = () => {
    index = [];
    for (const { id } of q("SELECT id FROM quizzes WHERE skill='tkt' AND hidden=0 ORDER BY id").all()) {
      const t = q('SELECT id, title, data FROM quizzes WHERE id=?').get(id), d = JSON.parse(t.data); if (!d.parts[0]?.instr || d.tkt === 'level') continue;
      const m = /^Module (\d)/.exec(t.title)?.[1], no = +(/(\d+)$/.exec(t.title)?.[1] || 0); let i = 0;
      for (const p of d.parts) for (const x of p.items) { index.push({ quiz: id, idx: i++, m: 'm' + m, no, type: x.type, q: x.q.length > 12 ? x.q : x.q + p.title + id }); }
    }
    return index;
  };
  let at = 0; const all = () => { if (!index || Date.now() - at > 6e5) { build(); at = Date.now(); } return index; };
  // har savol turi bo'yicha: testlar + mashq
  function stats(uid, mod = '') {
    const by = new Map(), log = [], mOf = new Map(all().map((x) => [x.type, x.m]));
    for (const a of q("SELECT result, created FROM attempts WHERE user_id=? AND skill='tkt' AND status='done' AND result IS NOT NULL ORDER BY id DESC LIMIT 20").all(uid)) for (const r of JSON.parse(a.result).rows || []) if (r.given || r.ok) log.push([a.created, r.type, r.ok]); // javobsiz qolgani zaiflik emas, shunchaki ishlanmagan
    for (const r of q('SELECT type, ok, created FROM tkt_practice WHERE user_id=?').all(uid)) log.push([r.created, r.type, r.ok]);
    log.sort((a, b) => b[0] - a[0]); // har turdan oxirgi 30 ta javob: o'rgansa, foiz tez ko'tariladi
    for (const [, t, ok] of log) { const m = mOf.get(t); if (!m || t === 'Other' || (mod && m !== mod)) continue; const x = by.get(t) || { type: t, m, ok: 0, n: 0, all: 0 }; x.all++; if (x.n >= 30) continue; x.ok += ok ? 1 : 0; x.n++; by.set(t, x); }
    return [...by.values()].map((x) => ({ ...x, pct: Math.round((x.ok / x.n) * 100) })).sort((a, b) => a.pct - b.pct || b.n - a.n);
  }
  const weakOf = (uid, mod) => stats(uid, mod).filter((x) => x.n >= 3 && x.pct < 85).slice(0, 3);
  const seenOf = (uid) => ({ prac: new Map(q('SELECT quiz_id, idx, ok, created FROM tkt_practice WHERE user_id=?').all(uid).map((r) => [r.quiz_id + ':' + r.idx, r])), done: new Set(q("SELECT DISTINCT test_id id FROM attempts WHERE user_id=? AND skill='tkt'").all(uid).map((r) => r.id)) });
  function topics(user, mod) {
    const S = new Map(user ? stats(user.id).map((x) => [x.type, x]) : []), s = user ? seenOf(user.id) : null, by = new Map();
    for (const x of all()) { if (mod && x.m !== mod) continue; const t = by.get(x.type) || { type: x.type, m: x.m, n: 0, fresh: 0, pct: S.get(x.type)?.pct ?? null, seen: S.get(x.type)?.all || 0 }; t.n++; if (!s || (!s.prac.has(x.quiz + ':' + x.idx) && !s.done.has(x.quiz))) t.fresh++; by.set(x.type, t); }
    return [...by.values()];
  }
  // xatoni takrorlash: 1, 3 va 7 kundan keyin. Uch marta topilsa tugaydi, xato qilinsa boshidan
  const GAP = [1, 3, 7], day = (now = Date.now()) => Date.parse(tday(now)) - 5 * 36e5;
  const revAdd = (uid, quiz, idx, now = Date.now()) => q('INSERT INTO tkt_rev(user_id,quiz_id,idx,stage,due) VALUES(?,?,?,0,?) ON CONFLICT(user_id,quiz_id,idx) DO UPDATE SET stage=0, due=excluded.due').run(uid, quiz, idx, day(now) + GAP[0] * 864e5);
  function revStep(uid, quiz, idx, ok) { const r = q('SELECT * FROM tkt_rev WHERE user_id=? AND quiz_id=? AND idx=?').get(uid, quiz, idx), now = Date.now();
    if (!ok) { if (!r) revSeed(uid); revAdd(uid, quiz, idx, now); q('UPDATE tkt_rev SET last=? WHERE user_id=? AND quiz_id=? AND idx=?').run(r && r.due <= now ? now : r?.last ?? null, uid, quiz, idx); return GAP[0]; }
    if (!r || r.due > now) return null; const s = r.stage + 1, d = GAP[s]; q('UPDATE tkt_rev SET stage=?, due=?, last=? WHERE user_id=? AND quiz_id=? AND idx=?').run(s, d ? day(now) + d * 864e5 : 4102444800000, now, uid, quiz, idx); return d || 0; }
  function submitted(uid, quiz, rows) { revSeed(uid); rows.forEach((r, i) => { if (!r.ok && r.given) revAdd(uid, quiz, i); }); }
  // bu imkoniyat chiqqunga qadar qilingan xatolar: bir marta, kuniga 15 tadan taqsimlanadi
  function revSeed(uid) { if (q('SELECT 1 FROM tkt_rev WHERE user_id=? LIMIT 1').get(uid)) return; mistakes(uid).filter((x) => x.skill === 'tkt' && x.given).slice(0, 150).forEach((x, i) => { revAdd(uid, x.quiz, x.idx); q('UPDATE tkt_rev SET due=? WHERE user_id=? AND quiz_id=? AND idx=?').run(Math.max(day(), day(x.created) + 864e5) + Math.floor(i / 15) * 864e5, uid, x.quiz, x.idx); }); }
  const quizM = () => new Map(all().map((x) => [x.quiz, x.m])); // daraja testi modulga bog'lanmagan, uning xatolari hamma modulda chiqadi
  const dueOf = (user, mod = '', M = mod && quizM()) => q('SELECT r.quiz_id, r.idx, z.id, z.skill, z.premium FROM tkt_rev r JOIN quizzes z ON z.id=r.quiz_id AND z.hidden=0 WHERE r.user_id=? AND r.due<=? ORDER BY r.due, r.stage DESC, r.quiz_id, r.idx').all(user.id, Date.now()).filter((r) => !shut(r, user) && (!mod || (M.get(r.quiz_id) || mod) === mod));
  function pick(user, { type, mod, n, rev }) {
    const s = seenOf(user.id), lock = new Map(), closed = (id) => { if (!lock.has(id)) { const t = q('SELECT id, skill, premium FROM quizzes WHERE id=? AND hidden=0').get(id); lock.set(id, !t || shut(t, user)); } return lock.get(id); };
    const take = (list, k, used) => { // avval umuman ko'rilmagan savollar, keyingi testlardan: oldingi testlar o'quvchi uchun yangi qolsin
      const rank = (x) => { const p = s.prac.get(x.quiz + ':' + x.idx); return p ? (p.ok ? 3e3 : 2e3) + p.created / 1e13 : s.done.has(x.quiz) ? 1e3 : x.no >= 21 ? 0 : 500; };
      const out = []; for (const x of list.filter((y) => !closed(y.quiz)).map((y) => [rank(y) + Math.random() * 100, y]).sort((a, b) => a[0] - b[0])) { if (out.length >= k) break; if (used.has(x[1].q)) continue; used.add(x[1].q); out.push(x[1]); } return out; };
    const used = new Set(), pool = all().filter((x) => !mod || x.m === mod); let res, types;
    if (rev) { revSeed(user.id); res = dueOf(user, mod).slice(0, 15).map((r) => ({ quiz: r.quiz_id, idx: r.idx })); types = []; }
    else if (type) { types = [type]; res = take(pool.filter((x) => x.type === type), n, used); }
    else { const w = weakOf(user.id, mod); types = w.length ? w.map((x) => x.type) : [...new Set(pool.map((x) => x.type))].sort(() => Math.random() - 0.5).slice(0, 5); res = types.flatMap((t) => take(pool.filter((x) => x.type === t), Math.ceil(n / types.length), used)).slice(0, n); }
    const D = new Map(), load = (id) => { if (!D.has(id)) { const t = q('SELECT title, data FROM quizzes WHERE id=?').get(id), d = JSON.parse(t.data); D.set(id, { title: t.title, rows: d.parts.flatMap((p) => p.items.map((x) => ({ x, p }))) }); } return D.get(id); };
    return { types, items: res.map(({ quiz, idx }) => { const t = load(quiz), { x, p } = t.rows[idx] || {}; return x && { quiz, idx, n: idx + 1, title: t.title, type: x.type, instr: p.instr, text: p.text || undefined, q: x.q, options: x.options }; }).filter(Boolean) };
  }
  function check(user, b) {
    const quiz = Number(b.quiz), idx = Number(b.idx), t = q("SELECT * FROM quizzes WHERE id=? AND hidden=0 AND skill='tkt'").get(quiz) || fail(404, 'Savol topilmadi'); if (shut(t, user)) fail(403, "Bu test TKT'ga biz orqali ro'yxatdan o'tganlarga ochiladi");
    const x = (Number.isInteger(idx) && quizItems(JSON.parse(t.data))[idx]) || fail(404, 'Savol topilmadi'), given = str(b.answer, 400), ok = isCorrect(x, given), now = Date.now();
    q('INSERT OR REPLACE INTO tkt_practice VALUES(?,?,?,?,?,?,?)').run(user.id, quiz, idx, x.type, ok ? 1 : 0, given, now);
    const again = revStep(user.id, quiz, idx, ok); const day0 = Date.parse(tday(now)) - 5 * 36e5, got = q("SELECT COUNT(*) n FROM points WHERE user_id=? AND kind='tktp' AND created>=?").get(user.id, day0).n;
    return { ok, again, answer: x.answers[0], explain: x.explain || null, pts: ok && got < MAX ? addPts(user.id, 'tktp', quiz + ':' + idx, 1, null, now) : 0 };
  }
  function today(user, mod = '') {
    const uid = user.id; revSeed(uid); const due = dueOf(user, mod).length, T = mod ? topics(user, mod) : [];
    const now = Date.now(), t0 = Date.parse(tday(now)) - 5 * 36e5, n = (sql, ...a) => q(sql).get(...a).n;
    return { due, reviewed: n('SELECT COUNT(*) n FROM tkt_rev WHERE user_id=? AND last>=?', uid, t0), tests: n("SELECT COUNT(*) n FROM attempts WHERE user_id=? AND skill='tkt' AND created>=?", uid, t0), practice: n('SELECT COUNT(*) n FROM tkt_practice WHERE user_id=? AND created>=?', uid, t0), fixed: n('SELECT COUNT(*) n FROM fixed WHERE user_id=? AND created>=?', uid, t0), terms: q('SELECT n FROM colloc_days WHERE user_id=? AND day=?').get(uid, tday(now))?.n || 0, types: T.length, strong: T.filter((t) => t.seen >= 5 && t.pct >= 70).length, weak: weakOf(uid, mod).map((x) => ({ type: x.type, pct: x.pct, m: x.m })) };
  }
  // mashqda topilmagan savollar ham xatolar daftariga tushadi
  const practiced = (uid) => q('SELECT quiz_id, idx, ok, given, created FROM tkt_practice WHERE user_id=?').all(uid);
  function report(user, b) {
    const quiz = Number(b.quiz), idx = Number(b.idx), t = q("SELECT title, data FROM quizzes WHERE id=? AND skill='tkt'").get(quiz) || fail(404, 'Savol topilmadi'), x = (Number.isInteger(idx) && quizItems(JSON.parse(t.data))[idx]) || fail(404, 'Savol topilmadi'), reason = str(b.reason, 60), note = str(b.note, 300);
    if (!reason) fail(400, 'Sababini tanlang'); if (q('SELECT COUNT(*) n FROM tkt_reports WHERE user_id=? AND created>?').get(user.id, Date.now() - 864e5).n >= 15) fail(429, "Bugun yetarlicha xabar yubordingiz, rahmat!");
    if (!q('SELECT 1 FROM tkt_reports WHERE user_id=? AND quiz_id=? AND idx=? AND done=0').get(user.id, quiz, idx)) {
      q('INSERT INTO tkt_reports(user_id,quiz_id,idx,reason,note,created) VALUES(?,?,?,?,?,?)').run(user.id, quiz, idx, reason, note, Date.now());
      const plain = (s) => String(s || '').replace(/<[^>]+>/g, ''); for (const a of q('SELECT username FROM users WHERE is_admin=1').all()) { const id = tgIdOf(a.username); if (id) botSend(id, `⚠️ TKT savolida xato bor deyishdi\n\n${t.title}, ${idx + 1}-savol\nSababi: ${reason}${note ? `\nIzoh: ${note}` : ''}\n\n${plain(x.q).slice(0, 300)}\nKalit: ${plain(x.answers[0])}`); }
    }
    return { ok: true };
  }
  const reports = () => q('SELECT r.*, COALESCE(u.tg_name, u.username) who, z.title FROM tkt_reports r JOIN users u ON u.id=r.user_id LEFT JOIN quizzes z ON z.id=r.quiz_id WHERE r.done=0 ORDER BY r.id DESC LIMIT 200').all().map((r) => { const t = q('SELECT data FROM quizzes WHERE id=?').get(r.quiz_id), x = t && quizItems(JSON.parse(t.data))[r.idx]; return { id: r.id, who: r.who, title: r.title, n: r.idx + 1, reason: r.reason, note: r.note, created: r.created, q: x?.q, options: x?.options, answer: x?.answers[0], explain: x?.explain }; });
  return { reset: () => { index = null; }, topics, pick, check, today, practiced, report, reports, stats, weakOf, submitted };
};

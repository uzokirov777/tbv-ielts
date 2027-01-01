// Kunlik zaxira nusxa: jadvallar har kuni to'liq, test fayllari, audio va cheklar bir martadan saqlanadi
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib'), crypto = require('node:crypto');
const { Store, PART } = require('./vault');
const SKIP = ['sessions', 'kv', 'outbox']; // kirish kalitlari, kesh va navbat saqlanmaydi
const KEEP_DAYS = 14, KEEP_MONTHS = 6, BUDGET = 60e6;
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

module.exports = ({ db, DATA, CF, today, fail }) => {
  const q = (s) => db.prepare(s);
  let local;
  const vault = () => {
    if (CF()) return CF().vault;
    if (!local) { const { DatabaseSync } = require('node:sqlite'), d = new DatabaseSync(path.join(DATA, 'backup.db')); local = new Store((t, ...a) => d.prepare(t).all(...a)); }
    return local;
  };
  const atomic = (fn) => { if (CF()) return CF().ctx.storage.transactionSync(fn); db.exec('BEGIN'); try { fn(); db.exec('COMMIT'); } catch (e) { db.exec('ROLLBACK'); throw e; } };
  const tables = () => q("SELECT name FROM sqlite_master WHERE type='table'").all().map((r) => r.name).filter((n) => !/^(sqlite_|_)/.test(n) && !SKIP.includes(n)).sort((a, b) => (b === 'users') - (a === 'users') || (a < b ? -1 : 1));
  const write = async (v, name, buf, meta = '') => {
    for (let i = 0; i * PART < buf.length || !i; i++) await v.put(name, i, new Uint8Array(buf.subarray(i * PART, (i + 1) * PART)));
    await v.seal(name, buf.length, sha(buf), meta);
  };
  const read = async (v, it) => {
    const out = []; for (let i = 0; i * PART < it.size; i++) out.push(Buffer.from((await v.read(it.name, i)) || []));
    const b = Buffer.concat(out); if (b.length !== it.size || sha(b) !== it.sha) fail(500, 'Zaxira nusxa shikastlangan'); return b;
  };
  // Hamma jadval bitta lahzada, oradan hech narsa o'tmasdan o'qiladi: {"t":"users","r":{...}} qatorlari, gzip bo'laklari ketma-ket
  function dump() {
    const out = [], counts = {}; let buf = [], n = 0;
    const flush = () => { if (buf.length) out.push(zlib.gzipSync(buf.join(''))); buf = []; n = 0; };
    for (const t of tables()) {
      counts[t] = 0;
      for (let at = -1e15; ;) {
        const rows = q(`SELECT rowid AS _rid, * FROM ${t} WHERE rowid>? ORDER BY rowid LIMIT 100`).all(at); if (!rows.length) break;
        for (const { _rid, ...r } of rows) { at = _rid; const s = JSON.stringify({ t, r }) + '\n'; buf.push(s); n += s.length; counts[t]++; }
        if (n > 1.5e6) flush();
      }
    }
    flush(); return { buf: Buffer.concat(out), counts };
  }
  async function snap(name) {
    const v = vault(), d = dump(); await write(v, 's/' + name, d.buf, JSON.stringify(d.counts));
    await read(v, (await v.list('s/' + name)).find((x) => x.name === 's/' + name)); // qayta o'qib, butunligini tekshirish
  }
  const localFiles = () => ['files', 'uploads'].flatMap((dir) => fs.readdirSync(path.join(DATA, dir)).map((n) => `${dir}/${n}`));
  // fayllar nomi hech qachon qayta ishlatilmaydi, shuning uchun bir marta ko'chirish yetarli. Saytdan o'chirilgani 30 kundan keyin nusxadan ham o'chadi
  async function syncFiles(budget = BUDGET) {
    const v = vault(), have = new Map((await v.list('f/')).map((x) => [x.name.slice(2), x])), now = new Set(localFiles()); let used = 0, left = 0;
    for (const f of now) { if (have.has(f)) continue; if (used >= budget) { left++; continue; } const b = fs.readFileSync(path.join(DATA, f)); await write(v, 'f/' + f, b); used += b.length; }
    const gone = [...have].filter(([f, x]) => !now.has(f) && !x.gone).map(([, x]) => x.name), back = [...have].filter(([f, x]) => now.has(f) && x.gone).map(([, x]) => x.name);
    if (gone.length) await v.mark(gone, Date.now()); if (back.length) await v.mark(back, null);
    for (const [f, x] of have) if (!now.has(f) && x.gone && x.gone < Date.now() - 30 * 864e5) await v.drop(x.name);
    return left;
  }
  async function prune() {
    const v = vault(), all = (await v.list('s/')).map((x) => x.name), days = all.filter((n) => /^s\/\d{4}-\d\d-\d\d$/.test(n)).reverse(), keep = new Set(days.slice(0, KEEP_DAYS)), months = new Map();
    for (const d of days) months.set(d.slice(2, 9), d); // oyning eng birinchi nusxasi
    [...months.values()].slice(0, KEEP_MONTHS).forEach((d) => keep.add(d));
    all.filter((n) => !days.includes(n)).slice(-3).forEach((n) => keep.add(n)); // qaytarishdan oldin olinganlari
    for (const n of all) if (!keep.has(n)) await v.drop(n);
  }
  let busy = false;
  const lock = async (fn) => { if (busy) fail(409, "Zaxira bilan ish ketyapti, bir daqiqadan keyin urinib ko'ring"); busy = true; try { return await fn(); } finally { busy = false; } };
  const mark = (k, v) => q('INSERT OR REPLACE INTO kv VALUES(?,?,?)').run(k, v, Date.now() + 3 * 864e5), got = (k) => q('SELECT v FROM kv WHERE k=?').get(k)?.v;
  const run = () => lock(async () => { await snap(today()); mark('bk_day', today()); await prune(); return syncFiles(); });
  async function job(warn) {
    if (busy || new Date(Date.now() + 5 * 36e5).getUTCHours() < 4) return;
    const day = today();
    try {
      if (got('bk_day') !== day) { mark('bk_files', (await run()) ? '' : day); return; }
      if (got('bk_files') !== day && !(await lock(() => syncFiles()))) mark('bk_files', day);
    } catch (e) { console.error('Zaxira:', e.message); if (got('bk_warn') !== day) { mark('bk_warn', day); warn(e.message); } }
  }
  async function status() {
    const v = vault(), s = await v.list('s/'), f = await v.list('f/'), have = new Set(f.map((x) => x.name.slice(2))), loc = localFiles();
    return { list: s.sort((a, b) => b.at - a.at).map((x) => { const c = JSON.parse(x.meta || '{}'); return { name: x.name.slice(2), size: x.size, at: x.at, users: c.users, attempts: c.attempts, payments: c.payments }; }), files: loc.filter((n) => have.has(n)).length, total: loc.length, bytes: f.reduce((n, x) => n + x.size, 0) };
  }
  const find = async (name) => (await vault().list('s/' + name)).find((x) => x.name === 's/' + name) || fail(404, 'Bunday nusxa topilmadi');
  const file = async (name) => read(vault(), await find(name));
  const restore = (name) => lock(async () => {
    const buf = await file(name);
    await snap(`${today()}-qaytarishdan-oldin-${Date.now().toString(36)}`);
    const keep = q('SELECT * FROM sessions').all(), cols = {}, now = tables();
    for (const t of now) cols[t] = new Set(q(`SELECT name FROM pragma_table_info('${t}')`).all().map((c) => c.name));
    const rows = zlib.gunzipSync(buf).toString().split('\n').filter(Boolean); if (!rows.length) fail(500, "Nusxa bo'sh");
    const counts = {};
    atomic(() => {
      for (const t of [...now].reverse()) q(`DELETE FROM ${t}`).run();
      for (const s of rows) {
        const { t, r } = JSON.parse(s); if (!cols[t]) continue;
        const k = Object.keys(r).filter((c) => cols[t].has(c));
        q(`INSERT INTO ${t}(${k.join(',')}) VALUES(${k.map(() => '?').join(',')})`).run(...k.map((c) => r[c])); counts[t] = (counts[t] || 0) + 1;
      }
      q('DELETE FROM sessions').run();
      for (const s of keep) if (q('SELECT 1 FROM users WHERE id=?').get(s.user_id)) q(`INSERT INTO sessions(${Object.keys(s).join(',')}) VALUES(${Object.keys(s).map(() => '?').join(',')})`).run(...Object.values(s));
    });
    let files = 0; const v = vault(), loc = new Set(localFiles()); // o'chib ketgan fayllar ham qaytadi
    for (const x of await v.list('f/')) if (!loc.has(x.name.slice(2))) { fs.writeFileSync(path.join(DATA, x.name.slice(2)), await read(v, x)); files++; }
    return { users: counts.users || 0, attempts: counts.attempts || 0, files };
  });
  return { job, run, status, file, restore };
};

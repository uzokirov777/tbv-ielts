// node:fs o'rnini bosadi: fayllar bazada 1 MB lik bo'laklarda turadi, vaqtinchalik fayllar (/tmp) xotirada
const { Readable, Writable } = require('node:stream');
const PART = 1 << 20, tmp = new Map();
const BUNDLED = { '/app/dates-idp.json': require('../dates-idp.json'), '/app/seed-quizzes.json': require('../seed-quizzes.json') };
const sql = (t, ...a) => globalThis.__CF.ctx.storage.sql.exec(t, ...a).toArray();
let ready = null;
const init = () => { const c = globalThis.__CF.ctx; if (ready === c) return; ready = c;
  sql('CREATE TABLE IF NOT EXISTS _files(name TEXT PRIMARY KEY, size INTEGER, mtime INTEGER)'); sql('CREATE TABLE IF NOT EXISTS _parts(name TEXT, i INTEGER, data BLOB, PRIMARY KEY(name, i))'); };
const stat = (f) => { init(); return sql('SELECT size, mtime FROM _files WHERE name=?', f)[0]; };
const part = (f, i) => Buffer.from(sql('SELECT data FROM _parts WHERE name=? AND i=?', f, i)[0].data);
const drop = (f) => { init(); sql('DELETE FROM _parts WHERE name=?', f); sql('DELETE FROM _files WHERE name=?', f); };
const put = (f, i, b) => sql('INSERT OR REPLACE INTO _parts VALUES(?,?,?)', f, i, new Uint8Array(b));
const seal = (f, n) => sql('INSERT OR REPLACE INTO _files VALUES(?,?,?)', f, n, Date.now());
const isTmp = (f) => f.startsWith('/tmp/');
const miss = (f) => Object.assign(new Error('Fayl topilmadi: ' + f), { code: 'ENOENT' });

function existsSync(f) { return f in BUNDLED || (isTmp(f) ? tmp.has(f) : !f.endsWith('.env') && !!stat(f)); }
function readFileSync(f, enc) {
  if (f in BUNDLED) return JSON.stringify(BUNDLED[f]);
  let b;
  if (isTmp(f)) b = tmp.get(f);
  else { const s = stat(f); if (!s) throw miss(f); b = Buffer.concat(Array.from({ length: Math.ceil(s.size / PART) }, (_, i) => part(f, i))); }
  if (!b) throw miss(f);
  return enc ? b.toString(enc) : b;
}
function writeFileSync(f, data) {
  const b = Buffer.isBuffer(data) ? data : Buffer.from(data);
  if (isTmp(f)) { tmp.set(f, b); return; }
  drop(f); for (let i = 0; i * PART < b.length; i++) put(f, i, b.subarray(i * PART, (i + 1) * PART));
  seal(f, b.length);
}
function rmSync(f) { if (isTmp(f)) tmp.delete(f); else drop(f); }
const rm = (f, cb) => { rmSync(f); cb?.(null); };
function statSync(f) { const s = stat(f); if (!s) throw miss(f); return { size: s.size, mtimeMs: s.mtime }; }
function createReadStream(f, { start = 0, end } = {}) {
  const s = stat(f); if (!s) throw miss(f);
  const stop = Math.min(end ?? s.size - 1, s.size - 1); let at = start;
  return new Readable({ highWaterMark: PART, read() {
    if (at > stop) return this.push(null);
    const i = Math.floor(at / PART), off = at - i * PART, b = part(f, i).subarray(off, Math.min(PART, stop - i * PART + 1));
    at += b.length; this.push(b);
  } });
}
function createWriteStream(f) {
  let buf = [], n = 0, i = 0, size = 0; drop(f);
  const flush = (all) => { let b = Buffer.concat(buf); while (b.length >= PART || (all && b.length)) { put(f, i++, b.subarray(0, PART)); b = b.subarray(PART); } buf = b.length ? [Buffer.from(b)] : []; n = b.length; };
  return new Writable({
    write(c, _, cb) { try { buf.push(Buffer.from(c)); n += c.length; size += c.length; if (n >= PART) flush(false); cb(); } catch (e) { cb(e); } },
    final(cb) { try { flush(true); seal(f, size); cb(); } catch (e) { cb(e); } },
  });
}
module.exports = { existsSync, readFileSync, writeFileSync, rmSync, rm, statSync, createReadStream, createWriteStream, mkdirSync() {},
  readdirSync(d) { init(); return sql('SELECT name FROM _files WHERE substr(name,1,?)=?', d.length + 1, d + '/').map((r) => r.name.slice(d.length + 1)); } };

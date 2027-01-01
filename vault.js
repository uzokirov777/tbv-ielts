// Zaxira ombori: asosiy bazadan alohida turadigan nusxalar. Cloudflare'da — alohida Durable Object (cf/worker.js dagi Vault), Node'da — backup.db fayli.
// Har bir yozuv 1 MB lik bo'laklarda; "seal" qilinmagani (yarim qolgani) ro'yxatda chiqmaydi.
const PART = 1 << 20;
class Store {
  constructor(sql) {
    this.sql = sql;
    sql('CREATE TABLE IF NOT EXISTS items(name TEXT PRIMARY KEY, size INTEGER, at INTEGER, sha TEXT, meta TEXT, gone INTEGER)');
    sql('CREATE TABLE IF NOT EXISTS parts(name TEXT, i INTEGER, data BLOB, PRIMARY KEY(name, i))');
  }
  put(name, i, data) { if (!i) this.drop(name); this.sql('INSERT OR REPLACE INTO parts VALUES(?,?,?)', name, i, data); }
  seal(name, size, sha, meta) {
    const got = this.sql('SELECT COALESCE(SUM(LENGTH(data)),0) n FROM parts WHERE name=?', name)[0].n;
    if (got !== size) { this.drop(name); throw new Error(`Zaxira to'liq yozilmadi: ${name}`); }
    this.sql('INSERT OR REPLACE INTO items VALUES(?,?,?,?,?,NULL)', name, size, Date.now(), sha, meta);
  }
  list(prefix) { return this.sql('SELECT name, size, at, sha, meta, gone FROM items WHERE substr(name,1,?)=? ORDER BY name', prefix.length, prefix).map((r) => ({ ...r })); }
  read(name, i) { const r = this.sql('SELECT data FROM parts WHERE name=? AND i=?', name, i)[0]; return r ? new Uint8Array(r.data) : null; }
  mark(names, t) { for (const n of names) this.sql('UPDATE items SET gone=? WHERE name=?', t, n); }
  drop(name) { this.sql('DELETE FROM parts WHERE name=?', name); this.sql('DELETE FROM items WHERE name=?', name); }
}
module.exports = { Store, PART };

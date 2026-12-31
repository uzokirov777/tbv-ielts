// node:sqlite o'rnini bosadi: Durable Object ichidagi SQLite (bir xil, sinxron interfeys)
const sql = () => globalThis.__CF.ctx.storage.sql;
const fix = (v) => (v === undefined ? null : typeof v === 'boolean' ? Number(v) : typeof v === 'bigint' ? Number(v) : v);
class Statement {
  constructor(text) { this.text = text; }
  all(...a) { return sql().exec(this.text, ...a.map(fix)).toArray(); }
  get(...a) { return this.all(...a)[0]; }
  run(...a) {
    sql().exec(this.text, ...a.map(fix)).toArray();
    const r = sql().exec('SELECT changes() c, last_insert_rowid() i').one();
    return { changes: r.c, lastInsertRowid: r.i };
  }
}
class DatabaseSync {
  exec(text) { const t = text.replace(/^\s*PRAGMA[^;]*;/gim, '').trim(); if (t) sql().exec(t); }
  prepare(text) { return new Statement(text); }
}
module.exports = { DatabaseSync };

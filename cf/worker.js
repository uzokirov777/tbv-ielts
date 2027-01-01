// Cloudflare kirish nuqtasi. Butun sayt bitta Durable Object ichida ishlaydi (server.js o'zgarishsiz), statik fayllarni Cloudflare o'zi tarqatadi.
import { DurableObject } from 'cloudflare:workers';
import { Readable, Writable } from 'node:stream';
import { Store } from '../vault.js';

class Res extends Writable {
  constructor(done) { super({ highWaterMark: 1 << 20 }); this.done = done; this.h = new Headers(); this.statusCode = 200; this.headersSent = false; }
  setHeader(k, v) { this.h.set(k, String(v)); }
  writeHead(code, headers = {}) { this.statusCode = code; for (const [k, v] of Object.entries(headers)) if (v != null) this.h.set(k, String(v)); this.headersSent = true; return this; }
  open() {
    const len = this.h.get('content-length'), t = len ? new FixedLengthStream(Number(len)) : new TransformStream();
    this.w = t.writable.getWriter(); this.w.closed.catch(() => {});
    this.done(new Response(t.readable, { status: this.statusCode, headers: this.h }));
  }
  end(chunk, ...rest) { // qisqa javoblar oqimsiz, bir butun yuboriladi
    if (!this.w && !this.writableLength && !this.finishedPlain) {
      this.finishedPlain = true;
      const empty = chunk == null || [204, 304].includes(this.statusCode);
      this.done(new Response(empty ? null : chunk, { status: this.statusCode, headers: this.h }));
      return super.end();
    }
    return super.end(chunk, ...rest);
  }
  _write(c, _, cb) { if (!this.w) this.open(); this.w.write(new Uint8Array(c)).then(() => cb(), cb); }
  _final(cb) { this.w ? this.w.close().then(() => cb(), cb) : cb(); }
  _destroy(e, cb) { if (e && this.w) this.w.abort(e).catch(() => {}); cb(e); }
}
function toReq(request) {
  const reader = request.body?.getReader(), u = new URL(request.url);
  const req = new Readable({
    read() { if (!reader) return void this.push(null); reader.read().then(({ done, value }) => this.push(done ? null : Buffer.from(value)), (e) => this.destroy(e)); },
    destroy(e, cb) { reader?.cancel().catch(() => {}); cb(null); },
  });
  req.method = request.method; req.url = u.pathname + u.search; req.headers = Object.fromEntries(request.headers); req.socket = { remoteAddress: req.headers['x-real-ip'] || 'local' };
  return req;
}

export class App extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    for (const [k, v] of Object.entries(env)) if (typeof v === 'string') process.env[k] = v;
    globalThis.__CF = { ctx, vault: env.VAULT.get(env.VAULT.idFromName('main'), { locationHint: 'weur' }), bg: (p) => ctx.waitUntil(Promise.resolve(p).catch((e) => console.error(e))), later: (ms) => ctx.storage.setAlarm(Date.now() + ms) };
    this.app = require('../server.js'); // birinchi chaqirilganda ishga tushadi: jadvallar, boshlang'ich ma'lumot
  }
  fetch(request) {
    return new Promise((ok) => { const res = new Res(ok); res.on('error', () => {}); this.app.handler(toReq(request), res); });
  }
  tick() { return this.app.tick(); }
  alarm() { return this.app.drain(); }
}

// Zaxira nusxalar ombori: asosiy bazadan alohida obyekt
export class Vault extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.s = new Store((t, ...a) => ctx.storage.sql.exec(t, ...a).toArray()); }
  put(name, i, data) { this.s.put(name, i, data); }
  seal(name, size, sha, meta) { this.s.seal(name, size, sha, meta); }
  list(prefix) { return this.s.list(prefix); }
  read(name, i) { return this.s.read(name, i); }
  mark(names, t) { this.s.mark(names, t); }
  drop(name) { this.s.drop(name); }
}

const DYNAMIC = /^\/(api|audio|uploads|tg)\//;
const app = (env) => env.APP.get(env.APP.idFromName('main'), { locationHint: 'eeur' });
export default {
  fetch(request, env) {
    if (!DYNAMIC.test(new URL(request.url).pathname)) return new Response('Topilmadi', { status: 404 });
    const headers = new Headers(request.headers);
    headers.set('x-real-ip', request.headers.get('cf-connecting-ip') || 'local');
    return app(env).fetch(new Request(request, { headers }));
  },
  async scheduled(_, env) { await app(env).tick(); },
};

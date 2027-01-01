// public/ -> dist/: hamma skript bitta faylga, CSS ham bitta faylga yig'iladi va siqiladi. Manziliga mazmunidan olingan versiya qo'shiladi, shuning uchun brauzer uzoq saqlaydi
import { cpSync, rmSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
rmSync('dist', { recursive: true, force: true }); cpSync('public', 'dist', { recursive: true });
// esbuild wrangler bilan birga keladi; topilmasa, siqilmagan holda chiqadi
const npx = (process.env.npm_config_cache || (process.env.HOME || '') + '/.npm') + '/_npx';
const BIN = ['esbuild', 'node_modules/.bin/esbuild', ...(existsSync(npx) ? readdirSync(npx).map((d) => `${npx}/${d}/node_modules/.bin/esbuild`) : [])].find((f) => { try { execFileSync(f, ['--version'], { stdio: 'ignore' }); return true; } catch { return false; } });
console.log('esbuild:', BIN || "yo'q, siqilmaydi");
const mini = (code, loader) => { if (!BIN) return code; try { return execFileSync(BIN, ['--minify-whitespace', '--minify-syntax', '--charset=utf8', '--loader=' + loader, '--log-level=error'], { input: code, maxBuffer: 1 << 26, stdio: ['pipe', 'pipe', 'ignore'] }).toString() || code; } catch { return code; } };
const src = (f) => readFileSync('public' + f, 'utf8');
let html = src('/index.html');
const own = [...html.matchAll(/^<script src="(\/[\w-]+\.js)"><\/script>\n/gm)], css = [...html.matchAll(/^<link rel="stylesheet" href="(\/[\w-]+\.css)">\n/gm)];
writeFileSync('dist/site.js', own.map((m) => mini(src(m[1]), 'js')).join('\n;\n')); writeFileSync('dist/site.css', css.map((m) => mini(src(m[1]), 'css')).join('\n'));
// i18n.js inglizcha lug'atdan keyin turadi: to'plam oxirgi skript o'rniga qo'yiladi
own.forEach((m, i) => { html = html.replace(m[0], i === own.length - 1 ? '<script src="/site.js"></script>\n' : ''); }); css.forEach((m, i) => { html = html.replace(m[0], i ? '' : '<link rel="stylesheet" href="/site.css">\n'); });
for (const f of ['/en.js', '/admin.js', '/qrcode.js']) writeFileSync('dist' + f, mini(src(f), 'js'));
const seen = new Set(), v = (f) => { seen.add(f); return createHash('sha256').update(readFileSync('dist' + f)).digest('hex').slice(0, 10); };
writeFileSync('dist/index.html', html.replace(/"(\/[\w-]+\.(?:js|css))"/g, (_, f) => `"${f}?v=${v(f)}"`));
writeFileSync('dist/privacy.html', src('/privacy.html').replace(/"(\/en\.js)"/, (_, f) => `"${f}?v=${v(f)}"`));
// http:// bilan kirganlar https:// ga o'tkaziladi ("Not secure" yozuvi chiqmasligi uchun)
const SAFE = "<script>if(location.protocol==='http:'&&/(^|\\.)topexams\\.uz$/.test(location.hostname))location.replace('https:'+location.href.slice(5))</script>";
for (const f of readdirSync('dist').filter((n) => n.endsWith('.html'))) { const t = readFileSync('dist/' + f, 'utf8'); writeFileSync('dist/' + f, t.replace(/<head[^>]*>/i, (m) => m + SAFE)); }
writeFileSync('dist/_headers', `/*
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  Content-Security-Policy: frame-ancestors 'self' https://web.telegram.org https://*.telegram.org
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
${[...seen].map((f) => `${f}\n  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable`).join('\n')}
`);

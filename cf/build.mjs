// public/ -> dist/: skript va CSS havolalariga fayl mazmuniga qarab versiya qo'shiladi
import { cpSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
rmSync('dist', { recursive: true, force: true }); cpSync('public', 'dist', { recursive: true });
const v = (f) => createHash('sha256').update(readFileSync('public' + f)).digest('hex').slice(0, 10);
writeFileSync('dist/index.html', readFileSync('public/index.html', 'utf8').replace(/(src|href)="(\/[\w-]+\.(?:js|css))"/g, (_, a, f) => `${a}="${f}?v=${v(f)}"`));
writeFileSync('dist/_headers', `/*
  X-Content-Type-Options: nosniff
  Content-Security-Policy: frame-ancestors 'self' https://web.telegram.org https://*.telegram.org
/fonts/*
  Cache-Control: public, max-age=604800
`);

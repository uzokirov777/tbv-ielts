// Til: o'zbekcha matn asosiy, inglizcha rejimda sahifadagi matnlar chizilishidan oldin almashtiriladi (lug'at: en.js)
(() => {
  const EN = window.EN, on = !!EN; window.LANG = on ? 'en' : 'uz';
  const store = (v) => { try { localStorage.setItem('lang', v); } catch {} };
  const btn = document.getElementById('lang');
  if (btn) { btn.innerHTML = `<span${on ? '' : ' class="on"'}>UZ</span><span${on ? ' class="on"' : ''}>EN</span>`; btn.setAttribute('aria-label', on ? 'Switch to Uzbek' : 'Switch to English'); btn.onclick = () => { store(on ? 'uz' : 'en'); location.reload(); }; }
  window.tr = (s) => s;
  if (!on) return;
  document.documentElement.lang = 'en';
  const esc = (s) => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
  // eng aniq (harfi ko'p) andoza birinchi tekshiriladi
  const P = Object.keys(EN).filter((k) => /\{\d+\}/.test(k)).map((k) => { const ids = []; return { n: k.replace(/\{\d+\}/g, '').length, re: new RegExp('^' + k.split(/\{(\d+)\}/).map((x, i) => (i % 2 ? (ids.push(x), '(.*?)') : esc(x))).join('') + '$'), ids, to: EN[k] }; }).sort((a, b) => b.n - a.n);
  const ONE = /(^|[^\d.,])1 (tests|points|days|questions|minutes|hours|words|phrases|terms|passages|mistakes|mocks|materials|parts|students|tasks|bands)\b/g;
  const memo = new Map(), made = new Set(); // made: tayyor inglizcha matnlar, ular qayta tarjima qilinmaydi
  const tr = (s, deep = 0) => {
    if (typeof s !== 'string' || s.length > 700 || !/[a-zA-Z]{2}/.test(s)) return s;
    if (!deep && made.has(s.trim())) return s;
    if (memo.has(s)) return memo.get(s);
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), t = m[2].replace(/\s+/g, ' '); let r = null;
    if (Object.hasOwn(EN, t)) r = EN[t];
    else { const dm = /^(\d{1,2})-([a-z]+)$/.exec(t), mo = dm && (EN[dm[2]] || (dm[2] === 'may' && 'May')); if (mo && /^[A-Z]/.test(mo)) r = `${dm[1]} ${mo}`; }
    const parts = r == null && deep < 2 ? t.split(/(?<=[.!?]) (?=[A-Z])/) : []; // bir nechta gap: har biri alohida
    const pat = (min = 0) => { for (const p of P) { if (p.n < min) return; const x = p.re.exec(t); if (x) { r = p.to.replace(/\{(\d+)\}/g, (_, n) => { const v = x[1 + p.ids.indexOf(n)] ?? ''; return tr(v, deep + 1); }); return; } } };
    if (r == null && deep < 3) { if (parts.length > 1) pat(t.length * 0.7); if (r == null && parts.length > 1) { const q = parts.map((x) => tr(x, deep + 1)); if (q.every((x, i) => x !== parts[i])) r = q.join(' '); } if (r == null) pat(); }
    r = r == null ? s : m[1] + r.replace(/\b1 more correct answers/, '1 more correct answer').replace(ONE, (_, a, w) => `${a}1 ${w.slice(0, -1)}`) + m[3];
    if (memo.size > 5000) { memo.clear(); made.clear(); } memo.set(s, r); if (r !== s && !deep) made.add(r.trim()); return r;
  };
  window.tr = tr;
  const ATTR = ['aria-label', 'placeholder', 'title', 'alt'], SKIP = 'script,style,textarea,.dm-text,.ty-text,[data-raw]';
  const text = (n) => { const v = n.nodeValue; if (!/[a-zA-Z]{2}/.test(v) || n.parentElement?.closest(SKIP)) return; const r = tr(v); if (r !== v) n.nodeValue = r; };
  const attrs = (e) => { for (const a of ATTR) if (e.hasAttribute(a)) { const v = e.getAttribute(a), r = tr(v); if (r !== v) e.setAttribute(a, r); } };
  const walk = (n) => { if (n.nodeType === 3) return text(n); if (n.nodeType !== 1) return; attrs(n); const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let x; while ((x = w.nextNode())) x.nodeType === 3 ? text(x) : attrs(x); };
  document.title = tr(document.title); walk(document.body);
  new MutationObserver((ms) => ms.forEach((m) => { if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') text(m.target); else attrs(m.target); })).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTR });
  // sertifikat rasmi canvasda chiziladi
  const C = window.CanvasRenderingContext2D?.prototype;
  if (C) for (const k of ['fillText', 'measureText']) { const f = C[k]; C[k] = function (s, ...a) { return f.call(this, tr(String(s)), ...a); }; }
})();

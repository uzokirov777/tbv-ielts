// Harakatlar. Qoida: animatsiya foydalanuvchi qilgan ishni ko'rsatadi; asosiy motiv — marker chizig'i.
(() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), EASE = 'cubic-bezier(.2,.8,.2,1)';
  const off = () => calm.matches || !Element.prototype.animate;
  const root = document.getElementById('app');

  // --- menyu belgisi bir banddan ikkinchisiga siljiydi (yon menyu va telefon pastki paneli)
  const slider = (nav, cls, sel) => {
    if (!nav) return;
    const p = document.createElement('i'); p.className = cls; p.setAttribute('aria-hidden', 'true'); nav.prepend(p);
    let was = '';
    const move = () => {
      const on = [...nav.querySelectorAll(sel)].find((a) => a.classList.contains('on') && a.offsetParent);
      if (!on) { p.style.opacity = 0; was = ''; return; }
      const n = nav.getBoundingClientRect(), r = on.getBoundingClientRect(), to = `translate(${r.left - n.left + nav.scrollLeft}px,${r.top - n.top + nav.scrollTop}px)`;
      p.style.transition = was && !off() ? '' : 'none'; // birinchi marta joyida paydo bo'ladi
      p.style.transform = to; p.style.width = r.width + 'px'; p.style.height = r.height + 'px'; p.style.opacity = 1; was = to;
    };
    new MutationObserver(move).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
    addEventListener('resize', move); document.fonts?.ready.then(move); move();
  };
  slider(document.querySelector('aside nav'), 'nav-pill', '[data-nav]');
  slider(document.querySelector('.tabbar'), 'tab-pill', '[data-tab]');
  // yuqori menyuda sichqoncha qaysi bandda bo'lsa, och belgi o'sha yerga siljiydi
  const hv = (nav) => {
    if (!nav || !matchMedia('(hover:hover)').matches) return;
    const p = document.createElement('i'); p.className = 'nav-hov'; p.setAttribute('aria-hidden', 'true'); nav.prepend(p); let shown = false;
    nav.addEventListener('pointerover', (e) => { const a = e.target.closest('a'); if (!a) return; const n = nav.getBoundingClientRect(), r = a.getBoundingClientRect(); p.style.transition = shown && !off() ? '' : 'none'; p.style.transform = `translate(${r.left - n.left}px,${r.top - n.top}px)`; p.style.width = r.width + 'px'; p.style.height = r.height + 'px'; p.style.opacity = 1; shown = true; });
    nav.addEventListener('pointerleave', () => { p.style.opacity = 0; shown = false; });
  };
  hv(document.querySelector('aside nav'));

  // --- mashq bo'limlari ostidagi chiziq oldingi joyidan yangisiga keladi
  let lastTab = null;
  const tabLine = (nav) => {
    const on = nav.querySelector('a.on'); if (!on) return;
    const x = on.offsetLeft, w = on.offsetWidth, line = document.createElement('i');
    line.className = 'pt-line'; line.style.cssText = `left:${x}px;width:${w}px`; nav.append(line); nav.classList.add('has-line');
    if (x + w > nav.scrollLeft + nav.clientWidth || x < nav.scrollLeft) nav.scrollLeft = Math.max(0, x - 40);
    if (lastTab && !off()) line.animate([{ left: lastTab.x + 'px', width: lastTab.w + 'px' }, { left: x + 'px', width: w + 'px' }], { duration: 280, easing: EASE });
    lastTab = { x, w };
  };

  // --- sonlar sanab chiqadi, halqa va ustunlar to'ladi
  const run = (ms, step) => { const t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / ms); step(1 - (1 - k) ** 3); if (k < 1) requestAnimationFrame(f); }; step(0); requestAnimationFrame(f); };
  const seen = new WeakSet();
  const once = (el) => !seen.has(el) && (seen.add(el), true);
  const countUp = (el) => {
    const s = el.textContent.trim(), m = /^(\d+(?:\.\d+)?)(%?)$/.exec(s); if (!m) return;
    const end = +m[1], half = !m[2] && end <= 9; // band 0.5 qadam bilan yuradi
    el.setAttribute('aria-label', s);
    run(900, (k) => { el.textContent = k === 1 ? s : (half ? (Math.round(end * k * 2) / 2).toString() : Math.round(end * k)) + m[2]; });
  };
  const ring = (el) => { const p = parseFloat(el.style.getPropertyValue('--p')) || 0; run(1000, (k) => el.style.setProperty('--p', p * k)); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; io.unobserve(e.target);
    const i = [...e.target.parentElement.parentElement.children].indexOf(e.target.parentElement);
    e.target.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 700, delay: Math.min(Math.max(i, 0), 8) * 60, easing: EASE, fill: 'backwards' });
  }), { threshold: .4 }) : null;

  // bajarilgan topshiriq: belgi chiziladi, matn ustidan chiziq o'tadi (har biri kuniga bir marta)
  const task = (el) => {
    const key = 'mv:' + new Date().toDateString(), txt = el.textContent.trim(); let done = [];
    try { done = JSON.parse(sessionStorage.getItem(key)) || []; } catch {}
    if (done.includes(txt)) return;
    try { sessionStorage.setItem(key, JSON.stringify([...done, txt])); } catch {}
    el.classList.add('just');
  };

  const each = (n, sel, fn) => { if (n.matches?.(sel)) fn(n); n.querySelectorAll?.(sel).forEach(fn); };
  let uid = 0;
  const enhance = (n) => {
    // yorliq bosilsa, maydon tanlansin; ekran o'quvchi ham maydon nomini aytsin
    each(n, 'label', (l) => { const f = l.nextElementSibling; if (!l.control && f?.matches('input,select,textarea') && !f.labels?.length) { f.id ||= 'fld' + ++uid; l.htmlFor = f.id; } });
    each(n, '.ptabs', (x) => once(x) && tabLine(x));
    each(n, '.stats + .tabs', (x) => { const on = x.querySelector('.on, .primary'); if (on && x.scrollWidth > x.clientWidth) x.scrollLeft = on.offsetLeft - x.offsetLeft - 16; });
    if (off()) return;
    each(n, '.res-head .band, .band.big', (x) => once(x) && countUp(x));
    each(n, '.res-head .ring', (x) => once(x) && ring(x));
    each(n, '.trow .bar i, .trow2 .bar i, .lw-bar i, .gbar i', (x) => { if (once(x) && io) { x.style.transformOrigin = 'left'; io.observe(x); } });
    each(n, '.task.ok', (x) => once(x) && task(x));
    each(n, '.fcard', (x) => once(x) && x.animate([{ opacity: 0, transform: 'translateX(28px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: EASE }));
  };
  let shown = null;
  new MutationObserver((ms) => {
    const view = root.firstElementChild;
    if (view && view !== shown && view.childNodes.length && !view.querySelector(':scope > .loading,:scope > .sk')) { // sahifa birinchi marta to'ldi
      shown = view;
      if (!off() && !document.body.classList.contains('in-exam') && !view.querySelector('.land-hero,.wh,.rz,.au,.px,.mx,.gx,.pf')) view.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' });
    }
    ms.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && enhance(n)));
  }).observe(root, { childList: true, subtree: true });

  // --- karta ag'dariladi (Collocations)
  window.flipCard = (el, swap) => {
    if (off()) return swap();
    const a = el.animate([{ transform: 'perspective(1100px) rotateY(0)' }, { transform: 'perspective(1100px) rotateY(90deg)' }], { duration: 150, easing: 'ease-in' });
    a.onfinish = () => { swap(); el.animate([{ transform: 'perspective(1100px) rotateY(-90deg)' }, { transform: 'perspective(1100px) rotateY(0)' }], { duration: 260, easing: EASE }); };
  };

  // --- tungi rejim tugmadan yoyiladi
  const btn = document.getElementById('theme');
  btn.addEventListener('click', (e) => {
    if (off() || !document.startViewTransition) return;
    e.stopImmediatePropagation();
    const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const t = document.startViewTransition(() => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'));
    t.ready.then(() => document.documentElement.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 420, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  }, true);

  // --- kirish sahifasi: kursor birinchi savolga o'zi javob beradi, qolganini mehmon davom ettiradi
  window.demoPlay = (box, answer) => {
    if (off()) return;
    let stop = false; const quit = () => { stop = true; cur.remove(); };
    const cur = document.createElement('i'); cur.className = 'dm-cur'; cur.setAttribute('aria-hidden', 'true');
    cur.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M5 3l14 8.5-6.2 1.3L9.6 19z" fill="#20142f" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    box.addEventListener('pointerdown', quit, { once: true, capture: true }); box.addEventListener('keydown', quit, { once: true, capture: true });
    const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const go = async () => {
      await wait(900); if (stop || !box.isConnected) return;
      const b = box.querySelector('[data-play]'), B = box.getBoundingClientRect(), r = b.getBoundingClientRect();
      const x = r.left - B.left + r.width * .6, y = r.top - B.top + r.height * .55;
      box.append(cur);
      await cur.animate([{ transform: `translate(${B.width * .62}px,${Math.min(B.height * .8, 330)}px)`, opacity: 0 }, { opacity: 1, offset: .2 }, { transform: `translate(${x}px,${y}px)`, opacity: 1 }], { duration: 950, easing: 'cubic-bezier(.45,.05,.2,1)', fill: 'forwards' }).finished.catch(() => {});
      if (stop) return;
      b.classList.add('press'); await wait(170); if (stop) return;
      answer(); box.append(cur); await wait(700);
      cur.animate({ opacity: [1, 0] }, { duration: 250, fill: 'forwards' }).onfinish = () => cur.remove();
    };
    const see = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { see.disconnect(); go(); } }, { threshold: .35 });
    see.observe(box.querySelector('.dm-qs'));
  };
})();

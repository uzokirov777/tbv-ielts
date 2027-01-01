// Tayyor HTML testlar uchun ko'prik. Test alohida (sandbox) oynada ishlaydi, bu fayl uning ichida turib javob va natijani saytga uzatadi.
(() => {
  const first = !window.__tx, X = (window.__tx ||= {}), up = (m) => parent !== window && parent.postMessage({ tx: 1, ...m }, '*');
  if (first) { // 1-chaqiruv: sahifa boshida. Yopiq oynada localStorage yo'q, o'rniga xotiradagi nusxasi
    for (const n of ['localStorage', 'sessionStorage']) {
      try { window[n].length; } catch {
        const m = new Map();
        const s = { getItem: (k) => (m.has(String(k)) ? m.get(String(k)) : null), setItem: (k, v) => void m.set(String(k), String(v)), removeItem: (k) => void m.delete(String(k)), clear: () => m.clear(), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } };
        Object.defineProperty(window, n, { value: s, configurable: true });
      }
    }
    return;
  }
  const EN = /[?&]lang=en\b/.test(location.search); // sayt tili
  // ---- ko'rinish: suv belgisi va Telegram havolalari o'rniga Top Exams
  const css = document.createElement('style');
  css.textContent = `.watermark-overlay,.tbv-top,.gate-more,#tbv-share,.telegram-row,.flag-btn{display:none!important}body::after{content:none!important}
    .txb{display:inline-flex;align-items:center;gap:8px;font:700 16px/1 system-ui,"Segoe UI",Roboto,sans-serif;color:#20142f;white-space:nowrap;margin-right:10px;flex:none}.txb img{width:26px;height:26px;border-radius:6px;display:block}.txb small{font-weight:500;font-size:13px;color:#65597a}
    @media(max-width:820px){button[onclick*="submitTest"],.txb small,.brand-sub,.brand-logo,.brand-logo-text,.taker-id-tag,.header-title{display:none!important}.txb{font-size:15px;margin-right:6px}.header,.topbar{padding-left:12px!important;padding-right:12px!important;gap:8px!important}
      :has(>.resizer){flex-direction:column!important}.resizer{display:none!important}:has(>.resizer)>:first-child{flex:0 0 44%!important;width:auto!important;max-width:none!important;border-bottom:3px solid #d9d2e4}:has(>.resizer)>.questions-panel,.resizer+*{flex:1 1 0!important;width:auto!important;max-width:none!important;min-height:0}
      .nav-row{overflow-x:auto!important;flex-wrap:nowrap!important;scrollbar-width:none}.nav-row>*{flex:0 0 auto!important}table{max-width:100%}table input{max-width:110px!important;min-width:0!important}}`;
  css.textContent += `.nav-row .nav-seg.current .nav-seg-label,.nav-row .nav-seg.active .nav-seg-label,.nav-row .nav-part-row.current .nav-part-label{background:#552583!important;border-color:#552583!important;color:#fff!important}`;
  // pastki panel: hamma shablonda bitta ixcham qator, faqat ochiq passage'ning raqamlari ko'rinadi
  css.textContent += `.nav-row:has(.nav-seg,.nav-part-row,.subQuestion){flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;gap:14px!important;padding:6px 16px!important;min-height:0!important;overflow-x:auto!important;scrollbar-width:none}
    .nav-row .nav-seg,.nav-row .nav-part-row{flex:0 0 auto!important;gap:8px!important;align-items:center!important}.nav-row .nav-part-row:not(:has(.current)) .nav-part-questions{display:none!important}
    .nav-row .nav-seg-questions,.nav-row .nav-part-questions{flex:0 0 auto!important;gap:4px!important}
    .nav-row .subQuestion{flex:0 0 auto!important;width:28px!important;min-width:28px!important;height:28px!important;padding:0!important;font-size:13px!important;font-weight:500!important;border-radius:5px!important}
    .nav-row .nav-seg-label,.nav-row .nav-part-label{min-width:0!important;padding:5px 10px!important;font-size:13px!important;font-weight:600!important;letter-spacing:0!important}
    .nav-row .nav-seg-progress{padding:0!important;border:0!important;background:none!important;font-size:13px!important;font-weight:500!important}
    .full-mock-title,.taker-id-tag{display:none!important}.txb{gap:10px!important;font-size:17px!important;margin-right:14px!important}.txb img{width:32px!important;height:32px!important;border-radius:8px!important}.txb small{padding-left:12px;border-left:1px solid #dfd9e8;font-size:14px!important;line-height:22px}
    .nav-row:not(:has(.nav-seg,.nav-part-row)){gap:4px!important}
    @media(max-width:820px){header h1,.header h1{display:none!important}.nav-row .subQuestion{width:34px!important;min-width:34px!important;height:34px!important}}`;
  // Listening shablonlari: pleyer matn ustida suzmaydi, telefonda keng jadval o'z ichida suriladi
  css.textContent += `html:has(.audio-player-container){scroll-padding-top:120px}.audio-player-container{top:60px!important;left:0!important;right:0!important;width:100%!important;max-width:none!important;transform:none!important;height:46px!important;border:0!important;border-bottom:1px solid #e0e0e0!important;border-radius:0!important;box-shadow:none!important;padding:0 20px!important}.audio-player-container~.main-container{margin-top:118px!important}
    body:has(>.txtop){margin:0!important}.txtop{display:flex;align-items:center;height:60px;padding:0 20px;background:#fff;border-bottom:1px solid #dfd9e8}
    @media(max-width:820px){.nav-arrows{display:none!important}.main-container table,.container table{display:block!important;overflow-x:auto!important;max-width:100%!important}.main-container td,.container td{min-width:110px}.container{padding:18px!important;margin:16px 0!important}body:has(>.container){padding:0 12px 24px!important}.bottom-bar .actions{max-width:100%;overflow-x:auto;scrollbar-width:none}.bottom-bar .actions>*{flex:none}.bottom-bar .nav{flex-wrap:nowrap!important;overflow-x:auto;max-width:100%;scrollbar-width:none}.bottom-bar .nav>*{flex:none}
      .bottom-bar:has(.bb-left){height:auto!important;flex-direction:column!important;align-items:stretch!important;gap:8px!important;padding:8px 12px!important}.bb-left,.bb-center{display:flex!important;align-items:center;gap:8px;max-width:100%;min-width:0;overflow-x:auto;scrollbar-width:none}.bb-center>*,.q-nav-container>*{flex:none!important}.q-nav-container{flex-wrap:nowrap!important}#test-pages-container{padding-bottom:70px}}`;
  document.head.append(css);
  const logo = () => { const s = document.createElement('span'); s.className = 'txb'; s.innerHTML = '<img src="/icon.png" alt="">Top Exams <small>topexams.uz</small>'; return s; };
  const dress = () => {
    document.querySelectorAll('a[href*="t.me/"],img[alt*="topic_based"],.brand-logo-img,.brand img').forEach((e) => {
      if (e.closest('.txb')) return; // o'zimizning belgi
      const bar = e.closest('.brand,.header,.topbar,.topbar-left,.top-bar,header,.exam-header'); if (bar && !bar.querySelector('.txb') && !document.querySelector('.txb') && !e.closest('.modal,#results-modal,footer')) e.before(logo());
      e.remove();
    });
    if (/topic_based|TBV/.test(document.body.textContent)) { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/topic_based|TBV_Library/.test(n.data) && !/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) n.data = n.data.replace(/(?:https?:\/\/)?t\.me\/\w+|@topic_based_vocabulary|@TBV_Library/g, 'topexams.uz'); }
  };
  dress();
  document.querySelectorAll('.txb').forEach((e) => { e.innerHTML = logo().innerHTML; const n = e.nextElementSibling; if (n?.tagName === 'A' && !n.textContent.trim() && !n.querySelector('img,svg')) n.remove(); const h = e.parentElement; if (h.matches('.header,header,.topbar') && h.firstElementChild !== e) h.prepend(e); });
  if (!document.querySelector('.txb') && location.protocol !== 'about:') { // tepasi yo'q shablon
    const bar = document.createElement('div'), st = getComputedStyle(document.body); bar.className = 'txtop'; bar.append(logo()); bar.style.margin = `-${st.paddingTop} -${st.paddingRight} 0 -${st.paddingLeft}`; document.body.prepend(bar);
  }
  document.querySelectorAll('.brand-logo,.brand-logo-text').forEach((e) => { if (/^IELTS\s*\.?$/.test(e.textContent.trim())) e.style.display = 'none'; });
  const has = (n) => { try { return typeof (0, eval)(n) !== 'undefined'; } catch { return false; } }, get = (n) => (0, eval)(n);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const words = (e) => { if (!e) return ''; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), o = []; let n; while ((n = w.nextNode())) o.push(n.data); return clean(o.join(' ')); };
  const fieldsOf = (names) => names.flatMap((n) => $$(`input[name="${n}"],select[name="${n}"],textarea[name="${n}"],#${CSS.escape(n)}:is(input,select),[data-name="${n}"],.slot[data-q="${n.replace(/^q/, '')}"]`));
  const other = (box, own) => $$('input:not([type=button]),select,.slot,[data-name]', box).some((e) => !own.includes(e) && e.type !== 'search' && !e.closest('.a11y,#a11y-panel'));
  // savol matni: maydon turgan eng kichik mazmunli blok
  function textOf(own, opts) {
    let b = own[0]?.parentElement, t = '';
    own.forEach((e) => e.setAttribute('data-txown', ''));
    const read = (box) => { const c = box.cloneNode(true); $$('script,style,button,audio,.explain', c).forEach((e) => e.remove()); $$('input[type=text],input:not([type]),select,.slot', c).forEach((e) => e.replaceWith(e.hasAttribute('data-txown') ? ' _____ ' : ' … ')); return words(c); };
    const bare = (s) => { let x = s; opts.forEach((o) => { x = x.replace(o.text, ' '); }); return clean(x.replace(/_____|…|\b[A-Z]\b|[\d.)–-]/g, ' ')); };
    for (let i = 0; b && i < 9 && b !== document.body; i++, b = b.parentElement) { const s = read(b); if (t && bare(t).length > 2 && other(b, own)) break; if (own.every((e) => b.contains(e)) && bare(s).length > 14) { t = s; break; } if (i > 1 && other(b, own) && s.length > 500) break; t = s; }
    if (own[0]?.type === 'radio' || own[0]?.type === 'checkbox' || own[0]?.dataset?.value) opts.forEach((o) => { t = t.replace(o.text, ' '); });
    own.forEach((e) => e.removeAttribute('data-txown'));
    t = clean(t); const g = t.indexOf('_____'); // uzun konspektdan faqat bo'sh joy atrofi
    if (g > -1 && t.length > 200) { let a = Math.max(0, g - 110), z = Math.min(t.length, g + 95); if (a) a = t.indexOf(' ', a) + 1; if (z < t.length) z = t.lastIndexOf(' ', z); t = (a ? '… ' : '') + t.slice(a, z) + (z < t.length ? ' …' : ''); }
    return t.slice(0, 400);
  }
  // bir blokda bir nechta savol bo'lsa ("16 ... 17 ... 18 ..."), faqat o'zinikini qoldiradi
  const cut = (n, t) => { const v = cut0(n, t).replace(new RegExp(`^${n}[.)]?\\s+(?=\\S*[A-Za-z_])`), ''); return v || t; };
  const cut0 = (n, t) => { const m = new RegExp(`(?:^|\\s)${n}[.)]?\\s+(.+?)(?=\\s${n + 1}[.)]?\\s|$)`).exec(t); return m && (new RegExp(`(?:^|\\s)${n - 1}[.)]?\\s`).test(t.slice(0, m.index + 1)) || new RegExp(`\\s${n + 1}[.)]?\\s`).test(t)) && /[a-z]{2}/i.test(m[1]) && !/^(and|or|to)\b.{0,3}$/i.test(m[1]) ? clean(m[1]) : t; };
  const optsOf = (own) => own.flatMap((e) => {
    if (e.tagName === 'SELECT') return [...e.options].filter((o) => o.value).map((o) => ({ v: o.value, text: clean(o.textContent) }));
    if (e.type === 'radio' || e.type === 'checkbox') { const l = e.closest('label') || document.querySelector(`label[for="${CSS.escape(e.id || '-')}"]`) || e.parentElement; const t = words(l) || clean(e.nextSibling?.textContent); return [{ v: e.value === 'on' ? clean(e.nextSibling?.textContent || t).charAt(0) : e.value, text: t }]; }
    return e.dataset?.value ? [{ v: e.dataset.value, text: words(e) }] : [];
  });
  const typeOf = (own, opts, multi) => { const v = opts.map((o) => o.v.toUpperCase()); if (v.includes('NOT GIVEN')) return v.includes('YES') ? 'Yes/No/Not Given' : 'True/False/Not Given'; if (multi) return 'Multiple choice'; if (own[0]?.tagName === 'SELECT' || own[0]?.classList?.contains('slot')) return 'Matching'; return opts.length ? 'Multiple choice' : 'Note completion'; };
  const item = (n, names, answers, explain, multi) => {
    const own = fieldsOf(names), opts = optsOf(own), type = typeOf(own, opts, multi);
    const options = opts.map((o) => (/^[A-Za-z]$/.test(o.v) ? `${o.v.toUpperCase()}) ${o.text.replace(new RegExp(`^\\(?${o.v}\\b[.):]?\\s*`, 'i'), '') || o.v}` : o.v));
    return { n, q: cut(n, textOf(own, opts)) || `${n}-savol`, type, options: [...new Set(options)].slice(0, 14), answers: answers.map(String).filter(Boolean).slice(0, 12), explain: clean(explain).slice(0, 600) };
  };

  // ---- shablonlar
  let A = null;
  if (has('submitted') && get('submitted') && typeof get('submitted') === 'object') { /* bir faylda bir nechta imtihon: qo'llanmaydi */ } else if (has('answerKey') && (has('getUserAnswer') || has('getUser'))) {
    const key = get('answerKey'), ex = has('answerExplanations') ? get('answerExplanations') : {}, two = has('getUser');
    const ents = Object.keys(key).map((k) => { const m = /^q?(\d+)(?:[_-](\d+))?$/.exec(k); return m && { k, a: +m[1], b: +(m[2] || (Array.isArray(key[k]) && document.querySelector(`input[type=checkbox][name="${k}"]`) ? +m[1] + key[k].length - 1 : m[1])) }; }).filter(Boolean).sort((x, y) => x.a - y.a);
    const list = (v) => (Array.isArray(v) ? v : [v]);
    A = {
      items: () => ents.flatMap((e) => Array.from({ length: e.b - e.a + 1 }, (_, i) => item(e.a + i, [e.k], list(key[e.k]), ex[e.k] || ex[e.a], e.b > e.a))),
      rows: () => ents.flatMap((e) => {
        if (e.b > e.a) { const c = $$(`input[name="${e.k}"]:checked`).map((x) => x.value), r = list(key[e.k]).map((x) => String(x).toUpperCase()), hit = c.filter((x) => r.includes(x.toUpperCase())).length; return Array.from({ length: e.b - e.a + 1 }, (_, i) => ({ n: e.a + i, given: c.join(', '), ok: i < hit })); }
        const v = two ? get('getUser')(e.a) : get('getUserAnswer')(e.k); return [{ n: e.a, given: v || '', ok: !!(two ? get('isOk')(e.a, v) : get('isAnswerCorrect')(e.k, v)) }];
      }),
      done: () => has('submitted') && !!get('submitted'), submit: () => get('submitTest')(),
    };
  } else if (has('DATA') && get('DATA')?.questionIds && has('getAnswer')) { // Listening: har part alohida oynada
    const D = get('DATA'), key = (q) => get('correctAnswer')(q);
    A = {
      items: () => D.questionIds.map((q) => { const mn = has('multipleNameFor') ? get('multipleNameFor')(q) : ''; return item(+q, [mn || 'q' + q], String(key(q)).split(/\s*\/\s*/), '', !!mn); }),
      rows: () => D.questionIds.map((q) => ({ n: +q, given: String(get('getAnswer')(q) || ''), ok: !!get('getAnswer')(q) && get('isCorrect')(q) })),
      done: () => !!get('review'), submit: () => { if (!get('review')) get('finish')(); },
      state: () => get('collectAnswers')(), restore: (s) => get('restoreAnswers')(s),
    };
  } else if (has('CONFIG_DATA') && get('CONFIG_DATA')?.answerKey && document.getElementById('finish-btn')) { // Listening, eski ko'rinish
    const D = get('CONFIG_DATA'), low = (v) => clean(v).toLowerCase(), key = (q) => Object.values(D.answerKey).map((o) => o?.['q' + q]).find((v) => v != null) ?? '';
    const val = (q) => { const r = document.querySelector(`input[name="q${q}"]:checked`); return r ? r.value : document.querySelector(`input[name="q${q}"]:not([type=radio]):not([type=checkbox]),select[name="q${q}"]`)?.value || ''; };
    let over = false; document.getElementById('finish-btn').addEventListener('click', () => { over = true; });
    A = {
      items: () => D.questionList.map((q) => item(+q, ['q' + q], [].concat(key(q)), '')),
      rows: () => D.questionList.map((q) => ({ n: +q, given: val(q), ok: !!val(q) && [].concat(key(q)).some((x) => low(x) === low(val(q))) })),
      done: () => over, submit: () => { if (!over) document.getElementById('finish-btn').click(); },
    };
  } else if (has('correctAnswers') && has('checkAnswers')) {
    const key = get('correctAnswers');
    const table = () => $$('#result-details tbody tr').map((r) => [...r.cells].map((c) => clean(c.textContent))).filter((c) => /^\d+$/.test(c[0]));
    const nums = () => Object.keys(key).map((k) => [k, +(/(\d+)$/.exec(k)?.[1] || 0)]).filter((x) => x[1]);
    const val = (k) => { const e = document.getElementById(k); return (e && 'value' in e && !['radio', 'checkbox'].includes(e.type) ? e.value : (() => { const r = document.querySelector(`input[name="${k}"]:checked`); return r && (r.value !== 'on' && r.value.length < 3 ? r.value : clean((r.nextSibling?.textContent || '').trim() || r.closest('label')?.textContent).charAt(0)); })()) || ''; };
    let tab = null; const orig = get('checkAnswers');
    window.checkAnswers = function (...a) { const r = orig.apply(this, a); tab = table(); setTimeout(() => finishUp(), 0); return r; };
    A = {
      items: () => { const pre = new Map(); nums().forEach(([k, n]) => { const own = fieldsOf([k]); if (own.length) pre.set(n, cut(n, textOf(own, optsOf(own)))); }); // matn javoblar ko'rsatilishidan OLDIN olinadi
        orig(); const t = table(); const pair = {}; $$('input[type=checkbox][name]').forEach((c) => { const m = /(\d+)\D+(\d+)$/.exec(c.name); if (m) for (let i = +m[1]; i <= +m[2]; i++) pair[i] = c.name; });
        const rows = t.length ? t.map((c) => [+c[0], c[2]]) : nums().map(([k, n]) => [n, key[k]]);
        return rows.sort((x, y) => x[0] - y[0]).map(([n, c]) => { const k = nums().find((x) => x[1] === n)?.[0], a = k ? key[k] : String(c).split(/\s*,\s*/); return { ...item(n, [pair[n] || k || 'q' + n], Array.isArray(a) ? a : [a], '', !!pair[n]), ...(pre.get(n) ? { q: pre.get(n) } : {}) }; }); },
      rows: () => { if (!tab) { orig(); tab = table(); } return tab.length ? tab.map((c) => ({ n: +c[0], given: c[1] === 'No Answer' ? '' : c[1], ok: /✓|Correct/.test(c[3]) && !/Incorrect/.test(c[3]) })) : nums().map(([k, n]) => { const v = val(k); return { n, given: v, ok: [].concat(key[k]).some((x) => String(x).toLowerCase() === clean(v).toLowerCase()) }; }); },
      filled: () => { const k = nums(), c = [...new Set($$('input[type=checkbox]:checked').map((x) => x.name))].length; return k.some(([x]) => document.getElementById(x) || document.querySelector(`input[name="${x}"]`)) ? k.filter(([x]) => val(x)).length + c : null; },
      done: () => !!tab, submit: () => { if (!tab) window.checkAnswers(); },
    };
  }

  // sarlavhalar: "READING PASSAGE 2" dan keyingi nom va savollar oralig'i
  const heads = () => { const out = []; $$('h1,h2,h3,h4').forEach((h) => { const t = clean(h.textContent), p = /^READING PASSAGE\s*(\d)?$/i.exec(t), q = /^(?:Section \d+\s*)?Questions?\s*(\d+)\s*[–-]\s*(\d+)/i.exec(t), l = out[out.length - 1]; if (p) out.push({ no: +p[1] || 0, title: '', a: 0, b: 0 }); else if (l && !l.title && !q && t.length > 2) l.title = t.slice(0, 90); else if (l && q && h.tagName === 'H3' && !l.a) { l.a = +q[1]; l.b = +q[2]; } }); return out; };

  // ---- to'rt bo'lakli tashqi oyna: ichki oynalar bilan gaplashadi
  // faollik: test ichidagi harakat va audio saytga bildiriladi, vaqt to'g'ri sanalsin
  let told = 0; const act = () => { if (Date.now() - told > 15000) { told = Date.now(); up({ t: 'act' }); } };
  ['pointerdown', 'keydown', 'scroll', 'touchstart', 'mousemove', 'wheel'].forEach((e) => addEventListener(e, act, { passive: true, capture: true }));
  setInterval(() => { if ($$('audio').some((a) => !a.paused)) act(); }, 15000);
  // ---- matnni belgilash: tanlanishi bilan "Highlight" va "Izoh" taklif qilinadi. Oyna faqat tashqariga bosilganda yopiladi (click emas: tanlashdan keyingi click uni darrov yopib qo'yardi)
  let marks = [], drawMarks = () => {};
  const marker = (roots) => {
    const css2 = document.createElement('style'), box = document.createElement('div'); let cur = null, on = null;
    css2.textContent = `#selbar{display:none!important}.txhl{background:#ffe27a!important;color:#20142f!important;border-radius:2px;cursor:pointer;-webkit-box-decoration-break:clone;box-decoration-break:clone}.txhl.nt{border-bottom:2px solid #552583}
      .txh{position:fixed;z-index:9999;display:none;gap:2px;padding:4px;border-radius:12px;background:#20142f;box-shadow:0 6px 20px #20142f40;font:600 14px/1.2 system-ui,"Segoe UI",Roboto,sans-serif}.txh.on{display:flex;align-items:center;flex-wrap:wrap}.txh button{display:flex;align-items:center;gap:7px;margin:0;padding:10px 12px;border:0;border-radius:9px;background:none;color:#fff;font:inherit;cursor:pointer}.txh button:hover,.txh button:focus-visible{background:#ffffff24;outline:0}.txh i{width:14px;height:14px;border-radius:4px;background:#ffe27a}
      .txh textarea{display:block;width:240px;max-width:70vw;height:64px;margin:4px;padding:8px;border:0;border-radius:8px;background:#fff;color:#20142f;font:400 16px/1.4 system-ui,"Segoe UI",Roboto,sans-serif;resize:none}.txh p{margin:0;padding:8px 10px;max-width:260px;color:#fff;font-weight:400;white-space:pre-wrap;overflow-wrap:anywhere}`;
    box.className = 'txh'; box.setAttribute('role', 'toolbar'); box.setAttribute('aria-label', (EN ? 'Highlight text' : 'Matnni belgilash')); document.head.append(css2); document.body.append(box);
    const hide = () => { box.classList.remove('on'); cur = on = null; }, texts = (r) => { const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT, (n) => (n.parentElement.closest('select,script,style,textarea') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT)), o = []; let n; while ((n = w.nextNode())) o.push(n); return o; };
    const at = (r, node, off) => { let k = 0; for (const t of texts(r)) { if (t === node) return k + off; k += t.length; } return k; };
    const clear = () => roots.forEach((r) => { r.querySelectorAll('.txhl').forEach((m) => m.replaceWith(...m.childNodes)); r.normalize(); });
    drawMarks = () => { clear(); marks.forEach((m, i) => { const r = roots[m.r]; if (!r) return; let k = 0; for (const t of texts(r)) { const a = Math.max(m.s - k, 0), b = Math.min(m.e - k, t.length), len = t.length; if (a < b && t.data.slice(a, b).trim()) { let x = t; if (b < len) x.splitText(b); if (a) x = x.splitText(a); const h = document.createElement('mark'); h.className = 'txhl' + (m.n ? ' nt' : ''); h.dataset.i = i; if (m.n) h.title = m.n; x.replaceWith(h); h.append(x); } k += len; if (k >= m.e) break; } }); };
    const save = () => { drawMarks(); up({ t: 'hl', h: marks }); };
    const place = (q) => { box.classList.add('on'); const w = box.offsetWidth, h = box.offsetHeight, below = matchMedia('(pointer:coarse)').matches || q.top < h + 70; box.style.left = Math.max(8, Math.min(innerWidth - w - 8, q.left + q.width / 2 - w / 2)) + 'px'; box.style.top = Math.max(8, Math.min(innerHeight - h - 8, below ? q.bottom + 14 : q.top - h - 8)) + 'px'; };
    const btn = (html, fn) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = html; b.onclick = fn; return b; };
    const add = (n) => { if (!cur) return null; const { r, s, e } = cur; let a = s, b = e, note = n || ''; marks = marks.filter((m) => { if (m.r !== r || m.e < a || m.s > b) return true; a = Math.min(a, m.s); b = Math.max(b, m.e); if (m.n && !note) note = m.n; return false; }); marks.push({ r, s: a, e: b, ...(note ? { n: note } : {}) }); getSelection().removeAllRanges(); save(); return marks.length - 1; };
    const note = (i, q) => { const m = marks[i], t = document.createElement('textarea'); t.value = m.n || ''; t.maxLength = 300; t.placeholder = (EN ? 'Write a note' : 'Izoh yozing'); t.setAttribute('aria-label', (EN ? 'Note' : 'Izoh')); on = i; box.replaceChildren(t, btn((EN ? 'Save' : 'Saqlash'), () => { const v = t.value.trim(); if (v) m.n = v; else delete m.n; save(); hide(); })); place(q); t.focus(); };
    const offer = () => {
      if (on != null) return; const s = getSelection(); if (!s || s.isCollapsed || !s.toString().trim()) { if (cur) hide(); return; }
      const g = s.getRangeAt(0), r = roots.findIndex((x) => x.contains(g.startContainer) && x.contains(g.endContainer)); if (r < 0 || g.startContainer.nodeType !== 3 && !g.toString().trim()) return;
      const len = g.toString().length, st = g.startContainer.nodeType === 3 ? at(roots[r], g.startContainer, g.startOffset) : at(roots[r], texts(roots[r]).find((t) => g.intersectsNode(t)), 0), en = g.endContainer.nodeType === 3 ? at(roots[r], g.endContainer, g.endOffset) : st + len; if (en <= st) return;
      const q = g.getBoundingClientRect(); cur = { r, s: st, e: en }; box.replaceChildren(btn('<i></i>Highlight', () => { add(); hide(); }), btn((EN ? 'Note' : 'Izoh'), () => { const i = add(); if (i != null) note(i, q); }), ...wordBtn(g, q)); place(q);
    };
    // qisqa bo'lak (so'z yoki ibora) tanlansa, gapi bilan birga o'quvchining lug'atiga qo'shiladi
    const wordBtn = (g, q) => {
      const w = clean(g.toString()).replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, ''); if (!w || w.length > 50 || w.split(' ').length > 5) return [];
      let el = g.commonAncestorContainer; el = (el.nodeType === 3 ? el.parentElement : el).closest('p,li,td,h1,h2,h3,h4,label') || (el.nodeType === 3 ? el.parentElement : el);
      const t = clean(el.textContent), i = t.indexOf(w), a = i < 0 ? 0 : Math.max(t.lastIndexOf('. ', i), t.lastIndexOf('? ', i), t.lastIndexOf('! ', i)) + 1, z = i < 0 ? -1 : t.slice(i + w.length).search(/[.!?](\s|$)/);
      const c = i < 0 ? '' : t.slice(a, z < 0 ? undefined : i + w.length + z + 1).trim();
      const word = c.startsWith(w) && /^[A-Z][a-z]/.test(w) && !/ [A-Z]/.test(w) ? w[0].toLowerCase() + w.slice(1) : w;
      return [btn(EN ? 'Save word' : "Lug'atga", () => { up({ t: 'word', w: word, c: c.length > 300 ? '' : c }); getSelection().removeAllRanges(); cur = null; const p = document.createElement('p'); p.textContent = EN ? 'Saving…' : 'Saqlanyapti…'; box.replaceChildren(p); place(q); told2 = (ok) => { p.textContent = ok ? (EN ? 'Added to your words' : "Lug'atingizga qo'shildi") : (EN ? 'Could not save it' : "Saqlab bo'lmadi"); setTimeout(() => { if (p.isConnected) hide(); }, 1400); }; })];
    };
    let told2 = null; addEventListener('message', (e) => { if (e.source === parent && e.data?.tx && e.data.t === 'worded' && told2) { told2(e.data.ok); told2 = null; } });
    let T; document.addEventListener('mouseup', (e) => { if (!box.contains(e.target)) setTimeout(offer, 0); }, true);
    document.addEventListener('selectionchange', () => { if (box.contains(document.activeElement)) return; clearTimeout(T); T = setTimeout(offer, 350); });
    box.addEventListener('mousedown', (e) => { if (e.target.tagName !== 'TEXTAREA') e.preventDefault(); });
    for (const n of ['mousedown', 'touchstart']) document.addEventListener(n, (e) => { if (!box.contains(e.target)) { if (on != null || !getSelection().toString()) hide(); else if (n === 'mousedown') hide(); } }, { capture: true, passive: true });
    document.addEventListener('scroll', (e) => { if (on == null && !box.contains(e.target)) hide(); }, true);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
    document.addEventListener('click', (e) => { const h = e.target.closest?.('.txhl'); if (!h || getSelection().toString()) return; const i = +h.dataset.i, m = marks[i], q = h.getBoundingClientRect(); on = i; const l = []; if (m.n) { const p = document.createElement('p'); p.textContent = m.n; l.push(p); } l.push(btn(m.n ? (EN ? 'Edit note' : "Izohni o'zgartirish") : (EN ? 'Note' : 'Izoh'), () => note(i, q)), btn((EN ? 'Delete' : "O'chirish"), () => { marks.splice(i, 1); save(); hide(); })); box.replaceChildren(...l); place(q); });
  };
  // ---- bitta tepa qator: chiqish, belgi, vaqt, topshirish. Saytning o'z qatori yashiriladi
  const mobile = matchMedia('(max-width:820px)'), head = location.protocol !== 'about:' && document.querySelector('.txb')?.closest('.header,header,.topbar,.txtop');
  const bar = () => {
    if (!head) return;
    const back = document.createElement('button'), send = document.createElement('button'), right = head.querySelector('.header-right');
    back.type = send.type = 'button'; back.className = 'txk'; back.setAttribute('aria-label', 'Chiqish'); back.title = 'Chiqish'; back.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5m6 6-6-6 6-6"/></svg>';
    send.className = 'txs'; send.textContent = (EN ? 'Submit' : 'Topshirish'); back.onclick = () => up({ t: 'back' }); send.onclick = () => up({ t: 'ask' });
    document.querySelector('.txb').before(back); (right || head).append(send); if (!right) send.style.marginLeft = 'auto';
    $$('button').forEach((b) => { if (b !== send && /^(Submit Test|Check Answers)$/i.test(clean(b.textContent))) b.style.setProperty('display', 'none', 'important'); });
    const c = document.createElement('style');
    c.textContent = `.txk{flex:none;display:grid;place-items:center;width:38px;height:38px;margin:0 10px 0 0!important;padding:0!important;border:1px solid #dfd9e8;border-radius:10px;background:#fff;color:#20142f;cursor:pointer}.txs{flex:none;margin:0;padding:9px 18px!important;border:0!important;border-radius:10px!important;background:#3d1a68!important;color:#fff!important;font:600 15px/1.2 system-ui,"Segoe UI",Roboto,sans-serif;cursor:pointer}.txs:hover{background:#552583!important}.txk:hover{background:#f4f1f8}.txk:focus-visible,.txs:focus-visible,.txt button:focus-visible{outline:2px solid #552583;outline-offset:2px}
      #pause-btn{font-variant-emoji:text}.txt{display:none}
      @media(max-width:820px){input,select,textarea{font-size:16px!important}.header,header,.topbar{padding:0 10px!important}.header-right{gap:6px!important;margin-left:auto}.timer-box{padding:7px 9px!important;gap:6px!important;font-size:14px!important}.txm,.txm p{text-align:left!important}.txk{margin-right:8px!important}.txs{padding:10px 12px!important;font-size:14px!important}.txb{font-size:0!important;gap:0!important;margin-right:0!important}.txb small{display:none!important}
        body.txr .part-header{display:none!important}body.txr .txt{display:flex;gap:4px;margin:8px 12px;padding:4px;border-radius:12px;background:#f1edf6;flex:none}.txt button{flex:1;padding:9px 8px;border:0;border-radius:9px;background:none;color:#65597a;font:600 15px/1.2 system-ui,"Segoe UI",Roboto,sans-serif;cursor:pointer}.txt button[aria-pressed=true]{background:#fff;color:#20142f;box-shadow:0 1px 3px #20142f26}
        body.txr .txg{display:grid!important;grid-template:minmax(0,1fr)/minmax(0,1fr)!important}body.txr .txg>*{grid-area:1/1!important;border-bottom:0!important;width:auto!important;height:auto!important;max-height:none!important;min-width:0}body.txr:not(.txq) .txg>.txv,body.txr.txq .txg>.txm{visibility:hidden!important;pointer-events:none}}`;
    document.head.append(c);
    const split = $$('.resizer').filter((r) => r.nextElementSibling && r.previousElementSibling); // matn | savollar bo'lingan joylar
    split.forEach((r) => { r.parentElement.classList.add('txg'); r.previousElementSibling.classList.add('txm'); r.nextElementSibling.classList.add('txv'); });
    if (split.length) {
      marker(split.flatMap((r) => [r.previousElementSibling, r.nextElementSibling]));
      const t = document.createElement('div'); t.className = 'txt'; t.setAttribute('role', 'group'); t.innerHTML = '<button type="button" aria-pressed="true">' + (EN ? 'Text' : 'Matn') + '</button><button type="button" aria-pressed="false">' + (EN ? 'Questions' : 'Savollar') + '</button>';
      const go = (q) => { document.body.classList.toggle('txq', q); [...t.children].forEach((b, i) => b.setAttribute('aria-pressed', String(!!i === q))); };
      t.children[0].onclick = () => go(false); t.children[1].onclick = () => go(true); head.after(t); document.body.classList.add('txr');
      document.addEventListener('click', (e) => { if (e.target.closest?.('.subQuestion')) go(true); else if (e.target.closest?.('.nav-seg-label,.nav-part-label,.nav-seg')) go(false); }, true);
    }
    if (split.length) skin();
    up({ t: 'bar' });
  };
  // ---- Listening shablonlari ham shu ko'rinishda (to'rt xil shablon, ichki oynalar ham)
  const lskin = () => {
    if (!document.querySelector('.audio-player-container,.player .play-btn,.audio-player-wrapper,.audio .play,#frameWrap')) return;
    const c = document.createElement('style'), N = 'body:not(.txdone)';
    c.textContent = `:root,body:not(.dark,.contrast-dark,.dark-mode){--blue:#552583!important;--blue-dark:#3d1a68!important;--accent:#552583!important;--accent-2:#3d1a68!important;--accent-color:#552583!important;--bg-panel:#f6f3fa!important;--answered-bg:#3d1a68!important;--answered-border:#3d1a68!important;--answered-text:#fff!important}
      body,body .shell,body button,body input,body select{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important}body,.l-scroll,.main-wrap,.question-part,#content,#test-pages-container{text-align:left}
      .txk{border-radius:50%!important}.txs{border-radius:99px!important;padding:11px 22px!important}.icon-btn{width:40px;height:40px;padding:0!important;border-radius:50%!important}.header-title{display:none!important}
      .header-btn,#settingsBtn{border:1px solid #d6cce4!important;border-radius:99px!important;padding:8px 16px!important;background:#fff!important;color:#20142f!important;font-size:14px!important;font-weight:600!important}header.header h1{display:none!important}
      #play-pause-btn,.play-btn,.audio .play,.audio-player>button,.audio-player .play-pause-btn{display:grid!important;place-items:center;flex:none;width:46px!important;height:46px!important;padding:0!important;border:0!important;border-radius:50%!important;background:#fdc741!important;color:#20142f!important;box-shadow:0 8px 18px -8px #c98708!important}#play-pause-btn svg{fill:#20142f!important}
      .audio-player-container{height:62px!important;background:#fff!important}.audio-player-container~.main-container{margin-top:134px!important}.player,.audio{background:#fff!important}.player-info{color:#20142f!important;font-weight:600!important}#bar-fill,.fillbar,.progress-fill{background:#552583!important}input[type=range]{accent-color:#552583!important}#speed-btn,#speed,.playback-speed{border:1px solid #d6cce4!important;border-radius:99px!important;padding:7px 12px!important;background:#fff!important;color:#20142f!important;font-weight:600}
      .mode-toggle,.seg-toggle{border-radius:99px!important;border-color:#d6cce4!important}.tabbar{gap:8px!important;background:#fff!important}.tabbar .tab{border:1.500px solid #d6cce4!important;border-radius:99px!important;background:#fff!important;color:#20142f!important;font-weight:600!important}.tabbar .tab.active{border-color:#3d1a68!important;background:#3d1a68!important;color:#fff!important}
      body:not(.dark,.contrast-dark,.dark-mode) :is(.l-scroll,.main-container,#main-shell,#left-pane,.pane.left,#test-pages-container,.content){background:#f6f3fa!important}body:not(.dark,.contrast-dark,.dark-mode){background:#f6f3fa!important}
      .part-header{border:0!important;border-radius:18px!important;padding:16px 20px!important;background:#3d1a68!important;color:#fff!important}.part-header *{color:#fff!important}.question-part .questions-container{padding:22px 24px!important;border-radius:22px;background:#fff;box-shadow:0 14px 26px -22px #20142f66}.main-container{padding-bottom:30px}.question-prompt+div{max-width:100%}
      .group,section.group{border:0!important;border-radius:22px!important;box-shadow:0 1px 2px #20142f12,0 14px 26px -22px #20142f66!important}.group{background:#fff!important}body:is(.dark,.contrast-dark,.dark-mode) .group{background:#231a30!important}.txqh{width:fit-content;padding:6px 15px!important;border-radius:99px;background:#3d1a68;color:#fff!important;font-size:15px!important;font-weight:600!important;letter-spacing:0!important;text-transform:none!important}.instruction{border:0!important;border-radius:14px!important;background:#f6f3fa!important;color:inherit!important}.cbox{border:0!important;border-radius:16px!important;background:#f6f3fa!important;box-shadow:none!important}
      ${N} :is(.group,.question,.questions-container,.content,.l-inner) :is(input[type=text],input:not([type])),${N} input.answer-input{box-sizing:border-box!important;max-width:100%;height:40px!important;min-height:40px;padding:7px 13px!important;border:1.500px solid #d6cce4!important;border-radius:12px!important;background:#fff;color:#20142f;font-weight:600}${N} :is(.group,.question,.questions-container,.content,.l-inner) :is(input[type=text],input:not([type])):focus{outline:3px solid #fdc74199!important;border-color:#3d1a68!important}${N} :is(.group,.question,.questions-container) select{min-height:40px;padding:7px 12px!important;border:1.500px solid #d6cce4!important;border-radius:12px!important;background:#fff;color:#20142f;font-weight:600}
      ${N} .l-inner .group label:has(>input[type=radio]),${N} .l-inner .group label:has(>input[type=checkbox]),${N} .multi-choice-option,${N} .choice{display:flex!important;align-items:center;gap:8px;margin:8px 0!important;padding:11px 16px!important;border:1.500px solid #d6cce4!important;border-radius:16px!important;background:#fff;color:#20142f;cursor:pointer;transition:background .15s,border-color .15s}${N} .multi-choice-option label{flex:1;margin:0!important}${N} .l-inner .group label:has(>input:checked),${N} .multi-choice-option:has(input:checked),${N} .choice:is(.selected,.active,.chosen,.on,.sel){border-color:#3d1a68!important;background:#3d1a68!important;color:#fff!important}${N} .l-inner .group label:has(>input:checked) *,${N} .multi-choice-option:has(input:checked) *,${N} .choice:is(.selected,.active,.chosen,.on,.sel) *{color:#fff!important}${N} :is(.l-inner .group label,.multi-choice-option) input{accent-color:#fdc741}
      .nav-row,.bottom-bar{min-height:62px!important;border-top:1px solid #e6dff0!important;background:#fff!important;box-shadow:none!important}.nav-row .nav-seg-label{padding:8px 15px!important;border-radius:99px!important}.nav-row .subQuestion,.q-nav-item,.bottom-bar .nav>div{display:grid!important;place-items:center;flex:none!important;width:36px!important;min-width:36px!important;height:36px!important;padding:0!important;border-radius:50%!important;font-size:14px!important;font-weight:600!important}${N} :is(.nav-row .subQuestion,.q-nav-item,.bottom-bar .nav>div){border:1.500px solid #d6cce4!important;background:#fff!important;color:#65597a!important}${N} :is(.nav-row .subQuestion,.q-nav-item,.bottom-bar .nav>div):is(.answered,.done,.filled){border-color:#3d1a68!important;background:#3d1a68!important;color:#fff!important}${N} :is(.nav-row .subQuestion,.q-nav-item,.bottom-bar .nav>div):is(.active,.current){box-shadow:0 0 0 2px #fff,0 0 0 4px #fdc741!important}
      ${N} :is(#finish,#save,#clear,#finish-btn,#save-btn,#clear-btn,.txtr){display:none!important}.bottom-bar button{border:1px solid #d6cce4!important;border-radius:99px!important;padding:8px 16px!important;background:#fff!important;color:#20142f!important;font-weight:600}.nav-arrow{border:0!important;border-radius:50%!important;background:#3d1a68!important;color:#fff!important;width:44px!important;height:44px!important}.nav-arrows{gap:8px!important;background:none!important}.nav-arrow:disabled{opacity:.35}
      body:is(.dark,.contrast-dark,.dark-mode) :is(.question-part .questions-container,.nav-row,.bottom-bar,.player,.audio,.audio-player-container,.tabbar){background:#231a30!important;color:#efeaf6!important}body:is(.dark,.contrast-dark,.dark-mode) :is(.cbox,.instruction){background:#2c213b!important;color:#efeaf6!important}
      @media(max-width:820px){.txs{padding:11px 16px!important}.question-part .questions-container{padding:18px 16px!important}.nav-row .subQuestion,.q-nav-item,.bottom-bar .nav>div{width:40px!important;min-width:40px!important;height:40px!important}.main-container{padding-left:12px!important;padding-right:12px!important}.group,section.group{padding:18px 16px!important}}`;
    document.head.append(c);
    $$('.group h3,.group h4').forEach((e) => { if (/^Questions?\b/i.test(clean(e.textContent))) e.classList.add('txqh'); });
    $$('button').forEach((b) => { if (/transcript/i.test(b.textContent)) b.classList.add('txtr'); }); // matni test topshirilgandan keyin ochiladi
  };
  // ---- saytning ko'rinishi. Uchala Reading shabloni bir xil sinflardan foydalanadi
  const skin = () => {
    const c = document.createElement('style'), F = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
    c.textContent = `:root{--blue:#552583!important;--blue-dark:#3d1a68!important;--border:#e6dff0!important;--border2:#d6cce4!important;--text:#20142f!important;--muted:#65597a!important;--bg-panel:#f6f3fa!important}
      body,body button,body input,body select{font-family:${F}!important}.header{height:64px!important}.part-header{display:none!important}
      .timer-box{gap:10px!important;padding:8px 10px 8px 16px!important;border:0!important;border-radius:99px!important;background:#f1edf6!important;font-size:17px!important;font-variant-numeric:tabular-nums}.timer-box.low{background:#fbe3de!important}#pause-btn{display:grid!important;place-items:center;width:28px;height:28px;padding:0!important;border-radius:50%;background:#3d1a68!important;color:#fff!important;font-size:0!important}#pause-btn{position:relative}#pause-btn::before{content:"";position:absolute;left:10px;top:9px;width:8px;height:10px;border:solid #fff;border-width:0 3px;box-sizing:border-box}.timer-box.paused #pause-btn::before{left:11px;top:8px;width:0;height:0;border:solid #0000;border-width:6px 0 6px 9px;border-left-color:#fff}
      .icon-btn{width:40px;height:40px;padding:0!important;border-radius:50%!important}.txk{border-radius:50%!important}.txs{border-radius:99px!important;padding:11px 22px!important}
      .reading-passage{padding:34px 40px 60px!important;border:0!important}.reading-passage>*{max-width:70ch;margin-left:auto!important;margin-right:auto!important}.reading-passage h2{width:fit-content;margin-left:max(0px,calc((100% - 70ch)/2))!important;padding:5px 14px;border-radius:99px;background:#fdc741;color:#20142f!important;font-size:14px!important;font-weight:600;letter-spacing:0!important;text-transform:none!important}.reading-passage h2+p{margin-top:14px!important;color:var(--muted);font-size:15px!important}.reading-passage h3{margin:22px auto 10px!important;font-size:30px!important;line-height:1.2;letter-spacing:-.02em;font-weight:700}.reading-passage p{text-align:left!important;line-height:1.75!important;margin-bottom:18px!important}
      .resizer{flex-basis:8px!important;background:#e6dff0!important;position:relative}.resizer::after{content:"";position:absolute;left:2px;top:50%;width:4px;height:44px;margin-top:-22px;border-radius:4px;background:#a497b5}
      .questions-panel{padding:26px 26px 60px!important}.questions-panel>h3{display:none}.group{border:0!important;border-radius:22px!important;padding:24px 26px!important;box-shadow:0 1px 2px #20142f12,0 14px 26px -22px #20142f66}.group h4{width:fit-content;margin-bottom:14px!important;padding:6px 15px;border-radius:99px;background:#3d1a68;color:#fff!important;font-size:15px!important;font-weight:600}.headings{border:0!important;border-radius:16px!important;padding:16px 18px!important}
      .group ol{margin-left:30px!important}.group ol li::marker{color:#552583;font-weight:700}.group ol>li{padding-left:8px!important}
      .group label:has(>input[type=radio]),.group label:has(>input[type=checkbox]){display:inline-flex!important;align-items:center;gap:8px;margin:8px 8px 0 0!important;min-width:48px;justify-content:center;padding:9px 18px;border:1.500px solid #d6cce4;border-radius:99px;background:#fff;color:#20142f;font-weight:500;line-height:1.35;cursor:pointer;transition:background .15s,border-color .15s,transform .15s}body:not(.txdone) .group label:has(>input:checked){border-color:#3d1a68;background:#3d1a68;color:#fff}.group label:active{transform:scale(.97)}.group label:has(>input){position:relative}.group label>input[type=radio]{position:absolute;opacity:0;width:1px;height:1px;margin:0!important}.group label>input[type=checkbox]{width:17px;height:17px;margin:0!important;accent-color:#fdc741;flex:none}.group label:has(>input:focus-visible){outline:3px solid #fdc741;outline-offset:2px}@media(hover:hover){.group label:has(>input):hover{border-color:#552583}}
      .group input[type=text]{width:170px!important;max-width:100%!important;min-height:42px;padding:8px 14px!important;border:1.500px solid #d6cce4!important;border-radius:12px!important;background:#fff;color:#20142f;font-weight:600}.group input[type=text]:not(:placeholder-shown){border-color:#3d1a68!important;background:#f6f3fa}.group input[type=text]:focus,.group select:focus{outline:3px solid #fdc74199!important;border-color:#3d1a68!important}.group select{min-height:42px;padding:8px 12px!important;border:1.500px solid #d6cce4!important;border-radius:12px!important;background:#fff;color:#20142f;font-weight:600}
      .nav-row{height:auto!important;min-height:62px!important;padding:8px 20px!important;border-top:1px solid #e6dff0!important;background:#fff}.nav-row .nav-seg-label,.nav-row .nav-part-label{padding:8px 15px!important;border-radius:99px!important}.nav-row .subQuestion{width:36px!important;min-width:36px!important;height:36px!important;border-radius:50%!important}.nav-row .subQuestion:not(.correct,.incorrect){border:1.500px solid #d6cce4!important;color:#65597a!important;}.nav-row .subQuestion{font-size:14px!important;font-weight:600!important}.nav-row .subQuestion.answered:not(.correct,.incorrect){border-color:#3d1a68!important;background:#3d1a68!important;color:#fff!important}.nav-row .subQuestion.active{border-color:#fdc741!important;background:#fdc741!important;color:#20142f!important}.nav-seg-progress{display:none!important}
      .txp{position:absolute;left:0;right:0;top:-3px;height:3px;background:#e6dff0;pointer-events:none}.txp i{display:block;height:100%;width:0;background:#fdc741;transition:width .35s}
      body.contrast-dark{--border:#3a2e4b!important;--text:#efeaf6!important;--muted:#b3a7c6!important;--bg-panel:#17111f!important;background:#17111f!important}body.contrast-dark :is(.reading-passage,.questions-panel){background:#17111f!important}body.contrast-dark :is(.header,.nav-row,#a11y-panel,.group){background:#231a30!important}body.contrast-dark .timer-box{background:#3a2e4b!important;color:#fff!important}body.contrast-dark :is(.group label:has(>input),.group input[type=text],.group select,.subQuestion,.txk,.headings){background:#2c213b!important;color:#efeaf6!important;border-color:#4a3c5e!important}body.contrast-dark .group label:has(>input:checked),body.contrast-dark .nav-row .subQuestion.answered{background:#8a4fd0!important;border-color:#8a4fd0!important;color:#fff!important}body.contrast-dark .nav-row .subQuestion.active{background:#fdc741!important;color:#20142f!important}body.contrast-dark .reading-passage h3{color:#fff!important}
      @media(max-width:820px){.header{height:58px!important}.timer-box{padding:5px 6px 5px 13px!important;font-size:16px!important}.icon-btn{width:38px;height:38px}.txs{padding:11px 16px!important}.reading-passage{padding:18px 20px 40px!important}.reading-passage h3{font-size:26px!important}.questions-panel{padding:14px 12px 40px!important}.group{padding:20px 18px!important}.group ol{margin-left:22px!important}.group ol>li{padding-left:4px!important}.group label:has(>input){padding:11px 16px}.nav-row{min-height:60px!important;padding:9px 12px!important}.nav-row .subQuestion{width:40px!important;min-width:40px!important;height:40px!important}
        body.txr .txt{position:relative;margin:8px 12px 10px;padding:4px;border-radius:99px;isolation:isolate}body.txr .txt::before{content:"";position:absolute;z-index:-1;left:4px;top:4px;bottom:4px;width:calc(50% - 6px);border-radius:99px;background:#3d1a68;transition:transform .28s cubic-bezier(.2,.8,.2,1)}body.txr.txq .txt::before{transform:translateX(calc(100% + 4px))}body.txr .txt button{background:none!important;box-shadow:none!important;border-radius:99px}body.txr .txt button[aria-pressed=true]{color:#fff!important}.txt b{margin-left:6px;font-weight:600;opacity:.75;font-variant-numeric:tabular-nums}
        body.txr .txg{overflow:hidden}body.txr .txg>*{transition:transform .28s cubic-bezier(.2,.8,.2,1),visibility 0s .28s}body.txr:not(.txq) .txg>.txv{transform:translateX(100%)}body.txr.txq .txg>.txm{transform:translateX(-30%)}body.txr:not(.txq) .txg>.txm,body.txr.txq .txg>.txv{transform:none;transition-delay:0s}body.contrast-dark .txt{background:#2c213b!important}}
      @media(prefers-reduced-motion:reduce){body.txr .txg>*,.txt::before,.txp i{transition:none!important}}`;
    document.head.append(c);
    // nechta savolga javob berilgani: pastda chiziq, telefonda "Savollar" yonida son
    const nav = document.querySelector('.nav-row'), bar2 = document.createElement('div'), tb = document.querySelector('.txt')?.children[1]; bar2.className = 'txp'; bar2.innerHTML = '<i></i>';
    if (nav) { nav.style.position = 'relative'; const host = document.createElement('div'); host.style.cssText = 'position:relative;flex:none;height:0;z-index:5'; host.append(bar2); nav.before(host); }
    const word = tb?.textContent || '', tick = () => { const all = $$('.nav-row .subQuestion').filter((e) => e.offsetParent && e.style.display !== 'none'), ok = all.filter((e) => e.classList.contains('answered')).length; bar2.firstChild.style.width = all.length ? (ok / all.length) * 100 + '%' : 0; if (tb) tb.innerHTML = `${word}<b>${ok}/${all.length}</b>`; };
    if (nav) new MutationObserver(tick).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] }); setTimeout(tick, 300);
    // telefonda chapga va o'ngga surish: matn <-> savollar. Matn belgilanayotgan bo'lsa yoki jadval surilsa, aralashmaydi
    let s = null; const wide = (e) => { for (let x = e.target; x && x !== document.body; x = x.parentElement) if (x.scrollWidth > x.clientWidth + 4 && /(auto|scroll)/.test(getComputedStyle(x).overflowX)) return true; return false; };
    document.addEventListener('touchstart', (e) => { s = mobile.matches && e.touches.length === 1 && e.target.closest?.('.txg') && !e.target.closest('input[type=text],select') && !wide(e) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() } : null; }, { passive: true });
    document.addEventListener('touchend', (e) => { if (!s) return; const t = e.changedTouches[0], dx = t.clientX - s.x, dy = t.clientY - s.y, quick = Date.now() - s.t < 600; s = null; if (!quick || Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * .6 || getSelection().toString()) return; document.querySelector('.txt')?.children[dx < 0 ? 1 : 0].click(); }, { passive: true });
  };
  const outer = has('PARTS') && has('selectPart') && document.getElementById('parts-data');
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let sent = false;
  function finishUp() { if (sent || !A) return; sent = true; document.body.classList.add('txdone'); dress(); up({ t: 'result', rows: A.rows() }); }
  bar(); lskin();
  if (outer) {
    const P = get('PARTS'), F = () => get('frames'), pend = new Map(), got = {}, saved = {}; let id = 0;
    const askPart = (i, m, ms = 15000) => new Promise((r) => { const k = ++id; pend.set(k, r); F()[i].contentWindow.postMessage({ tx: 1, ...m, k }, '*'); setTimeout(() => { pend.delete(k); r(null); }, ms); });
    let fixes = null; const posOf = (i) => fixes?.filter((n) => Math.floor((n - 1) / 10) === +i).map((n) => (n - 1) % 10);
    const idx = (w) => Object.keys(F()).find((i) => F()[i].contentWindow === w);
    addEventListener('message', async (e) => {
      const m = e.data; if (!m?.tx) return;
      if (e.source === parent) {
        if (m.t === 'enter' && m.fix) { fixes = m.fix; const on = [...new Set(fixes.map((n) => Math.floor((n - 1) / 10)))]; document.querySelectorAll('.txs').forEach((b) => { b.textContent = 'Tekshirish'; }); [...(document.getElementById('tabs')?.children || [])].forEach((x, i) => { if (!on.includes(i)) x.style.display = 'none'; }); for (const i of Object.keys(got)) if (posOf(i)?.length) askPart(i, { t: 'enter', fixPos: posOf(i) }, 100); get('selectPart')(on[0]); return; }
        if (m.t === 'enter') { Object.assign(saved, m.state || {}); for (const i of Object.keys(got)) if (saved[i]) askPart(i, { t: 'enter', state: saved[i] }, 100); }
        if (m.t === 'meta') { const all = []; for (let i = 0; i < P.length; i++) { if (!F()[i]) get('selectPart')(i); for (let j = 0; j < 100 && !got[i]; j++) await wait(100); const r = await askPart(i, { t: 'meta' }); all.push(...(r?.items || []).map((x, p) => ({ ...x, n: i * 10 + p + 1 }))); } up({ t: 'meta', items: all, parts: P.map((p) => p.title) }); }
        if (m.t === 'count') { let n = 0; for (const i of Object.keys(got)) n += (await askPart(i, { t: 'count' }, 1500))?.n || 0; up({ t: 'count', n }); }
        if (m.t === 'submit') { const all = []; for (const i of Object.keys(got)) all.push(...((await askPart(i, { t: 'submit' }, 4000))?.rows || []).map((x, p) => ({ ...x, n: i * 10 + p + 1 }))); up({ t: 'result', rows: all }); }
        return;
      }
      const i = idx(e.source); if (i == null) return;
      if (m.t === 'act') return up({ t: 'act' });
      if (m.k && pend.has(m.k)) { pend.get(m.k)(m); pend.delete(m.k); return; }
      if (m.t === 'ready') { got[i] = 1; askPart(i, { t: 'enter', state: saved[i], fixPos: posOf(i) }, 100); }
      if (m.t === 'state') { saved[i] = m.s; up({ t: 'state', s: { ...saved } }); }
    });
    return up({ t: 'ready', ok: true, parts: P.length });
  }
  if (!A) return up({ t: 'ready', ok: false });

  // ---- oddiy test
  const inputs = () => $$('input,select,textarea').filter((e) => (e.name || e.id) && !/gate|taker|search|note/i.test((e.name || '') + e.id) && e.type !== 'button');
  const snap = () => (A.state ? A.state() : inputs().filter((e) => (['radio', 'checkbox'].includes(e.type) ? e.checked : e.value)).map((e) => [e.value === 'on' && e.id ? '#' + e.id : e.name || '#' + e.id, e.value]));
  const put = (s) => { if (A.restore) return A.restore(s); (s || []).forEach(([n, v]) => { const l = n[0] === '#' ? [document.getElementById(n.slice(1))].filter(Boolean) : inputs().filter((e) => e.name === n); const e = l.find((x) => ['radio', 'checkbox'].includes(x.type) && x.value === v) || l[0]; if (!e) return; if (['radio', 'checkbox'].includes(e.type)) e.checked = true; else e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }); };
  // to'liq testdan bitta passage: qolganlari yashiriladi, vaqt 20 daqiqa
  let focused = false;
  const only = window.__txOnly, focus = () => {
    if (!only || !has('switchPart')) return;
    get('switchPart')(only); if (has('timeLeft')) { (0, eval)('timeLeft=1200'); if (has('updateTimerDisplay')) get('updateTimerDisplay')(); }
    $$('[id^="navq-"]').forEach((e) => { if (e.id !== 'navq-' + only) (e.closest('.nav-seg,.nav-part-row') || e).style.display = 'none'; });
    const [from, to] = window.__txRange || [], own = document.getElementById('navq-' + only);
    if (from && own) { for (let n = from; n <= to; n++) { const x = document.getElementById('nav-q' + n); if (x) own.append(x); } $$('.subQuestion', own).forEach((x) => { const n = +x.id.replace(/\D/g, ''); if (n < from || n > to) x.style.display = 'none'; }); }
    const c = document.createElement('style'); c.textContent = '#results-modal,.full-mock-title,#answered-count{display:none!important}'; document.head.append(c);
  };
  const enter = () => { // saytning o'zida hisob bor, test ichidagi parol kerak emas
    const p = document.getElementById('gate-pass'), t = document.getElementById('taker-id');
    if (p && p.offsetParent) { p.value = 'tbv2026'; if (t && !t.value) t.value = 'TopExams'; for (const f of ['tryEnter', 'tryEnterGate']) if (has(f)) { get(f)(); break; } }
    if (!focused) { focused = true; focus(); if (document.querySelector('.audio-player-container')) [0, 400].forEach((ms) => setTimeout(() => scrollTo({ top: 0, behavior: 'instant' }), ms)); }
  };
  // xatolar ustida ishlash: testning o'zi ochiladi, faqat berilgan savollar ajratib ko'rsatiladi
  const fixMode = (ns) => {
    const c = document.createElement('style'); c.textContent = '.timer-box,#answered-count{display:none!important}.txfix{outline:2px solid #e8b02e!important;outline-offset:3px;border-radius:6px;background-color:#fff6da!important}'; document.head.append(c);
    document.querySelectorAll('.txs').forEach((b) => { b.textContent = 'Tekshirish'; }); if (has('timeLeft')) (0, eval)('timeLeft=360000');
    let first = null;
    for (const n of ns) {
      const own = $$('input,select,.slot,[data-name],[data-q]').filter((e) => { const k = e.name || e.dataset.name || (e.dataset.q ? 'q' + e.dataset.q : '') || e.id, m = /(\d+)(?:\D(\d+))?$/.exec(k); return m && !e.closest('.nav-row,.nav,#nav,.bottom-bar') && !e.classList.contains('flag-btn') && n >= +m[1] && n <= +(m[2] > m[1] ? m[2] : m[1]); });
      if (!own.length) continue; let b = own[0]; while (b.parentElement && b.parentElement !== document.body && !other(b.parentElement, own) && !own.every((e) => b.contains(e))) b = b.parentElement;
      for (let k = 0; k < 4 && b.parentElement && b.parentElement !== document.body && !other(b.parentElement, own) && words(b.parentElement).length < 500; k++) b = b.parentElement;
      b.classList.add('txfix'); first ||= [n, b];
    }
    $$('.subQuestion').forEach((x) => { if (/^\d+$/.test(clean(x.textContent)) && !ns.includes(+clean(x.textContent))) x.style.display = 'none'; });
    $$('.nav [data-q],#nav [data-q]').forEach((x) => { if (!ns.includes(+x.dataset.q)) x.style.display = 'none'; });
    if (first) { const [n, b] = first, nav = $$('.subQuestion').find((x) => clean(x.textContent) === String(n)); if (nav) nav.click(); else if (has('goToQuestion')) get('goToQuestion')(n); setTimeout(() => b.scrollIntoView({ block: 'center' }), 500); }
  };
  let last = '';
  addEventListener('message', (e) => {
    const m = e.data; if (e.source !== parent || !m?.tx) return;
    if (m.t === 'enter') { enter(); if (Array.isArray(m.hl)) { marks = m.hl; try { drawMarks(); } catch {} } const ns = m.fix || (m.fixPos && A.rows().filter((_, p) => m.fixPos.includes(p)).map((r) => r.n)); if (ns?.length) setTimeout(() => fixMode(ns), 150); if (m.state) try { put(m.state); } catch {} last = JSON.stringify(snap()); }
    if (m.t === 'meta') { enter(); up({ t: 'meta', k: m.k, items: A.items(), heads: heads(), doc: clean(document.title) }); }
    if (m.t === 'count') { let n = null; try { n = A.filled ? A.filled() : A.rows().filter((r) => String(r.given ?? '').trim()).length; } catch {} up({ t: 'count', k: m.k, n }); }
    if (m.t === 'submit') { if (!A.done()) A.submit(); const rows = A.rows(); if (m.k) up({ t: 'result', k: m.k, rows }); else finishUp(); }
  });
  setInterval(() => { if (A.done()) { if (!has('review') && !has('CONFIG_DATA')) finishUp(); return; } const s = JSON.stringify(snap()); if (s !== last && s.length < 50000) { last = s; up({ t: 'state', s: JSON.parse(s) }); } }, 1500);
  up({ t: 'ready', ok: true, keep: has('CONFIG_DATA') });
})();

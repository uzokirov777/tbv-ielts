// Reading/Listening/Speaking testlari, lug'at, Speaking Club
const BANDS = {
  listening: [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5]],
  reading: [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5]],
};
const FIXED = { 'true/false/not given': ['TRUE', 'FALSE', 'NOT GIVEN'], 'yes/no/not given': ['YES', 'NO', 'NOT GIVEN'] };

// Admin yozadigan oddiy matn formati -> tuzilma
function parseQuiz(src, skill) {
  const parts = [];
  let part = null, inQ = false, type = '', cur = null, start = 1;
  for (const raw of String(src).split(/\r?\n/)) {
    const line = raw.trim();
    let m;
    if ((m = /^===\s*(.*)$/.exec(line))) { part = { title: m[1] || `Part ${parts.length + 1}`, text: '', items: [] }; parts.push(part); inQ = skill === 'speaking'; type = ''; cur = null; continue; }
    if (!part) { if (line) return { error: "Matn '=== Part 1' qatori bilan boshlanishi kerak" }; continue; }
    if (line === '---') { inQ = true; continue; }
    if (!inQ) { part.text += raw + '\n'; continue; }
    if (!line) continue;
    if (skill === 'speaking') { part.items.push({ q: line }); continue; }
    let mm;
    if ((mm = /^start\s*:\s*(\d+)$/i.exec(line))) { start = Number(mm[1]); continue; }
    if ((mm = /^!\s*(.+)$/.exec(line)) && cur) { cur.explain = mm[1]; continue; }
    if ((m = /^@\s*(.+)$/.exec(line))) { type = m[1]; cur = null; }
    else if ((m = /^#\s*(.+)$/.exec(line))) part.items.push({ note: m[1] });
    else if ((m = /^\d+[.)]\s*(.+?)(?:\s*=\s*([^=]+))?$/.exec(line))) { cur = { q: m[1], type: type || 'Other', options: [...(FIXED[type.toLowerCase()] || [])], answers: m[2] ? m[2].split('|').map((x) => x.trim()) : [] }; part.items.push(cur); }
    else if ((m = /^=\s*(.+)$/.exec(line)) && cur) cur.answers = m[1].split('|').map((x) => x.trim());
    else if ((m = /^([A-Z])\)\s*(.+)$/.exec(line)) && cur) cur.options.push(`${m[1]}) ${m[2]}`);
    else return { error: 'Tushunarsiz qator: ' + line.slice(0, 60) };
  }
  const qs = parts.flatMap((p) => p.items.filter((i) => !i.note));
  if (!qs.length) return { error: 'Birorta savol topilmadi' };
  const bad = skill !== 'speaking' && qs.findIndex((x) => !x.answers.length);
  if (bad !== false && bad >= 0) return { error: `${bad + 1}-savolning javobi yo'q (= javob)` };
  return { parts, start };
}

const norm = (s) => String(s ?? '').toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').replace(/[.,;:!?]+$/, '').trim();
// bitta savolga javob to'g'rimi
function isCorrect(x, given) {
  const g = norm(given);
  return !!g && x.answers.some((a) => norm(a) === g || (x.options.length && /^[a-z]$/.test(norm(a)) && g.startsWith(norm(a) + ')')));
}
function score(data, given, skill) {
  const rows = data.parts.flatMap((p) => p.items.filter((i) => !i.note)).map((x, i) => {
    const ok = isCorrect(x, given[i]);
    return { n: i + (data.start || 1), explain: x.explain, type: x.type, given: String(given[i] ?? '').slice(0, 200), answer: x.answers[0], ok };
  });
  const correct = rows.filter((r) => r.ok).length;
  if (!BANDS[skill]) return { rows, correct, total: rows.length, pct: Math.round((correct / rows.length) * 100), band: null }; // TKT: ball va foiz
  return { rows, correct, total: rows.length, band: bandFor(correct, rows.length, skill) };
}
// HTML test: to'g'ri-noto'g'rini testning o'zi aniqlaydi
function scoreHtml(data, given, oks, skill) {
  const rows = data.parts.flatMap((p) => p.items).map((x, i) => ({ n: x.n || i + (data.start || 1), explain: x.explain, type: x.type, given: String(given[i] ?? '').slice(0, 200), answer: x.answers.join(' / '), ok: oks[i] === true }));
  const correct = rows.filter((r) => r.ok).length;
  return { rows, correct, total: rows.length, band: bandFor(correct, rows.length, skill) };
}
function bandFor(correct, total, skill) { const scaled = Math.round((correct * 40) / total); return (BANDS[skill].find(([min]) => scaled >= min) || [0, 2])[1]; }
// keyingi bandgacha yana nechta to'g'ri javob kerak
function nextBand(correct, total, skill) {
  if (!BANDS[skill] || !total) return null;
  const now = bandFor(correct, total, skill);
  for (let k = 1; correct + k <= total; k++) { const b = bandFor(correct + k, total, skill); if (b > now) return { more: k, band: b }; }
  return null;
}
// javoblarsiz nusxa (foydalanuvchiga)
const publicData = (d) => ({ audio: d.audio, start: d.start || 1, tkt: d.tkt, parts: d.parts.map((p) => ({ title: p.title, text: p.text, instr: p.instr, box: p.box, opts: p.opts, items: p.items.map(({ answers, explain, ...rest }) => rest) })) });

module.exports = { BANDS, parseQuiz, score, scoreHtml, nextBand, publicData, isCorrect };

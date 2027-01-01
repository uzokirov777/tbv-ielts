// TKT bo'limi: imtihon tanlash (IELTS yoki TKT), TKT bosh sahifasi, atamalar lug'ati
let track = (() => { try { return /tkt/.test(localStorage.getItem('track')) ? 'tkt' : 'ielts'; } catch { return 'ielts'; } })();
document.body.dataset.track = track;
const TRACK_PAGES = { tkt: 'tkt', 'tkt-reg': 'tkt', practice: 'ielts', mock: 'ielts', idp: 'ielts', bc: 'ielts', typing: 'ielts', plan: 'ielts', about: 'ielts', test: 'ielts' };
function setTrack(t, save = true) {
  track = t === 'tkt' ? 'tkt' : 'ielts';
  document.body.dataset.track = track;
  document.querySelectorAll('[data-trk]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.trk === track));
  if (!save) return;
  store.set('track', track);
  if (me && me.track !== track) { me.track = track; api('track', { track }).catch(() => {}); }
}
// Kirganda: hisobda saqlangan tanlov qurilmadagidan ustun
function syncTrack() { if (me?.track && me.track !== track) setTrack(me.track); else setTrack(track, !!me && !me.track && store.get('track') != null); }
document.querySelectorAll('[data-trk]').forEach((b) => (b.onclick = () => { setTrack(b.dataset.trk); if (location.hash.length < 3) route(); else location.hash = '#/'; }));

const TKT_INFO = [
  ['m1', 'Module 1', "Til va til o'rgatish asoslari", "Grammatika, leksika va fonetika atamalari, o'quvchining xususiyatlari, dars yondashuvlari"],
  ['m2', 'Module 2', 'Dars rejalash va resurslar', "Dars maqsadi va bosqichlari, baholash turlari, darslik va qo'shimcha materiallar tanlash"],
  ['m3', 'Module 3', "O'quv jarayonini boshqarish", "O'qituvchining sinfdagi nutqi, sinfni boshqarish, o'quvchi xatolari bilan ishlash"],
];
const trackCards = () => `<div class="pick"><a href="#/practice" data-pick="ielts">${ib('practice')}<span><b>IELTS</b><small>To'rt bo'lim, mock imtihon, band va shaxsiy reja</small></span>${ic('arrow', 18)}</a>
  <a href="#/" data-pick="tkt">${ib('tkt')}<span><b>TKT</b><small>O'qituvchilar uchun: uchta modul, atamalar va testlar</small></span>${ic('arrow', 18)}</a></div>`;
const bindPick = () => $$('[data-pick]').forEach((a) => (a.onclick = (e) => { setTrack(a.dataset.pick); if (a.dataset.pick === 'tkt') { e.preventDefault(); if (location.hash.length < 3) route(); else location.hash = '#/'; } }));

const tktMod = (title) => (TKT_MODS.find(([, , re]) => re.test(title)) || [''])[0];
async function tktHome() {
  const [all, mine] = await Promise.all([api('quizzes'), me ? api('attempts').catch(() => []) : []]);
  const tests = all.filter((t) => t.skill === 'tkt'), done = mine.filter((a) => a.skill === 'tkt' && a.rows).sort((a, b) => b.created - a.created);
  const pct = (l) => { const r = l.flatMap((a) => a.rows); return r.length ? Math.round((r.filter((x) => x[1]).length / r.length) * 100) : null; };
  const pref = store.get('tktmod'), next = tests.find((t) => (!pref || tktMod(t.title) === pref) && !done.some((a) => a.title === t.title)) || tests.find((t) => !done.some((a) => a.title === t.title));
  const cards = TKT_INFO.map(([k, n, h, d]) => { const c = tests.filter((t) => tktMod(t.title) === k).length, p = pct(done.filter((a) => tktMod(a.title) === k));
    return `<a href="#/tkt" data-tm="${k}"${c ? '' : ' class="soon"'}>${`<span class="ib ib-tkt mno">${k[1]}</span>`}<b>${n}</b><span class="pr-d"><strong>${h}</strong>${d}</span><span class="pr-f">${p != null ? `<span class="pill">${p}% to'g'ri</span>` : `<span class="pill">${ic('clock', 14)} 80 daqiqa, 80 savol</span>`}<span class="pr-go">${c ? `${c} ta test${ic('arrow', 15)}` : 'Tez orada'}</span></span></a>`; }).join('');
  app.innerHTML = `${me ? `<div class="greet"><h1>Salom, ${esc(me.username)}!</h1></div>` : `<section class="land-hero tk-hero"><div class="lh-text"><h1>TKT'ga <em>modullar bo'yicha</em> tayyorlaning</h1>
      <p>Teaching Knowledge Test: Cambridge'ning ingliz tili o'qituvchilari uchun imtihoni. Atamalarni o'rganib, har modulni alohida ishlaysiz.</p>
      <div class="cta"><a class="btn primary lg" href="#/signin">Bepul boshlash</a><a class="btn lg ghost" href="#/tkt/terms">Atamalarni ko'rish</a></div></div></section>`}
    ${me && next ? `<section class="reco"><div><span class="mute">Navbatdagi test</span><b class="reco-t">${esc(next.title)}</b><span class="mute">${next.count} ta savol</span></div><div class="reco-b"><a class="btn primary" href="#/quiz/${next.id}">Testni boshlash</a></div></section>` : ''}
    <div id="resume"></div>
    <h2 class="sec">Modullar</h2><div class="prog">${cards}</div>
    <h2 class="sec">Tayyorgarlik uchun</h2>${secCards([['words', "Atamalar lug'ati", "TKT'da so'raladigan atamalar, o'zbekcha izohi va misoli bilan", '', `${TKT_TERMS.length} ta atama`, '#/tkt/terms'],
      ['notebook', 'Xatolar daftari', "Xato qilgan savollaringizni qayta ishlaysiz", '', '', '#/mistakes'], ['progress', 'Natijalarim', "Har bir modul bo'yicha foizingiz", '', '', '#/progress']])}
    <section class="regs one"><h2 class="sec">Imtihonga ro'yxatdan o'tish</h2><a class="banner" href="#/tkt-reg"><span class="logos rg-tkt">TKT</span><span class="rg-t"><b>TKT'ga ro'yxatdan o'tish</b><small>Saytdan yoki botdan ro'yxatdan o'tasiz. Modullarni bittalab topshirsa ham bo'ladi</small></span><span class="rg-go">Ro'yxatdan o'tish</span></a></section>`;
  $$('[data-tm]').forEach((a) => (a.onclick = () => { tkf.mod = a.dataset.tm; }));
  if (me) resumeBlock();
}
// Natijalar: har modul bo'yicha foiz
function tktStats(list) {
  const by = TKT_INFO.map(([k, n, h]) => { const r = list.filter((a) => tktMod(a.title) === k && a.rows).flatMap((a) => a.rows); return [n, h, r.filter((x) => x[1]).length, r.length]; });
  if (!by.some((x) => x[3])) return '';
  return `<div class="panel ta"><h3>Modullar bo'yicha</h3>${by.map(([n, h, ok, t]) => `<div class="tk-row"><span><b>${n}</b><small>${h}</small></span><span class="lw-bar"><i style="width:${t ? Math.round((ok / t) * 100) : 0}%"></i></span><b>${t ? Math.round((ok / t) * 100) + '%' : '—'}</b><small>${t ? `${ok}/${t}` : 'ishlanmagan'}</small></div>`).join('')}</div>`;
}

// Atama | izoh | misol. Izohlar o'zimizniki
const TKT_TERMS = Object.entries({
  m1: `collocation|Doim birga ishlatiladigan so'zlar|make a mistake (do a mistake emas)
affix|So'z boshi yoki oxiriga qo'shiladigan qism|un-happy, teach-er
false friend|Ona tilidagi so'zga o'xshaydigan, lekin ma'nosi boshqa so'z|accurate: "akkurat" emas, "aniq"
lexical set|Bitta mavzuga oid so'zlar guruhi|kitchen: pan, oven, sink
homophone|Aytilishi bir xil, yozilishi va ma'nosi boshqa so'zlar|sea va see
register|Vaziyatga qarab rasmiy yoki norasmiy gapirish|Dear Sir va Hi mate
function|Gapning nima maqsadda aytilgani|Shall we go? — taklif qilish
phoneme|So'z ma'nosini o'zgartira oladigan eng kichik tovush|ship va sheep
word stress|So'zda qaysi bo'g'in kuchliroq aytilishi|phoTOgraphy
connected speech|Tez gapirganda so'zlarning bir-biriga qo'shilib ketishi|an apple: "anapple"
skimming|Matnning umumiy mazmunini bilish uchun tez ko'z yugurtirish|Maqola nima haqidaligini aniqlash
scanning|Matndan aniq bir ma'lumotni qidirib topish|Jadvaldan poyezd vaqtini topish
inferring|To'g'ridan to'g'ri aytilmagan ma'noni anglash|Qahramonning kayfiyatini gapidan bilish
fluency|To'xtalmay, ravon gapirish|Mayda xatolar bo'lsa ham fikrni yetkazish
accuracy|Til shakllarini xatosiz ishlatish|Zamonlarni to'g'ri qo'llash
interlanguage|O'quvchining o'rganish davomidagi "oraliq" tili|I goed: qoida bor, lekin hali to'liq emas
silent period|O'quvchi gapirmay, faqat tinglab yuradigan davr|Yangi boshlagan bolalarda ko'p uchraydi
learning style|O'quvchiga qulay o'rganish usuli|ko'rib, eshitib yoki harakat qilib o'rganish
Total Physical Response|Buyruqni harakat bilan bajarib o'rganish|Stand up! Touch your nose!
Task-based Learning|Dars til qoidasidan emas, vazifadan boshlanadi|Guruh sayohat rejasini tuzadi, keyin til tahlil qilinadi`,
  m2: `main aim|Dars oxirida o'quvchi nimani qila olishi kerakligi|Ovqat buyurtma qila oladi
subsidiary aim|Asosiy maqsadga yordam beradigan qo'shimcha maqsad|Ovqat nomlarini takrorlash
personal aim|O'qituvchining o'z ustida ishlash maqsadi|Kamroq gapirish
anticipated problems|Darsda chiqishi mumkin bo'lgan qiyinchiliklar|O'quvchilar will va going to'ni adashtiradi
assumptions|O'quvchilar oldindan biladi deb hisoblangan narsalar|Past simple'ni o'tishgan
stage|Darsning alohida bosqichi|lead-in, practice
lead-in|Darsni boshlab, mavzuga qiziqtirish|Rasm ko'rsatib, savol berish
warmer|Dars boshidagi qisqa jonlantiruvchi mashq|5 daqiqalik so'z o'yini
scheme of work|Bir nechta darsning umumiy rejasi|Bir oylik mavzular jadvali
controlled practice|O'quvchi faqat kerakli shaklni ishlatadigan mashq|Bo'sh joyni to'ldirish
freer practice|O'quvchi tilni o'z fikri uchun ishlatadigan mashq|Rolli o'yin
formative assessment|O'qish davomida o'quvchiga yordam berish uchun baholash|Haftalik kichik test va izoh
summative assessment|Kurs oxirida natijani baholash|Yakuniy imtihon
diagnostic test|O'quvchi nimani bilmasligini aniqlaydigan test|Kurs boshida grammatika testi
placement test|O'quvchini mos guruhga joylash testi|Yangi kelganlarni darajaga ajratish
realia|Sinfga olib kelingan haqiqiy buyumlar|chipta, meva, menyu
authentic material|O'quvchilar uchun emas, hayot uchun yozilgan matn|gazeta, e'lon, qo'shiq
graded reader|Darajaga moslab soddalashtirilgan kitob|A2 uchun hikoya`,
  m3: `elicit|Javobni aytib bermay, o'quvchidan chiqarib olish|What's this called? deb so'rash
concept question|Yangi ma'no tushunilganini tekshiradigan savol|Is it finished? Do we know when?
prompt|Eslatib yuborish yoki turtki berish|Yesterday I ...?
model|To'g'ri namunani aytib yoki ko'rsatib berish|O'qituvchi gapni o'zi aytadi
drill|Bir shaklni qayta-qayta takrorlatish|Hamma birga takrorlaydi
teacher talking time|O'qituvchi darsda gapiradigan vaqt|Kamaysa, o'quvchi ko'proq gapiradi
open pairs|Bir juftlik gapiradi, qolganlar tinglaydi|Mashqni namuna qilib ko'rsatish
closed pairs|Hamma juftliklar bir vaqtda gapiradi|Ko'proq amaliyot uchun
mingling|O'quvchilar sinfda yurib, har xil odam bilan gaplashadi|Find someone who...
monitoring|O'quvchilar ishlayotganda kuzatib yurish|Xatolarni daftarga yozib borish
slip|Bilib turib, shoshganda qilingan xato|O'quvchi o'zi tuzata oladi
error|Hali o'rganmagani uchun qilingan xato|O'quvchi o'zi tuzata olmaydi
overgeneralisation|Qoidani kerak bo'lmagan joyda ham qo'llash|childs, goed
interference|Ona tili ta'sirida qilingan xato|O'zbekcha gap tartibi bilan gapirish
echo correcting|O'quvchi xatosini savol ohangida qaytarish|She go? deb so'rash
reformulating|Xatoli gapni to'g'rilab qayta aytish|I go yesterday. — Oh, you went yesterday.
delayed correction|Xatolarni mashq tugagach muhokama qilish|Ravonlik mashqini bo'lmaslik uchun
mixed ability|Bitta sinfda har xil darajadagi o'quvchilar|Kuchliroqlarga qo'shimcha vazifa berish`,
}).flatMap(([m, s]) => s.split('\n').map((l) => { const [t, d, e] = l.split('|'); const en = window.EN_TERMS?.[t]; return { m, t, d: en ? en[0] : d, e: en ? en[1] : e }; }));
const tt = { mod: 'all', find: '' };
function tktTerms() {
  app.innerHTML = `${tktTabs('terms')}${pHero('words', "Atamalar lug'ati", "Avval izohini o'zingiz eslab ko'ring, keyin bosib tekshiring", `${TKT_TERMS.length} ta atama`)}
    <div class="pfilters"><label class="psearch" style="display:flex">${ic('search', 16)}<input id="find" placeholder="Atama qidirish" value="${esc(tt.find)}"></label>
      <div class="seg">${[['all', 'Hammasi'], ...TKT_INFO].map(([k, n]) => `<button data-mod="${k}">${n}</button>`).join('')}</div>
      <label class="tk-show"><input type="checkbox" id="showall"> Izohlarni ochib qo'yish</label></div><div class="terms" id="grid"></div>`;
  const draw = () => {
    $$('[data-mod]').forEach((b) => b.classList.toggle('on', b.dataset.mod === tt.mod));
    const f = tt.find.trim().toLowerCase(), l = TKT_TERMS.filter((x) => (tt.mod === 'all' || x.m === tt.mod) && (!f || (x.t + ' ' + x.d).toLowerCase().includes(f)));
    $('#grid').innerHTML = l.map((x) => `<details${$('#showall').checked || f ? ' open' : ''}><summary><b lang="en">${esc(x.t)}</b><span class="pill">Module ${x.m[1]}</span></summary><p>${esc(x.d)}</p><p class="mute">Misol: ${esc(x.e)}</p></details>`).join('') || empty('search', 'Atama topilmadi', "Boshqa so'z yozib ko'ring.");
  };
  $('#find').oninput = (e) => { tt.find = e.target.value; draw(); };
  $('#showall').onchange = draw;
  $$('[data-mod]').forEach((b) => (b.onclick = () => { tt.mod = b.dataset.mod; draw(); }));
  draw();
}
const tktTabs = (on) => `<nav class="ptabs" aria-label="TKT bo'limlari">${[['tests', 'Testlar', '#/tkt'], ['terms', 'Atamalar', '#/tkt/terms'], ['reg', "Ro'yxatdan o'tish", '#/tkt-reg']].map(([k, n, h]) => `<a href="${h}" class="${k === on ? 'on' : ''}">${n}</a>`).join('')}</nav>`;

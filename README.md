# TBV IELTS

IELTS Writing practice sayti: ro'yxatdan o'tish, taymerli test, AI baholash, natijalar, admin panel.

## Ishga tushirish (kompyuterda)
1. Node.js 22 yoki undan yangisini o'rnating (nodejs.org).
2. `.env.example` faylidan `.env` nusxa oling; ADMIN_PASSWORD va ANTHROPIC_API_KEY ni yozing.
3. Shu papkada: `node server.js`
4. Brauzerda: http://localhost:3000

Qo'shimcha kutubxona o'rnatish shart emas.

## Test qo'shish
Admin logini bilan kiring → Admin → "Yangi test qo'shish". Namuna testni o'chirib tashlang.

## Internetga chiqarish
- Doimiy disk beradigan hosting kerak (VPS, Railway, Render + disk). Baza va rasmlar `data/` papkasida.
- Domen va HTTPS ulang, keyin `COOKIE_SECURE=1`.
- API kalitni hech kimga bermang va kodga yozmang.
- `data/` papkasidan muntazam zaxira nusxa oling.

## Bilib qo'ying
- AI bali taxminiy, rasmiy IELTS bahosi emas.
- Har bir tekshiruv pullik API chaqiruvi (to'liq test = 2 ta). Xarajatni DAILY_LIMIT bilan cheklang.
- Parolni tiklash hozircha yo'q.
- Kirish urinishlari IP bo'yicha cheklangan; proksi ortida bu limit hamma uchun umumiy bo'lib qoladi.

## Premium bo'lim
- Telegram guruhingizdagi 9 ta bo'lim tayyor. Admin → Premium materiallar: bo'limni tanlab fayllarni yuklang yoki matnli post qo'shing.
- Admin → A'zolar: foydalanuvchiga 30 kun / 90 kun / 1 yil premium bering. To'lov saytda qabul qilinmaydi, qo'lda beriladi.
- A'zo avval saytda o'zi ro'yxatdan o'tadi, keyin siz premium berasiz.
- HTML fayllar sayt ichida to'liq huquq bilan ochiladi: faqat o'zingiz tayyorlagan, ishonchli HTML yuklang.
- Bitta fayl 200 MB gacha. Hosting diskida joy yetarli bo'lsin.

## Boshqa bo'limlar
- Admin → Reading/Listening/Speaking: test matnini oynadagi namunadek yozing. Listening uchun audio yuklang.
- Articles, Podcast, Lessons, IDP sahifasi: Admin → Premium materiallar → bo'limni tanlang.
- So'z to'plamlari: Admin → Reading/Listening/Speaking sahifasining pastida.
- Speaking ovozni matnga aylantirishi brauzerga bog'liq (Chrome/Edge); talaffuz baholanmaydi. Mikrofon uchun HTTPS kerak (localhost'da shart emas).
- Hali yo'q: Telegram/Google orqali kirish, UZ/RU/EN til almashtirish, onlayn to'lov.

## Telegram Mini App
1. BotFather → /newbot (yoki mavjud bot) → tokenni hosting sozlamalariga BOT_TOKEN qilib yozing.
2. BotFather → /mybots → bot → Bot Settings → Configure Mini App (yoki Menu Button) → saytning HTTPS manzilini kiriting.
3. Bot ichida ochilganda foydalanuvchi Telegram akkaunti bilan avtomatik kiradi. Admin → A'zolar ro'yxatida @username bilan ko'rinadi.

## Railway/Render'ga joylash
- Repozitoriydagi Dockerfile bilan ishga tushadi, port: PORT o'zgaruvchisi.
- Doimiy disk (volume) ulang va DATA_DIR ni shu diskka yo'naltiring (masalan /data). Diskisiz har qayta ishga tushganda ma'lumot o'chadi.
- O'zgaruvchilar: ADMIN_USERNAME, ADMIN_PASSWORD, ANTHROPIC_API_KEY, BOT_TOKEN, COOKIE_SECURE=1.

## Saytda "Telegram orqali kirish" tugmasi
1. Railway Variables: BOT_USERNAME = botingiz username'i (@ siz).
2. BotFather → /setdomain → botni tanlang → saytning domenini yuboring (masalan tbv-ielts-production.up.railway.app).
3. Kirish sahifasida Telegram tugmasi chiqadi; login-parol zaxira sifatida qoladi.

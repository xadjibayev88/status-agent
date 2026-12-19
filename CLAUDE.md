# status-agent — Claude uchun

Egasi o'zbekcha yozadi; javoblar o'zbekcha (lotin). Bu repo **@h6yotiy** Instagram akkauntiga hikmatli so'zlar statuslarini (fon video + musiqa, 9:16 Reels) kuniga 3–4 marta joylaydi. Ofis qoidalari va umumiy miya: `xadjibayev88/status-videos`.

- `agent.py` — video yasash va joylash; `matnlar.json` — iqtiboslar navbati (har biri muallifi tasdiqlangan bo'lishi shart, `iqtibos-muharriri` agenti to'ldiradi).
- `musicN.mp3` + `musicN.srt` — musiqa va uning subtitri juft turadi.
- Workflow'lar: `joyla.yml` (jadval bo'yicha joylash), `qolda.yml` (qo'lda), `subtitr.yml`.

Qoidalar: faqat muallifi aniq iqtiboslar; kalitlar (Instagram token, Pexels) faqat GitHub Secrets'da; pul sarflanmaydi; fayllar o'chirilmaydi. `.py` o'zgarganda hook sintaksisni o'zi tekshiradi; sinov: `python agent.py --test`.

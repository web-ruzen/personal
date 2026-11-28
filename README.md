# Practical Text Project V3

Rasmdagi ko'rinishga mos, nuqtalardan yig'iladigan interaktiv typography loyihasi.

## Ishga tushirish
1. ZIP faylni oching.
2. `index.html` faylini Chrome yoki boshqa brauzerda oching.
3. Internet yoqilgan bo'lsa, Google Fonts orqali Playfair Display va DM Mono yuklanadi. Internet bo'lmasa, zaxira shriftlar ishlaydi.

## So'zlarni o'zgartirish
`script.js` faylining yuqorisidagi ro'yxatni tahrirlang:

```js
const TEXTS = ["OZODBEK", "KOMILOV", "YANGI SO'Z"];
```

Ekranning birinchi qismidagi canvas ustiga bosilganda zarrachalar tarqalib, keyingi so'z shakliga qayta yig'iladi. So'zlar tugasa, ro'yxat boshidan davom etadi.

## Scroll
Sahifa ikki to'liq ekranli sectiondan iborat. Sichqoncha g'ildiragi, scrollbar yoki Page Down bilan ikkinchi ekranga o'tish mumkin. Ikkinchi section hozircha bo'sh — o'z matn va elementlaringizni `index.html` ichidagi `next-content` blokiga qo'shing.

## Tezlik
`script.js` ichidagi `CONFIG` sozlamalari:
- `particleGap`: kattaroq qiymat — kamroq nuqta va tezroq ishlash.
- `starCount`: fon yulduzchalari soni.
- `particleRadius`: zarracha o'lchami.
- `mouseRadius`: sichqoncha ta'sir radiusi.

Loyiha oddiy HTML, CSS va JavaScript. Framework yoki build jarayoni kerak emas.

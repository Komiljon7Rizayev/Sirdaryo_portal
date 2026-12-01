# Geotahlil brendi

Instagram: **@geotahlil.uz** · YouTube: **@geotahlil_uz** (youtube.com/@geotahlil_uz) · LinkedIn: **Komiljon Rizayev** · Mavzu: GIS, masofadan zondlash, kosmik tahlil.

## Asosiy logotip (har doim shu ishlatiladi)

Gorizontal logotip: chapda **GT muhri** (to'q ko'k doira, tilla hoshiya, krem GT,
orbita va sun'iy yo'ldosh nuqtasi), o'ngda **"Geotahlil"** yozuvi:

- **"o" harfi Yer shari** (ko'k globus, koordinata to'ri, yashil materiklar);
- **"i" ustidagi nuqta sun'iy yo'ldosh** (tilla panellar, pastga signal yoylari);
- globusdan sun'iy yo'ldoshgacha **nuqtali tilla orbita**;
- ostida qisqa tilla chiziq va shior **"GIS · MASOFADAN ZONDLASH"**.

| Fayl | Qachon |
|---|---|
| `logo/geotahlil_logo_toq.svg` / `.pdf` / `_5745px.png` | Och fonli xarita va hujjatlar (asosiy) |
| `logo/geotahlil_logo_oq.svg` / `.pdf` / `_5745px.png` | To'q fon, sun'iy yo'ldosh surati, video |
| `logo/geotahlil_logo_qora.*` | Oq-qora chop etish |
| `logo/geotahlil_logo_oq_mono.*` | To'q fonda bir rangli |
| `muhr/geotahlil_muhr_*.svg`, `_2048.png` | Faqat GT muhri (kichik joylar, stiker) |
| `muhr/geotahlil_profil_rasmi_1080.jpg` | Instagram profil rasmi |

SVG'larda yozuvlar egri chiziqqa aylantirilgan, shrift o'rnatish shart emas.
Barcha PNG'lar fonsiz (shaffof).

## Ranglar

| Nomi | HEX |
|---|---|
| To'q ko'k (asosiy) | `#10233F` |
| Krem | `#F4F1EA` / fon `#F6F1E6` |
| Tilla | `#C9A45C` (to'q fonda `#E9C97F`) |
| Shior kulrangi | `#5B6B82` |
| Kosmik fon gradienti | `#13254A` → `#050A18` |

Shrift: **Manrope** ExtraBold 800 (yozuv), Bold 700 (shior). OFL litsenziyasi.

## Qo'llash qoidalari

- **Xaritalar (QGIS/ArcGIS):** burchakka logotip, kengligi xaritaning 12–18%.
  Och xaritaga `toq`, to'q xaritaga `oq`.
- **Videolar:** o'ng yuqori burchakda kichik (video kengligining ~30%) yarim shaffof
  to'q panel (`rgba(28,28,30,.55)`, radius 16, ingichka oq hoshiya) ichida `oq` logo.
  Logo kirish qismidan keyin animatsiya bilan paydo bo'ladi va oxirida so'nadi.
  **Instagram videolarida panel ichida, logo ostida doim uchta manzil turadi:**
  Instagram `@geotahlil.uz`, LinkedIn `Komiljon Rizayev`, YouTube `@geotahlil_uz`
  (`video/overlay/handles.png`, panel `video/overlay/panel_tall.png`, 332×262 px, 4:5 kadrda x=703, y=45).
  Tayyor skript: `generator/video_brendlash.sh kirish.mp4 nom [logo_boshlanish_s]`.
  Video oxiriga kosmik fonda **6 soniyalik logo animatsiyasi** qo'shiladi
  (muhr aylanib chiqadi → yozuv ochiladi → sun'iy yo'ldosh uchib "i" ustiga qo'nadi → shior →
  **Instagram `@geotahlil.uz`**, **LinkedIn `Komiljon Rizayev`** va **YouTube `@geotahlil_uz`**
  tilla hoshiyali "pill"lar ichida ketma-ket paydo bo'ladi).
  **Instagram, LinkedIn va YouTube manzillari outroda har doim bo'lishi shart.**
  Tayyor outrolar: `video/geotahlil_outro_1080x1350.mp4` (4:5 post),
  `video/geotahlil_outro_1080x1920.mp4` (Reels 9:16), `video/geotahlil_outro_1920x1080.mp4` (YouTube 16:9). Ovoz: `video/geotahlil_logo_ovozi.mp3`
  (whoosh → shimmer → uchish → "i" ga qo'nganda ping (2,08 s) → bip-bip → Instagram, LinkedIn va YouTube pluck'lari).
- **Instagram profili:** faqat GT muhri (`muhr/geotahlil_profil_rasmi_1080.jpg`).
- Logotip ranglari, shakli va nisbatlari o'zgartirilmaydi.

## Generator

`generator/` — logotip va animatsiyalarni qayta yasash skriptlari (Playwright + ffmpeg):
`anim.html` (logo va animatsiya chizadi), `hq_export.js` + `outline.py` + `hq_render.js`
(SVG/PDF/PNG eksport), `vid.js` (overlay va animatsiya kadrlari), `logo_qosh.sh`
(videoga burchak logosi). Skriptlardagi yo'llar ishlab chiqilgan muhitga moslangan,
qayta ishlatishda yo'llarni yangilang.

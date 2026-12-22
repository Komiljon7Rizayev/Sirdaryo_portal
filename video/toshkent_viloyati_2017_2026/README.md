# Toshkent viloyati, 9 yil: 3D sun'iy yo'ldosh videosi

9:16, 1080×1920, 30 fps. Haqiqiy Sentinel-2 suratlari 3D relyefga yopishtirilgan, yillar (2017–2026) suratning o'zida almashadi.

Tartib: `list.py` → `patch.py` (yillik mozaika, 10 m) → `ndvi.py` → `conv.py` + `clean.py` (o'zgargan yer) → `dem.py`, `base.py` → `bake.py` (teksturalar `web/a/`) → `rend.sh` (kadrlar) → `snd.py` (musiqa) → `comp.sh` (logo, outro, 2-pass eksport).

- `web/three.js` = `three@0.170.0/build/three.module.min.js`; Manrope shriftlari `brand/generator/` dan `web/a/` ga.
- `../lc/` dan olinadi: `divisions.parquet` (Overture chegaralari), `scenes.json`.
- "O'zgargan yer": 2017–2018 da o'simlik bo'lgan (yillik eng yuqori NDVI > 0,40; Olmaliqda > 0,28), keyin 2026 gacha qaytmagan (< 0,25; Olmaliqda < 0,17) piksellar, 1 ga dan katta maydonlar.
- Natija: Nurafshon (shahar chegarasi) 1,9 km², Ohangaron sanoat hududi 2,1 km², Olmaliq konlari 18 km² (chegara qiymatlariga qarab 16–18).
- Boshqa hudud uchun: `ndvi.py` dagi `SITES`, `patch.py` dagi `BX`, `web/main.js` dagi `K` (kamera), `TAU` (yillar) va `TX` (matnlar).

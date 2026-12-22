# Toshkent viloyati 1000 ta nuqtada (2017 va 2025)

9:16, 1080×1920, 30 fps, 38 s + 6 s outro. Yer qoplami xaritasi 3D relyef modelda; har tur navbat bilan
zarralarga ajralib, 1000 nuqtali doiraga yig'iladi (1 nuqta = 0,1% ≈ 15 km²). Yakunda 9 yillik chiziqchalar.

Tartib: `io.py 2017 … 2025` → `bake.py` (`web/a/`) → `rend.sh` (kadrlar) → `snd.py` → `comp.sh` (logo, outro, 2-pass eksport).

- Ma'lumot: `io-10m-annual-lulc` S3 arxivi (Impact Observatory, Esri; Sentinel-2, 10 m; CC BY 4.0), `42T` plitasi.
  "Botqoq o'simliklar" (0,02%) "O't va butazor"ga qo'shilgan. Chegara: Overture `divisions.parquet`, Toshkent shahri kirmaydi.
- Yillik qatorlar: faqat qurilgan yer barqaror o'sgan (1 280 → 1 445 km², 8 qadamdan 7 tasi musbat).
  Qolgan turlarning yo'nalishi har yili almashadi (8 qadamdan 3–4 tasi musbat), shuning uchun ular "o'zgarish" deb ta'kidlanmaydi.
- Kichik turlar xaritada ko'rinishi uchun faqat vizual qalinlashtiriladi; foizlar 10 m dagi sanoqdan olinadi.
- `../lc/` dan: `divisions.parquet`, `grid.json`; `../v2/dem_r.npy` (`toshkent_viloyati_2017_2026/dem.py`); `web/three.js` = three@0.170.0.
- Boshqa viloyat uchun: `io.py`/`bake.py` dagi viloyat nomi va plita, `web/main.js` dagi `CL` (matnlar) va `meta.city`.

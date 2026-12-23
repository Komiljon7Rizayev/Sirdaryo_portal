'use strict';
/* The "Method and accuracy" sheet.  Every number is read from d/meta.json, nothing is typed by hand. */
const HOW = (() => {
const NS = I18N.NB, S = (M, h) => M.skill.dec.find(r => r.h === h), A = (M, h) => M.skill.all.find(r => r.h === h);
const table = (head, rows, cap) => `<div class="wide"><table><caption class="sr">${cap}</caption><thead><tr>${head.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => i ? `<td>${x}</td>` : `<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/* bars: error of the forecast against the errors of two simple guesses */
function bars(M, f, t) {
  const mx = Math.max(...[3, 6, 9].map(h => Math.max(S(M, h).mae, S(M, h).mae0, S(M, h).mae1))), x = v => v / mx * 340; let y = 4, o = '';
  for (const h of [3, 6, 9]) { const r = S(M, h);
    o += `<text x="0" y="${y + 15}" class="v">${f.W.days(h * 10)}</text>`;
    [[r.mae, '#00697f', t.fc], [r.mae1, '#8fa3aa', t.td], [r.mae0, '#c3cfd2', t.us]].forEach(([v, c, n], i) => { const yy = y + i * 21; o += `<rect x="84" y="${yy}" width="${x(v).toFixed(1)}" height="19" rx="4" fill="${c}"><title>${n}: ${f.n3(v)}</title></rect><text x="${(92 + x(v)).toFixed(1)}" y="${yy + 14.5}"${i ? '' : ' class="v"'}>${f.n3(v)}  ${n}</text>`; });
    y += 78; }
  return `<figure><svg class="ch" viewBox="0 0 640 ${y - 12}" role="img" aria-label="${t.cap}">${o}</svg></figure>`;
}
/* how much better than "same as usual", by month of the target date */
function months(M, f, t) {
  const c = v => { const a = Math.min(1, Math.max(0, v) / 65); return v < 5 ? '#f6e9d3' : `rgb(${[232, 246, 248].map((x, i) => Math.round(x + ([126, 199, 213][i] - x) * a))})`; };
  return `<div class="wide"><table class="heat"><caption class="sr">${t.cap}</caption><thead><tr><th scope="col"></th>${f.W.Ms.map(m => `<th scope="col">${m}</th>`).join('')}</tr></thead><tbody>${[3, 6, 9].map(h => `<tr><th scope="row">${f.W.days(h * 10)}</th>${A(M, h).month.map(v => v == null ? '<td></td>' : `<td style="background:${c(v)}">${f.n0(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
const pc = (v, f) => f.n0(v) + (f.W._ === 'en' ? '' : NS) + '%';
const yearsTxt = (r, f, t, and) => { const a = Object.entries(r.by).map(([y, v], i) => t(+y, pc(v, f), i)); return and ? a.slice(0, -1).join(', ') + and + a[a.length - 1] : a.join(', '); };
const decTable = (M, f, H) => table(H, [1, 2, 3, 4, 5, 6, 7, 8, 9].map(h => { const r = S(M, h), b = Math.min(r.mae, r.mae1, r.mae0), e = v => v === b ? `<b>${f.n3(v)}</b>` : f.n3(v); return [f.W.days(h * 10), e(r.mae), e(r.mae1), e(r.mae0), pc(r.near, f), `${pc(r.cov80, f)} <span class="sub">${r.c80[0]}–${r.c80[1]}</span>`, r.years]; }), H[0]);
/* gain over "same as today", in words: a gap below 5 % counts as no difference */
const g1 = (M, h) => 100 * (1 - S(M, h).mae / S(M, h).mae1), a1 = (M, h) => 100 * (1 - A(M, h).mae / A(M, h).mae1), covLo = M => Math.min(...M.skill.dec.map(r => r.c80[0])), covHi = M => Math.max(...M.skill.dec.map(r => r.c80[1]));
/* the climate forecast in single fields: average December gain without and with it, and the word for the difference */
const mean = (M, k) => M.skill.dec.reduce((a, r) => a + r[k], 0) / M.skill.dec.length, clim = (M, f, t) => { const a = mean(M, 'pers'), b = mean(M, 'skill'); return [Math.abs(b - a) < 2 ? t[0] : b > a ? t[1] : t[2], pc(a, f), pc(b, f)]; };
const say = (v, f, t) => Math.abs(v) < 5 ? t[1] : v > 0 ? t[0](pc(v, f)) : t[2](pc(-v, f)), R = (M, h) => M.skill.reg.find(r => r.h === h);
const refs = [
  ['De Vos et al., 2025', 'Remote Sensing of Environment', '10.1016/j.rse.2025.114980'], ['Apel et al., 2018', 'Hydrology and Earth System Sciences', '10.5194/hess-22-2225-2018'], ['Gerlitz et al., 2020', 'Water Security', '10.1016/j.wasec.2020.100061'],
  ['Barrett et al., 2020', 'Remote Sensing of Environment', '10.1016/j.rse.2020.111886'], ['Benson et al., 2024', 'CVPR', '10.1109/cvpr52733.2024.02625'], ['Kirtman et al., 2014', 'Bulletin of the American Meteorological Society', '10.1175/bams-d-12-00050.1'], ['Johnson et al., 2019', 'Geoscientific Model Development', '10.5194/gmd-12-1087-2019']];
const list = notes => `<ul class="refs">${refs.map((r, i) => `<li><a href="https://doi.org/${r[2]}" target="_blank" rel="noopener">${r[0]}</a>, <i>${r[1]}</i>. ${notes[i]}</li>`).join('')}</ul>`;
const UZ = [p => `${p} aniqroq`, 'farq yoʻq', p => `${p} yomonroq`], EN = [p => `it is ${p} better`, 'there is no difference', p => `it is ${p} worse`], RU = [p => `он точнее на ${p}`, 'разницы нет', p => `он хуже на ${p}`];
const pack = (M, f0) => ({ ...f0, n3: v => I18N.num(v, 3, f0.W.dec, f0.W.th) });

const uz = (M, f0) => { const f = pack(M, f0), a = S(M, 3), b = S(M, 6), c = S(M, 9), g = [3, 6, 9].map(h => A(M, h)); return `
<h3>Bu sahifa nimani koʻrsatadi</h3>
<p>Viloyatdagi ${f.n0(M.nf)} ta dalaning har biri uchun keyingi 90 kunda oʻsimlik qoplami qanday boʻlishi, har 10 kunga alohida. Oʻlchov birligi NDVI (oʻsimlik yashilligi koʻrsatkichi): 0 suv, 0,1 atrofida yalangʻoch yer, 0,3–0,5 siyrak ekin, 0,7 dan yuqori qalin oʻsimlik.</p>
<p>Oxirgi surat ${f.W.dateY(M.origin)} kuni yakunlangan 10 kunlikdan. Prognoz shu kungacha maʼlum boʻlgan narsalardangina foydalanadi.</p>
<h3>Prognoz qanday tuziladi</h3>
<ul>
<li><b>Dalaning oʻz tarixi.</b> Sentinel-2 sunʼiy yoʻldoshining 2019–2026 yillardagi suratlaridan har dala uchun 10 kunlik qator tuzilgan: yashillik (NDVI) va namlik (NDMI). Mashinali oʻrganish modeli (LightGBM) oʻtgan mavsumlardan “bugun shunday boʻlsa, 10–90 kundan keyin qanday boʻlgan” degan bogʻlanishni oʻrganadi. Suv, qor va muz ustida NDVI noldan past chiqadi, bunday qiymatlar 0 deb olingan.</li>
<li><b>Iqlim prognozi.</b> Shimoliy Amerika iqlim modellari toʻplamining (NMME) ochiq mavsumiy harorat prognozi va 26 yillik MODIS kuzatuvi birga ishlatilib, butun viloyat boʻyicha oʻrtacha qiymat aniqlashtiriladi. Hissasi kichik. 15 qishlik sinovda viloyat oʻrtachasi “odatdagidek” taxmindan iqlim prognozisiz va u bilan quyidagicha aniqroq chiqqan: 30 kunda ${pc(R(M, 3).past, f)} va ${pc(R(M, 3).clim, f)}, 60 kunda ${pc(R(M, 6).past, f)} va ${pc(R(M, 6).clim, f)}, 90 kunda ${pc(R(M, 9).past, f)} va ${pc(R(M, 9).clim, f)} (kvadratik xato boʻyicha). Manfiy son taxmindan yomonroq degani. ${(([w, x, y]) => `Alohida dalalar boʻyicha ${w}: dekabr sinovlarida oʻrtacha ustunlik iqlim prognozisiz ${x}, u bilan ${y}.`)(clim(M, f, ['esa farq sezilmaydi', 'ham foydasi koʻrinadi', 'esa foyda bermagan']))}</li>
<li><b>Ehtimol oraligʻi.</b> Prognoz bitta raqam emas. Oraliqlar oʻtgan dekabrlardagi haqiqiy xatolarga moslangan: 10 holatdan 8 tasi keng oraliqqa, 5 tasi tor oraliqqa tushishi kerak. Bu koʻp yillik oʻrtacha: ayrim qishda yerning ${covLo(M)} foizi, ayrimida ${covHi(M)} foizi keng oraliqqa tushgan.</li>
</ul>
<h3>Dekabrda tuzilgan prognozlar qanchalik aniq</h3>
<p>Model oʻtgan yillarning 20-dekabriga qaytarildi va oʻsha kundan keyingi suratlar undan yashirildi. Keyin prognoz haqiqat bilan solishtirildi. Taqqoslash uchun ikkita oddiy taxmin olindi: “bu yil ham odatdagidek boʻladi” va “hammasi bugungidek qoladi”.</p>
${bars(M, f, { fc: 'prognoz', td: '“bugungidek qoladi”', us: '“odatdagidek boʻladi”', cap: 'NDVI boʻyicha oʻrtacha xato, 30, 60 va 90 kun' })}
<p>Prognoz “odatdagidek” taxmindan 30 kunda ${f.n0(a.skill)}${NS}%, 60 kunda ${f.n0(b.skill)}${NS}%, 90 kunda ${f.n0(c.skill)}${NS}% aniqroq. “Bugungidek qoladi” taxmini qattiqroq sinov: 30 kunda ${say(g1(M, 3), f, UZ)}, 60 kunda ${say(g1(M, 6), f, UZ)}, 90 kunda ${say(g1(M, 9), f, UZ)}. Sababi oddiy: qishda dala bir oyda deyarli oʻzgarmaydi.</p>
<p>Qishlar ham bir xil emas. 90 kunlik prognoz “odatdagidek” taxmindan ${yearsTxt(c, f, (y, v, i) => `${y}-yil${i ? 'da' : ' dekabrida'} ${v}`)} aniqroq chiqdi. 30 kunlik sinovda bulut sabab faqat ${a.years} ta qish bor.</p>
${decTable(M, f, ['Muddat', 'Prognoz xatosi', '“Bugungidek” xatosi', '“Odatdagidek” xatosi', 'Xatosi 0,10 dan kichik yer', '80 % oraliqqa tushgan yer, qishlar boʻyicha', 'Qishlar soni'])}
<h3>Yil davomida: qayerda kuchli, qayerda kuchsiz</h3>
<p>Jadvalda prognoz “odatdagidek” taxmindan necha foiz aniqroq ekani koʻrsatilgan, 2022–2026 yillar boʻyicha. Har yil faqat undan oldingi yillarda oʻqitilgan model bilan tekshirilgan. Oylar prognoz qilingan sanaga tegishli. Och jigarrang kataklarda foyda deyarli yoʻq.</p>
${months(M, f, { cap: 'Oylar boʻyicha aniqlik ustunligi, foiz' })}
<p>Yillik oʻrtacha: 30 kunga ${f.n0(g[0].skill)}${NS}% (yillarga qarab ${f.n0(g[0].lo)}–${f.n0(g[0].hi)}), 60 kunga ${f.n0(g[1].skill)}${NS}% (${f.n0(g[1].lo)}–${f.n0(g[1].hi)}), 90 kunga ${f.n0(g[2].skill)}${NS}% (${f.n0(g[2].lo)}–${f.n0(g[2].hi)}). “Bugungidek qoladi” taxminidan esa yil boʻyi ${pc(a1(M, 3), f)}, ${pc(a1(M, 6), f)} va ${pc(a1(M, 9), f)} aniqroq, chunki oʻsish davrida dalalar tez oʻzgaradi. “Tekshiruv” boʻlimida 2026-yilning har bir sanasini oʻzingiz solishtirib koʻrishingiz mumkin.</p>
${M.live ? `<h3>Birinchi jonli tekshiruv</h3>
<p>Prognoz tuzilgandan keyingi birinchi suratlar ${f.W.date(M.live.d[0])} va ${f.W.date(M.live.d[1])} kunlari olingan, viloyat yerining ${f.n0(M.live.share * 100)} foizi koʻrindi. Prognoz xatosi ${f.n3(M.live.mae)}, “odatdagidek” taxminida ${f.n3(M.live.mae0)}, “bugungidek” taxminida ${f.n3(M.live.mae1)}. Bu hali bir necha kunlik masofa. 1–3 oylik qismini vaqt koʻrsatadi.</p>` : ''}
<h3>Prognoz nimani bilmaydi</h3>
<ul>
<li>Suv berish jadvali, ekin almashtirish qarori, doʻl va kutilmagan sovuqni oldindan bilmaydi. Shuning uchun alohida dalada xato viloyat oʻrtachasidan katta boʻladi.</li>
<li>Bu yashillik prognozi. Hosil miqdori yoki ekin turi emas.</li>
<li>“${f.W.scLabel}” tugmalari 26 yillik oʻrtacha bogʻlanishga tayanadi: harorat 1 °C oʻzgarsa, 90 kundan keyingi yashillik daladagi ekin holatiga qarab ${f.n3(M.scen.c[0][8])}–${f.n3(M.scen.c[2][8])} ga oʻzgargan.</li>
</ul>
<p>Sinab koʻrilib, foyda bermagani uchun ishlatilmagan: mavsumiy yogʻin prognozi, togʻdagi qor maydoni, dekabrdayoq bugʻdoyni ajratish (kuzgi gʻalla dalalarining yarmidan kami topilgan).</p>
<h3>Maydon hisobi</h3>
<p>Manbada ${f.n0(M.nContours)} ta kontur bor, lekin baʼzilari bir-birining ustiga ikki marta chizilgan. Portalda har bir yer bir marta hisoblanadi: ${f.n0(M.nf)} dala, ${f.n0(M.ha)} gektar.</p>
<h3>Maʼlumotlar va ilmiy asos</h3>
<p>Copernicus Sentinel-2 (Yevropa kosmik agentligi), NASA MODIS, ERA5-Land qayta tahlili va NMME mavsumiy prognozi (NOAA). Hammasi ochiq. Asos xarita OpenStreetMap maʼlumotidan (ODbL litsenziyasi).</p>
<p class="note" lang="en">Contains modified Copernicus Sentinel data 2019–2026. Generated using Copernicus Climate Change Service information 2026. Neither the European Commission nor ECMWF is responsible for any use that may be made of this information.</p>
${list(['Afrikada ekinlar odatdagidan kam yashil boʻlishini 3 oygacha oldindan prognoz qilish.', 'Markaziy Osiyo daryolarida mavsumiy suv prognozi.', 'Markaziy Osiyoda suv miqdorining iqlimga tayangan mavsumiy prognozi.', 'Oʻsimlik holatini sunʼiy yoʻldosh qatoridan haftalar oldin prognoz qilish.', 'Sentinel-2 suratlari boʻyicha oʻsimlik prognozi modellari taqqoslangan.', 'NMME modellar toʻplami.', 'SEAS5 mavsumiy prognozi, haroratni solishtirish uchun ishlatildi.'])}`; };

const en = (M, f0) => { const f = pack(M, f0), a = S(M, 3), b = S(M, 6), c = S(M, 9), g = [3, 6, 9].map(h => A(M, h)); return `
<h3>What this page shows</h3>
<p>How green each of the region’s ${f.n0(M.nf)} fields is likely to be over the next 90 days, in 10-day steps. The unit is NDVI, a satellite measure of green vegetation: 0 is water, about 0.1 bare soil, 0.3–0.5 a sparse crop, above 0.7 dense vegetation.</p>
<p>The latest image covers the ten days ending ${f.W.dateY(M.origin)}. The forecast uses only what was known by then.</p>
<h3>How the forecast is made</h3>
<ul>
<li><b>The field’s own history.</b> Sentinel-2 images from 2019–2026 give every field a 10-day series of greenness (NDVI) and moisture (NDMI). A machine-learning model (LightGBM) learns from past seasons what usually followed 10–90 days after a field looked the way it looks today. Over water, snow and ice NDVI falls below zero; such values are set to 0.</li>
<li><b>The climate forecast.</b> The open seasonal temperature forecast of the North American Multi-Model Ensemble (NMME), combined with 26 years of MODIS observations, corrects the regional average. Its contribution is small. Over 15 winters the regional average beat “as usual” by this much without and with the climate forecast: ${pc(R(M, 3).past, f)} and ${pc(R(M, 3).clim, f)} at 30 days, ${pc(R(M, 6).past, f)} and ${pc(R(M, 6).clim, f)} at 60 days, ${pc(R(M, 9).past, f)} and ${pc(R(M, 9).clim, f)} at 90 days (squared error). A minus means worse than “as usual”. ${(([w, x, y]) => `For single fields ${w}: in the December tests the average gain was ${x} without it and ${y} with it.`)(clim(M, f, ['the difference is not noticeable', 'it helps too', 'it did not help']))}</li>
<li><b>The range.</b> The forecast is not a single number. The ranges are fitted to the real errors of past Decembers: 8 cases in 10 should fall inside the wide range and 5 in 10 inside the narrow one. That is an average over years: in single winters between ${covLo(M)}% and ${covHi(M)}% of the land fell inside the wide range.</li>
</ul>
<h3>How accurate December forecasts are</h3>
<p>The model was taken back to 20 December of past years with every later image hidden, and its forecast was compared with what happened. Two simple guesses serve as yardsticks: “this year will be as usual” and “everything stays as it is today”.</p>
${bars(M, f, { fc: 'forecast', td: '“as today”', us: '“as usual”', cap: 'Average NDVI error at 30, 60 and 90 days' })}
<p>The forecast is ${f.n0(a.skill)}% more accurate than “as usual” at 30 days, ${f.n0(b.skill)}% at 60 days and ${f.n0(c.skill)}% at 90 days. “As today” is the harder test: at 30 days ${say(g1(M, 3), f, EN)}, at 60 days ${say(g1(M, 6), f, EN)}, at 90 days ${say(g1(M, 9), f, EN)}. The reason is simple: in winter a field hardly changes within a month.</p>
<p>Winters differ too. The 90-day forecast made in December beat “as usual” by ${yearsTxt(c, f, (y, v) => `${v} in ${y}`, ' and ')}. Because of clouds, only ${a.years} winters are left for the 30-day test.</p>
${decTable(M, f, ['Lead time', 'Forecast error', '“As today” error', '“As usual” error', 'Land with error below 0.10', 'Land inside the 80% range, by winter', 'Winters tested'])}
<h3>Through the year: where it is strong and where it is weak</h3>
<p>The table shows how many percent more accurate the forecast is than “as usual”, over 2022–2026. Each year was forecast by a model trained only on the years before it. Months refer to the date being forecast. In the pale brown cells there is almost no benefit.</p>
${months(M, f, { cap: 'Gain in accuracy by month, percent' })}
<p>Average over the year: ${f.n0(g[0].skill)}% at 30 days (${f.n0(g[0].lo)}–${f.n0(g[0].hi)} depending on the year), ${f.n0(g[1].skill)}% at 60 days (${f.n0(g[1].lo)}–${f.n0(g[1].hi)}), ${f.n0(g[2].skill)}% at 90 days (${f.n0(g[2].lo)}–${f.n0(g[2].hi)}). Against “as today” the gain over the whole year is ${pc(a1(M, 3), f)}, ${pc(a1(M, 6), f)} and ${pc(a1(M, 9), f)}, because fields change quickly in the growing season. Under “Past accuracy” you can compare any date of 2026 yourself.</p>
${M.live ? `<h3>The first live check</h3>
<p>The first images taken after the forecast was made are from ${f.W.date(M.live.d[0])} and ${f.W.date(M.live.d[1])} and show ${f.n0(M.live.share * 100)}% of the region’s land. The forecast error is ${f.n3(M.live.mae)}, against ${f.n3(M.live.mae0)} for “as usual” and ${f.n3(M.live.mae1)} for “as today”. This covers only the first few days. The 1–3 month part still has to prove itself.</p>` : ''}
<h3>What the forecast cannot know</h3>
<ul>
<li>Water delivery schedules, a decision to change the crop, hail or a sudden frost. The error for a single field is therefore larger than for the region.</li>
<li>It forecasts greenness, not yield and not crop type.</li>
<li>The “${f.W.scLabel}” buttons use the average response over 26 years: for each 1 °C, greenness 90 days later changed by ${f.n3(M.scen.c[0][8])}–${f.n3(M.scen.c[2][8])}, depending on how green the field already is.</li>
</ul>
<p>Tested and left out because they did not help: seasonal rainfall forecasts, mountain snow cover, and an early December wheat map (it found fewer than half of the winter cereal fields).</p>
<h3>How land is counted</h3>
<p>The source has ${f.n0(M.nContours)} contours, some of them drawn twice over the same land. Here every piece of land is counted once: ${f.n0(M.nf)} fields, ${f.n0(M.ha)} hectares.</p>
<h3>Data and research</h3>
<p>Copernicus Sentinel-2 (European Space Agency), NASA MODIS, ERA5-Land reanalysis and the NMME seasonal forecast (NOAA). All are open. The base map uses OpenStreetMap data (ODbL licence).</p>
<p class="note" lang="en">Contains modified Copernicus Sentinel data 2019–2026. Generated using Copernicus Climate Change Service information 2026. Neither the European Commission nor ECMWF is responsible for any use that may be made of this information.</p>
${list(['Forecasts of below-average crop greenness in Africa, up to three months ahead.', 'Seasonal river flow forecasts for Central Asia.', 'Climate-informed seasonal forecasts of water availability in Central Asia.', 'Forecasting vegetation condition weeks ahead from satellite series.', 'Comparison of vegetation forecasting models on Sentinel-2.', 'The NMME model ensemble.', 'The SEAS5 seasonal forecast, used here to cross-check temperature.'])}`; };

const ru = (M, f0) => { const f = pack(M, f0), a = S(M, 3), b = S(M, 6), c = S(M, 9), g = [3, 6, 9].map(h => A(M, h)); return `
<h3>Что показывает эта страница</h3>
<p>Какой, вероятно, будет зелёность каждого из ${f.n0(M.nf)} полей области в ближайшие 90 дней, с шагом 10 дней. Единица измерения — NDVI, спутниковый индекс зелёной растительности: 0 вода, около 0,1 голая земля, 0,3–0,5 редкие посевы, выше 0,7 густая растительность.</p>
<p>Последний снимок относится к десятидневке, закончившейся ${f.W.dateY(M.origin)}. Прогноз использует только то, что было известно к этому дню.</p>
<h3>Как составляется прогноз</h3>
<ul>
<li><b>История самого поля.</b> По снимкам Sentinel-2 за 2019–2026 годы для каждого поля построен десятидневный ряд зелёности (NDVI) и влажности (NDMI). Модель машинного обучения (LightGBM) на прошлых сезонах учится тому, что обычно происходило через 10–90 дней после такого состояния поля, как сегодня. Над водой, снегом и льдом NDVI ниже нуля, такие значения приняты за 0.</li>
<li><b>Климатический прогноз.</b> Открытый сезонный прогноз температуры ансамбля NMME вместе с 26-летними наблюдениями MODIS уточняет среднее значение по области. Его вклад небольшой. На 15 зимах среднее по области было точнее, чем «как обычно», без климатического прогноза и с ним так: ${pc(R(M, 3).past, f)} и ${pc(R(M, 3).clim, f)} на 30 дней, ${pc(R(M, 6).past, f)} и ${pc(R(M, 6).clim, f)} на 60 дней, ${pc(R(M, 9).past, f)} и ${pc(R(M, 9).clim, f)} на 90 дней (по квадратичной ошибке). Минус означает, что прогноз хуже, чем «как обычно». ${(([w, x, y]) => `Для отдельных полей ${w}: в декабрьских проверках средний выигрыш без него ${x}, с ним ${y}.`)(clim(M, f, ['разница незаметна', 'он тоже полезен', 'он не помог']))}</li>
<li><b>Диапазон.</b> Прогноз — это не одно число. Диапазоны подогнаны под реальные ошибки прошлых декабрей: в широкий должны попадать 8 случаев из 10, в узкий — 5 из 10. Это среднее за годы: в отдельные зимы в широкий диапазон попадало от ${covLo(M)} до ${covHi(M)} % площади.</li>
</ul>
<h3>Насколько точны декабрьские прогнозы</h3>
<p>Модель вернули в 20 декабря прошлых лет, скрыв все более поздние снимки, и сравнили её прогноз с тем, что произошло. Для сравнения взяты два простых предположения: «в этом году будет как обычно» и «всё останется как сегодня».</p>
${bars(M, f, { fc: 'прогноз', td: '«как сегодня»', us: '«как обычно»', cap: 'Средняя ошибка NDVI на 30, 60 и 90 дней' })}
<p>Прогноз точнее предположения «как обычно»: при сроке 30 дней на ${f.n0(a.skill)}${NS}%, при 60 днях на ${f.n0(b.skill)}${NS}%, при 90 днях на ${f.n0(c.skill)}${NS}%. «Как сегодня» — более строгая проверка: при 30 днях ${say(g1(M, 3), f, RU)}, при 60 днях ${say(g1(M, 6), f, RU)}, при 90 днях ${say(g1(M, 9), f, RU)}. Причина проста: зимой поле за месяц почти не меняется.</p>
<p>Зимы тоже различаются. Прогноз на 90 дней был точнее, чем «как обычно», ${yearsTxt(c, f, (y, v, i) => `на ${v} в ${i ? y : `декабре ${y} года`}`, ' и ')}. Из-за облаков для проверки на 30 дней осталось только ${a.years} зимы.</p>
${decTable(M, f, ['Срок', 'Ошибка прогноза', 'Ошибка «как сегодня»', 'Ошибка «как обычно»', 'Площадь с ошибкой меньше 0,10', 'Площадь в диапазоне 80 %, по зимам', 'Число зим'])}
<h3>В течение года: где прогноз силён, а где слаб</h3>
<p>В таблице показано, на сколько процентов прогноз точнее, чем «как обычно», за 2022–2026 годы. Каждый год проверен моделью, обученной только на предыдущих годах. Месяц относится к дате, на которую дан прогноз. В светло-коричневых клетках пользы почти нет.</p>
${months(M, f, { cap: 'Выигрыш в точности по месяцам, процентов' })}
<p>В среднем за год: на 30 дней ${f.n0(g[0].skill)}${NS}% (по годам ${f.n0(g[0].lo)}–${f.n0(g[0].hi)}), на 60 дней ${f.n0(g[1].skill)}${NS}% (${f.n0(g[1].lo)}–${f.n0(g[1].hi)}), на 90 дней ${f.n0(g[2].skill)}${NS}% (${f.n0(g[2].lo)}–${f.n0(g[2].hi)}). Относительно «как сегодня» выигрыш за весь год составляет ${pc(a1(M, 3), f)}, ${pc(a1(M, 6), f)} и ${pc(a1(M, 9), f)}, потому что в период роста поля быстро меняются. В разделе «Проверка» можно самостоятельно сравнить любую дату 2026 года.</p>
${M.live ? `<h3>Первая проверка на новых снимках</h3>
<p>Первые снимки после составления прогноза сделаны ${f.W.date(M.live.d[0])} и ${f.W.date(M.live.d[1])}, на них видно ${f.n0(M.live.share * 100)}${NS}% площади. Ошибка прогноза ${f.n3(M.live.mae)}, для «как обычно» ${f.n3(M.live.mae0)}, для «как сегодня» ${f.n3(M.live.mae1)}. Это только первые дни. Часть на 1–3 месяца ещё предстоит проверить.</p>` : ''}
<h3>Чего прогноз не знает</h3>
<ul>
<li>График подачи воды, решение сменить культуру, град и внезапный мороз. Поэтому ошибка для отдельного поля больше, чем для области в среднем.</li>
<li>Это прогноз зелёности. Он не говорит ни об урожайности, ни о виде культуры.</li>
<li>Кнопки «${f.W.scLabel}» опираются на среднюю связь за 26 лет: при изменении температуры на 1 °C зелёность через 90 дней менялась на ${f.n3(M.scen.c[0][8])}–${f.n3(M.scen.c[2][8])}, в зависимости от того, насколько поле уже зелёное.</li>
</ul>
<p>Проверено и не использовано, потому что не помогло: сезонный прогноз осадков, снежный покров в горах, ранняя декабрьская карта пшеницы (она находила меньше половины полей озимых).</p>
<h3>Как посчитана площадь</h3>
<p>В исходных данных ${f.n0(M.nContours)} контуров, часть из них нарисована дважды на одной и той же земле. Здесь каждый участок посчитан один раз: полей ${f.n0(M.nf)}, общая площадь ${f.n0(M.ha)}${NS}га.</p>
<h3>Данные и научная основа</h3>
<p>Copernicus Sentinel-2 (Европейское космическое агентство), NASA MODIS, реанализ ERA5-Land и сезонный прогноз NMME (NOAA). Все данные открытые. Карта-основа построена по данным OpenStreetMap (лицензия ODbL).</p>
<p class="note" lang="en">Contains modified Copernicus Sentinel data 2019–2026. Generated using Copernicus Climate Change Service information 2026. Neither the European Commission nor ECMWF is responsible for any use that may be made of this information.</p>
${list(['Прогноз пониженной зелёности посевов в Африке на срок до трёх месяцев.', 'Сезонный прогноз стока рек Центральной Азии.', 'Сезонный прогноз водности в Центральной Азии с учётом климата.', 'Прогноз состояния растительности на недели вперёд по спутниковым рядам.', 'Сравнение моделей прогноза растительности по снимкам Sentinel-2.', 'Ансамбль моделей NMME.', 'Сезонный прогноз SEAS5, использован для сверки температуры.'])}`; };
return { uz, en, ru };
})();

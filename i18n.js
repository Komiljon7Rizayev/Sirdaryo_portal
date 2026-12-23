'use strict';
/* All words of the page.  Numbers never live here: they come from d/meta.json. */
const I18N = (() => {
const cap = s => s[0].toUpperCase() + s.slice(1);
const NB = '\u00A0', TH = '\u202F';
const num = (v, d, dec, th) => { const s = Math.abs(v).toFixed(d).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, th); return (v < 0 && +s.join('.').replace(/\D/g, '') ? '−' : '') + s.join(dec); };
const day = iso => +iso.slice(8), mon = iso => +iso.slice(5, 7) - 1, yr = iso => iso.slice(0, 4);
const part3 = iso => day(iso) < 11 ? 0 : day(iso) < 21 ? 1 : 2;

const uz = {
  _: 'uz', dec: ',', th: TH,
  M: ['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'],
  Ms: ['yan','fev','mar','apr','may','iyn','iyl','avg','sen','okt','noy','dek'],
  range: (a, b) => `${day(a)}–${day(b)}-${uz.M[mon(a)]} ${yr(a)}`,
  date: a => `${day(a)}-${uz.M[mon(a)]}`,
  dateY: a => `${yr(a)}-yil ${day(a)}-${uz.M[mon(a)]}`,
  when: a => `${uz.M[mon(a)]} ${['boshida','oʻrtasida','oxirida'][part3(a)]}`,
  title: 'Sirdaryo dalalari: 90 kunlik prognoz',
  skip: 'Asosiy maʼlumotga oʻtish', brand: 'Sirdaryo dalalari', brand2: '1–3 oylik oʻsimlik qoplami prognozi',
  tabFc: 'Prognoz', tabExam: 'Tekshiruv', dist: 'Tumanlar', how: 'Usul va aniqlik', howS: 'Usul', more: 'Batafsil', less: 'Kamroq',
  mapLabel: 'Dalalar xaritasi', scopeLabel: 'Hudud', clear: 'Tanlovni bekor qilish', close: 'Yopish',
  region: 'Sirdaryo viloyati', viewLabel: 'Xaritada nima koʻrsatilsin', vNdvi: 'Yashillik', vAnom: 'Odatdagidan farqi',
  leadLabel: 'Prognoz necha kun oldin tuzilgan', days: n => `${n} kun`,
  zin: 'Yaqinlashtirish', zout: 'Uzoqlashtirish', home: 'Butun viloyat', sat: 'Sunʼiy yoʻldosh surati', play: 'Vaqtni yurgizish', pause: 'Toʻxtatish',
  swipeLabel: 'Prognoz va haqiqat orasidagi chegara', riverLabel: 'Vaqt', flowLabel: 'Sana. Chapga va oʻngga tugmalari bilan suring',
  loading: p => `Dalalar yuklanmoqda, ${p} %`, loadEx: 'Sinov natijalari yuklanmoqda', loadFail: 'Maʼlumot yuklanmadi. Internet aloqasini tekshirib, sahifani yangilang.', noGl: 'Brauzeringiz eskirgan, xaritani chiza olmaydi. Sahifani Chrome, Edge, Firefox yoki Safari’ning yangi versiyasida oching.',
  subj: s => s.t === 'r' ? 'viloyat dalalari' : s.t === 'd' ? `${s.n} dalalari` : 'bu dala',
  phr: ['odatdagidan ancha kam yashil','odatdagidan biroz kam yashil','odatdagidek yashil','odatdagidan biroz yashilroq','odatdagidan ancha yashilroq'],
  head: (s, iso, c, f) => `${cap(uz.when(iso))} ${uz.subj(s)} <em>${uz.phr[c + 2]}</em> ${f ? 'boʻlishi kutilmoqda' : 'edi'}`,
  nums: (v, n, lo, hi) => `Yashillik koʻrsatkichi (NDVI) <b>${v}</b>, odatda ${n}.` + (lo ? `<span class="rng"> 10 holatdan 8 tasida ${lo}–${hi} oraligʻida boʻladi.</span>` : ''),
  cloudy: p => `Bu sanada bulut sabab yerning ${p} foizi koʻringan, qolgani oldingi va keyingi suratdan toʻldirilgan.`,
  bare: 'suv, yalangʻoch yer', noVeg: 'Bu yerda yil boʻyi oʻsimlik deyarli yoʻq: suv yoki yalangʻoch yer', dense: 'qalin oʻsimlik', legHa: 'Ustunlar shu yashillikdagi yer maydonini koʻrsatadi',
  cLow: 'kam yashil', cMid: 'odatdagidek', cHigh: 'yashilroq', ha: v => `${v} ga`, kha: v => `${v} ming ga`, chipT: 'Farq 0,05 dan katta boʻlsa, odatdagidan boshqacha deb olinadi. Bosing: xaritada faqat shu dalalar qoladi.',
  scLabel: 'Qish kutilganidan boshqacha kelsa', scCold: '2 °C sovuqroq', scExp: 'kutilganidek', scWarm: '2 °C iliqroq',
  scNote: (t, s) => `Iqlim modellari yanvar–mart 1991–2020-yillar oʻrtachasidan ${t} °C iliq kelishini kutmoqda.` + (s ? ` Qish yana ${s.a} ${s.w > 0 ? 'iliqroq' : 'sovuqroq'} kelsa, tanlangan sanada oʻrtacha yashillik ${s.d} ga ${s.w > 0 ? 'oshadi' : 'kamayadi'} (26 yillik kuzatuv).` : ''),
  chT: 'Odatdagidan boshqacha boʻlish ehtimoli', chLow: 'kam yashil', chMid: 'odatdagidek', chHigh: 'yashilroq',
  fieldN: (id, ha, d) => `${id}-dala, ${ha} ga, ${d}`, fieldId: id => `Dala raqami ${id}`,
  obs: 'sunʼiy yoʻldosh kuzatuvi', fcIn: n => `prognoz, ${n} kundan keyin`, made: n => `${n} kun oldin prognoz qilingan`,
  now: 'Oxirgi kuzatuv', norm: 'odatda', past: 'kuzatilgan', fut: 'prognoz', b80: '10 holatdan 8 tasi', dot: 'surat olingan kun', real: 'haqiqat', then: 'prognoz tuzilgan kun', axis: 'Yashillik (NDVI)',
  exHead: (h, p) => `${h} kun oldingi prognoz ekin yerining <em>${p} foizida</em> haqiqatga yaqin chiqdi`,
  exNums: (e, e0, s, c) => `Oʻrtacha xato <b>${e}</b>. “Odatdagidek boʻladi” degan oddiy taxminning xatosi ${e0}. ` + (c ? `Demak prognoz <b>${s} % ${c > 0 ? 'aniqroq' : 'noaniqroq'}</b>.` : 'Demak bu sanada prognoz <b>oddiy taxmindan aniqroq chiqmadi</b>.'),
  exFew: 'Bu sanani tekshirib boʻlmaydi', exFewN: 'Bulut sabab dalalarning juda oz qismi koʻringan. Boshqa sanani tanlang.',
  exHeadF: (h, c) => `${h} kun oldingi prognoz bu dalada ${c ? '<em>haqiqatga yaqin</em>' : '<em class="lo">haqiqatdan uzoq</em>'} chiqdi`, exHid: 'Bu sanada dala bulut ostida qolgan',
  exBrief: (e, s, c) => `Oʻrtacha xato <b>${e}</b>, ` + (c ? `“odatdagidek boʻladi” degan taxmindan <b>${s} % ${c > 0 ? 'aniqroq' : 'noaniqroq'}</b>.` : '“odatdagidek boʻladi” degan taxmindan aniqroq emas.'),
  exField: (p, o) => `Kutilgan yashillik <b>${p}</b>, haqiqatda <b>${o}</b>.`, exFieldNo: p => `Kutilgan yashillik <b>${p}</b>, haqiqatdagisi koʻrinmagan.`,
  exAll: (e, e0) => `Viloyat boʻyicha oʻrtacha xato ${e}, “odatdagidek boʻladi” degan taxminniki ${e0}.`,
  scT: 'Har nuqta dalalar toʻplami', scTxt: p => `Yotiq oʻq prognoz, tik oʻq haqiqat. Chiziqqa yaqin boʻlsa, prognoz toʻgʻri chiqqan. Yaqin deb 0,10 gacha farq olindi. Bu sanada yerning ${p} foizi koʻringan.`,
  tagL: d => `${d}dagi prognoz`, tagRc: 'Haqiqat',
  distTitle: 'Tumanlar boʻyicha yashillik (NDVI) prognozi', dCols: ['Hudud','Ekin yeri, ming ga','','30 kun','60 kun','90 kun','90 kunda odatdagidan farqi','Kam yashil qoladigan yer, ming ga'],
  howTitle: 'Usul va aniqlik', credit: 'Asos xarita: © OpenStreetMap ishtirokchilari', creditSat: ' · Surat: Esri, Maxar, Earthstar Geographics'
};

const en = {
  _: 'en', dec: '.', th: ',',
  M: ['January','February','March','April','May','June','July','August','September','October','November','December'],
  Ms: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
  range: (a, b) => `${day(a)}–${day(b)} ${en.M[mon(a)]} ${yr(a)}`,
  date: a => `${day(a)} ${en.M[mon(a)]}`,
  dateY: a => `${day(a)} ${en.M[mon(a)]} ${yr(a)}`,
  when: a => `${['early','mid','late'][part3(a)]}${part3(a) === 1 ? '-' : ' '}${en.M[mon(a)]}`,
  title: 'Sirdaryo fields: 90-day forecast',
  skip: 'Skip to the main result', brand: 'Sirdaryo fields', brand2: 'Vegetation forecast, 1–3 months ahead',
  tabFc: 'Forecast', tabExam: 'Past accuracy', dist: 'Districts', how: 'Method and accuracy', howS: 'Method', more: 'More', less: 'Less',
  mapLabel: 'Map of fields', scopeLabel: 'Area', clear: 'Clear selection', close: 'Close',
  region: 'Sirdaryo region', viewLabel: 'What the map shows', vNdvi: 'Greenness', vAnom: 'Versus usual',
  leadLabel: 'How far ahead the forecast was made', days: n => `${n} days`,
  zin: 'Zoom in', zout: 'Zoom out', home: 'Whole region', sat: 'Satellite image', play: 'Play time', pause: 'Pause',
  swipeLabel: 'Divider between forecast and reality', riverLabel: 'Time', flowLabel: 'Date. Use the left and right arrow keys',
  loading: p => `Loading fields, ${p}%`, loadEx: 'Loading the test results', loadFail: 'The data did not load. Check the connection and reload the page.', noGl: 'This browser is too old to draw the map. Open the page in a current Chrome, Edge, Firefox or Safari.',
  subj: s => s.t === 'r' ? 'the region’s fields' : s.t === 'd' ? `fields in ${s.n}` : 'this field',
  phr: ['much less green than usual','slightly less green than usual','about as green as usual','slightly greener than usual','much greener than usual'],
  head: (s, iso, c, f) => { const one = s.t === 'f'; return f ? `By ${en.when(iso)}, ${en.subj(s)} ${one ? 'is' : 'are'} expected to be <em>${en.phr[c + 2]}</em>` : `In ${en.when(iso)}, ${en.subj(s)} ${one ? 'was' : 'were'} <em>${en.phr[c + 2]}</em>`; },
  nums: (v, n, lo, hi) => `Greenness index (NDVI) <b>${v}</b>, usually ${n}.` + (lo ? `<span class="rng"> In\u00a08 cases out of\u00a010 it will be between ${lo} and ${hi}.</span>` : ''),
  cloudy: p => `Clouds hid part of the land on this date: ${p}% of it was seen, the rest is filled from the images before and after.`,
  bare: 'water, bare soil', noVeg: 'Almost no vegetation here at any time of year: water or bare ground', dense: 'dense vegetation', legHa: 'Bar height shows how much land has this greenness',
  cLow: 'less green', cMid: 'as usual', cHigh: 'greener', ha: v => `${v} ha`, kha: v => `${v}k ha`, chipT: 'A field counts as different from usual when the gap is larger than 0.05. Click to keep only these fields on the map.',
  scLabel: 'If the winter turns out different', scCold: '2 °C colder', scExp: 'as expected', scWarm: '2 °C warmer',
  scNote: (t, s) => `Climate models expect January–March to be ${t} °C warmer than 1991–2020.` + (s ? ` If winter is a further ${s.a} ${s.w > 0 ? 'warmer' : 'colder'}, average greenness on this date ${s.w > 0 ? 'rises' : 'falls'} by ${s.d} (26 years of observations).` : ''),
  chT: 'Chance of being different from usual', chLow: 'less green', chMid: 'as usual', chHigh: 'greener',
  fieldN: (id, ha, d) => `Field ${id}, ${ha} ha, ${d}`, fieldId: id => `Field number ${id}`,
  obs: 'seen by satellite', fcIn: n => `forecast, ${n} days ahead`, made: n => `forecast ${n} days earlier`,
  now: 'Latest image', norm: 'usual', past: 'observed', fut: 'forecast', b80: '8 cases out of 10', dot: 'image taken', real: 'reality', then: 'day the forecast was made', axis: 'Greenness (NDVI)',
  exHead: (h, p) => `The forecast made ${h} days ahead was close to reality on <em>${p}% of the land</em>`,
  exNums: (e, e0, s, c) => `Average error <b>${e}</b>. Simply assuming “same as usual” would miss by ${e0}. ` + (c ? `The forecast is <b>${s}% ${c > 0 ? 'more' : 'less'} accurate</b>.` : 'On this date the forecast was <b>no better than that guess</b>.'),
  exFew: 'This date cannot be checked', exFewN: 'Clouds left only a few fields visible. Choose another date.',
  exHeadF: (h, c) => `The forecast made ${h} days ahead was ${c ? '<em>close to reality</em>' : '<em class="lo">far from reality</em>'} in this field`, exHid: 'Clouds hid this field on this date',
  exBrief: (e, s, c) => `Average error <b>${e}</b>, ` + (c ? `<b>${s}% ${c > 0 ? 'more' : 'less'} accurate</b> than assuming “same as usual”.` : 'no better than assuming “same as usual”.'),
  exField: (p, o) => `Expected greenness <b>${p}</b>, observed <b>${o}</b>.`, exFieldNo: p => `Expected greenness <b>${p}</b>, the actual value was not seen.`,
  exAll: (e, e0) => `Across the region the average error was ${e}, against ${e0} for “same as usual”.`,
  scT: 'Every dot is a group of fields', scTxt: p => `Across: forecast. Up: reality. Near the line means the forecast was right. “Close” is a gap of up to 0.10. On this date ${p}% of the land was seen.`,
  tagL: d => `Forecast made on ${d}`, tagRc: 'Reality',
  distTitle: 'Greenness (NDVI) forecast by district', dCols: ['Area','Cropland, thousand ha','','30 days','60 days','90 days','Versus usual at 90 days','Land staying less green, thousand ha'],
  howTitle: 'Method and accuracy', credit: 'Base map: © OpenStreetMap contributors', creditSat: ' · Imagery: Esri, Maxar, Earthstar Geographics'
};

const ru = {
  _: 'ru', dec: ',', th: TH,
  M: ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],
  Ms: ['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'],
  range: (a, b) => `${day(a)}–${day(b)} ${ru.M[mon(a)]} ${yr(a)}`,
  date: a => `${day(a)} ${ru.M[mon(a)]}`,
  dateY: a => `${day(a)} ${ru.M[mon(a)]} ${yr(a)} года`,
  when: a => `${['в начале','в середине','в конце'][part3(a)]} ${ru.M[mon(a)]}`,
  title: 'Поля Сырдарьи: прогноз на 90 дней',
  skip: 'К главному результату', brand: 'Поля Сырдарьи', brand2: 'Прогноз растительности на 1–3 месяца',
  tabFc: 'Прогноз', tabExam: 'Проверка', dist: 'Районы', how: 'Метод и точность', howS: 'Метод', more: 'Подробнее', less: 'Свернуть',
  mapLabel: 'Карта полей', scopeLabel: 'Территория', clear: 'Снять выбор', close: 'Закрыть',
  region: 'Сырдарьинская область', viewLabel: 'Что показать на карте', vNdvi: 'Зелёность', vAnom: 'Отличие от обычного',
  leadLabel: 'За сколько дней составлен прогноз', days: n => `${n} дней`,
  zin: 'Приблизить', zout: 'Отдалить', home: 'Вся область', sat: 'Спутниковый снимок', play: 'Запустить время', pause: 'Пауза',
  swipeLabel: 'Граница между прогнозом и фактом', riverLabel: 'Время', flowLabel: 'Дата. Стрелки влево и вправо',
  loading: p => `Загружаем поля, ${p} %`, loadEx: 'Загружаем результаты проверки', loadFail: 'Данные не загрузились. Проверьте соединение и обновите страницу.', noGl: 'Этот браузер устарел и не может нарисовать карту. Откройте страницу в новой версии Chrome, Edge, Firefox или Safari.',
  subj: s => s.t === 'r' ? 'поля области' : s.t === 'd' ? `поля ${s.g}` : 'это поле',
  phr: ['намного менее зелёными, чем обычно','немного менее зелёными, чем обычно','такими же зелёными, как обычно','немного зеленее обычного','намного зеленее обычного'],
  phr1: ['намного менее зелёным, чем обычно','немного менее зелёным, чем обычно','таким же зелёным, как обычно','немного зеленее обычного','намного зеленее обычного'],
  head: (s, iso, c, f) => { const one = s.t === 'f', p = (one ? ru.phr1 : ru.phr)[c + 2]; return f ? `По прогнозу, ${ru.when(iso)} ${ru.subj(s)} ${one ? 'будет' : 'будут'} <em>${p}</em>` : `${cap(ru.when(iso))} ${ru.subj(s)} ${one ? 'было' : 'были'} <em>${p}</em>`; },
  nums: (v, n, lo, hi) => `Индекс зелёности (NDVI) <b>${v}</b>, обычно ${n}.` + (lo ? `<span class="rng"> В\u00a08 случаях из\u00a010 он будет от ${lo} до ${hi}.</span>` : ''),
  cloudy: p => `В эту дату часть полей закрыли облака: видно ${p} % площади, остальное восстановлено по снимкам до и после.`,
  bare: 'вода, голая земля', noVeg: 'Здесь круглый год почти нет растительности: вода или голая земля', dense: 'густая растительность', legHa: 'Высота столбика показывает площадь земли с такой зелёностью',
  cLow: 'менее зелёные', cMid: 'как обычно', cHigh: 'зеленее', ha: v => `${v} га`, kha: v => `${v} тыс. га`, chipT: 'Отличием считается разница больше 0,05. Нажмите, чтобы оставить на карте только эти поля.',
  scLabel: 'Если зима окажется другой', scCold: 'на 2 °C холоднее', scExp: 'как ожидается', scWarm: 'на 2 °C теплее',
  scNote: (t, s) => `Климатические модели ждут, что январь–март будут на ${t} °C теплее, чем в 1991–2020 годах.` + (s ? ` Если зима будет ещё на ${s.a} ${s.w > 0 ? 'теплее' : 'холоднее'}, средняя зелёность на эту дату ${s.w > 0 ? 'вырастет' : 'снизится'} на ${s.d} (26 лет наблюдений).` : ''),
  chT: 'Вероятность отличия от обычного', chLow: 'менее зелёное', chMid: 'как обычно', chHigh: 'зеленее',
  fieldN: (id, ha, d) => `Поле ${id}, ${ha} га, ${d}`, fieldId: id => `Номер поля ${id}`,
  obs: 'наблюдение со спутника', fcIn: n => `прогноз, через ${n} дней`, made: n => `прогноз за ${n} дней`,
  now: 'Последний снимок', norm: 'обычно', past: 'наблюдалось', fut: 'прогноз', b80: '8 случаев из 10', dot: 'есть снимок', real: 'факт', then: 'день составления прогноза', axis: 'Зелёность (NDVI)',
  exHead: (h, p) => `Прогноз за ${h} дней оказался близок к факту на <em>${p} % площади</em>`,
  exNums: (e, e0, s, c) => `Средняя ошибка <b>${e}</b>. Простое предположение «будет как обычно» ошиблось бы на ${e0}. ` + (c ? `Прогноз <b>${c > 0 ? `на ${s} % точнее` : `менее точен на ${s} %`}</b>.` : 'В эту дату прогноз <b>не точнее этого предположения</b>.'),
  exFew: 'Эту дату проверить нельзя', exFewN: 'Из-за облаков видна лишь малая часть полей. Выберите другую дату.',
  exHeadF: (h, c) => `Прогноз за ${h} дней на этом поле оказался ${c ? '<em>близок к факту</em>' : '<em class="lo">далёк от факта</em>'}`, exHid: 'В эту дату поле закрыли облака',
  exBrief: (e, s, c) => `Средняя ошибка <b>${e}</b>, ` + (c ? `это <b>на ${s} % ${c > 0 ? 'точнее' : 'менее точно'}</b>, чем «будет как обычно».` : 'не точнее предположения «будет как обычно».'),
  exField: (p, o) => `Ожидалась зелёность <b>${p}</b>, по факту <b>${o}</b>.`, exFieldNo: p => `Ожидалась зелёность <b>${p}</b>, фактическое значение не видно.`,
  exAll: (e, e0) => `Средняя ошибка по области ${e}, у предположения «как обычно» ${e0}.`,
  scT: 'Каждая точка — группа полей', scTxt: p => `По горизонтали прогноз, по вертикали факт. Чем ближе к линии, тем точнее прогноз. «Близко» — разница до 0,10. В эту дату видно ${p} % площади.`,
  tagL: d => `Прогноз от ${d}`, tagRc: 'Факт',
  distTitle: 'Прогноз зелёности (NDVI) по районам', dCols: ['Территория','Пашня, тыс. га','','30 дней','60 дней','90 дней','Отличие от обычного через 90 дней','Останется менее зелёной, тыс. га'],
  howTitle: 'Метод и точность', credit: 'Карта-основа: © участники OpenStreetMap', creditSat: ' · Снимок: Esri, Maxar, Earthstar Geographics'
};

/* district names: Uzbek as in the source layer; [en, ru, ru genitive] by district code */
const DN = {
  1724206: ['Oqoltin district', 'Акалтынский район', 'Акалтынского района'], 1724212: ['Boyovut district', 'Баяутский район', 'Баяутского района'],
  1724216: ['Sayxunobod district', 'Сайхунабадский район', 'Сайхунабадского района'], 1724220: ['Guliston district', 'Гулистанский район', 'Гулистанского района'],
  1724226: ['Sardoba district', 'Сардобский район', 'Сардобского района'], 1724228: ['Mirzaobod district', 'Мирзаабадский район', 'Мирзаабадского района'],
  1724231: ['Sirdaryo district', 'Сырдарьинский район', 'Сырдарьинского района'], 1724235: ['Xovos district', 'Хавастский район', 'Хавастского района'],
  1724401: ['Guliston city', 'город Гулистан', 'города Гулистан'], 1724410: ['Shirin city', 'город Ширин', 'города Ширин'], 1724413: ['Yangiyer city', 'город Янгиер', 'города Янгиер']
};
/* a number and its unit never part at the end of a line */
const fix = s => typeof s === 'string' ? s.replace(/(\d) (?=(?:%|°C|ga|ha|га|ming|тыс\.|kun|kunlik|дней|days|tasi|tasida|foizi|foizida|holatdan|holatda|cases|случаев|случаях|ta|marta)(?![\wʻа-яё]))/g, '$1' + NB) : s;
for (const l of [uz, en, ru]) for (const k of Object.keys(l)) if (typeof l[k] === 'function') { const f = l[k]; l[k] = (...a) => fix(f(...a)); }
return { L: { uz, en, ru }, DN, num, cap, NB, fix };
})();

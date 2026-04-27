// graph-data.js
// 80-node graph spanning Egyptian governorates.
// Coordinates are in a stylized 1000x1200 SVG space (NOT real lat/lng) —
// roughly arranged so the Nile, Delta, Sinai and Red Sea coast read correctly.
// Each node: id, name (en), nameAr, gov, type, pop, x, y.
// Each edge: undirected {a, b, dist (km, approximate), capacity (lanes), traffic baseline 0..1}.

const NODES = [
  // ── Cairo metro (dense cluster) ───────────────────────────────────────────
  { id: 'CAI',  name: 'Cairo Downtown',     ar: 'وسط القاهرة',     gov: 'Cairo',         type: 'capital',  pop: 9500000, x: 520, y: 470 },
  { id: 'GIZ',  name: 'Giza',                ar: 'الجيزة',          gov: 'Giza',          type: 'city',     pop: 4400000, x: 495, y: 478 },
  { id: 'NCT',  name: 'New Capital',         ar: 'العاصمة الإدارية', gov: 'Cairo',         type: 'city',     pop: 500000,  x: 568, y: 465 },
  { id: '6OCT', name: '6th of October',      ar: '٦ أكتوبر',        gov: 'Giza',          type: 'city',     pop: 500000,  x: 460, y: 495 },
  { id: 'NSR',  name: 'Nasr City',           ar: 'مدينة نصر',       gov: 'Cairo',         type: 'district', pop: 1100000, x: 545, y: 460 },
  { id: 'MAA',  name: 'Maadi',               ar: 'المعادي',         gov: 'Cairo',         type: 'district', pop: 800000,  x: 532, y: 495 },
  { id: 'HEL',  name: 'Heliopolis',          ar: 'مصر الجديدة',     gov: 'Cairo',         type: 'district', pop: 850000,  x: 552, y: 450 },
  { id: 'SHB',  name: 'Shubra',              ar: 'شبرا',            gov: 'Cairo',         type: 'district', pop: 1000000, x: 510, y: 445 },
  { id: 'OBR',  name: 'Obour',               ar: 'العبور',          gov: 'Qalyubia',      type: 'city',     pop: 200000,  x: 560, y: 435 },
  { id: 'BDR',  name: 'Badr City',           ar: 'مدينة بدر',       gov: 'Cairo',         type: 'city',     pop: 150000,  x: 590, y: 445 },
  { id: 'HLW',  name: 'Helwan',              ar: 'حلوان',           gov: 'Cairo',         type: 'city',     pop: 650000,  x: 535, y: 525 },
  { id: '15M',  name: '15 May City',         ar: 'مدينة ١٥ مايو',   gov: 'Cairo',         type: 'city',     pop: 90000,   x: 548, y: 540 },

  // ── Delta ─────────────────────────────────────────────────────────────────
  { id: 'ALX',  name: 'Alexandria',          ar: 'الإسكندرية',      gov: 'Alexandria',    type: 'capital',  pop: 5200000, x: 380, y: 250 },
  { id: 'BHR',  name: 'Beheira',             ar: 'البحيرة',         gov: 'Beheira',       type: 'city',     pop: 250000,  x: 420, y: 290 },
  { id: 'KFR',  name: 'Kafr el-Sheikh',      ar: 'كفر الشيخ',       gov: 'Kafr el-Sheikh',type: 'city',     pop: 170000,  x: 470, y: 275 },
  { id: 'TNT',  name: 'Tanta',               ar: 'طنطا',            gov: 'Gharbia',       type: 'city',     pop: 430000,  x: 470, y: 320 },
  { id: 'MNF',  name: 'Menoufia',            ar: 'المنوفية',        gov: 'Menoufia',      type: 'city',     pop: 230000,  x: 490, y: 360 },
  { id: 'BNH',  name: 'Banha',               ar: 'بنها',            gov: 'Qalyubia',      type: 'city',     pop: 170000,  x: 510, y: 400 },
  { id: 'ZAG',  name: 'Zagazig',             ar: 'الزقازيق',        gov: 'Sharqia',       type: 'city',     pop: 380000,  x: 555, y: 380 },
  { id: 'MNS',  name: 'Mansoura',            ar: 'المنصورة',        gov: 'Dakahlia',      type: 'city',     pop: 540000,  x: 525, y: 305 },
  { id: 'DMT',  name: 'Damietta',            ar: 'دمياط',           gov: 'Damietta',      type: 'city',     pop: 220000,  x: 555, y: 260 },
  { id: 'PSD',  name: 'Port Said',           ar: 'بورسعيد',         gov: 'Port Said',     type: 'city',     pop: 580000,  x: 605, y: 270 },
  { id: 'ISM',  name: 'Ismailia',            ar: 'الإسماعيلية',     gov: 'Ismailia',      type: 'city',     pop: 365000,  x: 615, y: 365 },
  { id: 'SUZ',  name: 'Suez',                ar: 'السويس',          gov: 'Suez',          type: 'city',     pop: 565000,  x: 620, y: 440 },
  { id: 'RST',  name: 'Rosetta',             ar: 'رشيد',            gov: 'Beheira',       type: 'city',     pop: 80000,   x: 410, y: 240 },
  { id: 'DSK',  name: 'Damanhur',            ar: 'دمنهور',          gov: 'Beheira',       type: 'city',     pop: 270000,  x: 430, y: 270 },
  { id: 'MHL',  name: 'Mahalla',             ar: 'المحلة الكبرى',   gov: 'Gharbia',       type: 'city',     pop: 535000,  x: 495, y: 305 },
  { id: 'BSW',  name: 'Bilbeis',             ar: 'بلبيس',           gov: 'Sharqia',       type: 'city',     pop: 130000,  x: 565, y: 405 },
  { id: 'SHN',  name: 'Shibin el-Kom',       ar: 'شبين الكوم',      gov: 'Menoufia',      type: 'city',     pop: 200000,  x: 488, y: 345 },

  // ── Suez & Sinai ──────────────────────────────────────────────────────────
  { id: 'ELA',  name: 'El Arish',            ar: 'العريش',          gov: 'North Sinai',   type: 'city',     pop: 130000,  x: 690, y: 280 },
  { id: 'TBA',  name: 'Taba',                ar: 'طابا',            gov: 'South Sinai',   type: 'town',     pop: 5000,    x: 750, y: 380 },
  { id: 'SHK',  name: 'Sharm el-Sheikh',     ar: 'شرم الشيخ',       gov: 'South Sinai',   type: 'city',     pop: 35000,   x: 745, y: 555 },
  { id: 'DHB',  name: 'Dahab',               ar: 'دهب',             gov: 'South Sinai',   type: 'town',     pop: 15000,   x: 745, y: 500 },
  { id: 'NWB',  name: 'Nuweiba',             ar: 'نويبع',           gov: 'South Sinai',   type: 'town',     pop: 9000,    x: 750, y: 450 },
  { id: 'ETM',  name: 'El Tor',              ar: 'الطور',           gov: 'South Sinai',   type: 'city',     pop: 20000,   x: 690, y: 530 },

  // ── Red Sea coast ─────────────────────────────────────────────────────────
  { id: 'AGM',  name: 'Ain Sokhna',          ar: 'العين السخنة',    gov: 'Suez',          type: 'town',     pop: 25000,   x: 615, y: 470 },
  { id: 'ZAF',  name: 'Zafarana',            ar: 'الزعفرانة',       gov: 'Red Sea',       type: 'town',     pop: 8000,    x: 625, y: 540 },
  { id: 'GHR',  name: 'Hurghada',            ar: 'الغردقة',         gov: 'Red Sea',       type: 'city',     pop: 250000,  x: 660, y: 690 },
  { id: 'SFG',  name: 'Safaga',              ar: 'سفاجا',           gov: 'Red Sea',       type: 'town',     pop: 50000,   x: 660, y: 730 },
  { id: 'QSR',  name: 'El Quseir',           ar: 'القصير',          gov: 'Red Sea',       type: 'town',     pop: 50000,   x: 665, y: 800 },
  { id: 'MSA',  name: 'Marsa Alam',          ar: 'مرسى علم',        gov: 'Red Sea',       type: 'town',     pop: 10000,   x: 670, y: 880 },
  { id: 'SHL',  name: 'Shalateen',           ar: 'شلاتين',          gov: 'Red Sea',       type: 'town',     pop: 8000,    x: 660, y: 1010 },

  // ── Upper Egypt (Nile valley) ─────────────────────────────────────────────
  { id: 'BSF',  name: 'Beni Suef',           ar: 'بني سويف',        gov: 'Beni Suef',     type: 'city',     pop: 220000,  x: 510, y: 580 },
  { id: 'FYM',  name: 'Fayoum',              ar: 'الفيوم',          gov: 'Fayoum',        type: 'city',     pop: 350000,  x: 470, y: 575 },
  { id: 'MGH',  name: 'Maghagha',            ar: 'مغاغة',           gov: 'Minya',         type: 'town',     pop: 65000,   x: 500, y: 625 },
  { id: 'MNA',  name: 'Minya',               ar: 'المنيا',          gov: 'Minya',         type: 'city',     pop: 240000,  x: 495, y: 685 },
  { id: 'MLW',  name: 'Mallawi',             ar: 'ملوي',            gov: 'Minya',         type: 'town',     pop: 130000,  x: 500, y: 720 },
  { id: 'AST',  name: 'Asyut',               ar: 'أسيوط',           gov: 'Asyut',         type: 'city',     pop: 460000,  x: 510, y: 780 },
  { id: 'SOH',  name: 'Sohag',               ar: 'سوهاج',           gov: 'Sohag',         type: 'city',     pop: 270000,  x: 540, y: 855 },
  { id: 'AKM',  name: 'Akhmim',              ar: 'أخميم',           gov: 'Sohag',         type: 'town',     pop: 110000,  x: 555, y: 855 },
  { id: 'GRG',  name: 'Girga',               ar: 'جرجا',            gov: 'Sohag',         type: 'town',     pop: 120000,  x: 555, y: 880 },
  { id: 'QNA',  name: 'Qena',                ar: 'قنا',             gov: 'Qena',          type: 'city',     pop: 250000,  x: 590, y: 920 },
  { id: 'NGH',  name: 'Nag Hammadi',         ar: 'نجع حمادي',       gov: 'Qena',          type: 'town',     pop: 50000,   x: 575, y: 905 },
  { id: 'LXR',  name: 'Luxor',               ar: 'الأقصر',          gov: 'Luxor',         type: 'city',     pop: 510000,  x: 605, y: 960 },
  { id: 'EDF',  name: 'Edfu',                ar: 'إدفو',            gov: 'Aswan',         type: 'town',     pop: 130000,  x: 620, y: 1000 },
  { id: 'KMB',  name: 'Kom Ombo',            ar: 'كوم أمبو',        gov: 'Aswan',         type: 'town',     pop: 70000,   x: 625, y: 1030 },
  { id: 'ASW',  name: 'Aswan',               ar: 'أسوان',           gov: 'Aswan',         type: 'city',     pop: 290000,  x: 620, y: 1075 },
  { id: 'ABS',  name: 'Abu Simbel',          ar: 'أبو سمبل',        gov: 'Aswan',         type: 'town',     pop: 3000,    x: 580, y: 1160 },

  // ── Western Desert / Oases ────────────────────────────────────────────────
  { id: 'SIW',  name: 'Siwa',                ar: 'سيوة',            gov: 'Matrouh',       type: 'town',     pop: 33000,   x: 145, y: 470 },
  { id: 'BWT',  name: 'Bahariya',            ar: 'الواحات البحرية', gov: 'Giza',          type: 'town',     pop: 30000,   x: 360, y: 620 },
  { id: 'FRF',  name: 'Farafra',             ar: 'الفرافرة',        gov: 'New Valley',    type: 'town',     pop: 15000,   x: 320, y: 740 },
  { id: 'DKL',  name: 'Dakhla',              ar: 'الداخلة',         gov: 'New Valley',    type: 'town',     pop: 80000,   x: 340, y: 870 },
  { id: 'KHR',  name: 'Kharga',              ar: 'الخارجة',         gov: 'New Valley',    type: 'town',     pop: 70000,   x: 425, y: 880 },

  // ── North Coast ───────────────────────────────────────────────────────────
  { id: 'MTR',  name: 'Marsa Matrouh',       ar: 'مرسى مطروح',      gov: 'Matrouh',       type: 'city',     pop: 80000,   x: 230, y: 240 },
  { id: 'SLM',  name: 'Sallum',              ar: 'السلوم',          gov: 'Matrouh',       type: 'town',     pop: 12000,   x: 100, y: 230 },
  { id: 'ALM',  name: 'El Alamein',          ar: 'العلمين',         gov: 'Matrouh',       type: 'city',     pop: 35000,   x: 305, y: 245 },
  { id: 'SDR',  name: 'New Alamein',         ar: 'العلمين الجديدة', gov: 'Matrouh',       type: 'city',     pop: 25000,   x: 320, y: 235 },
  { id: 'BSL',  name: 'Burj el-Arab',        ar: 'برج العرب',       gov: 'Alexandria',    type: 'town',     pop: 100000,  x: 360, y: 255 },

  // ── Western Cairo / Wadi al-Natrun ─────────────────────────────────────────
  { id: 'WDN',  name: 'Wadi Natrun',         ar: 'وادي النطرون',    gov: 'Beheira',       type: 'town',     pop: 60000,   x: 410, y: 380 },
  { id: 'SDT',  name: 'Sadat City',          ar: 'مدينة السادات',   gov: 'Menoufia',      type: 'city',     pop: 70000,   x: 440, y: 405 },

  // ── Eastern Delta extras ──────────────────────────────────────────────────
  { id: '10TH', name: '10th of Ramadan',     ar: 'العاشر من رمضان', gov: 'Sharqia',       type: 'city',     pop: 250000,  x: 575, y: 425 },
  { id: 'BLK',  name: 'Belkas',              ar: 'بلقاس',           gov: 'Dakahlia',      type: 'town',     pop: 65000,   x: 510, y: 285 },
  { id: 'MTB',  name: 'Mit Ghamr',           ar: 'ميت غمر',         gov: 'Dakahlia',      type: 'town',     pop: 130000,  x: 530, y: 340 },
  { id: 'FQS',  name: 'Faqous',              ar: 'فاقوس',           gov: 'Sharqia',       type: 'town',     pop: 70000,   x: 580, y: 360 },
  { id: 'KQS',  name: 'Kafr el-Zayyat',      ar: 'كفر الزيات',      gov: 'Gharbia',       type: 'town',     pop: 80000,   x: 458, y: 320 },

  // ── Southern Sinai connector ──────────────────────────────────────────────
  { id: 'AHM',  name: 'Abu Rudeis',          ar: 'أبو رديس',        gov: 'South Sinai',   type: 'town',     pop: 6000,    x: 670, y: 490 },

  // ── Western inland ────────────────────────────────────────────────────────
  { id: 'BWS',  name: 'Bawiti',              ar: 'الباويطي',        gov: 'Giza',          type: 'town',     pop: 12000,   x: 355, y: 605 },

  // Extra nodes to reach 80 (corridor + planned communities)
  { id: 'SGZ',  name: 'Sheikh Zayed',       ar: 'الشيخ زايد',      gov: 'Giza',          type: 'city',     pop: 120000,  x: 472, y: 485 },
  { id: 'RGH',  name: 'Ras Gharib',         ar: 'رأس غارب',        gov: 'Red Sea',       type: 'town',     pop: 35000,   x: 635, y: 615 },
  { id: 'BMZ',  name: 'Bani Mazar',         ar: 'بني مزار',        gov: 'Minya',         type: 'town',     pop: 110000,  x: 498, y: 650 },
];

const GEO_BOUNDS = {
  north: 31.9,
  south: 21.6,
  west: 24.3,
  east: 36.3,
};

const GEO_ANCHORS = [
  { id: 'CAI', lat: 30.0444, lng: 31.2357 },
  { id: 'ALX', lat: 31.2001, lng: 29.9187 },
  { id: 'ASW', lat: 24.0889, lng: 32.8998 },
  { id: 'MTR', lat: 31.3543, lng: 27.2373 },
  { id: 'SUZ', lat: 29.9668, lng: 32.5498 },
  { id: 'ELA', lat: 31.1310, lng: 33.7984 },
  { id: 'SHK', lat: 27.9158, lng: 34.3299 },
  { id: 'SIW', lat: 29.2032, lng: 25.5197 },
];

function solve3x3(A, b) {
  const m = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < 3; col++) {
    let pivot = col;
    for (let r = col + 1; r < 3; r++) {
      if (Math.abs(m[r][col]) > Math.abs(m[pivot][col])) pivot = r;
    }
    if (pivot !== col) [m[col], m[pivot]] = [m[pivot], m[col]];
    const div = m[col][col] || 1e-9;
    for (let c = col; c < 4; c++) m[col][c] /= div;
    for (let r = 0; r < 3; r++) {
      if (r === col) continue;
      const factor = m[r][col];
      for (let c = col; c < 4; c++) m[r][c] -= factor * m[col][c];
    }
  }
  return [m[0][3], m[1][3], m[2][3]];
}

function fitAffineCoeffs(anchors, targetKey) {
  const XtX = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  const Xty = [0, 0, 0];
  for (const a of anchors) {
    const row = [a.x, a.y, 1];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) XtX[i][j] += row[i] * row[j];
      Xty[i] += row[i] * a[targetKey];
    }
  }
  return solve3x3(XtX, Xty);
}

const ANCHOR_POINTS = GEO_ANCHORS.map((a) => {
  const n = NODES.find((x) => x.id === a.id);
  return n ? { ...a, x: n.x, y: n.y } : null;
}).filter(Boolean);

const [latAx, latAy, latC] = fitAffineCoeffs(ANCHOR_POINTS, 'lat');
const [lngAx, lngAy, lngC] = fitAffineCoeffs(ANCHOR_POINTS, 'lng');

// Hard overrides for cities where projection drift is noticeable on real tiles.
const GEO_OVERRIDES = {
  ALX: { lat: 31.2001, lng: 29.9187 }, // Alexandria
  BSL: { lat: 30.9180, lng: 29.5670 }, // Borg El Arab
  RST: { lat: 31.3995, lng: 30.4172 }, // Rosetta
  MTR: { lat: 31.3543, lng: 27.2373 }, // Marsa Matrouh
  SLM: { lat: 31.5670, lng: 25.1520 }, // Sallum
  ALM: { lat: 30.8266, lng: 28.9550 }, // El Alamein
  SDR: { lat: 30.8850, lng: 28.9610 }, // New Alamein
  DMT: { lat: 31.4175, lng: 31.8144 }, // Damietta
  PSD: { lat: 31.2653, lng: 32.3019 }, // Port Said
  SUZ: { lat: 29.9668, lng: 32.5498 }, // Suez
};

function svgToGeo(x, y) {
  const latRaw = latAx * x + latAy * y + latC;
  const lngRaw = lngAx * x + lngAy * y + lngC;
  const lat = Math.max(GEO_BOUNDS.south, Math.min(GEO_BOUNDS.north, latRaw));
  const lng = Math.max(GEO_BOUNDS.west, Math.min(GEO_BOUNDS.east, lngRaw));
  return { lat, lng };
}

for (const n of NODES) {
  const { lat, lng } = svgToGeo(n.x, n.y);
  const fixed = GEO_OVERRIDES[n.id];
  n.lat = Number((fixed ? fixed.lat : lat).toFixed(6));
  n.lng = Number((fixed ? fixed.lng : lng).toFixed(6));
}

// Edges. Distances are approximate ground km. Capacity 1 (single road) → 4 (highway).
// Traffic: baseline congestion 0..1 (used to scale travel time).
const RAW_EDGES = [
  // Cairo metro
  ['CAI','GIZ',6,4,0.85],['CAI','SHB',5,4,0.7],['CAI','HEL',8,4,0.75],['CAI','NSR',7,4,0.8],
  ['CAI','MAA',10,4,0.7],['GIZ','6OCT',22,4,0.55],['GIZ','MAA',12,3,0.6],['NSR','HEL',6,4,0.65],
  ['NSR','NCT',38,4,0.4],['HEL','OBR',18,4,0.5],['OBR','BDR',16,3,0.35],['BDR','NCT',24,3,0.3],
  ['MAA','HLW',14,4,0.55],['HLW','15M',9,3,0.5],['SHB','BNH',38,4,0.55],['NSR','10TH',45,4,0.45],
  ['10TH','OBR',25,4,0.4],['10TH','BDR',18,3,0.35],['10TH','BSW',32,3,0.45],
  // Delta core
  ['BNH','BSW',45,3,0.4],['BNH','MNF',26,3,0.4],['BNH','MTB',33,3,0.4],['BNH','TNT',45,3,0.55],
  ['MNF','SHN',12,2,0.35],['SHN','TNT',22,3,0.4],['TNT','KQS',18,3,0.4],['TNT','MHL',22,3,0.5],
  ['MHL','MNS',28,3,0.5],['MNS','BLK',24,2,0.35],['MNS','MTB',35,3,0.45],['MNS','DMT',60,3,0.5],
  ['DMT','PSD',60,3,0.4],['PSD','ISM',85,4,0.35],['ISM','ZAG',65,3,0.45],['ZAG','BSW',40,3,0.5],
  ['ZAG','FQS',24,2,0.4],['FQS','BSW',22,2,0.35],['ZAG','MTB',55,3,0.4],
  ['BHR','DSK',22,3,0.4],['DSK','TNT',55,3,0.45],['DSK','KFR',62,3,0.4],['KFR','TNT',52,3,0.45],
  ['KFR','MNS',48,3,0.4],['KFR','RST',48,2,0.3],['RST','ALX',65,3,0.4],['ALX','BSL',55,3,0.4],
  ['BSL','BHR',60,3,0.4],['ALX','BHR',45,3,0.45],['ALX','DSK',55,3,0.4],['BSL','ALM',95,3,0.3],
  ['MNF','BNH',22,3,0.4],['SDT','MNF',32,3,0.35],['SDT','WDN',38,3,0.3],['WDN','BHR',55,3,0.35],
  ['WDN','6OCT',95,4,0.35],['SDT','6OCT',75,3,0.35],['GIZ','SGZ',8,3,0.5],['SGZ','6OCT',18,3,0.45],
  // North coast
  ['ALM','SDR',8,3,0.3],['SDR','MTR',150,3,0.3],['MTR','SLM',220,3,0.25],['MTR','SIW',310,2,0.2],
  ['SIW','BWT',420,1,0.15],
  // Western desert / oases ring
  ['BWT','BWS',8,1,0.1],['BWS','6OCT',360,2,0.2],['BWT','FRF',180,2,0.2],['FRF','DKL',310,2,0.2],
  ['DKL','KHR',195,2,0.2],['KHR','AST',220,2,0.25],['KHR','LXR',280,2,0.2],
  // Suez corridor
  ['CAI','SUZ',135,4,0.5],['NCT','SUZ',95,4,0.4],['SUZ','ISM',95,4,0.4],['SUZ','AGM',55,3,0.4],
  ['AGM','RGH',55,2,0.28],['RGH','ZAF',35,2,0.3],['RGH','GHR',90,2,0.3],['AGM','ZAF',75,3,0.3],['ZAF','GHR',180,3,0.3],['GHR','SFG',60,3,0.3],['SFG','QSR',85,3,0.3],
  ['QSR','MSA',135,2,0.25],['MSA','SHL',220,2,0.2],['MSA','EDF',225,2,0.25],
  // Sinai
  ['SUZ','ETM',180,3,0.3],['ETM','AHM',60,2,0.25],['AHM','SHK',160,3,0.3],['SHK','DHB',95,3,0.3],
  ['DHB','NWB',75,2,0.25],['NWB','TBA',70,2,0.25],['TBA','ELA',230,2,0.25],['ELA','ISM',195,3,0.3],
  ['ELA','PSD',195,3,0.3],
  // Upper Egypt corridor (Nile)
  ['CAI','BSF',125,4,0.55],['BSF','FYM',55,3,0.4],['FYM','6OCT',95,3,0.4],['BSF','MGH',55,3,0.4],
  ['MGH','BMZ',28,2,0.35],['BMZ','MNA',32,2,0.35],['MGH','MNA',60,3,0.4],['MNA','MLW',45,3,0.35],['MLW','AST',75,3,0.4],['AST','SOH',90,3,0.4],
  ['SOH','AKM',12,2,0.3],['AKM','GRG',32,2,0.3],['GRG','NGH',35,2,0.3],['NGH','QNA',25,3,0.35],
  ['QNA','LXR',60,3,0.4],['LXR','EDF',105,3,0.3],['EDF','KMB',50,2,0.3],['KMB','ASW',40,3,0.35],
  ['ASW','ABS',280,2,0.2],['QNA','SFG',155,2,0.3],['SOH','GRG',32,2,0.3],['LXR','GHR',290,2,0.25],
  ['AST','BWT',360,2,0.2],
];

const EDGES = RAW_EDGES.filter(e => e[0] !== e[1]).map(([a,b,dist,cap,traf]) => ({
  a, b, dist, cap, traffic: traf,
}));

// Build adjacency list. Travel time(min) = dist / (60 * (1 - 0.6*traffic*timeOfDay))
// timeOfDay multiplier passed at runtime (0 = night clear, 1 = rush).
function buildAdjacency(edges) {
  const adj = {};
  for (const e of edges) {
    if (!adj[e.a]) adj[e.a] = [];
    if (!adj[e.b]) adj[e.b] = [];
    adj[e.a].push({ to: e.b, edge: e });
    adj[e.b].push({ to: e.a, edge: e });
  }
  return adj;
}

const ADJ = buildAdjacency(EDGES);

// Edge weight given traffic-time multiplier (0..1.5 say)
function edgeWeight(edge, mult = 0) {
  // base: km. Effective minutes = (km / 80kph) * 60 * (1 + traffic*mult*1.5)
  const baseMin = (edge.dist / 80) * 60;
  return baseMin * (1 + edge.traffic * mult * 1.5);
}

function edgeKey(e) {
  return e.a < e.b ? `${e.a}\0${e.b}` : `${e.b}\0${e.a}`;
}
function edgeHashU32(e) {
  const s = edgeKey(e);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
/** For map display only — does not change routing (algorithms use full EDGES). */
function pickEdgesForView(edges, densityPercent) {
  const d = Math.max(5, Math.min(100, densityPercent));
  if (d >= 100) return edges;
  return edges.filter((e) => (edgeHashU32(e) % 100) < d);
}

export { NODES, EDGES, ADJ, edgeWeight, buildAdjacency, pickEdgesForView, svgToGeo };
export const graphStats = { nodeCount: NODES.length, edgeCount: EDGES.length };
export const GRAPH_VERSION = 2;

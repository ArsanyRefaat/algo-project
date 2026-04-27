/**
 * UI strings. Default language is English; set `tweaks.lang` to "ar" for Arabic.
 * The product word «مسار» in the logo stays Arabic in all modes.
 */
export const LANG_STORAGE_KEY = 'masar-lang';

export const STRINGS = {
  en: {
    logoSubtitle: 'Smart transit · Egypt',
    bootLine0: 'init › masar.kernel/v2.4.1',
    bootLine1: 'load › egypt.gov manifest … 27 governorates',
    bootLine2: (n, e) => `load › road_graph.bin … ${n} nodes / ${e} edges`,
    bootLine3: 'load › traffic.feed · syncing congestion model',
    bootLine4: 'compile › dijkstra · a★ · prim · dp.scheduler',
    bootLine5: 'verify › heuristics · ok',
    bootLine6: 'link  › visualization layer',
    bootLine7: 'mount › masar.dashboard',
    bootLine8: 'ready.',
    bootSubRight: 'Smart transit · Egypt',
    compare: 'Compare algorithms',
    trafficAria: 'Traffic time of day',
    clockCity: 'CAIRO',
    timeDawn: 'dawn',
    timeMorning: 'morning',
    timeMidday: 'midday',
    timeEvening: 'evening',
    timeNight: 'night',
    views: 'Views',
    planner: 'Planner',
    simulation: 'Simulation',
    simTitle: 'Traffic simulation',
    simBlurb:
      'Use the time-of-day strip in the top bar (dawn → night) to scale congestion. The heatmap and travel times move together with your selection.',
    origin: 'Origin',
    destination: 'Destination',
    tapMap: 'Tap a city on the map…',
    searchCities: 'Search city or governorate…',
    algorithm: 'Algorithm',
    run: 'Run algorithm',
    running: 'Running…',
    result: 'Result',
    algLabel: 'Algorithm',
    travelTime: 'Travel time',
    min: 'min',
    popServed: 'Population served (model)',
    routeDist: 'Route distance',
    mstTotal: 'MST total (km, Prim)',
    segments: 'Segments / hops',
    nodesVis: 'Nodes expanded / visited',
    compute: 'Compute',
    ms: 'ms',
    layers: 'Layers',
    layersSub: 'Show / hide',
    roads: 'Roads',
    heatmap: 'Traffic heatmap',
    cities: 'Cities',
    legSrc: 'Source / route',
    legDst: 'Destination',
    legCity: 'City',
    legCong: 'Congestion',
    governorate: 'Governorate',
    type: 'Type',
    population: 'Population',
    nodeType: {
      capital: 'capital',
      city: 'city',
      district: 'district',
      town: 'town',
    },
    tweaks: 'Tweaks',
    theme: 'Theme',
    darkMode: 'Dark mode',
    accent: 'Accent color',
    hex: 'Hex',
    anim: 'Animation & graph',
    stepSpeed: 'Step speed',
    mapDensity: 'Map edge density',
    interfaceLanguage: 'Interface language',
    langNameEn: 'English',
    langNameAr: 'العربية',
    helpApi:
      'Optional API: set VITE_MASAR_API in .env to POST /api/optimize before local JS.',
    compareTitle: 'Algorithm race',
    compareSub: 'Dijkstra, A★, DP, MST',
    notRun: '— not run —',
    raceAll: 'Race all algorithms',
    secondaryTime: 'Time',
    secondaryMst: 'MST length',
    secondaryPop: 'Pop. score',
    expanded: 'Expanded',
    algoSub: {
      dijkstra: 'Shortest path',
      astar: 'Emergency routing',
      mst: 'Infrastructure',
      dp: 'Public transport stops',
    },
  },
  ar: {
    logoSubtitle: 'النقل الذكي · مصر',
    bootLine0: 'تهيئة › masar.kernel/v2.4.1',
    bootLine1: 'تحميل › egypt.gov … ۲۷ محافظة',
    bootLine2: (n, e) => `تحميل › road_graph.bin … ${n} عُقد / ${e} أضلاع`,
    bootLine3: 'تحميل › traffic.feed · مزامنة نموذج الازدحام',
    bootLine4: 'تجميع › dijkstra · a★ · prim · dp.scheduler',
    bootLine5: 'تحقق › الاستدلالات · موافق',
    bootLine6: 'ربط  › طبقة التصوير',
    bootLine7: 'تركيب › masar.dashboard',
    bootLine8: 'جاهز.',
    bootSubRight: 'نقل ذكي · مصر',
    compare: 'مقارنة الخوارزميات',
    trafficAria: 'وقت اليوم لحركة المرور',
    clockCity: 'القاهرة',
    timeDawn: 'فجر',
    timeMorning: 'صباح',
    timeMidday: 'ظهيرة',
    timeEvening: 'مساء',
    timeNight: 'ليل',
    views: 'عروض',
    planner: 'المخطط',
    simulation: 'المحاكاة',
    simTitle: 'محاكاة المرور',
    simBlurb:
      'استخدم شريط وقت اليوم (فجر → ليل) لتعديل الازدحام. تتحرّى الخريطة الحراريّة والأزمنة مع اختيارك.',
    origin: 'نقطة الانطلاق',
    destination: 'نقطة الوصول',
    tapMap: 'اضغط مدينة على الخريطة…',
    searchCities: 'ابحث عن مدينة أو محافظة…',
    algorithm: 'الخوارزمية',
    run: 'تشغيل',
    running: 'جارٍ التشغيل…',
    result: 'النتيجة',
    algLabel: 'الخوارزمية',
    travelTime: 'زمن الرحلة',
    min: 'د',
    popServed: 'السكان المخدومون (نموذج)',
    routeDist: 'مسافة المسار',
    mstTotal: 'MST (كم، بريم)',
    segments: 'القطع / القفزات',
    nodesVis: 'العُقد الموسّعة / المُزارَة',
    compute: 'الحساب',
    ms: 'مل',
    layers: 'الطبقات',
    layersSub: 'إظهار / إخفاء',
    roads: 'الطرق',
    heatmap: 'الخريطة الحراريّة',
    cities: 'المدن',
    legSrc: 'انطلاق / المسار',
    legDst: 'الوصول',
    legCity: 'مدينة',
    legCong: 'الازدحام',
    governorate: 'المحافظة',
    type: 'النوع',
    population: 'السكان',
    nodeType: {
      capital: 'عاصمة',
      city: 'مدينة',
      district: 'حي',
      town: 'بلدة',
    },
    tweaks: 'تعديلات',
    theme: 'المظهر',
    darkMode: 'الوضع الداكن',
    accent: 'لون التمييز',
    hex: 'اللون',
    anim: 'الأداء',
    stepSpeed: 'سرعة الخطوة',
    mapDensity: 'كثافة الخريطة',
    interfaceLanguage: 'لغة الواجهة',
    langNameEn: 'English',
    langNameAr: 'العربية',
    helpApi:
      'واجهة اختيارية: عيّن VITE_MASAR_API في .env لإرسال POST إلى ‎/api/optimize‎ قبل المحرك المحلي.',
    compareTitle: 'سباق الخوارزميات',
    compareSub: 'Dijkstra و A★ و DP و MST',
    notRun: '— لم يُنفّذ —',
    raceAll: 'تشغيل الكل',
    secondaryTime: 'الزمن',
    secondaryMst: 'طول MST',
    secondaryPop: 'السكان',
    expanded: 'موسّع',
    algoSub: {
      dijkstra: 'أقصر مسار',
      astar: 'طوارئ',
      mst: 'بنية',
      dp: 'محطات',
    },
  },
};

/**
 * @param {'en'|'ar'} lang
 * @param {string} key
 * @param {{ nodeCount?: number; edgeCount?: number }} [params]
 */
export function tx(lang, key, params) {
  const L = STRINGS[lang] ?? STRINGS.en;
  const en = STRINGS.en;
  if (key === 'bootLine2') {
    const fn = L.bootLine2 ?? en.bootLine2;
    return fn(params?.nodeCount ?? 0, params?.edgeCount ?? 0);
  }
  const v = L[key] ?? en[key];
  if (v == null) return key;
  return v;
}

/** @param {'en'|'ar'} lang @param {string} algoId */
export function tAlgoSub(lang, algoId) {
  const L = (STRINGS[lang] ?? STRINGS.en).algoSub;
  const en = STRINGS.en.algoSub;
  return (L && L[algoId]) || (en && en[algoId]) || '';
}

export function nodeTypeLabel(lang, type) {
  const L = STRINGS[lang] ?? STRINGS.en;
  const m = L.nodeType;
  if (m && m[type]) return m[type];
  return type;
}

export function formatSecondaryLabelI18n(algoId, lang) {
  if (algoId === 'mst') return tx(lang, 'secondaryMst');
  if (algoId === 'dp') return tx(lang, 'secondaryPop');
  return tx(lang, 'secondaryTime');
}

export function readStoredLang() {
  try {
    const s = localStorage.getItem(LANG_STORAGE_KEY);
    if (s === 'ar' || s === 'en') return s;
  } catch {
    // ignore
  }
  return 'en';
}

export function persistLang(v) {
  try {
    if (v === 'ar' || v === 'en') localStorage.setItem(LANG_STORAGE_KEY, v);
  } catch {
    // ignore
  }
}

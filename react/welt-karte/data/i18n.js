// Mehrsprachige UI-Texte.
// Sprachen: Deutsch, Englisch, Kurdisch (Kurmancî), Kurdisch (Soranî), Arabisch, Türkisch, Persisch.
// Soranî, Arabisch und Persisch werden rechts-nach-links (RTL) dargestellt.
window.I18N = {
  languages: [
    { code: "de",  label: "Deutsch",            rtl: false },
    { code: "en",  label: "English",            rtl: false },
    { code: "kmr", label: "Kurdî (Kurmancî)",   rtl: false },
    { code: "ckb", label: "کوردی (سۆرانی)",     rtl: true  },
    { code: "ar",  label: "العربية",            rtl: true  },
    { code: "tr",  label: "Türkçe",             rtl: false },
    { code: "fa",  label: "فارسی",              rtl: true  }
  ],
  strings: {
    appTitle: {
      de: "Welt-Karte 3D", en: "World Map 3D", kmr: "Nexşeya Cîhanê 3D",
      ckb: "نەخشەی جیهان 3D", ar: "خريطة العالم ثلاثية الأبعاد", tr: "Dünya Haritası 3D", fa: "نقشه جهان سه‌بعدی"
    },
    searchPlaceholder: {
      de: "Land, Stadt oder Ort suchen …", en: "Search country, city or place …",
      kmr: "Welat, bajar an cih bigere …", ckb: "وڵات، شار یان شوێن بگەڕێ …",
      ar: "ابحث عن بلد أو مدينة أو مكان …", tr: "Ülke, şehir veya yer ara …", fa: "کشور، شهر یا مکان را جستجو کنید …"
    },
    layers: { de: "Ebenen", en: "Layers", kmr: "Tebeqe", ckb: "چینەکان", ar: "الطبقات", tr: "Katmanlar", fa: "لایه‌ها" },
    layerBorders: {
      de: "Staatsgrenzen (international anerkannt)", en: "State borders (internationally recognized)",
      kmr: "Sînorên dewletan (navneteweyî naskirî)", ckb: "سنوورە دەوڵەتییەکان (بە نێودەوڵەتی ناسراو)",
      ar: "حدود الدول (المعترف بها دوليًا)", tr: "Devlet sınırları (uluslararası tanınan)", fa: "مرزهای کشورها (به رسمیت شناخته‌شده بین‌المللی)"
    },
    layerKurdCultural: {
      de: "Kurdische Sprach- & Kulturregion (ungefähr)", en: "Kurdish linguistic & cultural region (approximate)",
      kmr: "Herêma ziman û çanda kurdî (nêzîkî)", ckb: "ناوچەی زمان و کولتووری کوردی (نزیکەیی)",
      ar: "المنطقة اللغوية والثقافية الكردية (تقريبية)", tr: "Kürt dil ve kültür bölgesi (yaklaşık)", fa: "منطقه زبانی و فرهنگی کردی (تقریبی)"
    },
    layerKRI: {
      de: "Autonome Region Kurdistan (Irak)", en: "Kurdistan Region of Iraq (autonomous)",
      kmr: "Herêma Kurdistanê (Iraq)", ckb: "هەرێمی کوردستان (عێراق)",
      ar: "إقليم كردستان العراق", tr: "Irak Kürdistan Bölgesi", fa: "اقلیم کردستان عراق"
    },
    layerCities: {
      de: "Städte & Orte", en: "Cities & places", kmr: "Bajar û cih", ckb: "شار و شوێنەکان",
      ar: "المدن والأماكن", tr: "Şehirler ve yerler", fa: "شهرها و مکان‌ها"
    },
    layerClouds: { de: "Wolken", en: "Clouds", kmr: "Ewr", ckb: "هەور", ar: "الغيوم", tr: "Bulutlar", fa: "ابرها" },
    time: { de: "Tageszeit", en: "Time of day", kmr: "Dema rojê", ckb: "کاتی ڕۆژ", ar: "وقت اليوم", tr: "Günün saati", fa: "زمان روز" },
    timeAuto: { de: "Echtzeit", en: "Real time", kmr: "Dema rast", ckb: "کاتی ڕاستەقینە", ar: "الوقت الحقيقي", tr: "Gerçek zaman", fa: "زمان واقعی" },
    walkMode: { de: "Spaziermodus", en: "Walk mode", kmr: "Moda meşê", ckb: "دۆخی پیاسە", ar: "وضع المشي", tr: "Yürüyüş modu", fa: "حالت پیاده‌روی" },
    exitWalk: { de: "Zurück zum Globus", en: "Back to globe", kmr: "Vegere globusê", ckb: "گەڕانەوە بۆ گۆی زەوی", ar: "العودة إلى الكرة الأرضية", tr: "Küreye dön", fa: "بازگشت به کره" },
    resetView: { de: "Ansicht zurücksetzen", en: "Reset view", kmr: "Dîmenê vegerîne", ckb: "گەڕاندنەوەی دیمەن", ar: "إعادة ضبط العرض", tr: "Görünümü sıfırla", fa: "بازنشانی نما" },
    language: { de: "Sprache", en: "Language", kmr: "Ziman", ckb: "زمان", ar: "اللغة", tr: "Dil", fa: "زبان" },
    info: { de: "Informationen", en: "Information", kmr: "Agahî", ckb: "زانیاری", ar: "معلومات", tr: "Bilgi", fa: "اطلاعات" },
    population: { de: "Einwohner (ca.)", en: "Population (approx.)", kmr: "Nifûs (nêzîkî)", ckb: "دانیشتووان (نزیکەیی)", ar: "عدد السكان (تقريبًا)", tr: "Nüfus (yaklaşık)", fa: "جمعیت (تقریبی)" },
    coordinates: { de: "Koordinaten", en: "Coordinates", kmr: "Koordînat", ckb: "هاوکۆلکەکان", ar: "الإحداثيات", tr: "Koordinatlar", fa: "مختصات" },
    country: { de: "Staat", en: "Country", kmr: "Dewlet", ckb: "وڵات", ar: "الدولة", tr: "Ülke", fa: "کشور" },
    kurdishName: { de: "Kurdischer Name", en: "Kurdish name", kmr: "Navê kurdî", ckb: "ناوی کوردی", ar: "الاسم الكردي", tr: "Kürtçe adı", fa: "نام کردی" },
    officialName: { de: "Offizieller Name", en: "Official name", kmr: "Navê fermî", ckb: "ناوی فەرمی", ar: "الاسم الرسمي", tr: "Resmî adı", fa: "نام رسمی" },
    walkHere: { de: "Hier spazieren", en: "Walk here", kmr: "Li vir bimeşe", ckb: "لێرە پیاسە بکە", ar: "تجول هنا", tr: "Burada yürü", fa: "اینجا قدم بزن" },
    flyTo: { de: "Hinfliegen", en: "Fly to", kmr: "Bifire vir", ckb: "بفڕە بۆ ئێرە", ar: "طر إلى هنا", tr: "Buraya uç", fa: "پرواز به اینجا" },
    sources: { de: "Quellen & Hinweise", en: "Sources & notes", kmr: "Çavkanî û nîşe", ckb: "سەرچاوە و تێبینییەکان", ar: "المصادر والملاحظات", tr: "Kaynaklar ve notlar", fa: "منابع و یادداشت‌ها" },
    close: { de: "Schließen", en: "Close", kmr: "Bigire", ckb: "داخستن", ar: "إغلاق", tr: "Kapat", fa: "بستن" },
    loading: { de: "Welt wird geladen …", en: "Loading world …", kmr: "Cîhan tê barkirin …", ckb: "جیهان بار دەکرێت …", ar: "جارٍ تحميل العالم …", tr: "Dünya yükleniyor …", fa: "در حال بارگذاری جهان …" },
    walkHint: {
      de: "Klicken zum Starten – WASD/Pfeiltasten: gehen · Maus: umsehen · Shift: laufen · Leertaste: springen · Esc: Maus freigeben",
      en: "Click to start – WASD/arrows: walk · mouse: look · Shift: run · Space: jump · Esc: release mouse",
      kmr: "Bitikîne bo destpêkê – WASD: bimeşe · Mişk: binêre · Shift: bibeze · Space: baz bide · Esc: mişkê berde",
      ckb: "کرتە بکە بۆ دەستپێک – WASD: ڕۆیشتن · ماوس: سەیرکردن · Shift: ڕاکردن · Space: بازدان · Esc: بەردانی ماوس",
      ar: "انقر للبدء – WASD: المشي · الفأرة: النظر · Shift: الجري · المسافة: القفز · Esc: تحرير الفأرة",
      tr: "Başlamak için tıkla – WASD: yürü · fare: bak · Shift: koş · Boşluk: zıpla · Esc: fareyi bırak",
      fa: "برای شروع کلیک کنید – WASD: راه رفتن · ماوس: نگاه کردن · Shift: دویدن · فاصله: پرش · Esc: رها کردن ماوس"
    },
    clickHint: {
      de: "Ziehen: drehen · Scrollen: zoomen · Klick: Ort auswählen",
      en: "Drag: rotate · scroll: zoom · click: select place",
      kmr: "Bikişîne: bizivirîne · Scroll: zoom · Klîk: cihekî hilbijêre",
      ckb: "ڕاکێشان: سووڕانەوە · سکڕۆڵ: زووم · کرتە: هەڵبژاردنی شوێن",
      ar: "اسحب: تدوير · مرر: تكبير · انقر: اختيار مكان",
      tr: "Sürükle: döndür · kaydır: yakınlaş · tıkla: yer seç",
      fa: "کشیدن: چرخش · اسکرول: بزرگ‌نمایی · کلیک: انتخاب مکان"
    },
    disputedNote: {
      de: "Umstrittenes / gemischtes Gebiet – neutrale Kennzeichnung, siehe Quellen.",
      en: "Disputed / mixed area – marked neutrally, see sources.",
      kmr: "Herêma nakokî / tevlihev – nîşankirina bêalî, li çavkaniyan binêre.",
      ckb: "ناوچەی جێناکۆک / تێکەڵ – نیشانەکردنی بێلایەن، بڕوانە سەرچاوەکان.",
      ar: "منطقة متنازع عليها / مختلطة – تمييز محايد، انظر المصادر.",
      tr: "Tartışmalı / karma bölge – tarafsız işaretleme, kaynaklara bakınız.",
      fa: "منطقه مورد مناقشه / مختلط – نشانه‌گذاری بی‌طرفانه، به منابع مراجعه کنید."
    },
    neutralityNote: {
      de: "Kulturelle und historische Ebenen sind keine politischen Grenzaussagen. Alle sensiblen Ebenen sind ungefähr, datiert und mit Quellen versehen.",
      en: "Cultural and historical layers are not statements about political borders. All sensitive layers are approximate, dated and sourced.",
      kmr: "Tebeqeyên çandî û dîrokî ne daxuyaniyên sînorên siyasî ne. Hemû tebeqeyên hesas nêzîkî ne, bi dîrok û çavkanî ne.",
      ckb: "چینە کولتووری و مێژووییەکان لێدوانی سنووری سیاسی نین. هەموو چینە هەستیارەکان نزیکەیین، بەروار و سەرچاوەیان هەیە.",
      ar: "الطبقات الثقافية والتاريخية ليست تصريحات عن الحدود السياسية. جميع الطبقات الحساسة تقريبية ومؤرخة وموثقة المصادر.",
      tr: "Kültürel ve tarihî katmanlar siyasi sınır beyanı değildir. Tüm hassas katmanlar yaklaşıktır, tarihlidir ve kaynaklıdır.",
      fa: "لایه‌های فرهنگی و تاریخی بیانیه‌ای درباره مرزهای سیاسی نیستند. همه لایه‌های حساس تقریبی، تاریخ‌دار و دارای منبع هستند."
    },
    prototypeBadge: { de: "Prototyp · Phase 2", en: "Prototype · Phase 2", kmr: "Prototîp · Qonaxa 2", ckb: "پرۆتۆتایپ · قۆناغی ٢", ar: "نموذج أولي · المرحلة 2", tr: "Prototip · Aşama 2", fa: "نمونه اولیه · فاز ۲" },

    // ---- Werkzeuge ----
    tools: { de: "Werkzeuge", en: "Tools", kmr: "Amûr", ckb: "ئامرازەکان", ar: "أدوات", tr: "Araçlar", fa: "ابزارها" },
    measure: { de: "Entfernung messen", en: "Measure distance", kmr: "Dûrahiyê bipîve", ckb: "دووری بپێوە", ar: "قياس المسافة", tr: "Mesafe ölç", fa: "اندازه‌گیری فاصله" },
    measureHint: { de: "Auf den Globus klicken, um Messpunkte zu setzen. Erneut auf „Entfernung messen“ klicken zum Beenden.", en: "Click the globe to add measuring points. Click \"Measure distance\" again to finish.", kmr: "Li globusê bitikîne bo xalên pîvanê. Dîsa bitikîne bo bidawîkirinê.", ckb: "کرتە لە گۆی زەوی بکە بۆ خاڵەکان. دووبارە کرتە بکە بۆ کۆتایی.", ar: "انقر على الكرة لإضافة نقاط قياس. انقر مرة أخرى للإنهاء.", tr: "Ölçüm noktaları için küreye tıkla. Bitirmek için tekrar tıkla.", fa: "برای افزودن نقاط روی کره کلیک کنید. برای پایان دوباره کلیک کنید." },
    clearMeasure: { de: "Messung löschen", en: "Clear measurement", kmr: "Pîvanê jê bibe", ckb: "سڕینەوەی پێوان", ar: "مسح القياس", tr: "Ölçümü temizle", fa: "پاک کردن اندازه‌گیری" },
    totalDistance: { de: "Gesamtstrecke", en: "Total distance", kmr: "Dûrahiya giştî", ckb: "کۆی دووری", ar: "المسافة الكلية", tr: "Toplam mesafe", fa: "مسافت کل" },
    photoMode: { de: "Foto aufnehmen", en: "Take photo", kmr: "Wêne bigire", ckb: "وێنە بگرە", ar: "التقاط صورة", tr: "Fotoğraf çek", fa: "عکس بگیر" },
    shareLink: { de: "Link kopieren", en: "Copy link", kmr: "Girêdanê kopî bike", ckb: "بەستەر کۆپی بکە", ar: "نسخ الرابط", tr: "Bağlantıyı kopyala", fa: "کپی پیوند" },
    linkCopied: { de: "Link kopiert – Ansicht, Sprache und Ebenen sind enthalten.", en: "Link copied – view, language and layers included.", kmr: "Girêdan hat kopîkirin.", ckb: "بەستەر کۆپی کرا.", ar: "تم نسخ الرابط.", tr: "Bağlantı kopyalandı.", fa: "پیوند کپی شد." },
    quiz: { de: "Geografie-Quiz", en: "Geography quiz", kmr: "Quiza erdnîgariyê", ckb: "کویزی جوگرافیا", ar: "اختبار الجغرافيا", tr: "Coğrafya testi", fa: "آزمون جغرافیا" },
    quizFind: { de: "Finde:", en: "Find:", kmr: "Bibîne:", ckb: "بدۆزەرەوە:", ar: "جِد:", tr: "Bul:", fa: "پیدا کن:" },
    quizRound: { de: "Runde", en: "Round", kmr: "Dor", ckb: "خول", ar: "الجولة", tr: "Tur", fa: "دور" },
    quizScore: { de: "Punkte", en: "Points", kmr: "Pûan", ckb: "خاڵ", ar: "نقاط", tr: "Puan", fa: "امتیاز" },
    quizOff: { de: "entfernt", en: "away", kmr: "dûr", ckb: "دوور", ar: "بعيدًا", tr: "uzakta", fa: "فاصله" },
    quizDone: { de: "Quiz beendet! Gesamtpunktzahl:", en: "Quiz finished! Total score:", kmr: "Quiz qediya! Pûana giştî:", ckb: "کویز تەواو بوو! کۆی خاڵ:", ar: "انتهى الاختبار! المجموع:", tr: "Test bitti! Toplam puan:", fa: "آزمون تمام شد! مجموع امتیاز:" },
    playAgain: { de: "Nochmal spielen", en: "Play again", kmr: "Dîsa bilîze", ckb: "دووبارە یاری بکە", ar: "العب مجددًا", tr: "Tekrar oyna", fa: "دوباره بازی کن" },

    // ---- Favoriten ----
    favorites: { de: "Favoriten", en: "Favourites", kmr: "Bijarte", ckb: "دڵخوازەکان", ar: "المفضلة", tr: "Favoriler", fa: "علاقه‌مندی‌ها" },
    addFavorite: { de: "Als Favorit speichern", en: "Save as favourite", kmr: "Wek bijarte tomar bike", ckb: "وەک دڵخواز پاشەکەوت بکە", ar: "حفظ في المفضلة", tr: "Favorilere ekle", fa: "ذخیره در علاقه‌مندی‌ها" },
    noFavorites: { de: "Noch keine Favoriten – Orte über das Infopanel speichern.", en: "No favourites yet – save places from the info panel.", kmr: "Hîn bijarte tune ne.", ckb: "هێشتا دڵخواز نییە.", ar: "لا توجد مفضلات بعد.", tr: "Henüz favori yok.", fa: "هنوز موردی ذخیره نشده." },
    favNotePrompt: { de: "Notiz zu diesem Ort (optional):", en: "Note for this place (optional):", kmr: "Nîşe (bijare):", ckb: "تێبینی (ئارەزوومەندانە):", ar: "ملاحظة (اختياري):", tr: "Not (isteğe bağlı):", fa: "یادداشت (اختیاری):" },

    // ---- Historische Ebenen ----
    historyLayer: { de: "Historische Ebene (Zeitreise)", en: "Historical layer (time travel)", kmr: "Tebeqa dîrokî", ckb: "چینی مێژوویی", ar: "الطبقة التاريخية", tr: "Tarihî katman", fa: "لایه تاریخی" },
    historyOff: { de: "Aus (Gegenwart)", en: "Off (present day)", kmr: "Girtî (îro)", ckb: "کوژاوە (ئێستا)", ar: "إيقاف (الحاضر)", tr: "Kapalı (bugün)", fa: "خاموش (امروز)" },
    historyDisclaimer: { de: "Historische Umrisse sind stark generalisierte Näherungen von Einflussräumen – historische Reiche hatten keine modernen Grenzen.", en: "Historical outlines are highly generalized approximations of spheres of influence – historical polities had no modern borders.", kmr: "Xetên dîrokî nêzîkatîyên giştî ne.", ckb: "هێڵە مێژووییەکان نزیکەیین.", ar: "الحدود التاريخية تقريبية جدًا.", tr: "Tarihî sınırlar oldukça yaklaşıktır.", fa: "خطوط تاریخی بسیار تقریبی هستند." },

    // ---- Ebenen (neu) ----
    layerPois: { de: "Kulturstätten & Denkmäler", en: "Cultural sites & monuments", kmr: "Cihên çandî û bîrdarî", ckb: "شوێنە کولتوورییەکان", ar: "المواقع الثقافية", tr: "Kültürel alanlar", fa: "مکان‌های فرهنگی" },
    layerFlights: { de: "Flugverbindungen (Simulation)", en: "Flight connections (simulation)", kmr: "Girêdanên firînê (sîmulasyon)", ckb: "گەشتە ئاسمانییەکان (خواستکاری)", ar: "رحلات جوية (محاكاة)", tr: "Uçuş bağlantıları (simülasyon)", fa: "پروازها (شبیه‌سازی)" },

    // ---- Wetter & Jahreszeit ----
    weather: { de: "Wetter (Spaziermodus)", en: "Weather (walk mode)", kmr: "Hewa (moda meşê)", ckb: "کەشوهەوا (دۆخی پیاسە)", ar: "الطقس (وضع المشي)", tr: "Hava (yürüyüş modu)", fa: "آب‌وهوا (حالت پیاده‌روی)" },
    weatherClear: { de: "Klar", en: "Clear", kmr: "Sayî", ckb: "ساماڵ", ar: "صافٍ", tr: "Açık", fa: "صاف" },
    weatherRain: { de: "Regen", en: "Rain", kmr: "Baran", ckb: "باران", ar: "مطر", tr: "Yağmur", fa: "باران" },
    weatherSnow: { de: "Schnee", en: "Snow", kmr: "Berf", ckb: "بەفر", ar: "ثلج", tr: "Kar", fa: "برف" },
    weatherFog: { de: "Nebel", en: "Fog", kmr: "Mij", ckb: "تەم", ar: "ضباب", tr: "Sis", fa: "مه" },
    weatherStorm: { de: "Gewitter", en: "Thunderstorm", kmr: "Bahoz", ckb: "هەورەتریشقە", ar: "عاصفة رعدية", tr: "Fırtına", fa: "طوفان" },
    season: { de: "Jahreszeit", en: "Season", kmr: "Demsal", ckb: "وەرز", ar: "الفصل", tr: "Mevsim", fa: "فصل" },
    seasonSpring: { de: "Frühling", en: "Spring", kmr: "Bihar", ckb: "بەهار", ar: "الربيع", tr: "İlkbahar", fa: "بهار" },
    seasonSummer: { de: "Sommer", en: "Summer", kmr: "Havîn", ckb: "هاوین", ar: "الصيف", tr: "Yaz", fa: "تابستان" },
    seasonAutumn: { de: "Herbst", en: "Autumn", kmr: "Payîz", ckb: "پاییز", ar: "الخريف", tr: "Sonbahar", fa: "پاییز" },
    seasonWinter: { de: "Winter", en: "Winter", kmr: "Zivistan", ckb: "زستان", ar: "الشتاء", tr: "Kış", fa: "زمستان" },

    // ---- Spazier-/Flugmodus ----
    droneMode: { de: "Flugmodus", en: "Flight mode", kmr: "Moda firînê", ckb: "دۆخی فڕین", ar: "وضع الطيران", tr: "Uçuş modu", fa: "حالت پرواز" },
    thirdPerson: { de: "Third-Person-Ansicht", en: "Third-person view", kmr: "Dîmena kesê sêyem", ckb: "دیمەنی کەسی سێیەم", ar: "منظور الشخص الثالث", tr: "Üçüncü şahıs görünümü", fa: "نمای سوم‌شخص" },
    droneHint: { de: "Flugmodus: R/F = steigen/sinken · Shift = schneller", en: "Flight mode: R/F = up/down · Shift = faster", kmr: "Firîn: R/F = bilind/nizm · Shift = zûtir", ckb: "فڕین: R/F = بەرز/نزم · Shift = خێراتر", ar: "الطيران: R/F = صعود/هبوط", tr: "Uçuş: R/F = yüksel/alçal · Shift = hızlı", fa: "پرواز: R/F = بالا/پایین" },
    sound: { de: "Umgebungsgeräusche", en: "Ambient sound", kmr: "Dengên derdorê", ckb: "دەنگی ژینگە", ar: "أصوات محيطة", tr: "Ortam sesleri", fa: "صدای محیط" },

    // ---- Einstellungen & Barrierefreiheit ----
    settings: { de: "Einstellungen & Barrierefreiheit", en: "Settings & accessibility", kmr: "Mîheng û gihîştin", ckb: "ڕێکخستن و گەیشتن", ar: "الإعدادات وإمكانية الوصول", tr: "Ayarlar ve erişilebilirlik", fa: "تنظیمات و دسترس‌پذیری" },
    fontSize: { de: "Schriftgröße", en: "Font size", kmr: "Mezinahiya nivîsê", ckb: "قەبارەی نووسین", ar: "حجم الخط", tr: "Yazı boyutu", fa: "اندازه قلم" },
    highContrast: { de: "Hoher Kontrast", en: "High contrast", kmr: "Kontrasta bilind", ckb: "دژایەتی بەرز", ar: "تباين عالٍ", tr: "Yüksek kontrast", fa: "کنتراست بالا" },
    quality: { de: "Grafikqualität", en: "Graphics quality", kmr: "Kalîteya grafîkê", ckb: "کوالیتی گرافیک", ar: "جودة الرسوميات", tr: "Grafik kalitesi", fa: "کیفیت گرافیک" },
    qualityLow: { de: "Niedrig", en: "Low", kmr: "Nizm", ckb: "نزم", ar: "منخفضة", tr: "Düşük", fa: "کم" },
    qualityMedium: { de: "Mittel", en: "Medium", kmr: "Navîn", ckb: "مامناوەند", ar: "متوسطة", tr: "Orta", fa: "متوسط" },
    qualityHigh: { de: "Hoch", en: "High", kmr: "Bilind", ckb: "بەرز", ar: "عالية", tr: "Yüksek", fa: "زیاد" },
    readAloud: { de: "Vorlesen", en: "Read aloud", kmr: "Bixwîne", ckb: "بیخوێنەرەوە", ar: "قراءة بصوت عالٍ", tr: "Sesli oku", fa: "بلندخوانی" },
    stopReading: { de: "Vorlesen stoppen", en: "Stop reading", kmr: "Xwendinê rawestîne", ckb: "خوێندنەوە بوەستێنە", ar: "إيقاف القراءة", tr: "Okumayı durdur", fa: "توقف خواندن" },
    offlineReady: { de: "Offline verfügbar – die App wurde für die Nutzung ohne Internet gespeichert.", en: "Available offline – the app has been cached for use without internet.", kmr: "Offline amade ye.", ckb: "ئۆفلاین بەردەستە.", ar: "متاح دون اتصال.", tr: "Çevrimdışı kullanılabilir.", fa: "به‌صورت آفلاین در دسترس است." },
    keyboardHint: { de: "Tastatur: Pfeiltasten drehen den Globus, +/− zoomt.", en: "Keyboard: arrow keys rotate the globe, +/− zooms.", kmr: "Klavye: tîrên bizivirînin, +/− zoom.", ckb: "تەختەکلیل: ئاراستەکان دەسووڕێننەوە، +/− زووم.", ar: "لوحة المفاتيح: الأسهم للتدوير و+/− للتكبير.", tr: "Klavye: ok tuşları döndürür, +/− yakınlaştırır.", fa: "صفحه‌کلید: جهت‌ها می‌چرخانند، +/− زوم." },
    periodLabel: { de: "Periode", en: "Period", kmr: "Serdem", ckb: "سەردەم", ar: "الحقبة", tr: "Dönem", fa: "دوره" },

    // ---- Geführte Tour ----
    guidedTour: { de: "Geführte Tour: Kurdistan", en: "Guided tour: Kurdistan", kmr: "Gera rêberkirî: Kurdistan", ckb: "گەشتی ڕێنمایی: کوردستان", ar: "جولة إرشادية: كردستان", tr: "Rehberli tur: Kürdistan", fa: "تور راهنما: کردستان" },
    tourStop: { de: "Station", en: "Stop", kmr: "Rawestgeh", ckb: "وێستگە", ar: "محطة", tr: "Durak", fa: "ایستگاه" },
    tourVoice: { de: "Erzählerstimme", en: "Narrator voice", kmr: "Dengê vebêjer", ckb: "دەنگی گێڕەرەوە", ar: "صوت الراوي", tr: "Anlatıcı sesi", fa: "صدای راوی" },
    endTour: { de: "Tour beenden", en: "End tour", kmr: "Gerê biqedîne", ckb: "کۆتایی گەشت", ar: "إنهاء الجولة", tr: "Turu bitir", fa: "پایان تور" },

    // ---- Video ----
    recordVideo: { de: "Video aufnehmen", en: "Record video", kmr: "Vîdyo tomar bike", ckb: "ڤیدیۆ تۆمار بکە", ar: "تسجيل فيديو", tr: "Video kaydet", fa: "ضبط ویدئو" },
    stopRecording: { de: "Aufnahme beenden & speichern", en: "Stop & save recording", kmr: "Tomarê rawestîne û tomar bike", ckb: "تۆمارکردن بوەستێنە و پاشەکەوتی بکە", ar: "إيقاف التسجيل والحفظ", tr: "Kaydı durdur ve kaydet", fa: "توقف و ذخیره ضبط" },
    recordUnsupported: { de: "Videoaufnahme wird von diesem Browser nicht unterstützt.", en: "Video recording is not supported by this browser.", kmr: "Ev gerok tomarkirina vîdyoyê piştgirî nake.", ckb: "ئەم وێبگەڕە پشتگیری تۆمارکردنی ڤیدیۆ ناکات.", ar: "هذا المتصفح لا يدعم تسجيل الفيديو.", tr: "Bu tarayıcı video kaydını desteklemiyor.", fa: "این مرورگر از ضبط ویدئو پشتیبانی نمی‌کند." },

    // ---- Fahrzeug & Handelsrouten ----
    vehicleMode: { de: "Fahrzeugmodus", en: "Vehicle mode", kmr: "Moda wesayîtê", ckb: "دۆخی ئۆتۆمبێل", ar: "وضع المركبة", tr: "Araç modu", fa: "حالت خودرو" },
    layerTradeRoutes: { de: "Historische Handelsrouten", en: "Historical trade routes", kmr: "Rêyên bazirganiyê yên dîrokî", ckb: "ڕێگا بازرگانییە مێژووییەکان", ar: "طرق التجارة التاريخية", tr: "Tarihî ticaret yolları", fa: "راه‌های تجاری تاریخی" },

    // ---- Boot, Sprachebene, Wissensquiz, Jahresregler ----
    boatMode: { de: "Bootsmodus", en: "Boat mode", kmr: "Moda qeyikê", ckb: "دۆخی بەلەم", ar: "وضع القارب", tr: "Tekne modu", fa: "حالت قایق" },
    trainMode: { de: "Zugfahrt", en: "Train ride", kmr: "Rêwîtiya trenê", ckb: "گەشتی شەمەندەفەر", ar: "ركوب القطار", tr: "Tren yolculuğu", fa: "سفر با قطار" },
    boatNeedsWater: { de: "Der Bootsmodus ist nur auf dem Wasser möglich – erst zu einem See gehen.", en: "Boat mode only works on water – walk to a lake first.", kmr: "Moda qeyikê tenê li ser avê dibe.", ckb: "دۆخی بەلەم تەنیا لەسەر ئاو دەبێت.", ar: "وضع القارب ممكن فقط على الماء.", tr: "Tekne modu yalnızca suda çalışır.", fa: "حالت قایق فقط روی آب کار می‌کند." },
    layerLanguages: { de: "Kurdische Sprachvarianten (ungefähr)", en: "Kurdish language varieties (approximate)", kmr: "Zaravayên kurdî (nêzîkî)", ckb: "شێوەزارەکانی کوردی (نزیکەیی)", ar: "اللهجات الكردية (تقريبية)", tr: "Kürtçe dil çeşitleri (yaklaşık)", fa: "گونه‌های زبان کردی (تقریبی)" },
    cultureQuiz: { de: "Wissensquiz Kurdistan", en: "Kurdistan knowledge quiz", kmr: "Quiza zanînê: Kurdistan", ckb: "کویزی زانیاری: کوردستان", ar: "اختبار معلومات: كردستان", tr: "Bilgi testi: Kürdistan", fa: "آزمون دانش: کردستان" },
    year: { de: "Jahr", en: "Year", kmr: "Sal", ckb: "ساڵ", ar: "السنة", tr: "Yıl", fa: "سال" },
    saveRoute: { de: "Als Route speichern", en: "Save as route", kmr: "Wek rêwîtî tomar bike", ckb: "وەک ڕێگا پاشەکەوت بکە", ar: "حفظ كمسار", tr: "Rota olarak kaydet", fa: "ذخیره به‌عنوان مسیر" },
    onlineData: { de: "Online-Geodaten (Höhen, Gebäude, Wetter, Routen)", en: "Online geodata (elevation, buildings, weather, routes)", kmr: "Daneyên erdnîgarî yên online", ckb: "داتای جوگرافی ئۆنلاین", ar: "بيانات جغرافية عبر الإنترنت", tr: "Çevrimiçi coğrafi veriler", fa: "داده‌های جغرافیایی آنلاین" },
    liveWeather: { de: "Live-Wetter am Ort (Open-Meteo)", en: "Live weather at location (Open-Meteo)", kmr: "Hewaya zindî (Open-Meteo)", ckb: "کەشوهەوای ڕاستەوخۆ (Open-Meteo)", ar: "طقس مباشر (Open-Meteo)", tr: "Canlı hava durumu (Open-Meteo)", fa: "آب‌وهوای زنده (Open-Meteo)" },
    planRoute: { de: "Straßenroute planen", en: "Plan road route", kmr: "Rêya rêwîtiyê plan bike", ckb: "پلانی ڕێگای ئۆتۆمبێل", ar: "تخطيط مسار بري", tr: "Karayolu rotası planla", fa: "برنامه‌ریزی مسیر جاده‌ای" },
    routeStartHint: { de: "Startpunkt auf dem Globus anklicken.", en: "Click the start point on the globe.", kmr: "Xala destpêkê bitikîne.", ckb: "کرتە لە خاڵی دەستپێک بکە.", ar: "انقر على نقطة البداية.", tr: "Başlangıç noktasına tıkla.", fa: "روی نقطه شروع کلیک کنید." },
    routeEndHint: { de: "Ziel anklicken – die Route wird berechnet.", en: "Click the destination – the route will be calculated.", kmr: "Armancê bitikîne.", ckb: "کرتە لە مەبەست بکە.", ar: "انقر على الوجهة.", tr: "Hedefe tıkla.", fa: "روی مقصد کلیک کنید." },
    noRoute: { de: "Keine Route gefunden (Routing-Dienst nicht erreichbar oder keine Straßenverbindung).", en: "No route found (routing service unreachable or no road connection).", kmr: "Rê nehat dîtin.", ckb: "هیچ ڕێگایەک نەدۆزرایەوە.", ar: "لم يتم العثور على مسار.", tr: "Rota bulunamadı.", fa: "مسیری یافت نشد." },
    clearRoute: { de: "Route entfernen", en: "Clear route", kmr: "Rêyê jê bibe", ckb: "سڕینەوەی ڕێگا", ar: "مسح المسار", tr: "Rotayı temizle", fa: "پاک کردن مسیر" },
    loadingGeodata: { de: "Lade Geodaten (Höhen/Gebäude/Wetter) …", en: "Loading geodata (elevation/buildings/weather) …", kmr: "Daneyên erdnîgarî tên barkirin …", ckb: "داتای جوگرافی بار دەکرێت …", ar: "جارٍ تحميل البيانات الجغرافية …", tr: "Coğrafi veriler yükleniyor …", fa: "در حال بارگذاری داده‌های جغرافیایی …" },
    routeNamePrompt: { de: "Name der Route:", en: "Route name:", kmr: "Navê rêwîtiyê:", ckb: "ناوی ڕێگا:", ar: "اسم المسار:", tr: "Rota adı:", fa: "نام مسیر:" },
    yearBC: { de: "v. Chr.", en: "BC", kmr: "b.z.", ckb: "پ.ز.", ar: "ق.م", tr: "MÖ", fa: "پ.م" },

    // ---- Sprachsuche ----
    voiceSearch: { de: "Sprachsuche (Mikrofon)", en: "Voice search (microphone)", kmr: "Lêgerîna bi deng (mîkrofon)", ckb: "گەڕانی دەنگی (مایکرۆفۆن)", ar: "البحث الصوتي (ميكروفون)", tr: "Sesli arama (mikrofon)", fa: "جستجوی صوتی (میکروفون)" },
    listening: { de: "Sprich jetzt …", en: "Listening …", kmr: "Niha biaxive …", ckb: "ئێستا قسە بکە …", ar: "تحدث الآن …", tr: "Şimdi konuş …", fa: "اکنون صحبت کنید …" },

    // ---- Startfehler ----
    noWebgl: {
      de: "Diese 3D-Karte braucht <b>WebGL</b> (3D-Grafik), das dein Browser gerade nicht bereitstellt.<br><br>So lässt es sich meist beheben:<br>• Einen aktuellen <b>Chrome</b>, <b>Edge</b>, <b>Firefox</b> oder <b>Safari</b> verwenden<br>• In den Browser-Einstellungen die <b>Hardware-Beschleunigung</b> einschalten<br>• Am Handy: nicht den In-App-Browser (z. B. in Instagram/Facebook) nutzen, sondern die App direkt im Browser öffnen<br>• Browser aktualisieren oder Gerät neu starten",
      en: "This 3D map needs <b>WebGL</b> (3D graphics), which your browser is not providing right now.<br><br>How to fix it in most cases:<br>• Use a recent <b>Chrome</b>, <b>Edge</b>, <b>Firefox</b> or <b>Safari</b><br>• Turn on <b>hardware acceleration</b> in your browser settings<br>• On mobile: open it directly in the browser, not the in-app browser (e.g. inside Instagram/Facebook)<br>• Update your browser or restart the device",
      kmr: "Ev nexşeya 3D hewceyî <b>WebGL</b> e (grafîka 3D), ku geroka te niha peyda nake. Ji kerema xwe gerokeke nûjen bikar bîne û lezkirina hardware veke.",
      ckb: "ئەم نەخشە سێ‌ڕەهەندییە پێویستی بە <b>WebGL</b>ـە کە وێبگەڕەکەت ئێستا دابینی ناکات. تکایە وێبگەڕێکی نوێ بەکاربهێنە و خێراکردنی هاردوێر چالاک بکە.",
      ar: "تحتاج هذه الخريطة ثلاثية الأبعاد إلى <b>WebGL</b> الذي لا يوفره متصفحك حاليًا. استخدم متصفحًا حديثًا وفعّل تسريع الأجهزة.",
      tr: "Bu 3B harita, tarayıcınızın şu anda sağlamadığı <b>WebGL</b>'e ihtiyaç duyar. Güncel bir tarayıcı kullanın ve donanım hızlandırmayı açın.",
      fa: "این نقشه سه‌بعدی به <b>WebGL</b> نیاز دارد که مرورگر شما اکنون آن را فراهم نمی‌کند. از مرورگری به‌روز استفاده کنید و شتاب سخت‌افزاری را فعال کنید."
    },
    startError: {
      de: "Beim Start ist ein Fehler aufgetreten. Bitte lade die Seite neu. Falls es weiter auftritt, melde bitte die folgende Meldung:",
      en: "An error occurred while starting. Please reload the page. If it persists, please report the message below:",
      kmr: "Di destpêkê de çewtiyek çêbû. Ji kerema xwe rûpelê nû bike.",
      ckb: "لە کاتی دەستپێکردندا هەڵەیەک ڕوویدا. تکایە پەڕەکە نوێ بکەرەوە.",
      ar: "حدث خطأ أثناء البدء. يرجى إعادة تحميل الصفحة.",
      tr: "Başlatılırken bir hata oluştu. Lütfen sayfayı yeniden yükleyin.",
      fa: "هنگام شروع خطایی رخ داد. لطفاً صفحه را دوباره بارگذاری کنید."
    }
  }
};

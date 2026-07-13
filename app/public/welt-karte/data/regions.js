// Regionsebenen mit sensiblen Darstellungen.
// WICHTIG (Neutralitätsgrundsatz):
// - Alle Polygone sind UNGEFÄHRE, illustrative Umrisse für die Kartenebene, keine amtlichen Grenzen
//   und keine politischen Aussagen.
// - Jede Ebene trägt Definition, Datum und Quellenangaben, die in der Anwendung angezeigt werden.
window.REGIONS = {
  kurdistanCultural: {
    id: "kurdistanCultural",
    // Anzeigename der Ebene je Sprache
    label: {
      de: "Kurdische Sprach- & Kulturregion", en: "Kurdish linguistic & cultural region",
      kmr: "Herêma ziman û çanda kurdî", ckb: "ناوچەی زمان و کولتووری کوردی",
      ar: "المنطقة اللغوية والثقافية الكردية", tr: "Kürt dil ve kültür bölgesi", fa: "منطقه زبانی و فرهنگی کردی"
    },
    definition: {
      de: "Ungefährer Umriss der zusammenhängenden Gebiete in der Türkei, im Irak, im Iran und in Syrien, in denen kurdische Sprachen (v. a. Kurmancî und Soranî) traditionell verbreitet sind. Kulturell-sprachliche Ebene – keine politische Grenze.",
      en: "Approximate outline of the contiguous areas in Turkey, Iraq, Iran and Syria where Kurdish languages (mainly Kurmanji and Sorani) are traditionally spoken. A cultural-linguistic layer – not a political border.",
      kmr: "Xeta nêzîkî ya herêmên girêdayî li Tirkiye, Iraq, Îran û Sûriyeyê, ku zimanên kurdî (bi taybetî Kurmancî û Soranî) bi kevneşopî lê tên axaftin. Tebeqeyeke çandî-zimanî ye – ne sînorekî siyasî ye.",
      ckb: "هێڵی نزیکەیی ناوچە بەردەوامەکان لە تورکیا، عێراق، ئێران و سووریا کە زمانە کوردییەکان (بە تایبەتی کرمانجی و سۆرانی) بە شێوەی نەریتی تێیاندا قسەیان پێدەکرێت. چینێکی کولتووری-زمانییە – سنوورێکی سیاسی نییە.",
      ar: "مخطط تقريبي للمناطق المتصلة في تركيا والعراق وإيران وسوريا التي تُتحدث فيها اللغات الكردية (خاصة الكرمانجية والسورانية) تقليديًا. طبقة ثقافية-لغوية – وليست حدودًا سياسية.",
      tr: "Türkiye, Irak, İran ve Suriye'de Kürt dillerinin (özellikle Kurmancî ve Soranî) geleneksel olarak konuşulduğu bitişik bölgelerin yaklaşık hatları. Kültürel-dilsel bir katmandır – siyasi bir sınır değildir.",
      fa: "طرح تقریبی مناطق پیوسته در ترکیه، عراق، ایران و سوریه که زبان‌های کردی (به‌ویژه کرمانجی و سورانی) به‌طور سنتی در آنها رایج است. لایه‌ای فرهنگی-زبانی است – نه یک مرز سیاسی."
    },
    dataDate: "2026-07",
    sources: [
      "Angelehnt an publizierte Karten kurdisch besiedelter Gebiete (u. a. CIA, 1992/2002; Ethnologue-Sprachkarten; Encyclopædia Iranica, Art. \"Kurdish language\")",
      "Umriss manuell generalisiert; Genauigkeit ± ca. 50 km"
    ],
    color: "#e0a93e",
    // Ungefährer Umriss [Länge, Breite]
    polygon: [
      [36.6, 36.5], [36.1, 36.9], [36.4, 37.6], [37.2, 38.3], [38.6, 39.3], [40.0, 39.9],
      [41.6, 40.4], [43.0, 40.7], [44.3, 40.0], [44.5, 39.2], [45.2, 38.4], [46.0, 37.6],
      [46.4, 36.8], [47.2, 36.0], [47.8, 35.0], [47.4, 34.0], [46.6, 33.2], [45.8, 32.9],
      [45.2, 33.5], [44.6, 34.2], [43.6, 34.9], [42.4, 35.8], [41.4, 36.2], [40.2, 36.6],
      [38.9, 36.8], [38.0, 36.7], [37.2, 36.6]
    ],
    labelAnchor: { lat: 37.4, lon: 42.6 },
    info: {
      de: "Kurdistan bezeichnet die geografische und kulturelle Region im Grenzgebiet von Türkei, Irak, Iran und Syrien, in der Kurdinnen und Kurden seit Jahrhunderten leben. Die Region umfasst die Hochländer von Taurus und Zagros, das obere Tigris- und Euphratgebiet sowie Städte wie Amed (Diyarbakır), Hewlêr (Erbil), Silêmanî (Sulaimaniyya), Sine (Sanandadsch), Kirmaşan (Kermanschah) und Qamişlo (Qamischli). Gesprochen werden vor allem Kurmancî und Soranî, daneben Zazakî und Goranî. Zur kulturellen Tradition gehören das Newroz-Neujahrsfest (21. März), Dengbêj-Gesangskunst, Teppichweberei und eine reiche mündliche Literatur. Historische Bezugspunkte reichen von den Medern über mittelalterliche kurdische Fürstentümer (z. B. Ardalan, Botan, Baban) bis zur Republik Mahabad (1946) und zur heutigen Autonomen Region Kurdistan im Irak (seit 1991/2005 verfassungsrechtlich verankert).",
      en: "Kurdistan denotes the geographic and cultural region in the border area of Turkey, Iraq, Iran and Syria that Kurds have inhabited for centuries. It spans the Taurus and Zagros highlands, the upper Tigris and Euphrates basins, and cities such as Amed (Diyarbakır), Hewlêr (Erbil), Silêmanî (Sulaymaniyah), Sine (Sanandaj), Kirmaşan (Kermanshah) and Qamişlo (Qamishli). The main languages are Kurmanji and Sorani, alongside Zazaki and Gorani. Cultural traditions include the Newroz new-year festival (21 March), Dengbêj vocal art, carpet weaving and a rich oral literature. Historical reference points range from the Medes and medieval Kurdish principalities (e.g. Ardalan, Botan, Baban) to the Republic of Mahabad (1946) and today's constitutionally recognized Kurdistan Region of Iraq (since 1991/2005)."
    }
  },

  kri: {
    id: "kri",
    label: {
      de: "Autonome Region Kurdistan (Irak)", en: "Kurdistan Region of Iraq",
      kmr: "Herêma Kurdistanê", ckb: "هەرێمی کوردستان",
      ar: "إقليم كردستان العراق", tr: "Irak Kürdistan Bölgesi", fa: "اقلیم کردستان عراق"
    },
    definition: {
      de: "Ungefährer Umriss der von der Regionalregierung Kurdistan (KRG) verwalteten Gouvernements Duhok, Erbil, Sulaimaniyya und Halabdscha. Die Autonomie ist in Art. 117 der irakischen Verfassung (2005) anerkannt. Angrenzende, zwischen Bagdad und Erbil umstrittene Gebiete (Art. 140) sind nicht Teil dieses Umrisses und werden gesondert neutral gekennzeichnet.",
      en: "Approximate outline of the governorates administered by the Kurdistan Regional Government (KRG): Duhok, Erbil, Sulaymaniyah and Halabja. The autonomy is recognized in Art. 117 of the Iraqi constitution (2005). Adjacent territories disputed between Baghdad and Erbil (Art. 140) are not part of this outline and are marked separately and neutrally.",
      kmr: "Xeta nêzîkî ya parêzgehên ku ji aliyê Hikûmeta Herêma Kurdistanê (KRG) ve tên birêvebirin: Dihok, Hewlêr, Silêmanî û Helebce. Xweseriya wê di xala 117 a destûra Iraqê (2005) de hatiye naskirin. Herêmên nakokî yên di navbera Bexda û Hewlêrê de (xala 140) ne beşek ji vê xetê ne û cuda û bêalî tên nîşankirin.",
      ckb: "هێڵی نزیکەیی ئەو پارێزگایانەی لەلایەن حکومەتی هەرێمی کوردستانەوە (KRG) بەڕێوە دەبرێن: دهۆک، هەولێر، سلێمانی و هەڵەبجە. خودموختارییەکە لە ماددەی ١١٧ی دەستووری عێراق (٢٠٠٥) ناسراوە. ناوچە جێناکۆکەکانی نێوان بەغدا و هەولێر (ماددەی ١٤٠) بەشێک نین لەم هێڵە و جیا و بێلایەن نیشان دەکرێن.",
      ar: "مخطط تقريبي للمحافظات التي تديرها حكومة إقليم كردستان: دهوك وأربيل والسليمانية وحلبجة. الحكم الذاتي معترف به في المادة 117 من الدستور العراقي (2005). الأراضي المتنازع عليها بين بغداد وأربيل (المادة 140) ليست جزءًا من هذا المخطط وتُميَّز بشكل منفصل ومحايد.",
      tr: "Kürdistan Bölgesel Yönetimi (KRG) tarafından yönetilen Duhok, Erbil, Süleymaniye ve Halepçe vilayetlerinin yaklaşık hatları. Özerklik, Irak Anayasası'nın (2005) 117. maddesinde tanınmıştır. Bağdat ile Erbil arasında ihtilaflı olan komşu bölgeler (madde 140) bu hattın parçası değildir ve ayrıca tarafsız şekilde işaretlenir.",
      fa: "طرح تقریبی استان‌های تحت اداره حکومت اقلیم کردستان: دهوک، اربیل، سلیمانیه و حلبچه. این خودمختاری در ماده ۱۱۷ قانون اساسی عراق (۲۰۰۵) به رسمیت شناخته شده است. مناطق مورد مناقشه میان بغداد و اربیل (ماده ۱۴۰) بخشی از این طرح نیستند و جداگانه و بی‌طرفانه مشخص می‌شوند."
    },
    dataDate: "2026-07",
    sources: [
      "Irakische Verfassung (2005), Art. 117 und Art. 140",
      "Verwaltungsgliederung Irak (OCHA/COD-Datensätze, generalisiert)",
      "Umriss manuell generalisiert; Genauigkeit ± ca. 25 km"
    ],
    color: "#3ecf8e",
    polygon: [
      [42.4, 37.1], [43.1, 37.37], [44.2, 37.28], [44.8, 37.15], [45.05, 36.7], [45.4, 36.0],
      [46.3, 35.8], [46.35, 35.2], [45.9, 34.9], [45.5, 34.6], [45.0, 34.9], [44.7, 35.2],
      [44.9, 35.7], [44.3, 35.9], [43.7, 35.9], [43.3, 36.4], [42.7, 36.8]
    ],
    labelAnchor: { lat: 36.3, lon: 44.3 },
    info: {
      de: "Die Autonome Region Kurdistan im Irak wird seit 1992 von der Regionalregierung Kurdistan (KRG) mit Sitz in Erbil (Hewlêr) verwaltet und ist seit 2005 in der irakischen Verfassung verankert. Sie besitzt ein eigenes Parlament, eigene Sicherheitskräfte (Peschmerga) und Amtssprachen Kurdisch und Arabisch.",
      en: "The Kurdistan Region of Iraq has been administered since 1992 by the Kurdistan Regional Government (KRG), seated in Erbil (Hewlêr), and has been anchored in the Iraqi constitution since 2005. It has its own parliament, its own security forces (Peshmerga), and Kurdish and Arabic as official languages."
    }
  }
};

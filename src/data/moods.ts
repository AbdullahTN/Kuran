export interface MoodItem {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  accentColor: string;
  ayahRefs: Array<{ surahId: number; ayahNumber: number }>;
  duaTitle: string;
  duaArabic: string;
  duaTurkish: string;
  advice: string;
}

export const MOODS: MoodItem[] = [
  {
    id: 'huzursuz',
    title: 'Huzursuz & Kaygılı',
    subtitle: 'Kalbin daraldığında sükûnet bul',
    icon: 'water-outline',
    accentColor: '#1E6B52',
    ayahRefs: [
      { surahId: 13, ayahNumber: 28 },
      { surahId: 94, ayahNumber: 5 },
      { surahId: 94, ayahNumber: 6 },
    ],
    duaTitle: 'İnşirah ve Ferahlık Duası',
    duaArabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ',
    duaTurkish: 'Allah’ım! Kederden, üzüntüden, acizlikten ve kaygıdan Sana sığınırım.',
    advice: 'Derin bir nefes al, 3 kez “Hasbünallâhu ve ni’mel vekîl” diyerek yükünü Rabbine emanet et.',
  },
  {
    id: 'sukur',
    title: 'Şükür & Mutluluk',
    subtitle: 'Nimetlerin bereketini artır',
    icon: 'sunny-outline',
    accentColor: '#B8892E',
    ayahRefs: [
      { surahId: 14, ayahNumber: 7 },
      { surahId: 2, ayahNumber: 152 },
      { surahId: 55, ayahNumber: 13 },
    ],
    duaTitle: 'Şükür Duası',
    duaArabic: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ حَمْدًا كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ',
    duaTurkish: 'Âlemlerin Rabbi Allah’a çokça, temiz ve mübarek hamd olsun.',
    advice: 'Bugün sahip olduğun 3 küçük nimeti içinden say ve hamd et.',
  },
  {
    id: 'sabir',
    title: 'Sabır & İmtihan',
    subtitle: 'Zorlu süreçte direnç kazan',
    icon: 'shield-checkmark-outline',
    accentColor: '#2B5B73',
    ayahRefs: [
      { surahId: 2, ayahNumber: 153 },
      { surahId: 2, ayahNumber: 286 },
      { surahId: 39, ayahNumber: 10 },
    ],
    duaTitle: 'Sabır ve Sebat Duası',
    duaArabic: 'رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَثَبِّتْ أَقْدَامَنَا',
    duaTurkish: 'Rabbimiz! Üzerimize sabır yağdır ve ayaklarımızı sabit kıl.',
    advice: 'Sabır, pasif beklemek değil; Allah’ın hikmetine güvenerek güzellikle yola devam etmektir.',
  },
  {
    id: 'uzgun',
    title: 'Üzgün & Yorgun',
    subtitle: 'Teselli ve şefkat aradığında',
    icon: 'moon-outline',
    accentColor: '#5B4B8A',
    ayahRefs: [
      { surahId: 93, ayahNumber: 3 },
      { surahId: 93, ayahNumber: 4 },
      { surahId: 12, ayahNumber: 86 },
    ],
    duaTitle: 'Hz. Yakub’un Teslimiyeti',
    duaArabic: 'إِنَّمَا أَشْكُو بَثِّي وَحُزْنِي إِلَى اللَّهِ',
    duaTurkish: 'Ben kederimi ve hüznümü yalnızca Allah’a arz ediyorum.',
    advice: 'Duhâ suresini sesli açıp dinle; her ayeti yorgun kalpler için indirilmiş bir şifadır.',
  },
  {
    id: 'baslangic',
    title: 'Yeni Başlangıç',
    subtitle: 'İş, sınav veya karar öncesinde',
    icon: 'compass-outline',
    accentColor: '#0D5C46',
    ayahRefs: [
      { surahId: 20, ayahNumber: 25 },
      { surahId: 20, ayahNumber: 26 },
      { surahId: 65, ayahNumber: 3 },
    ],
    duaTitle: 'Hz. Musa’nın Kolaylık Duası',
    duaArabic: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي',
    duaTurkish: 'Rabbim! Göğsüme genişlik ver, işimi bana kolaylaştır.',
    advice: 'Besmele ile başla; tedbir kuldan, bereket ve başarı Allah’tandır.',
  },
  {
    id: 'tovbe',
    title: 'Tövbe & Arınma',
    subtitle: 'Temiz bir sayfa açmak istediğinde',
    icon: 'sparkles-outline',
    accentColor: '#8C4A32',
    ayahRefs: [
      { surahId: 39, ayahNumber: 53 },
      { surahId: 25, ayahNumber: 70 },
      { surahId: 2, ayahNumber: 222 },
    ],
    duaTitle: 'Seyyidü’l-İstiğfar Özeti',
    duaArabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ',
    duaTurkish: 'Yüce Allah’tan bağışlanma diler ve O’na tövbe ederim.',
    advice: 'Pişmanlık bile kalbin diri olduğunun işaretidir. Samimi bir istiğfar bütün kapıları yeniden açar.',
  },
  {
    id: 'korunma',
    title: 'Korku & Korunma',
    subtitle: 'Huzurlu uyku ve manevi emniyet',
    icon: 'lock-closed-outline',
    accentColor: '#2E4C3E',
    ayahRefs: [
      { surahId: 2, ayahNumber: 255 },
      { surahId: 113, ayahNumber: 1 },
      { surahId: 114, ayahNumber: 1 },
    ],
    duaTitle: 'Korunma Duası',
    duaArabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ',
    duaTurkish: 'İsmiyle yerde ve gökte hiçbir şeyin zarar veremeyeceği Allah’ın adıyla.',
    advice: 'Ayetel Kürsi, Felak ve Nas surelerini okuyarak kendini Allah’ın muhafazasına emanet et.',
  },
  {
    id: 'bereket',
    title: 'Rızık & Bereket',
    subtitle: 'Helal kazanç ve gönül zenginliği',
    icon: 'leaf-outline',
    accentColor: '#3B6E4C',
    ayahRefs: [
      { surahId: 65, ayahNumber: 2 },
      { surahId: 51, ayahNumber: 58 },
      { surahId: 71, ayahNumber: 10 },
    ],
    duaTitle: 'Bereket Duası',
    duaArabic: 'اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ',
    duaTurkish: 'Allah’ım! Helalinle beni haramından koru ve lütfunla beni Senden başkasına muhtaç etme.',
    advice: 'Sabahın erken saatleri berekettir; güne istiğfar ve güzel bir niyetle başla.',
  },
];

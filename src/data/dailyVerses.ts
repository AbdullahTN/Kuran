export interface DailyVerseRef {
  surahId: number;
  ayahNumber: number;
  tag: string;
  /** Concise verse excerpt (<= 58 chars) crafted to fit iOS Lock Screen without truncation */
  shortQuote: string;
  reflection: string;
  nuzulHint?: string;
}

export const DAILY_VERSES: DailyVerseRef[] = [
  {
    surahId: 94,
    ayahNumber: 5,
    tag: 'Umut & Ferahlık',
    shortQuote: 'Şüphesiz güçlükle beraber bir kolaylık vardır.',
    reflection: 'Her darlığın hemen yanında Allah’ın hazırladığı bir kolaylık vardır.',
    nuzulHint: 'Mekke döneminin zorlu günlerinde Peygamber Efendimize (s.a.v.) teselli olarak inmiştir.',
  },
  {
    surahId: 13,
    ayahNumber: 28,
    tag: 'Kalp Huzuru',
    shortQuote: 'Kalpler ancak Allah’ı anmakla huzur bulur.',
    reflection: 'Kalbin gerçek sükûneti ancak Allah’ı anmakla ve O’na yönelmekle bulunur.',
  },
  {
    surahId: 2,
    ayahNumber: 152,
    tag: 'Şükür & Zikir',
    shortQuote: 'Beni anın ki Ben de sizi anayım; bana şükredin.',
    reflection: 'Sen Rabbini andıkça, O da seni rahmeti ve lütfuyla anar.',
  },
  {
    surahId: 2,
    ayahNumber: 286,
    tag: 'Rahmet & Güç',
    shortQuote: 'Allah kimseye gücünün üstünde yük yüklemez.',
    reflection: 'Rabbimiz, taşıyamayacağımız yükü omuzlarımıza yüklemez; gücümüz yettiğince sorumlu tutar.',
    nuzulHint: 'Bakara suresinin son iki ayeti (Âmenerrasûlü) müminler için büyük bir dua ve tesellidir.',
  },
  {
    surahId: 93,
    ayahNumber: 3,
    tag: 'Teselli',
    shortQuote: 'Rabbin seni terk etmedi ve sana darılmadı.',
    reflection: 'Rabbin seni asla terk etmedi ve sana darılmadı; geleceğin geçmişinden daha hayırlı olacaktır.',
    nuzulHint: 'Vahyin bir süre kesildiği fetret döneminde Efendimizi (s.a.v.) teselli etmek için nazil olmuştur.',
  },
  {
    surahId: 3,
    ayahNumber: 139,
    tag: 'Dirayet',
    shortQuote: 'Gevşemeyin, üzülmeyin; iman ettiyseniz üstünsünüz.',
    reflection: 'Gevşeme ve üzülme; samimi imanla ayakta duran kalp her zaman üstündür.',
  },
  {
    surahId: 65,
    ayahNumber: 3,
    tag: 'Tevekkül',
    shortQuote: 'Kim Allah’a tevekkül ederse O, ona yeter.',
    reflection: 'Kim Allah’a gönülden güvenirse, Allah ona yeter ve beklemediği yerden kapılar açar.',
  },
  {
    surahId: 39,
    ayahNumber: 53,
    tag: 'Bağışlanma',
    shortQuote: 'Allah’ın rahmetinden asla ümit kesmeyin.',
    reflection: 'Hataların ne kadar büyük olursa olsun Allah’ın rahmetinden asla ümit kesme.',
    nuzulHint: 'Geçmiş günahlarından dolayı tövbelerinin kabul edilmeyeceğinden endişe edenler üzerine inmiştir.',
  },
  {
    surahId: 2,
    ayahNumber: 186,
    tag: 'Yakınlık & Dua',
    shortQuote: 'Ben çok yakınım; dua edenin duasına icabet ederim.',
    reflection: 'Rabbimiz bize şahdamarımızdan daha yakındır; samimi her duaya karşılık verir.',
  },
  {
    surahId: 14,
    ayahNumber: 7,
    tag: 'Şükür',
    shortQuote: 'Şükrederseniz nimetimi elbette artırırım.',
    reflection: 'Elindeki nimetlere şükretmek, yeni bereketlerin en güçlü anahtarıdır.',
  },
  {
    surahId: 2,
    ayahNumber: 153,
    tag: 'Sabır & Namaz',
    shortQuote: 'Sabır ve namazla yardım dileyin; Allah sabredenlerle.',
    reflection: 'Zor zamanlarda iki sığınağımız vardır: sabır ve namaz. Allah sabredenlerle beraberdir.',
  },
  {
    surahId: 57,
    ayahNumber: 4,
    tag: 'Beraberlik',
    shortQuote: 'Nerede olursanız olun, O sizinle beraberdir.',
    reflection: 'Nerede olursan ol, yalnız değilsin; Rabbin ilmi ve rahmetiyle seninle beraberdir.',
  },
  {
    surahId: 2,
    ayahNumber: 255,
    tag: 'Ayetel Kürsi',
    shortQuote: 'O Hayy’dır, Kayyûm’dur; O’ndan başka ilah yoktur.',
    reflection: 'Göklerin ve yerin hâkimi olan Allah, kullarını koruyup gözetmekten asla yorulmaz.',
  },
  {
    surahId: 3,
    ayahNumber: 173,
    tag: 'Güven',
    shortQuote: 'Allah bize yeter, O ne güzel vekildir!',
    reflection: '“Allah bize yeter, O ne güzel vekildir!” diyebilen gönül hiçbir korkuya yenilmez.',
  },
  {
    surahId: 16,
    ayahNumber: 97,
    tag: 'Güzel Hayat',
    shortQuote: 'Salih amel işleyene mutlaka güzel bir hayat yaşatırız.',
    reflection: 'İman ve güzel amel, insana hem dünyada huzurlu bir hayat hem ahirette büyük mükâfat kazandırır.',
  },
  {
    surahId: 17,
    ayahNumber: 82,
    tag: 'Şifa & Rahmet',
    shortQuote: 'Kur’an, müminler için şifa ve rahmettir.',
    reflection: 'Kur’an, kalplerin darlığını gideren bir şifa ve müminler için sonsuz bir rahmettir.',
  },
  {
    surahId: 20,
    ayahNumber: 25,
    tag: 'Ferahlık Duası',
    shortQuote: 'Rabbim! Göğsüme genişlik ver, işimi kolaylaştır.',
    reflection: 'Yeni bir işe veya zor bir güne başlarken Hz. Musa’nın duasıyla gönlüne genişlik iste.',
  },
  {
    surahId: 21,
    ayahNumber: 87,
    tag: 'Zorlukta Dua',
    shortQuote: 'Senden başka ilah yoktur, Seni tenzih ederim.',
    reflection: 'Karanlıklar içinde kalsan bile Hz. Yunus’un tesbihiyle Rabbine yönel.',
  },
  {
    surahId: 29,
    ayahNumber: 69,
    tag: 'Gayret',
    shortQuote: 'Bizim uğrumuzda çabalayanlara yollarımızı açarız.',
    reflection: 'Allah rızası için samimiyetle çaba gösterenlere Rabbimiz mutlaka doğru yollarını açar.',
  },
  {
    surahId: 31,
    ayahNumber: 17,
    tag: 'İstikamet',
    shortQuote: 'Namazı kıl, iyiliği öner ve başına gelene sabret.',
    reflection: 'Namazı dosdoğru kıl, iyiliği öner ve başına gelene sabret; işte azim gerektiren işler bunlardır.',
  },
  {
    surahId: 40,
    ayahNumber: 60,
    tag: 'Dua Kapısı',
    shortQuote: 'Bana dua edin, duanıza karşılık vereyim.',
    reflection: 'Rabbin “Bana dua edin, size karşılık vereyim” buyuruyor; dua kapısı her an açıktır.',
  },
  {
    surahId: 41,
    ayahNumber: 34,
    tag: 'Güzel Ahlak',
    shortQuote: 'Kötülüğü en güzel olan davranışla sav.',
    reflection: 'Kötülüğe en güzel tavırla karşılık vermek, düşmanlığı bile sıcak bir dostluğa dönüştürür.',
  },
  {
    surahId: 49,
    ayahNumber: 13,
    tag: 'Takva & Kardeşlik',
    shortQuote: 'Allah katında en değerliniz, takvası en çok olandır.',
    reflection: 'Allah katında üstünlük makamda değil, kalbin inceliğinde ve takvadadır.',
  },
  {
    surahId: 50,
    ayahNumber: 16,
    tag: 'Derin Yakınlık',
    shortQuote: 'Biz insana şahdamarından daha yakınız.',
    reflection: 'İçinden geçenleri kimse bilmese de, sana şahdamarından yakın olan Rabbin bilir.',
  },
  {
    surahId: 55,
    ayahNumber: 13,
    tag: 'Nimet Bilinci',
    shortQuote: 'Rabbinizin hangi nimetlerini yalanlayabilirsiniz?',
    reflection: 'Nefes aldığın her an Rabbimizin sayısız nimetinin sessiz bir şahididir.',
  },
  {
    surahId: 59,
    ayahNumber: 18,
    tag: 'Yarına Hazırlık',
    shortQuote: 'Herkes yarın için ne hazırladığına baksın.',
    reflection: 'Her gün kendine sor: Yarın (ahiret) için bugün hangi güzelliği önden gönderdim?',
  },
  {
    surahId: 67,
    ayahNumber: 2,
    tag: 'Güzel İş',
    shortQuote: 'Hanginizin daha güzel amel yapacağını sınamak için.',
    reflection: 'Hayatın amacı çok iş yapmak değil, en güzel ve en samimi ameli ortaya koymaktır.',
  },
  {
    surahId: 73,
    ayahNumber: 8,
    tag: 'Gönül Bağlılığı',
    shortQuote: 'Rabbinin adını an ve bütün gönlünle O’na yönel.',
    reflection: 'Rabbinin adını an ve bütün kalbinle, samimiyetle O’na yönel.',
  },
  {
    surahId: 87,
    ayahNumber: 14,
    tag: 'Arınma',
    shortQuote: 'Arınan ve Rabbinin adını anan kurtuluşa ermiştir.',
    reflection: 'Kalbini arındıran, Rabbini anıp namaz kılan kimse gerçek kurtuluşa ermiştir.',
  },
  {
    surahId: 103,
    ayahNumber: 2,
    tag: 'Zamanın Kıymeti',
    shortQuote: 'İman edip hakkı ve sabrı tavsiye edenler müstesna.',
    reflection: 'Zaman hızla akıyor; iman, salih amel, hak ve sabır tavsiyesiyle günü bereketlendir.',
  },
];

export function getDayOfYear(date: Date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function getDailyVerseForDate(date: Date = new Date()): DailyVerseRef {
  const index = getDayOfYear(date) % DAILY_VERSES.length;
  return DAILY_VERSES[index];
}

import surahsMetaRaw from './surahs-meta.json';
import quranAyahsRaw from './quran-ayahs.json';

export interface SurahMeta {
  id: number;
  nameAr: string;
  nameTr: string;
  meaningTr: string;
  revelation: 'Mekki' | 'Medeni';
  ayahCount: number;
  startJuz: number;
  startPage: number;
}

export interface AyahData {
  /** Ayah number inside the surah (1..N) */
  n: number;
  /** Global ayah number (1..6236) */
  g: number;
  /** Juz number (1..30) */
  j: number;
  /** Mushaf page number (1..604) */
  p: number;
  /** Uthmani Arabic text */
  ar: string;
  /** Diyanet Turkish translation */
  tr: string;
  /** Turkish transliteration */
  tl: string;
}

export interface SearchResult {
  surahId: number;
  surahNameTr: string;
  ayahNumber: number;
  globalNumber: number;
  arabic: string;
  turkish: string;
}

export const SURAHS: SurahMeta[] = surahsMetaRaw as SurahMeta[];
const QURAN_AYAHS = quranAyahsRaw as Record<string, AyahData[]>;

export function getSurahMeta(surahId: number): SurahMeta {
  return SURAHS[surahId - 1] ?? SURAHS[0];
}

export function getSurahAyahs(surahId: number): AyahData[] {
  return QURAN_AYAHS[String(surahId)] ?? [];
}

export function getAyah(surahId: number, ayahNumber: number): AyahData | undefined {
  const list = QURAN_AYAHS[String(surahId)];
  if (!list) return undefined;
  return list[ayahNumber - 1];
}

export interface JuzInfo {
  juz: number;
  startSurahId: number;
  startSurahName: string;
  startAyah: number;
}

let cachedJuzList: JuzInfo[] | null = null;

export function getJuzList(): JuzInfo[] {
  if (cachedJuzList) return cachedJuzList;
  const seen = new Set<number>();
  const list: JuzInfo[] = [];
  for (const surah of SURAHS) {
    const ayahs = getSurahAyahs(surah.id);
    for (const a of ayahs) {
      if (!seen.has(a.j)) {
        seen.add(a.j);
        list.push({
          juz: a.j,
          startSurahId: surah.id,
          startSurahName: surah.nameTr,
          startAyah: a.n,
        });
      }
    }
  }
  cachedJuzList = list.sort((a, b) => a.juz - b.juz);
  return cachedJuzList;
}

export function searchQuran(query: string, limit = 40): SearchResult[] {
  const clean = query.trim().toLocaleLowerCase('tr-TR');
  if (clean.length < 2) return [];
  const results: SearchResult[] = [];
  for (const surah of SURAHS) {
    const ayahs = getSurahAyahs(surah.id);
    for (const a of ayahs) {
      if (
        a.tr.toLocaleLowerCase('tr-TR').includes(clean) ||
        a.tl.toLocaleLowerCase('tr-TR').includes(clean)
      ) {
        results.push({
          surahId: surah.id,
          surahNameTr: surah.nameTr,
          ayahNumber: a.n,
          globalNumber: a.g,
          arabic: a.ar,
          turkish: a.tr,
        });
        if (results.length >= limit) return results;
      }
    }
  }
  return results;
}

export interface WordToken {
  arabic: string;
  translit: string;
  hint: string;
}

const COMMON_ARABIC_ROOT_HINTS: Record<string, string> = {
  'ٱللَّهِ': 'Allah',
  'ٱللَّهُ': 'Allah',
  'ٱللَّهَ': 'Allah',
  'بِسْمِ': 'Adıyla',
  'ٱلرَّحْمَٰنِ': 'Rahmân (çok merhametli)',
  'ٱلرَّحِيمِ': 'Rahîm (sonsuz şefkatli)',
  'رَبِّ': 'Rab (yetiştiren, sahip)',
  'ٱلْعَٰلَمِينَ': 'Âlemler',
  'ٱلْحَمْدُ': 'Hamd / Övgü',
  'لِلَّهِ': 'Allah’a mahsustur',
  'يَوْمِ': 'Gün',
  'ٱلدِّينِ': 'Din / Hesap',
  'إِيَّاكَ': 'Yalnız Sana',
  'نَعْبُدُ': 'İbadet ederiz',
  'نَسْتَعِينُ': 'Yardım dileriz',
  'ٱهْدِنَا': 'Bizi hidayete erdir',
  'ٱلصِّرَٰطَ': 'Yol',
  'ٱلْمُسْتَقِيمَ': 'Dosdoğru',
  'إِنَّ': 'Şüphesiz / Muhakkak',
  'مَعَ': 'İle / Beraber',
  'ٱلْعُسْرِ': 'Zorluk',
  'يُسْرًا': 'Kolaylık',
  'قُلْ': 'De ki',
  'هُوَ': 'O',
  'أَحَدٌ': 'Bir / Tek',
  'ٱلصَّمَدُ': 'Samed (her şeyin muhtaç olduğu)',
  'آمَنُوا': 'İman edenler',
  'ٱلصَّبْرِ': 'Sabır',
  'وَٱلصَّلَوٰةِ': 'Ve namaz',
  'ٱلْقُلُوبُ': 'Kalpler',
  'بِذِكْرِ': 'Anmakla / Zikirle',
  'غَفُورٌ': 'Çok bağışlayan',
  'رَحِيمٌ': 'Çok merhametli',
  'عَلِيمٌ': 'Her şeyi bilen',
  'حَكِيمٌ': 'Hikmet sahibi',
  'خَيْرٌ': 'Daha hayırlı',
  'رَبَّنَا': 'Rabbimiz',
};

export function tokenizeAyahWords(ayah: AyahData): WordToken[] {
  const arWords = ayah.ar.split(/\s+/).filter(Boolean);
  const tlWords = ayah.tl.split(/\s+/).filter(Boolean);
  return arWords.map((w, idx) => {
    const normalized = w.replace(/[ۣۖۗۘۙۚۛۜ۟۠ۡۢۤۥۦۧۨ۩۪ۭ۫۬]/g, '');
    return {
      arabic: w,
      translit: tlWords[idx] ?? '',
      hint: COMMON_ARABIC_ROOT_HINTS[normalized] ?? 'Kelime okunuşu ve bağlamı ayet mealinde yer alır.',
    };
  });
}

export interface TajweedSegment {
  text: string;
  rule: 'normal' | 'madd' | 'ghunnah' | 'qalqalah' | 'allah';
}

/**
 * Lightweight visual tajweed highlighter for Uthmani script:
 * - Allah's name (gold/emerald emphasis)
 * - Madd letters & dagger alif / maddah (ruby crimson)
 * - Ghunnah / Shaddah on Noon & Meem (emerald)
 * - Qalqalah sukoon letters (sapphire blue)
 */
export function segmentTajweed(arabic: string): TajweedSegment[] {
  const words = arabic.split(/(\s+)/);
  return words.map((part) => {
    if (/^\s+$/.test(part)) return { text: part, rule: 'normal' as const };
    if (part.includes('للَّه') || part.includes('ٱللَّه') || part.includes('لِلَّهِ')) {
      return { text: part, rule: 'allah' as const };
    }
    if (/[ٰٓ]/.test(part)) {
      return { text: part, rule: 'madd' as const };
    }
    if (/[نم]ّ/.test(part)) {
      return { text: part, rule: 'ghunnah' as const };
    }
    if (/[قطبجد][ْۡ]/.test(part)) {
      return { text: part, rule: 'qalqalah' as const };
    }
    return { text: part, rule: 'normal' as const };
  });
}

export interface HifzDeck {
  id: string;
  title: string;
  subtitle: string;
  level: 'Başlangıç' | 'Orta' | 'İleri';
  icon: string;
  accentColor: string;
  ayahs: Array<{ surahId: number; ayahNumber: number }>;
}

function range(surahId: number, from: number, to: number) {
  const out: Array<{ surahId: number; ayahNumber: number }> = [];
  for (let i = from; i <= to; i++) out.push({ surahId, ayahNumber: i });
  return out;
}

export const HIFZ_DECKS: HifzDeck[] = [
  {
    id: 'fatiha',
    title: 'Fâtiha Suresi',
    subtitle: '7 ayet • Her namazın özü',
    level: 'Başlangıç',
    icon: 'book-outline',
    accentColor: '#0E4D3B',
    ayahs: range(1, 1, 7),
  },
  {
    id: 'kisa-sureler',
    title: 'Kısa Namaz Sureleri',
    subtitle: 'Kevser, İhlâs, Felak ve Nâs (18 ayet)',
    level: 'Başlangıç',
    icon: 'ribbon-outline',
    accentColor: '#1B6B53',
    ayahs: [
      ...range(108, 1, 3),
      ...range(112, 1, 4),
      ...range(113, 1, 5),
      ...range(114, 1, 6),
    ],
  },
  {
    id: 'insirah-duha',
    title: 'Ferahlık & Teselli (İnşirâh)',
    subtitle: 'İnşirâh Suresi • 8 ayet',
    level: 'Başlangıç',
    icon: 'sunny-outline',
    accentColor: '#B5892E',
    ayahs: range(94, 1, 8),
  },
  {
    id: 'korunma',
    title: 'Ayetel Kürsi & Âmenerrasûlü',
    subtitle: 'Bakara 255, 285–286 • 3 büyük ayet',
    level: 'Orta',
    icon: 'shield-checkmark-outline',
    accentColor: '#255D7A',
    ayahs: [
      { surahId: 2, ayahNumber: 255 },
      { surahId: 2, ayahNumber: 285 },
      { surahId: 2, ayahNumber: 286 },
    ],
  },
  {
    id: 'yasin-12',
    title: 'Yâsîn İlk 12 Ayet',
    subtitle: 'Kur’an’ın kalbine güçlü başlangıç',
    level: 'İleri',
    icon: 'sparkles-outline',
    accentColor: '#5B4B8A',
    ayahs: range(36, 1, 12),
  },
  {
    id: 'mulk-10',
    title: 'Mülk Suresi İlk 10 Ayet',
    subtitle: 'Gece okunan koruyucu sure',
    level: 'İleri',
    icon: 'moon-outline',
    accentColor: '#7A4230',
    ayahs: range(67, 1, 10),
  },
];

export type JournalMoodId =
  | 'huzurlu'
  | 'sukurlu'
  | 'sabirli'
  | 'umutlu'
  | 'kaygili'
  | 'mutefekkir';

export interface JournalMoodOption {
  id: JournalMoodId;
  label: string;
  icon: string;
  color: string;
}

export const JOURNAL_MOODS: JournalMoodOption[] = [
  { id: 'huzurlu', label: 'Huzurlu', icon: 'leaf-outline', color: '#1B7A56' },
  { id: 'sukurlu', label: 'Şükürlü', icon: 'sunny-outline', color: '#C59A42' },
  { id: 'sabirli', label: 'Sabırlı', icon: 'shield-checkmark-outline', color: '#2B5B73' },
  { id: 'umutlu', label: 'Umutlu', icon: 'sparkles-outline', color: '#14684F' },
  { id: 'kaygili', label: 'Kaygılı', icon: 'water-outline', color: '#7A548A' },
  { id: 'mutefekkir', label: 'Tefekkürde', icon: 'moon-outline', color: '#8C4A32' },
];

export type HighlightColor = 'gold' | 'emerald' | 'sapphire' | 'ruby';

export const HIGHLIGHT_META: Record<
  HighlightColor,
  { label: string; bg: string; bgDark: string; dot: string }
> = {
  gold: { label: 'Ezber', bg: '#FBF2DC', bgDark: '#2F2815', dot: '#C59A42' },
  emerald: { label: 'Tefekkür', bg: '#E3F3EC', bgDark: '#133025', dot: '#1B7A56' },
  sapphire: { label: 'Dua', bg: '#E4EFF8', bgDark: '#142636', dot: '#2B6CB0' },
  ruby: { label: 'Önemli', bg: '#F9E6E8', bgDark: '#33171B', dot: '#B83B4B' },
};

export interface Reciter {
  id: string;
  name: string;
  subtitle: string;
  edition: string;
  isPro: boolean;
  bitrate: 64 | 128;
}

export const RECITERS: Reciter[] = [
  {
    id: 'alafasy',
    name: 'Mişari Râşid el-Afâsî',
    subtitle: 'Kuveyt • Akıcı ve berrak tilavet',
    edition: 'ar.alafasy',
    isPro: false,
    bitrate: 128,
  },
  {
    id: 'abdulbasit',
    name: 'Abdülbâsit Abdüssamed',
    subtitle: 'Mısır • Klasik mürattel okuma',
    edition: 'ar.abdulbasitmurattal',
    isPro: false,
    bitrate: 128,
  },
  {
    id: 'maher',
    name: 'Mahir el-Muaykili',
    subtitle: 'Mekke • Mescid-i Haram imamı',
    edition: 'ar.mahermuaiqly',
    isPro: true,
    bitrate: 128,
  },
  {
    id: 'husary',
    name: 'Mahmud Halil el-Husari',
    subtitle: 'Mısır • Tecvid ve ezber için ideal',
    edition: 'ar.husary',
    isPro: true,
    bitrate: 128,
  },
  {
    id: 'minshawi',
    name: 'Muhammed Sıddık el-Minşavi',
    subtitle: 'Mısır • Huzur veren derin üslup',
    edition: 'ar.minshawi',
    isPro: true,
    bitrate: 128,
  },
  {
    id: 'shaatree',
    name: 'Ebu Bekir eş-Şatiri',
    subtitle: 'Suudi Arabistan • Duygulu tilavet',
    edition: 'ar.shaatree',
    isPro: true,
    bitrate: 128,
  },
];

export function getAyahAudioUrl(reciter: Reciter, globalAyahNumber: number): string {
  return `https://cdn.islamic.network/quran/audio/${reciter.bitrate}/${reciter.edition}/${globalAyahNumber}.mp3`;
}

export function getSurahAudioUrl(reciter: Reciter, surahId: number): string {
  return `https://cdn.islamic.network/quran/audio-surah/${reciter.bitrate}/${reciter.edition}/${surahId}.mp3`;
}

export function getReciterById(id: string): Reciter {
  return RECITERS.find((r) => r.id === id) ?? RECITERS[0];
}

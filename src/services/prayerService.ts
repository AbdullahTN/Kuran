import { CalculationMethod, Coordinates, PrayerTimes, Qibla } from 'adhan';

export interface CityLocation {
  name: string;
  latitude: number;
  longitude: number;
}

export const TURKEY_CITIES: CityLocation[] = [
  { name: 'İstanbul', latitude: 41.0082, longitude: 28.9784 },
  { name: 'Ankara', latitude: 39.9334, longitude: 32.8597 },
  { name: 'İzmir', latitude: 38.4237, longitude: 27.1428 },
  { name: 'Bursa', latitude: 40.1885, longitude: 29.061 },
  { name: 'Antalya', latitude: 36.8969, longitude: 30.7133 },
  { name: 'Konya', latitude: 37.8746, longitude: 32.4932 },
  { name: 'Adana', latitude: 37.0, longitude: 35.3213 },
  { name: 'Gaziantep', latitude: 37.0662, longitude: 37.3833 },
  { name: 'Trabzon', latitude: 41.0027, longitude: 39.7168 },
  { name: 'Diyarbakır', latitude: 37.9144, longitude: 40.2306 },
  { name: 'Kayseri', latitude: 38.7312, longitude: 35.4787 },
  { name: 'Samsun', latitude: 41.2867, longitude: 36.33 },
  { name: 'Eskişehir', latitude: 39.7767, longitude: 30.5206 },
  { name: 'Şanlıurfa', latitude: 37.1674, longitude: 38.7955 },
  { name: 'Mekke', latitude: 21.4225, longitude: 39.8262 },
  { name: 'Medine', latitude: 24.4672, longitude: 39.6111 },
];

export interface PrayerScheduleItem {
  key: 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
  label: string;
  time: Date;
  formatted: string;
}

export interface DailyPrayerSummary {
  items: PrayerScheduleItem[];
  nextPrayer: PrayerScheduleItem;
  remainingMs: number;
  countdownText: string;
  qiblaDirection: number;
}

export function formatTimeTR(date: Date): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

export function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function calculatePrayerSummary(
  city: CityLocation,
  now: Date = new Date()
): DailyPrayerSummary {
  const coords = new Coordinates(city.latitude, city.longitude);
  const params = CalculationMethod.Turkey();
  const pt = new PrayerTimes(coords, now, params);

  const items: PrayerScheduleItem[] = [
    { key: 'fajr', label: 'İmsak', time: pt.fajr, formatted: formatTimeTR(pt.fajr) },
    { key: 'sunrise', label: 'Güneş', time: pt.sunrise, formatted: formatTimeTR(pt.sunrise) },
    { key: 'dhuhr', label: 'Öğle', time: pt.dhuhr, formatted: formatTimeTR(pt.dhuhr) },
    { key: 'asr', label: 'İkindi', time: pt.asr, formatted: formatTimeTR(pt.asr) },
    { key: 'maghrib', label: 'Akşam', time: pt.maghrib, formatted: formatTimeTR(pt.maghrib) },
    { key: 'isha', label: 'Yatsı', time: pt.isha, formatted: formatTimeTR(pt.isha) },
  ];

  let nextPrayer = items.find((i) => i.time.getTime() > now.getTime());
  if (!nextPrayer) {
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const ptTomorrow = new PrayerTimes(coords, tomorrow, params);
    nextPrayer = {
      key: 'fajr',
      label: 'İmsak',
      time: ptTomorrow.fajr,
      formatted: formatTimeTR(ptTomorrow.fajr),
    };
  }

  const remainingMs = Math.max(0, nextPrayer.time.getTime() - now.getTime());
  const qiblaDirection = Qibla(coords);

  return {
    items,
    nextPrayer,
    remainingMs,
    countdownText: formatCountdown(remainingMs),
    qiblaDirection,
  };
}

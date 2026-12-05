import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { getDailyVerseForDate } from '@/data/dailyVerses';
import { getAyah, getSurahMeta } from '@/data/quran';

function isExpoGo(): boolean {
  return Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
}

export async function scheduleDailyVerseNotification(
  hour: number,
  minute: number
): Promise<boolean> {
  if (Platform.OS === 'web' || isExpoGo()) return false;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Notifications = require('expo-notifications') as typeof import('expo-notifications');
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });

    const perm = await Notifications.requestPermissionsAsync();
    if (perm.status !== 'granted') return false;

    await Notifications.cancelAllScheduledNotificationsAsync();

    const todayRef = getDailyVerseForDate(new Date());
    const surah = getSurahMeta(todayRef.surahId);
    const ayah = getAyah(todayRef.surahId, todayRef.ayahNumber);

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `Günün Ayeti • ${surah.nameTr} ${todayRef.ayahNumber}`,
        body: ayah?.tr ?? todayRef.reflection,
        data: { surahId: todayRef.surahId, ayahNumber: todayRef.ayahNumber },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
      },
    });
    return true;
  } catch {
    return false;
  }
}

export async function cancelDailyNotifications(): Promise<void> {
  if (Platform.OS === 'web' || isExpoGo()) return;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Notifications = require('expo-notifications') as typeof import('expo-notifications');
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // ignore
  }
}

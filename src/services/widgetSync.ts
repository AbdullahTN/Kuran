import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo-modules-core';
import { getDailyVerseForDate } from '@/data/dailyVerses';
import { getAyah, getSurahMeta } from '@/data/quran';
import type { TrialStatus } from '@/services/trialService';
import type { DailyVerseWidgetProps, WidgetVisualStyle } from '@/widgets/DailyVerseWidget';

function hasNativeWidgetsModule(): boolean {
  if (Platform.OS !== 'ios') return false;
  try {
    return requireOptionalNativeModule('ExpoWidgets') != null;
  } catch {
    return false;
  }
}

export function buildWidgetPropsForDate(
  date: Date,
  trial: TrialStatus,
  visualStyle: WidgetVisualStyle
): DailyVerseWidgetProps {
  const ref = getDailyVerseForDate(date);
  const surah = getSurahMeta(ref.surahId);
  const ayah = getAyah(ref.surahId, ref.ayahNumber);

  const endMs = new Date(trial.trialEndIso).getTime();
  const remainingAtDateMs = Math.max(0, endMs - date.getTime());
  const daysLeftAtDate = Math.ceil(remainingAtDateMs / (24 * 60 * 60 * 1000));
  const isLockedAtDate = !trial.isPro && date.getTime() >= endMs;

  return {
    surahId: ref.surahId,
    ayahNumber: ref.ayahNumber,
    surahName: surah.nameTr,
    arabic: ayah?.ar ?? '',
    turkish: ayah?.tr ?? '',
    shortQuote: ref.shortQuote,
    reflection: ref.reflection,
    tag: ref.tag,
    visualStyle,
    isLocked: isLockedAtDate,
    trialDaysLeft: trial.isPro ? 0 : daysLeftAtDate,
    isPro: trial.isPro,
  };
}

/**
 * Schedules a 15-day native WidgetKit timeline on iOS (via expo-widgets).
 * If the user is on the 14-day free trial, the exact trial expiration timestamp
 * is scheduled as a timeline entry with `isLocked: true` so the widget locks
 * automatically after Day 14 even if the user never opens the app.
 */
export function syncDailyVerseWidgetTimeline(
  trial: TrialStatus,
  visualStyle: WidgetVisualStyle
): void {
  if (!hasNativeWidgetsModule()) return;

  try {
    // Lazy-require so web / Expo Go never crashes if native module isn't linked
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const widgetModule = require('@/widgets/DailyVerseWidget');
    const DailyVerseWidget = widgetModule.default;
    if (!DailyVerseWidget || typeof DailyVerseWidget.updateTimeline !== 'function') {
      return;
    }

    const now = new Date();
    const entries: Array<{ date: Date; props: DailyVerseWidgetProps }> = [];

    // Immediate entry for right now
    entries.push({
      date: now,
      props: buildWidgetPropsForDate(now, trial, visualStyle),
    });

    // Next 14 midnights
    for (let dayOffset = 1; dayOffset <= 14; dayOffset++) {
      const midnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + dayOffset,
        0,
        1,
        0
      );
      entries.push({
        date: midnight,
        props: buildWidgetPropsForDate(midnight, trial, visualStyle),
      });
    }

    // Exact expiration trigger if not Pro and trial ends in the future
    if (!trial.isPro) {
      const trialEnd = new Date(trial.trialEndIso);
      if (trialEnd.getTime() > now.getTime()) {
        entries.push({
          date: trialEnd,
          props: buildWidgetPropsForDate(trialEnd, trial, visualStyle),
        });
      }
    }

    entries.sort((a, b) => a.date.getTime() - b.date.getTime());
    DailyVerseWidget.updateTimeline(entries);
  } catch {
    // Gracefully ignored in Expo Go (requires EAS development/production build)
  }
}

export function startOrUpdateLiveActivity(
  mode: 'recitation' | 'prayer',
  title: string,
  subtitle: string,
  badge: string
): void {
  if (!hasNativeWidgetsModule()) return;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('@/widgets/PrayerLiveActivity');
    const NurLiveActivity = mod.default;
    if (!NurLiveActivity) return;
    const instances = NurLiveActivity.getInstances?.() ?? [];
    if (instances.length > 0) {
      instances[0].update({ mode, title, subtitle, badge });
    } else {
      NurLiveActivity.start(
        { mode, title, subtitle, badge },
        mode === 'recitation' ? 'nurkuran://quran' : 'nurkuran://ibadet'
      );
    }
  } catch {
    // Gracefully ignored in Expo Go
  }
}

export function endLiveActivities(): void {
  if (!hasNativeWidgetsModule()) return;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('@/widgets/PrayerLiveActivity');
    const NurLiveActivity = mod.default;
    const instances = NurLiveActivity?.getInstances?.() ?? [];
    for (const inst of instances) {
      inst.end('immediate');
    }
  } catch {
    // Ignore
  }
}

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { type AppPalette, PALETTES, type ThemeMode } from '@/theme/colors';
import {
  computeTrialStatus,
  loadTrialAndEntitlement,
  type ProPlan,
  saveProEntitlement,
  setSimulatedTrialOffsetDays,
  type TrialStatus,
} from '@/services/trialService';
import {
  FALLBACK_PLANS,
  fetchStorePlans,
  initPurchases,
  type PurchaseResult,
  purchaseStorePlan,
  restoreStorePurchases,
  type StorePlanItem,
} from '@/services/purchaseService';
import { syncDailyVerseWidgetTimeline } from '@/services/widgetSync';
import { type CityLocation, TURKEY_CITIES } from '@/services/prayerService';
import type { WidgetVisualStyle } from '@/widgets/DailyVerseWidget';

export interface BookmarkItem {
  surahId: number;
  ayahNumber: number;
  note: string;
  createdAt: string;
}

export interface ZikirPreset {
  id: string;
  title: string;
  arabic: string;
  target: number;
  count: number;
}

export interface HatimGroup {
  id: string;
  name: string;
  inviteCode: string;
  createdAt: string;
  /** Map of juz number (1..30) -> participant name or 'Tamamlandı' */
  juzAssignments: Record<number, { reader: string; completed: boolean }>;
}

interface PersistedSettings {
  themeMode: ThemeMode;
  widgetStyle: WidgetVisualStyle;
  arabicFontSize: number;
  mealFontSize: number;
  showTransliteration: boolean;
  showTajweed: boolean;
  selectedReciterId: string;
  lastRead: { surahId: number; ayahNumber: number };
  bookmarks: BookmarkItem[];
  completedJuz: number[];
  hatimGroups: HatimGroup[];
  dailyGoalAyahs: number;
  dailyReadAyahs: number;
  lastReadDateKey: string;
  readingStreakDays: number;
  zikirPresets: ZikirPreset[];
  activeZikirId: string;
  totalLifetimeZikir: number;
  hapticsEnabled: boolean;
  city: CityLocation;
  dailyNotificationEnabled: boolean;
  notificationHour: number;
  notificationMinute: number;
  downloadedSurahs: Record<string, number[]>;
}

const DEFAULT_ZIKIRS: ZikirPreset[] = [
  { id: 'subhanallah', title: 'Sübhanallah', arabic: 'سُبْحَانَ اللّٰهِ', target: 33, count: 0 },
  { id: 'elhamdulillah', title: 'Elhamdülillah', arabic: 'اَلْحَمْدُ لِلّٰهِ', target: 33, count: 0 },
  { id: 'allahuekber', title: 'Allahu Ekber', arabic: 'اَللّٰهُ اَكْبَرُ', target: 33, count: 0 },
  { id: 'tevhid', title: 'Lâ ilâhe illallah', arabic: 'لَا اِلٰهَ اِلَّا اللّٰهُ', target: 99, count: 0 },
  { id: 'salavat', title: 'Salavat-ı Şerife', arabic: 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ', target: 100, count: 0 },
  { id: 'istigfar', title: 'Estağfirullah', arabic: 'اَسْتَغْفِرُ اللّٰهَ الْعَظِيمَ', target: 33, count: 0 },
];

function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

const DEFAULT_SETTINGS: PersistedSettings = {
  themeMode: 'cream',
  widgetStyle: 'emerald',
  arabicFontSize: 28,
  mealFontSize: 16,
  showTransliteration: true,
  showTajweed: false,
  selectedReciterId: 'alafasy',
  lastRead: { surahId: 1, ayahNumber: 1 },
  bookmarks: [],
  completedJuz: [],
  hatimGroups: [],
  dailyGoalAyahs: 20,
  dailyReadAyahs: 0,
  lastReadDateKey: getTodayKey(),
  readingStreakDays: 1,
  zikirPresets: DEFAULT_ZIKIRS,
  activeZikirId: 'subhanallah',
  totalLifetimeZikir: 0,
  hapticsEnabled: true,
  city: TURKEY_CITIES[0],
  dailyNotificationEnabled: false,
  notificationHour: 8,
  notificationMinute: 30,
  downloadedSurahs: {},
};

const STORAGE_KEY = 'nur_kuran_app_state_v1';

interface AppStateContextValue {
  ready: boolean;
  palette: AppPalette;
  settings: PersistedSettings;
  trial: TrialStatus;
  setThemeMode: (mode: ThemeMode) => void;
  setWidgetStyle: (style: WidgetVisualStyle) => void;
  setArabicFontSize: (size: number) => void;
  setMealFontSize: (size: number) => void;
  toggleTransliteration: () => void;
  toggleTajweed: () => void;
  setSelectedReciterId: (id: string) => void;
  recordAyahRead: (surahId: number, ayahNumber: number) => void;
  toggleBookmark: (surahId: number, ayahNumber: number, note?: string) => void;
  updateBookmarkNote: (surahId: number, ayahNumber: number, note: string) => void;
  isBookmarked: (surahId: number, ayahNumber: number) => boolean;
  toggleCompletedJuz: (juz: number) => void;
  createHatimGroup: (name: string) => HatimGroup;
  toggleGroupJuz: (groupId: string, juz: number, readerName: string) => void;
  deleteHatimGroup: (groupId: string) => void;
  incrementZikir: () => { reachedTarget: boolean; newCount: number };
  resetActiveZikir: () => void;
  setActiveZikirId: (id: string) => void;
  addCustomZikir: (title: string, target: number) => void;
  toggleHaptics: () => void;
  setCity: (city: CityLocation) => void;
  setDailyNotification: (enabled: boolean, hour?: number, minute?: number) => void;
  markSurahDownloaded: (reciterId: string, surahId: number) => void;
  storePlans: StorePlanItem[];
  isLoadingPlans: boolean;
  refreshStorePlans: () => Promise<void>;
  purchasePlan: (plan: StorePlanItem) => Promise<PurchaseResult>;
  activatePro: (plan: Exclude<ProPlan, null>) => Promise<void>;
  restorePurchases: () => Promise<boolean>;
  simulateTrialState: (mode: 'day1' | 'day13' | 'expired' | 'pro') => Promise<void>;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [settings, setSettings] = useState<PersistedSettings>(DEFAULT_SETTINGS);
  const [trial, setTrial] = useState<TrialStatus>(() =>
    computeTrialStatus(new Date().toISOString(), false, null)
  );
  const [storePlans, setStorePlans] = useState<StorePlanItem[]>(FALLBACK_PLANS);
  const [isLoadingPlans, setIsLoadingPlans] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [rawSettings, loadedTrial] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          loadTrialAndEntitlement(),
        ]);

        let merged = DEFAULT_SETTINGS;
        if (rawSettings) {
          const parsed = JSON.parse(rawSettings) as Partial<PersistedSettings>;
          merged = {
            ...DEFAULT_SETTINGS,
            ...parsed,
            zikirPresets: parsed.zikirPresets?.length ? parsed.zikirPresets : DEFAULT_ZIKIRS,
            city: parsed.city ?? TURKEY_CITIES[0],
          };
          const todayKey = getTodayKey();
          if (merged.lastReadDateKey !== todayKey) {
            merged = { ...merged, dailyReadAyahs: 0, lastReadDateKey: todayKey };
          }
        }
        setSettings(merged);
        setTrial(loadedTrial);
        syncDailyVerseWidgetTimeline(loadedTrial, merged.widgetStyle);

        // Initialize real Apple StoreKit 2 / RevenueCat SDK when configured
        const liveEnt = await initPurchases((liveIsPro, livePlan) => {
          saveProEntitlement(liveIsPro, livePlan).catch(() => {});
          setTrial((prev) => {
            const next = computeTrialStatus(prev.trialStartIso, liveIsPro, livePlan);
            syncDailyVerseWidgetTimeline(next, merged.widgetStyle);
            return next;
          });
        });

        if (liveEnt) {
          setIsLoadingPlans(true);
          const plans = await fetchStorePlans();
          setStorePlans(plans);
          setIsLoadingPlans(false);
        }
      } finally {
        setReady(true);
      }
    })();
  }, []);

  const persist = useCallback((updater: (prev: PersistedSettings) => PersistedSettings) => {
    setSettings((prev) => {
      const next = updater(prev);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const setThemeMode = useCallback(
    (mode: ThemeMode) => persist((p) => ({ ...p, themeMode: mode })),
    [persist]
  );

  const setWidgetStyle = useCallback(
    (style: WidgetVisualStyle) => {
      persist((p) => ({ ...p, widgetStyle: style }));
      syncDailyVerseWidgetTimeline(trial, style);
    },
    [persist, trial]
  );

  const setArabicFontSize = useCallback(
    (size: number) => persist((p) => ({ ...p, arabicFontSize: Math.max(20, Math.min(42, size)) })),
    [persist]
  );

  const setMealFontSize = useCallback(
    (size: number) => persist((p) => ({ ...p, mealFontSize: Math.max(13, Math.min(24, size)) })),
    [persist]
  );

  const toggleTransliteration = useCallback(
    () => persist((p) => ({ ...p, showTransliteration: !p.showTransliteration })),
    [persist]
  );

  const toggleTajweed = useCallback(
    () => persist((p) => ({ ...p, showTajweed: !p.showTajweed })),
    [persist]
  );

  const setSelectedReciterId = useCallback(
    (id: string) => persist((p) => ({ ...p, selectedReciterId: id })),
    [persist]
  );

  const recordAyahRead = useCallback(
    (surahId: number, ayahNumber: number) => {
      const todayKey = getTodayKey();
      persist((p) => {
        const isNewDay = p.lastReadDateKey !== todayKey;
        return {
          ...p,
          lastRead: { surahId, ayahNumber },
          lastReadDateKey: todayKey,
          dailyReadAyahs: isNewDay ? 1 : p.dailyReadAyahs + 1,
          readingStreakDays: isNewDay ? p.readingStreakDays + 1 : Math.max(1, p.readingStreakDays),
        };
      });
    },
    [persist]
  );

  const toggleBookmark = useCallback(
    (surahId: number, ayahNumber: number, note = '') => {
      persist((p) => {
        const exists = p.bookmarks.some(
          (b) => b.surahId === surahId && b.ayahNumber === ayahNumber
        );
        if (exists) {
          return {
            ...p,
            bookmarks: p.bookmarks.filter(
              (b) => !(b.surahId === surahId && b.ayahNumber === ayahNumber)
            ),
          };
        }
        return {
          ...p,
          bookmarks: [
            { surahId, ayahNumber, note, createdAt: new Date().toISOString() },
            ...p.bookmarks,
          ],
        };
      });
    },
    [persist]
  );

  const updateBookmarkNote = useCallback(
    (surahId: number, ayahNumber: number, note: string) => {
      persist((p) => {
        const exists = p.bookmarks.some(
          (b) => b.surahId === surahId && b.ayahNumber === ayahNumber
        );
        if (!exists) {
          return {
            ...p,
            bookmarks: [
              { surahId, ayahNumber, note, createdAt: new Date().toISOString() },
              ...p.bookmarks,
            ],
          };
        }
        return {
          ...p,
          bookmarks: p.bookmarks.map((b) =>
            b.surahId === surahId && b.ayahNumber === ayahNumber ? { ...b, note } : b
          ),
        };
      });
    },
    [persist]
  );

  const isBookmarked = useCallback(
    (surahId: number, ayahNumber: number) =>
      settings.bookmarks.some((b) => b.surahId === surahId && b.ayahNumber === ayahNumber),
    [settings.bookmarks]
  );

  const toggleCompletedJuz = useCallback(
    (juz: number) => {
      persist((p) => {
        const has = p.completedJuz.includes(juz);
        return {
          ...p,
          completedJuz: has
            ? p.completedJuz.filter((j) => j !== juz)
            : [...p.completedJuz, juz].sort((a, b) => a - b),
        };
      });
    },
    [persist]
  );

  const createHatimGroup = useCallback(
    (name: string): HatimGroup => {
      const code = `NUR-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      const group: HatimGroup = {
        id: String(Date.now()),
        name: name.trim() || 'Ortak Hatim',
        inviteCode: code,
        createdAt: new Date().toISOString(),
        juzAssignments: {},
      };
      persist((p) => ({ ...p, hatimGroups: [group, ...p.hatimGroups] }));
      return group;
    },
    [persist]
  );

  const toggleGroupJuz = useCallback(
    (groupId: string, juz: number, readerName: string) => {
      persist((p) => ({
        ...p,
        hatimGroups: p.hatimGroups.map((g) => {
          if (g.id !== groupId) return g;
          const current = g.juzAssignments[juz];
          const nextAssignments = { ...g.juzAssignments };
          if (!current) {
            nextAssignments[juz] = { reader: readerName || 'Ben', completed: false };
          } else if (!current.completed) {
            nextAssignments[juz] = { ...current, completed: true };
          } else {
            delete nextAssignments[juz];
          }
          return { ...g, juzAssignments: nextAssignments };
        }),
      }));
    },
    [persist]
  );

  const deleteHatimGroup = useCallback(
    (groupId: string) => {
      persist((p) => ({
        ...p,
        hatimGroups: p.hatimGroups.filter((g) => g.id !== groupId),
      }));
    },
    [persist]
  );

  const incrementZikir = useCallback(() => {
    let result = { reachedTarget: false, newCount: 0 };
    persist((p) => {
      const nextPresets = p.zikirPresets.map((z) => {
        if (z.id !== p.activeZikirId) return z;
        const nextCount = z.count + 1;
        const reached = nextCount % z.target === 0;
        result = { reachedTarget: reached, newCount: nextCount };
        return { ...z, count: nextCount };
      });
      return {
        ...p,
        zikirPresets: nextPresets,
        totalLifetimeZikir: p.totalLifetimeZikir + 1,
      };
    });
    return result;
  }, [persist]);

  const resetActiveZikir = useCallback(() => {
    persist((p) => ({
      ...p,
      zikirPresets: p.zikirPresets.map((z) =>
        z.id === p.activeZikirId ? { ...z, count: 0 } : z
      ),
    }));
  }, [persist]);

  const setActiveZikirId = useCallback(
    (id: string) => persist((p) => ({ ...p, activeZikirId: id })),
    [persist]
  );

  const addCustomZikir = useCallback(
    (title: string, target: number) => {
      const id = `custom_${Date.now()}`;
      const cleanTitle = title.trim();
      if (!cleanTitle) return;
      persist((p) => ({
        ...p,
        activeZikirId: id,
        zikirPresets: [
          ...p.zikirPresets,
          { id, title: cleanTitle, arabic: cleanTitle, target: Math.max(1, target), count: 0 },
        ],
      }));
    },
    [persist]
  );

  const toggleHaptics = useCallback(
    () => persist((p) => ({ ...p, hapticsEnabled: !p.hapticsEnabled })),
    [persist]
  );

  const setCity = useCallback(
    (city: CityLocation) => persist((p) => ({ ...p, city })),
    [persist]
  );

  const setDailyNotification = useCallback(
    (enabled: boolean, hour?: number, minute?: number) => {
      persist((p) => ({
        ...p,
        dailyNotificationEnabled: enabled,
        notificationHour: hour ?? p.notificationHour,
        notificationMinute: minute ?? p.notificationMinute,
      }));
    },
    [persist]
  );

  const markSurahDownloaded = useCallback(
    (reciterId: string, surahId: number) => {
      persist((p) => {
        const list = p.downloadedSurahs[reciterId] ?? [];
        if (list.includes(surahId)) return p;
        return {
          ...p,
          downloadedSurahs: {
            ...p.downloadedSurahs,
            [reciterId]: [...list, surahId],
          },
        };
      });
    },
    [persist]
  );

  const refreshStorePlans = useCallback(async () => {
    setIsLoadingPlans(true);
    try {
      const plans = await fetchStorePlans();
      setStorePlans(plans);
    } finally {
      setIsLoadingPlans(false);
    }
  }, []);

  const activatePro = useCallback(
    async (plan: Exclude<ProPlan, null>) => {
      await saveProEntitlement(true, plan);
      const nextTrial = computeTrialStatus(trial.trialStartIso, true, plan);
      setTrial(nextTrial);
      syncDailyVerseWidgetTimeline(nextTrial, settings.widgetStyle);
    },
    [trial.trialStartIso, settings.widgetStyle]
  );

  const purchasePlan = useCallback(
    async (plan: StorePlanItem): Promise<PurchaseResult> => {
      const result = await purchaseStorePlan(plan);
      if (result.status === 'success' && result.isPro) {
        await activatePro(result.plan ?? plan.id);
      } else if (result.status === 'not_configured' && __DEV__) {
        await activatePro(plan.id);
        return { status: 'success', isPro: true, plan: plan.id };
      }
      return result;
    },
    [activatePro]
  );

  const restorePurchases = useCallback(async () => {
    const storeRes = await restoreStorePurchases();
    if (storeRes.usedLiveStore) {
      await saveProEntitlement(storeRes.restored, storeRes.plan);
      const next = computeTrialStatus(trial.trialStartIso, storeRes.restored, storeRes.plan);
      setTrial(next);
      syncDailyVerseWidgetTimeline(next, settings.widgetStyle);
      return storeRes.restored;
    }
    const loaded = await loadTrialAndEntitlement();
    setTrial(loaded);
    syncDailyVerseWidgetTimeline(loaded, settings.widgetStyle);
    return loaded.isPro;
  }, [trial.trialStartIso, settings.widgetStyle]);

  const simulateTrialState = useCallback(
    async (mode: 'day1' | 'day13' | 'expired' | 'pro') => {
      if (mode === 'pro') {
        await saveProEntitlement(true, 'yearly');
        const next = computeTrialStatus(trial.trialStartIso, true, 'yearly');
        setTrial(next);
        syncDailyVerseWidgetTimeline(next, settings.widgetStyle);
        return;
      }
      await saveProEntitlement(false, null);
      const daysAgo = mode === 'day1' ? 0 : mode === 'day13' ? 13 : 15;
      const newStart = await setSimulatedTrialOffsetDays(daysAgo);
      const next = computeTrialStatus(newStart, false, null);
      setTrial(next);
      syncDailyVerseWidgetTimeline(next, settings.widgetStyle);
    },
    [trial.trialStartIso, settings.widgetStyle]
  );

  const palette = useMemo(() => PALETTES[settings.themeMode], [settings.themeMode]);

  const value = useMemo<AppStateContextValue>(
    () => ({
      ready,
      palette,
      settings,
      trial,
      setThemeMode,
      setWidgetStyle,
      setArabicFontSize,
      setMealFontSize,
      toggleTransliteration,
      toggleTajweed,
      setSelectedReciterId,
      recordAyahRead,
      toggleBookmark,
      updateBookmarkNote,
      isBookmarked,
      toggleCompletedJuz,
      createHatimGroup,
      toggleGroupJuz,
      deleteHatimGroup,
      incrementZikir,
      resetActiveZikir,
      setActiveZikirId,
      addCustomZikir,
      toggleHaptics,
      setCity,
      setDailyNotification,
      markSurahDownloaded,
      storePlans,
      isLoadingPlans,
      refreshStorePlans,
      purchasePlan,
      activatePro,
      restorePurchases,
      simulateTrialState,
    }),
    [
      ready,
      palette,
      settings,
      trial,
      setThemeMode,
      setWidgetStyle,
      setArabicFontSize,
      setMealFontSize,
      toggleTransliteration,
      toggleTajweed,
      setSelectedReciterId,
      recordAyahRead,
      toggleBookmark,
      updateBookmarkNote,
      isBookmarked,
      toggleCompletedJuz,
      createHatimGroup,
      toggleGroupJuz,
      deleteHatimGroup,
      incrementZikir,
      resetActiveZikir,
      setActiveZikirId,
      addCustomZikir,
      toggleHaptics,
      setCity,
      setDailyNotification,
      markSurahDownloaded,
      storePlans,
      isLoadingPlans,
      refreshStorePlans,
      purchasePlan,
      activatePro,
      restorePurchases,
      simulateTrialState,
    ]
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}

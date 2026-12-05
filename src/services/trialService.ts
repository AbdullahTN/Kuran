import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export const TRIAL_DURATION_DAYS = 14;
const SECURE_TRIAL_KEY = 'nur_kuran_widget_trial_start_v1';
const ASYNC_PRO_KEY = 'nur_kuran_pro_entitlement_v1';

export type ProPlan = 'monthly' | 'yearly' | 'lifetime' | null;

export interface TrialStatus {
  trialStartIso: string;
  trialEndIso: string;
  daysUsed: number;
  daysRemaining: number;
  isTrialActive: boolean;
  isPro: boolean;
  proPlan: ProPlan;
  isWidgetUnlocked: boolean;
}

async function readSecureItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return AsyncStorage.getItem(key);
  }
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return AsyncStorage.getItem(key);
  }
}

async function writeSecureItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.setItem(key, value);
    return;
  }
  try {
    await SecureStore.setItemAsync(key, value, {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK,
    });
  } catch {
    await AsyncStorage.setItem(key, value);
  }
}

export function computeTrialStatus(
  trialStartIso: string,
  isPro: boolean,
  proPlan: ProPlan,
  now: Date = new Date()
): TrialStatus {
  const startMs = new Date(trialStartIso).getTime();
  const safeStartMs = Number.isNaN(startMs) ? now.getTime() : startMs;
  const durationMs = TRIAL_DURATION_DAYS * 24 * 60 * 60 * 1000;
  const endMs = safeStartMs + durationMs;
  const elapsedMs = Math.max(0, now.getTime() - safeStartMs);
  const daysUsed = Math.floor(elapsedMs / (24 * 60 * 60 * 1000));
  const remainingMs = Math.max(0, endMs - now.getTime());
  const daysRemaining = Math.ceil(remainingMs / (24 * 60 * 60 * 1000));
  const isTrialActive = remainingMs > 0;

  return {
    trialStartIso: new Date(safeStartMs).toISOString(),
    trialEndIso: new Date(endMs).toISOString(),
    daysUsed,
    daysRemaining: Math.min(TRIAL_DURATION_DAYS, daysRemaining),
    isTrialActive,
    isPro,
    proPlan,
    isWidgetUnlocked: isPro || isTrialActive,
  };
}

/**
 * Initializes or loads the tamper-resistant 14-day free widget trial timestamp
 * from iOS Keychain (SecureStore) so reinstalling does not reset the trial.
 */
export async function loadTrialAndEntitlement(): Promise<TrialStatus> {
  let trialStartIso = await readSecureItem(SECURE_TRIAL_KEY);
  if (!trialStartIso) {
    trialStartIso = new Date().toISOString();
    await writeSecureItem(SECURE_TRIAL_KEY, trialStartIso);
  }

  let isPro = false;
  let proPlan: ProPlan = null;
  try {
    const raw = await AsyncStorage.getItem(ASYNC_PRO_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { isPro?: boolean; proPlan?: ProPlan };
      isPro = Boolean(parsed.isPro);
      proPlan = parsed.proPlan ?? null;
    }
  } catch {
    // ignore corrupted cache
  }

  return computeTrialStatus(trialStartIso, isPro, proPlan);
}

export async function saveProEntitlement(isPro: boolean, proPlan: ProPlan): Promise<void> {
  await AsyncStorage.setItem(ASYNC_PRO_KEY, JSON.stringify({ isPro, proPlan }));
}

/**
 * Preview/QA helper to simulate active trial or Day-15 expired trial state.
 */
export async function setSimulatedTrialOffsetDays(daysAgo: number): Promise<string> {
  const simulatedStart = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
  await writeSecureItem(SECURE_TRIAL_KEY, simulatedStart);
  return simulatedStart;
}

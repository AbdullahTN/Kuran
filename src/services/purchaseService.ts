import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import type { CustomerInfo, PurchasesPackage } from 'react-native-purchases';
import type { ProPlan } from '@/services/trialService';

export const REVENUECAT_ENTITLEMENT_ID = 'pro';

export const PRODUCT_IDS = {
  monthly: 'nur_pro_monthly',
  yearly: 'nur_pro_yearly',
  lifetime: 'nur_pro_lifetime',
} as const;

export interface StorePlanItem {
  id: Exclude<ProPlan, null>;
  productId: string;
  title: string;
  priceDisplay: string;
  sub: string;
  badge?: string;
  rcPackage?: PurchasesPackage;
  isLiveStoreProduct: boolean;
}

export const FALLBACK_PLANS: StorePlanItem[] = [
  {
    id: 'yearly',
    productId: PRODUCT_IDS.yearly,
    title: 'Yıllık Nur Pro',
    priceDisplay: '₺399,99 / yıl',
    sub: 'Aylık sadece ₺33,33 • %44 tasarruf',
    badge: 'EN POPÜLER',
    isLiveStoreProduct: false,
  },
  {
    id: 'monthly',
    productId: PRODUCT_IDS.monthly,
    title: 'Aylık Nur Pro',
    priceDisplay: '₺59,99 / ay',
    sub: 'İstediğin zaman iOS Ayarlar’dan iptal et',
    isLiveStoreProduct: false,
  },
  {
    id: 'lifetime',
    productId: PRODUCT_IDS.lifetime,
    title: 'Ömür Boyu Erişim',
    priceDisplay: '₺799,99 tek seferlik',
    sub: 'Bir kez al, tüm güncellemelerle sonsuza dek kullan',
    isLiveStoreProduct: false,
  },
];

let configured = false;

function getApiKey(): string | null {
  if (Platform.OS === 'ios') {
    const key = process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY?.trim();
    return key && key.length > 8 && !key.includes('YOUR_') ? key : null;
  }
  if (Platform.OS === 'android') {
    const key = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY?.trim();
    return key && key.length > 8 && !key.includes('YOUR_') ? key : null;
  }
  return null;
}

function canUseNativePurchases(): boolean {
  if (Platform.OS === 'web') return false;
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) return false;
  return getApiKey() !== null;
}

export function isLivePurchasesConfigured(): boolean {
  return canUseNativePurchases();
}

function getPurchasesModule(): typeof import('react-native-purchases').default | null {
  if (!canUseNativePurchases()) return null;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('react-native-purchases');
    return mod.default ?? mod;
  } catch {
    return null;
  }
}

export function extractEntitlementFromCustomerInfo(info: CustomerInfo): {
  isPro: boolean;
  plan: ProPlan;
} {
  const active = info.entitlements.active[REVENUECAT_ENTITLEMENT_ID];
  if (!active) {
    return { isPro: false, plan: null };
  }
  const prodId = (active.productIdentifier ?? '').toLowerCase();
  if (prodId.includes('lifetime')) return { isPro: true, plan: 'lifetime' };
  if (prodId.includes('year') || prodId.includes('annual')) return { isPro: true, plan: 'yearly' };
  return { isPro: true, plan: 'monthly' };
}

export async function initPurchases(
  onEntitlementChange: (isPro: boolean, plan: ProPlan) => void
): Promise<{ isPro: boolean; plan: ProPlan } | null> {
  const apiKey = getApiKey();
  const Purchases = getPurchasesModule();
  if (!apiKey || !Purchases) return null;

  try {
    if (!configured) {
      Purchases.configure({ apiKey });
      configured = true;
    }

    Purchases.addCustomerInfoUpdateListener((info) => {
      const ent = extractEntitlementFromCustomerInfo(info);
      onEntitlementChange(ent.isPro, ent.plan);
    });

    const info = await Purchases.getCustomerInfo();
    const ent = extractEntitlementFromCustomerInfo(info);
    onEntitlementChange(ent.isPro, ent.plan);
    return ent;
  } catch {
    return null;
  }
}

function matchPlanId(pkg: PurchasesPackage): Exclude<ProPlan, null> | null {
  const pkgType = String(pkg.packageType ?? '').toUpperCase();
  const prodId = pkg.product.identifier.toLowerCase();

  if (pkgType === 'ANNUAL' || prodId.includes('year') || prodId.includes('annual')) {
    return 'yearly';
  }
  if (pkgType === 'MONTHLY' || prodId.includes('month')) {
    return 'monthly';
  }
  if (pkgType === 'LIFETIME' || prodId.includes('lifetime')) {
    return 'lifetime';
  }
  return null;
}

export async function fetchStorePlans(): Promise<StorePlanItem[]> {
  const Purchases = getPurchasesModule();
  if (!Purchases || !configured) return FALLBACK_PLANS;

  try {
    const offerings = await Purchases.getOfferings();
    const packages = offerings.current?.availablePackages ?? [];
    if (packages.length === 0) return FALLBACK_PLANS;

    const byPlan = new Map<Exclude<ProPlan, null>, PurchasesPackage>();
    for (const pkg of packages) {
      const matched = matchPlanId(pkg);
      if (matched) byPlan.set(matched, pkg);
    }

    return FALLBACK_PLANS.map((fallback) => {
      const livePkg = byPlan.get(fallback.id);
      if (!livePkg) return fallback;
      const suffix =
        fallback.id === 'yearly'
          ? ' / yıl'
          : fallback.id === 'monthly'
            ? ' / ay'
            : ' tek seferlik';
      return {
        ...fallback,
        productId: livePkg.product.identifier,
        priceDisplay: `${livePkg.product.priceString}${suffix}`,
        rcPackage: livePkg,
        isLiveStoreProduct: true,
      };
    });
  } catch {
    return FALLBACK_PLANS;
  }
}

export type PurchaseResult =
  | { status: 'success'; isPro: boolean; plan: ProPlan }
  | { status: 'cancelled' }
  | { status: 'not_configured'; message: string }
  | { status: 'error'; message: string };

export async function purchaseStorePlan(plan: StorePlanItem): Promise<PurchaseResult> {
  const Purchases = getPurchasesModule();
  if (!Purchases || !configured) {
    return {
      status: 'not_configured',
      message:
        'App Store ödeme anahtarı (EXPO_PUBLIC_REVENUECAT_IOS_API_KEY) henüz yapılandırılmadı.',
    };
  }

  try {
    let customerInfo: CustomerInfo;
    if (plan.rcPackage) {
      const res = await Purchases.purchasePackage(plan.rcPackage);
      customerInfo = res.customerInfo;
    } else {
      const products = await Purchases.getProducts([plan.productId]);
      if (products.length === 0) {
        return {
          status: 'error',
          message:
            'Ürün App Store Connect’ten henüz alınamadı. Ürünlerin onaylı/hazır olduğunu kontrol edin.',
        };
      }
      const res = await Purchases.purchaseStoreProduct(products[0]);
      customerInfo = res.customerInfo;
    }

    const ent = extractEntitlementFromCustomerInfo(customerInfo);
    return { status: 'success', isPro: ent.isPro, plan: ent.plan ?? plan.id };
  } catch (err: unknown) {
    const e = err as { userCancelled?: boolean; message?: string };
    if (e?.userCancelled) {
      return { status: 'cancelled' };
    }
    return {
      status: 'error',
      message: e?.message || 'Satın alma işlemi tamamlanamadı. Lütfen tekrar deneyin.',
    };
  }
}

export async function restoreStorePurchases(): Promise<{
  restored: boolean;
  plan: ProPlan;
  usedLiveStore: boolean;
}> {
  const Purchases = getPurchasesModule();
  if (!Purchases || !configured) {
    return { restored: false, plan: null, usedLiveStore: false };
  }

  try {
    const info = await Purchases.restorePurchases();
    const ent = extractEntitlementFromCustomerInfo(info);
    return { restored: ent.isPro, plan: ent.plan, usedLiveStore: true };
  } catch {
    return { restored: false, plan: null, usedLiveStore: true };
  }
}

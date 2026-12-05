import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppState } from '@/context/AppStateContext';
import { LEGAL_URLS } from '@/constants/legal';
import type { ProPlan } from '@/services/trialService';

const PRO_BENEFITS = [
  {
    icon: 'grid-outline',
    title: 'Sınırsız Apple Araç Takımları (WidgetKit)',
    desc: '14 günlük deneme sonrasında Ana Ekran, Kilit Ekranı ve StandBy’da Günün Ayeti kesintisiz devam eder.',
  },
  {
    icon: 'cloud-download-outline',
    title: 'Çevrimdışı (Offline) Sure İndirme',
    desc: 'Tüm sureleri cihaza indirip uçakta, yolculukta ve internetsiz ortamlarda dinleyin.',
  },
  {
    icon: 'headset-outline',
    title: 'Tüm Seçkin Hafızlar (6+ Kari)',
    desc: 'Mahir el-Muaykili, El-Husari, El-Minşavi ve daha fazla seçkin tilavet kilidi açılır.',
  },
  {
    icon: 'color-palette-outline',
    title: 'Özel Widget & Paylaşım Kartı Temaları',
    desc: 'Zümrüt, Mushaf Krem ve Gece Altın tasarımlarıyla widget’ınızı kişiselleştirin.',
  },
];

export default function PaywallScreen() {
  const router = useRouter();
  const {
    palette,
    trial,
    storePlans,
    isLoadingPlans,
    refreshStorePlans,
    purchasePlan,
    restorePurchases,
  } = useAppState();
  const [selectedPlanId, setSelectedPlanId] = useState<Exclude<ProPlan, null>>('yearly');
  const [purchasing, setPurchasing] = useState(false);
  const [restoring, setRestoring] = useState(false);

  useEffect(() => {
    refreshStorePlans().catch(() => {});
  }, [refreshStorePlans]);

  const selectedPlan =
    storePlans.find((p) => p.id === selectedPlanId) ?? storePlans[0];

  const handlePurchase = async () => {
    if (!selectedPlan || purchasing) return;
    setPurchasing(true);
    try {
      const result = await purchasePlan(selectedPlan);
      if (result.status === 'cancelled') {
        return;
      }
      if (result.status === 'success' && result.isPro) {
        Alert.alert(
          'Nur Pro Aktif!',
          'Apple Widget’larınız, tüm hafızlar ve çevrimdışı indirme kilidi açıldı. Bereketli okumalar dileriz.',
          [{ text: 'Tamam', onPress: () => router.back() }]
        );
        return;
      }
      if (result.status === 'not_configured' || result.status === 'error') {
        Alert.alert('Satın Alma Tamamlanamadı', result.message);
      }
    } finally {
      setPurchasing(false);
    }
  };

  const handleRestore = async () => {
    if (restoring) return;
    setRestoring(true);
    try {
      const restored = await restorePurchases();
      Alert.alert(
        restored ? 'Satın Alım Geri Yüklendi' : 'Aktif Abonelik Bulunamadı',
        restored
          ? 'Nur Pro üyeliğiniz başarıyla etkinleştirildi.'
          : 'Bu Apple Kimliği ile kayıtlı aktif bir Nur Pro paketi bulunamadı.'
      );
    } finally {
      setRestoring(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.bg }]} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Close row */}
        <View style={styles.topRow}>
          <View style={[styles.badgePill, { backgroundColor: palette.goldSoft }]}>
            <Ionicons name="shield-checkmark" size={14} color={palette.primary} />
            <Text style={[styles.badgeText, { color: palette.primary }]}>%100 REKLAMSIZ</Text>
          </View>
          <Pressable onPress={() => router.back()} hitSlop={10}>
            <Ionicons name="close-circle" size={28} color={palette.textMuted} />
          </Pressable>
        </View>

        {/* Hero */}
        <LinearGradient colors={palette.heroGradient} style={styles.hero}>
          <Ionicons name="diamond" size={32} color="#E4BE6B" />
          <Text style={styles.heroTitle}>Nur Kur’an Pro</Text>
          <Text style={styles.heroSub}>
            {trial.isPro
              ? 'Nur Pro üyeliğiniz aktif. Desteğiniz için teşekkür ederiz.'
              : trial.isTrialActive
                ? `14 günlük ücretsiz Apple Widget denemenizde ${trial.daysRemaining} gün kaldı. Kesintisiz devam etmek için Pro’ya geçin.`
                : '14 günlük ücretsiz Apple Widget denemeniz sona erdi. Ana ekran ve kilit ekranında Günün Ayeti’ni yeniden açın.'}
          </Text>
        </LinearGradient>

        {/* Benefits */}
        <View style={styles.benefitsBox}>
          {PRO_BENEFITS.map((item) => (
            <View
              key={item.title}
              style={[
                styles.benefitRow,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <View style={[styles.benefitIcon, { backgroundColor: palette.goldSoft }]}>
                <Ionicons
                  name={item.icon as keyof typeof Ionicons.glyphMap}
                  size={20}
                  color={palette.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.benefitTitle, { color: palette.text }]}>{item.title}</Text>
                <Text style={[styles.benefitDesc, { color: palette.textSecondary }]}>
                  {item.desc}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Plans (Live localized Apple StoreKit prices) */}
        <View style={styles.plansBox}>
          {isLoadingPlans ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={palette.primary} />
              <Text style={[styles.loadingText, { color: palette.textSecondary }]}>
                App Store fiyatları yükleniyor...
              </Text>
            </View>
          ) : null}

          {storePlans.map((plan) => {
            const active = selectedPlanId === plan.id;
            return (
              <Pressable
                key={plan.id}
                onPress={() => setSelectedPlanId(plan.id)}
                style={[
                  styles.planCard,
                  {
                    backgroundColor: active ? palette.goldSoft : palette.surface,
                    borderColor: active ? palette.gold : palette.border,
                    borderWidth: active ? 2 : 1,
                  },
                ]}
              >
                <View style={styles.planTop}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={[styles.planTitle, { color: palette.text }]}>{plan.title}</Text>
                      {plan.badge ? (
                        <View style={[styles.popBadge, { backgroundColor: palette.primary }]}>
                          <Text style={styles.popBadgeText}>{plan.badge}</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={[styles.planSub, { color: palette.textSecondary }]}>
                      {plan.sub}
                    </Text>
                  </View>
                  <Text style={[styles.planPrice, { color: palette.primary }]}>
                    {plan.priceDisplay}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* CTA */}
        <Pressable
          onPress={handlePurchase}
          disabled={purchasing}
          style={[
            styles.ctaBtn,
            { backgroundColor: palette.primary, opacity: purchasing ? 0.7 : 1 },
          ]}
        >
          {purchasing ? (
            <ActivityIndicator color={palette.onPrimary} />
          ) : (
            <Text style={[styles.ctaText, { color: palette.onPrimary }]}>
              {trial.isPro ? 'Planı Güncelle' : 'Nur Pro’yu Başlat'}
            </Text>
          )}
        </Pressable>

        {/* Restore + Legal Links (Required by Apple App Review Guideline 3.1.2) */}
        <Pressable onPress={handleRestore} disabled={restoring} style={styles.restoreBtn}>
          <Text style={[styles.restoreText, { color: palette.textSecondary }]}>
            {restoring ? 'Kontrol ediliyor...' : 'Satın Alımları Geri Yükle'}
          </Text>
        </Pressable>

        <View style={styles.legalLinksRow}>
          <Pressable onPress={() => Linking.openURL(LEGAL_URLS.privacyPolicy)} hitSlop={8}>
            <Text style={[styles.legalLink, { color: palette.primary }]}>Gizlilik Politikası</Text>
          </Pressable>
          <Text style={{ color: palette.textMuted }}>•</Text>
          <Pressable onPress={() => Linking.openURL(LEGAL_URLS.termsOfUse)} hitSlop={8}>
            <Text style={[styles.legalLink, { color: palette.primary }]}>
              Kullanım Koşulları (EULA)
            </Text>
          </Pressable>
        </View>

        <Text style={[styles.legal, { color: palette.textMuted }]}>
          Kur’an-ı Kerim okuma, Diyanet meali, namaz vakitleri, kıble ve zikirmatik her zaman
          ücretsiz ve reklamsızdır. Ödeme Apple Kimliği hesabınızdan tahsil edilir; abonelikler
          dönem bitiminden en az 24 saat önce iOS Ayarlar → Abonelikler üzerinden iptal edilmedikçe
          otomatik yenilenir.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 40, gap: 16 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
  },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.7 },
  hero: {
    borderRadius: 24,
    padding: 22,
    alignItems: 'center',
    gap: 8,
  },
  heroTitle: { color: '#FAF6EE', fontSize: 26, fontWeight: '800' },
  heroSub: {
    color: '#D2E3DC',
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
  },
  benefitsBox: { gap: 10 },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 16,
    borderWidth: 1,
  },
  benefitIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  benefitTitle: { fontSize: 14, fontWeight: '700' },
  benefitDesc: { fontSize: 12, lineHeight: 17, marginTop: 2 },
  plansBox: { gap: 10 },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  loadingText: { fontSize: 12, fontWeight: '600' },
  planCard: {
    borderRadius: 18,
    padding: 15,
  },
  planTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  planTitle: { fontSize: 15, fontWeight: '800' },
  planSub: { fontSize: 12, marginTop: 3 },
  planPrice: { fontSize: 15, fontWeight: '800' },
  popBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  popBadgeText: { color: '#E4BE6B', fontSize: 9.5, fontWeight: '800' },
  ctaBtn: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  ctaText: { fontSize: 16, fontWeight: '800' },
  restoreBtn: { alignItems: 'center', paddingVertical: 4 },
  restoreText: { fontSize: 13, fontWeight: '700', textDecorationLine: 'underline' },
  legalLinksRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  legalLink: { fontSize: 12, fontWeight: '700', textDecorationLine: 'underline' },
  legal: { fontSize: 11, lineHeight: 16, textAlign: 'center' },
});

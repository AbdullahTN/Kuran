import React from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppState } from '@/context/AppStateContext';
import { LEGAL_URLS } from '@/constants/legal';
import { RECITERS } from '@/data/reciters';
import {
  cancelDailyNotifications,
  scheduleDailyVerseNotification,
} from '@/services/notificationService';
import type { ThemeMode } from '@/theme/colors';

export default function SettingsScreen() {
  const router = useRouter();
  const {
    palette,
    settings,
    trial,
    setThemeMode,
    setSelectedReciterId,
    setDailyNotification,
    simulateTrialState,
  } = useAppState();

  const handleToggleNotification = async (next: boolean) => {
    if (next) {
      const ok = await scheduleDailyVerseNotification(
        settings.notificationHour,
        settings.notificationMinute
      );
      if (!ok) {
        Alert.alert(
          'Bildirim Hatırlatması',
          'Günlük bildirimler iOS / Android cihazlarda bildirim izni verildikten sonra aktif olur.'
        );
      }
      setDailyNotification(true);
    } else {
      await cancelDailyNotifications();
      setDailyNotification(false);
    }
  };

  const handleNotificationTime = async (hour: number, minute: number) => {
    setDailyNotification(true, hour, minute);
    await scheduleDailyVerseNotification(hour, minute);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View>
          <Text style={[styles.kicker, { color: palette.gold }]}>TERCİHLER</Text>
          <Text style={[styles.title, { color: palette.text }]}>Ayarlar</Text>
        </View>

        {/* Pro / Trial Banner */}
        <Pressable onPress={() => router.push('/paywall')}>
          <LinearGradient colors={palette.heroGradient} style={styles.proCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.proKicker}>
                {trial.isPro ? 'NUR PRO ÜYELİĞİ AKTİF' : 'NUR KUR’AN PRO'}
              </Text>
              <Text style={styles.proTitle}>
                {trial.isPro
                  ? 'Tüm özellikler ve widget’lar açık'
                  : trial.isTrialActive
                    ? `Ücretsiz Widget Denemesi: ${trial.daysRemaining} gün kaldı`
                    : '14 günlük widget denemesi sona erdi'}
              </Text>
              <Text style={styles.proSub}>
                {trial.isPro
                  ? 'Sınırsız Apple Widget, 6 Hafız ve Çevrimdışı İndirme'
                  : '14 gün sonrası kesintisiz widget, tüm hafızlar & çevrimdışı indirme →'}
              </Text>
            </View>
            <Ionicons name="diamond" size={28} color="#E4BE6B" />
          </LinearGradient>
        </Pressable>

        {/* Widget Studio link */}
        <Pressable
          onPress={() => router.push('/widget-studio')}
          style={[styles.linkRow, { backgroundColor: palette.surface, borderColor: palette.border }]}
        >
          <View style={[styles.linkIcon, { backgroundColor: palette.goldSoft }]}>
            <Ionicons name="grid-outline" size={20} color={palette.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.rowTitle, { color: palette.text }]}>Apple Widget Stüdyosu</Text>
            <Text style={[styles.rowSub, { color: palette.textSecondary }]}>
              Ana ekran, Kilit ekranı ve StandBy Günün Ayeti önizleme &amp; kurulum
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={palette.textMuted} />
        </Pressable>

        {/* Secondary Worship Tools Launcher */}
        <View style={[styles.sectionCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[styles.cardTitle, { color: palette.text }]}>Yardımcı İbadet Araçları</Text>
          <View style={styles.chipRow}>
            <Pressable
              onPress={() => router.push('/(tabs)/ibadet')}
              style={[styles.chip, { backgroundColor: palette.bg, borderColor: palette.border }]}
            >
              <Text style={{ color: palette.text, fontSize: 12, fontWeight: '700' }}>
                Namaz &amp; Kıble
              </Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/(tabs)/zikir')}
              style={[styles.chip, { backgroundColor: palette.bg, borderColor: palette.border }]}
            >
              <Text style={{ color: palette.text, fontSize: 12, fontWeight: '700' }}>
                Zikirmatik
              </Text>
            </Pressable>
          </View>
          <View style={styles.chipRow}>
            <Pressable
              onPress={() => router.push('/hatim')}
              style={[styles.chip, { backgroundColor: palette.bg, borderColor: palette.border }]}
            >
              <Text style={{ color: palette.text, fontSize: 12, fontWeight: '700' }}>
                Ortak Hatim
              </Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/esma')}
              style={[styles.chip, { backgroundColor: palette.bg, borderColor: palette.border }]}
            >
              <Text style={{ color: palette.text, fontSize: 12, fontWeight: '700' }}>
                99 Esmaül Hüsna
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Theme Picker */}
        <View style={[styles.sectionCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[styles.cardTitle, { color: palette.text }]}>Uygulama Teması</Text>
          <View style={styles.chipRow}>
            {(
              [
                { key: 'cream', label: 'Krem & Zümrüt' },
                { key: 'sepia', label: 'Sepya Mushaf' },
                { key: 'dark', label: 'Gece Zümrüt' },
              ] as Array<{ key: ThemeMode; label: string }>
            ).map((t) => {
              const active = settings.themeMode === t.key;
              return (
                <Pressable
                  key={t.key}
                  onPress={() => setThemeMode(t.key)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? palette.primary : palette.bg,
                      borderColor: active ? palette.primary : palette.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? palette.onPrimary : palette.text,
                      fontSize: 12,
                      fontWeight: '700',
                    }}
                  >
                    {t.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Daily Verse Notification */}
        <View style={[styles.sectionCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: palette.text }]}>
                Günlük Ayet Bildirimi
              </Text>
              <Text style={[styles.rowSub, { color: palette.textSecondary }]}>
                Her gün seçtiğin saatte günün ayetini hatırlat
              </Text>
            </View>
            <Switch
              value={settings.dailyNotificationEnabled}
              onValueChange={handleToggleNotification}
              trackColor={{ false: palette.border, true: palette.primary }}
            />
          </View>

          {settings.dailyNotificationEnabled ? (
            <View style={styles.chipRow}>
              {[
                { h: 7, m: 30, label: '07:30' },
                { h: 8, m: 30, label: '08:30' },
                { h: 12, m: 30, label: '12:30' },
                { h: 21, m: 0, label: '21:00' },
              ].map((slot) => {
                const active =
                  settings.notificationHour === slot.h && settings.notificationMinute === slot.m;
                return (
                  <Pressable
                    key={slot.label}
                    onPress={() => handleNotificationTime(slot.h, slot.m)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? palette.goldSoft : palette.bg,
                        borderColor: active ? palette.gold : palette.border,
                      },
                    ]}
                  >
                    <Text style={{ color: palette.primary, fontSize: 12, fontWeight: '700' }}>
                      {slot.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </View>

        {/* Default Reciter */}
        <View style={[styles.sectionCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[styles.cardTitle, { color: palette.text }]}>Varsayılan Hafız</Text>
          <View style={{ gap: 8 }}>
            {RECITERS.map((r) => {
              const locked = r.isPro && !trial.isPro;
              const selected = settings.selectedReciterId === r.id;
              return (
                <Pressable
                  key={r.id}
                  onPress={() => {
                    if (locked) {
                      router.push('/paywall');
                      return;
                    }
                    setSelectedReciterId(r.id);
                  }}
                  style={[
                    styles.reciterRow,
                    {
                      backgroundColor: selected ? palette.goldSoft : palette.bg,
                      borderColor: selected ? palette.gold : palette.border,
                    },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: palette.text, fontWeight: '700', fontSize: 14 }}>
                      {r.name}
                    </Text>
                    <Text style={{ color: palette.textSecondary, fontSize: 11.5 }}>
                      {r.subtitle}
                    </Text>
                  </View>
                  {locked ? (
                    <Text style={[styles.proTag, { backgroundColor: palette.primary }]}>PRO</Text>
                  ) : selected ? (
                    <Ionicons name="checkmark-circle" size={20} color={palette.primary} />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Legal & Support Links */}
        <View style={[styles.sectionCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <Text style={[styles.cardTitle, { color: palette.text }]}>Yasal &amp; Destek</Text>
          <View style={{ gap: 10 }}>
            <Pressable
              onPress={() => Linking.openURL(LEGAL_URLS.privacyPolicy)}
              style={styles.rowBetween}
            >
              <Text style={{ color: palette.text, fontSize: 14, fontWeight: '600' }}>
                Gizlilik Politikası
              </Text>
              <Ionicons name="open-outline" size={17} color={palette.textMuted} />
            </Pressable>
            <Pressable
              onPress={() => Linking.openURL(LEGAL_URLS.termsOfUse)}
              style={styles.rowBetween}
            >
              <Text style={{ color: palette.text, fontSize: 14, fontWeight: '600' }}>
                Kullanım Koşulları (EULA)
              </Text>
              <Ionicons name="open-outline" size={17} color={palette.textMuted} />
            </Pressable>
            <Pressable
              onPress={() => Linking.openURL(LEGAL_URLS.support)}
              style={styles.rowBetween}
            >
              <Text style={{ color: palette.text, fontSize: 14, fontWeight: '600' }}>
                Destek &amp; İletişim
              </Text>
              <Ionicons name="open-outline" size={17} color={palette.textMuted} />
            </Pressable>
          </View>
        </View>

        {/* 14-day Trial Simulator (dev builds only — hidden in App Store release) */}
        {__DEV__ ? (
          <View style={[styles.sectionCard, { backgroundColor: palette.surfaceSoft, borderColor: palette.border }]}>
            <Text style={[styles.kicker, { color: palette.gold }]}>GELİŞTİRİCİ TEST PANELİ</Text>
            <Text style={[styles.rowSub, { color: palette.textSecondary }]}>
              14 günlük ücretsiz widget akışını anında test edin:
            </Text>
            <View style={styles.chipRow}>
              <Pressable
                onPress={() => simulateTrialState('day1')}
                style={[styles.chip, { backgroundColor: palette.surface, borderColor: palette.border }]}
              >
                <Text style={{ color: palette.text, fontSize: 11.5, fontWeight: '700' }}>1. Gün</Text>
              </Pressable>
              <Pressable
                onPress={() => simulateTrialState('expired')}
                style={[styles.chip, { backgroundColor: palette.surface, borderColor: palette.danger }]}
              >
                <Text style={{ color: palette.danger, fontSize: 11.5, fontWeight: '700' }}>
                  15. Gün (Kilit)
                </Text>
              </Pressable>
              <Pressable
                onPress={() => simulateTrialState('pro')}
                style={[styles.chip, { backgroundColor: palette.primary, borderColor: palette.primary }]}
              >
                <Text style={{ color: palette.onPrimary, fontSize: 11.5, fontWeight: '700' }}>
                  Pro Aktif
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}

        <Text style={[styles.footerNote, { color: palette.textMuted }]}>
          Nur Kur’an v1.0.0 • Sıfır Reklam • Gizlilik Öncelikli İbadet Deneyimi
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18, paddingBottom: 120, gap: 14 },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { fontSize: 26, fontWeight: '800', marginTop: 2 },
  proCard: {
    borderRadius: 22,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  proKicker: { color: '#E4BE6B', fontSize: 10.5, fontWeight: '800', letterSpacing: 1 },
  proTitle: { color: '#FAF6EE', fontSize: 17, fontWeight: '800', marginTop: 3 },
  proSub: { color: '#C8DDD5', fontSize: 12, marginTop: 3, lineHeight: 17 },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  linkIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { fontSize: 15, fontWeight: '700' },
  rowSub: { fontSize: 12, marginTop: 2 },
  sectionCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 12,
  },
  cardTitle: { fontSize: 15.5, fontWeight: '800' },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  reciterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
  },
  proTag: {
    color: '#E4BE6B',
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  footerNote: { fontSize: 11.5, textAlign: 'center', marginTop: 6 },
});

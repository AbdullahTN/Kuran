import React, { useEffect, useMemo, useState } from 'react';
import {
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
import { useAudioPlayerContext } from '@/context/AudioPlayerContext';
import { getDailyVerseForDate } from '@/data/dailyVerses';
import { getAyah, getSurahMeta } from '@/data/quran';
import { getDailyEsma } from '@/data/esmaulHusna';
import { MOODS } from '@/data/moods';
import { calculatePrayerSummary } from '@/services/prayerService';
import { AyahShareModal } from '@/components/AyahShareModal';

export default function HomeScreen() {
  const router = useRouter();
  const { palette, settings, trial } = useAppState();
  const { playAyah, currentSurahId, currentAyahNumber, isPlaying, togglePlayPause } =
    useAudioPlayerContext();

  const [now, setNow] = useState(() => new Date());
  const [shareOpen, setShareOpen] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const dailyRef = useMemo(() => getDailyVerseForDate(now), [now.toDateString()]);
  const dailySurah = useMemo(() => getSurahMeta(dailyRef.surahId), [dailyRef.surahId]);
  const dailyAyah = useMemo(
    () => getAyah(dailyRef.surahId, dailyRef.ayahNumber),
    [dailyRef.surahId, dailyRef.ayahNumber]
  );
  const dailyEsma = useMemo(() => getDailyEsma(now), [now.toDateString()]);
  const prayerSummary = useMemo(
    () => calculatePrayerSummary(settings.city, now),
    [settings.city, now]
  );

  const lastSurah = getSurahMeta(settings.lastRead.surahId);
  const isPlayingDaily =
    currentSurahId === dailyRef.surahId && currentAyahNumber === dailyRef.ayahNumber && isPlaying;

  const greeting =
    now.getHours() < 12 ? 'Hayırlı Sabahlar' : now.getHours() < 18 ? 'Hayırlı Günler' : 'Hayırlı Akşamlar';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.bg }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Bar */}
        <View style={styles.topBar}>
          <View>
            <Text style={[styles.kicker, { color: palette.gold }]}>NUR KUR’AN</Text>
            <Text style={[styles.greeting, { color: palette.text }]}>{greeting}</Text>
          </View>

          <Pressable
            onPress={() => router.push('/paywall')}
            style={[
              styles.statusPill,
              {
                backgroundColor: trial.isPro
                  ? palette.primary
                  : trial.isTrialActive
                    ? palette.goldSoft
                    : palette.danger,
                borderColor: trial.isPro ? palette.gold : palette.gold,
              },
            ]}
          >
            <Ionicons
              name={trial.isPro ? 'diamond' : trial.isTrialActive ? 'time-outline' : 'lock-closed'}
              size={14}
              color={trial.isPro ? '#E3BE6C' : trial.isTrialActive ? palette.primary : '#FFF'}
            />
            <Text
              style={[
                styles.statusPillText,
                {
                  color: trial.isPro
                    ? '#FAF6EE'
                    : trial.isTrialActive
                      ? palette.primary
                      : '#FFF',
                },
              ]}
            >
              {trial.isPro
                ? 'Nur Pro'
                : trial.isTrialActive
                  ? `Widget: ${trial.daysRemaining}g`
                  : 'Pro’yu Aç'}
            </Text>
          </Pressable>
        </View>

        {/* 14-day Widget Trial Alert Strip */}
        {!trial.isPro ? (
          <Pressable
            onPress={() => router.push(trial.isTrialActive ? '/widget-studio' : '/paywall')}
            style={[
              styles.trialBanner,
              {
                backgroundColor: trial.isTrialActive ? palette.surface : palette.goldSoft,
                borderColor: trial.isTrialActive ? palette.border : palette.gold,
              },
            ]}
          >
            <Ionicons
              name={trial.isTrialActive ? 'apps-outline' : 'lock-open-outline'}
              size={18}
              color={palette.primary}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.trialTitle, { color: palette.text }]}>
                {trial.isTrialActive
                  ? `Apple Widget Denemesi: ${trial.daysRemaining} gün kaldı`
                  : '14 günlük ücretsiz Apple Widget süreniz doldu'}
              </Text>
              <Text style={[styles.trialSub, { color: palette.textSecondary }]}>
                {trial.isTrialActive
                  ? 'Ana ekran & Kilit ekranında Günün Ayeti’ni özelleştir →'
                  : 'Ana ekran ve kilit ekranı widget’ına devam etmek için Nur Pro’ya geç →'}
              </Text>
            </View>
          </Pressable>
        ) : null}

        {/* Hero Günün Ayeti Card */}
        <LinearGradient colors={palette.heroGradient} style={styles.heroCard}>
          <View style={styles.rowBetween}>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>GÜNÜN AYETİ • {dailyRef.tag.toUpperCase()}</Text>
            </View>
            <Text style={styles.heroRef}>
              {dailySurah.nameTr} {dailyRef.ayahNumber}
            </Text>
          </View>

          <Text style={styles.heroArabic}>{dailyAyah?.ar}</Text>
          <Text style={styles.heroMeal}>“{dailyAyah?.tr}”</Text>
          <Text style={styles.heroReflection}>{dailyRef.reflection}</Text>

          {dailyRef.nuzulHint ? (
            <View style={styles.nuzulBox}>
              <Ionicons name="information-circle-outline" size={14} color="#E3BE6C" />
              <Text style={styles.nuzulText}>{dailyRef.nuzulHint}</Text>
            </View>
          ) : null}

          <View style={styles.heroActions}>
            <Pressable
              onPress={() => {
                if (isPlayingDaily) {
                  togglePlayPause();
                } else {
                  playAyah(dailyRef.surahId, dailyRef.ayahNumber, false);
                }
              }}
              style={styles.heroPrimaryBtn}
            >
              <Ionicons name={isPlayingDaily ? 'pause' : 'play'} size={16} color="#0A2D22" />
              <Text style={styles.heroPrimaryText}>{isPlayingDaily ? 'Duraklat' : 'Dinle'}</Text>
            </Pressable>

            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/surah/[id]',
                  params: { id: String(dailyRef.surahId), ayah: String(dailyRef.ayahNumber) },
                })
              }
              style={styles.heroSecondaryBtn}
            >
              <Ionicons name="book-outline" size={16} color="#FAF6EE" />
              <Text style={styles.heroSecondaryText}>Surede Oku</Text>
            </Pressable>

            <Pressable onPress={() => setShareOpen(true)} style={styles.heroIconBtn}>
              <Ionicons name="share-outline" size={18} color="#E3BE6C" />
            </Pressable>
          </View>
        </LinearGradient>

        {/* Next Prayer Live Strip */}
        <Pressable
          onPress={() => router.push('/(tabs)/ibadet')}
          style={[
            styles.prayerStrip,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={[styles.prayerIconWrap, { backgroundColor: palette.goldSoft }]}>
            <Ionicons name="time-outline" size={20} color={palette.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.prayerCity, { color: palette.textSecondary }]}>
              {settings.city.name} • Sıradaki Vakit: {prayerSummary.nextPrayer.label} ({prayerSummary.nextPrayer.formatted})
            </Text>
            <Text style={[styles.prayerCountdown, { color: palette.primary }]}>
              {prayerSummary.countdownText}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={palette.textMuted} />
        </Pressable>

        {/* Quick Feature Grid — Signature Hıfz, Tefekkür, Widget & Reading */}
        <View style={styles.gridRow}>
          <Pressable
            onPress={() => router.push('/(tabs)/hifz')}
            style={[
              styles.quickCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Ionicons name="school-outline" size={20} color={palette.primary} />
            <Text style={[styles.quickTitle, { color: palette.text }]}>Hıfz Koçu</Text>
            <Text style={[styles.quickSub, { color: palette.textSecondary }]} numberOfLines={1}>
              {Object.keys(settings.hifzProgress).length > 0
                ? `${Object.keys(settings.hifzProgress).length} ayet çalışıldı`
                : 'Kelime gizleme & test'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/(tabs)/gunluk')}
            style={[
              styles.quickCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Ionicons name="journal-outline" size={20} color={palette.gold} />
            <Text style={[styles.quickTitle, { color: palette.text }]}>Tefekkür Günlüğü</Text>
            <Text style={[styles.quickSub, { color: palette.textSecondary }]} numberOfLines={1}>
              {settings.journalEntries.length} not • {Object.keys(settings.ayahHighlights).length} işaret
            </Text>
          </Pressable>
        </View>

        <View style={styles.gridRow}>
          <Pressable
            onPress={() =>
              router.push({
                pathname: '/surah/[id]',
                params: {
                  id: String(settings.lastRead.surahId),
                  ayah: String(settings.lastRead.ayahNumber),
                },
              })
            }
            style={[
              styles.quickCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Ionicons name="bookmark-outline" size={20} color={palette.primary} />
            <Text style={[styles.quickTitle, { color: palette.text }]}>Devam Et</Text>
            <Text style={[styles.quickSub, { color: palette.textSecondary }]} numberOfLines={1}>
              {lastSurah.nameTr}, {settings.lastRead.ayahNumber}. Ayet
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/widget-studio')}
            style={[
              styles.quickCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Ionicons name="grid-outline" size={20} color={palette.gold} />
            <Text style={[styles.quickTitle, { color: palette.text }]}>Apple Widget</Text>
            <Text style={[styles.quickSub, { color: palette.textSecondary }]} numberOfLines={1}>
              Ana &amp; Kilit Ekranı
            </Text>
          </Pressable>
        </View>

        {/* Mood Selector Carousel */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: palette.text }]}>
            Ruh Haline Göre Ayet & Dua
          </Text>
          <Text style={[styles.sectionHint, { color: palette.textMuted }]}>Nasıl hissediyorsun?</Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.moodRow}
        >
          {MOODS.map((m) => (
            <Pressable
              key={m.id}
              onPress={() => router.push({ pathname: '/mood/[id]', params: { id: m.id } })}
              style={[
                styles.moodCard,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <View style={[styles.moodIconBox, { backgroundColor: m.accentColor }]}>
                <Ionicons
                  name={m.icon as keyof typeof Ionicons.glyphMap}
                  size={18}
                  color="#FAF6EE"
                />
              </View>
              <Text style={[styles.moodTitle, { color: palette.text }]}>{m.title}</Text>
              <Text style={[styles.moodSub, { color: palette.textSecondary }]} numberOfLines={2}>
                {m.subtitle}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Daily Esma Card */}
        <Pressable
          onPress={() => router.push('/esma')}
          style={[
            styles.esmaCard,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <Text style={[styles.kicker, { color: palette.gold }]}>GÜNÜN ESMASI</Text>
            <Text style={[styles.esmaNum, { color: palette.textMuted }]}>{dailyEsma.id} / 99</Text>
          </View>
          <View style={styles.esmaBody}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.esmaName, { color: palette.primary }]}>{dailyEsma.name}</Text>
              <Text style={[styles.esmaMeaning, { color: palette.textSecondary }]}>
                {dailyEsma.meaning}
              </Text>
            </View>
            <Text style={[styles.esmaAr, { color: palette.gold }]}>{dailyEsma.arabic}</Text>
          </View>
        </Pressable>
      </ScrollView>

      {dailyAyah ? (
        <AyahShareModal
          visible={shareOpen}
          onClose={() => setShareOpen(false)}
          surahName={dailySurah.nameTr}
          ayahNumber={dailyRef.ayahNumber}
          arabic={dailyAyah.ar}
          turkish={dailyAyah.tr}
          reflection={dailyRef.reflection}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18, paddingBottom: 120, gap: 14 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  greeting: { fontSize: 25, fontWeight: '800', marginTop: 2 },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1,
  },
  statusPillText: { fontSize: 12, fontWeight: '800' },
  trialBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
    borderRadius: 16,
    borderWidth: 1,
  },
  trialTitle: { fontSize: 13, fontWeight: '700' },
  trialSub: { fontSize: 11.5, marginTop: 2 },
  heroCard: {
    borderRadius: 26,
    padding: 20,
    gap: 12,
    shadowColor: '#0A3528',
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroBadge: {
    backgroundColor: 'rgba(227,190,108,0.18)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  heroBadgeText: { color: '#E4BE6B', fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  heroRef: { color: '#E4BE6B', fontSize: 12, fontWeight: '700' },
  heroArabic: {
    color: '#FAF6EE',
    fontSize: 26,
    lineHeight: 46,
    textAlign: 'right',
    fontWeight: '600',
    marginTop: 4,
  },
  heroMeal: {
    color: '#F3EFE6',
    fontSize: 15.5,
    lineHeight: 24,
    fontWeight: '500',
  },
  heroReflection: {
    color: '#C7DDD4',
    fontSize: 13,
    lineHeight: 19,
  },
  nuzulBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.18)',
    padding: 10,
    borderRadius: 12,
  },
  nuzulText: { flex: 1, color: '#DAE9E3', fontSize: 12, lineHeight: 17 },
  heroActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  heroPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E4BE6B',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 99,
  },
  heroPrimaryText: { color: '#0A2D22', fontSize: 13, fontWeight: '800' },
  heroSecondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(250,246,238,0.3)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 99,
  },
  heroSecondaryText: { color: '#FAF6EE', fontSize: 13, fontWeight: '700' },
  heroIconBtn: {
    marginLeft: 'auto',
    width: 38,
    height: 38,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  prayerStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 1,
  },
  prayerIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  prayerCity: { fontSize: 12, fontWeight: '600' },
  prayerCountdown: { fontSize: 22, fontWeight: '800', letterSpacing: 0.5, marginTop: 2 },
  gridRow: { flexDirection: 'row', gap: 10 },
  quickCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    gap: 4,
  },
  quickTitle: { fontSize: 14.5, fontWeight: '700', marginTop: 4 },
  quickSub: { fontSize: 12 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionTitle: { fontSize: 17, fontWeight: '800' },
  sectionHint: { fontSize: 12 },
  moodRow: { gap: 10, paddingRight: 8 },
  moodCard: {
    width: 152,
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  moodIconBox: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  moodTitle: { fontSize: 13.5, fontWeight: '700' },
  moodSub: { fontSize: 11.5, lineHeight: 16 },
  esmaCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  esmaNum: { fontSize: 12, fontWeight: '700' },
  esmaBody: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  esmaName: { fontSize: 19, fontWeight: '800' },
  esmaMeaning: { fontSize: 13, lineHeight: 19, marginTop: 4 },
  esmaAr: { fontSize: 30, fontWeight: '700' },
});

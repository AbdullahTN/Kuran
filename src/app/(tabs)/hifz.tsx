import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppState } from '@/context/AppStateContext';
import { HIFZ_DECKS } from '@/data/hifzDecks';
import { getSurahMeta } from '@/data/quran';

export default function HifzCoachScreen() {
  const router = useRouter();
  const { palette, settings } = useAppState();

  const stats = useMemo(() => {
    const entries = Object.values(settings.hifzProgress);
    const nowMs = Date.now();
    const due = entries.filter((e) => new Date(e.nextReviewIso).getTime() <= nowMs);
    const mastered = entries.filter((e) => e.masteryLevel >= 4);
    const totalAttempts = entries.reduce((sum, e) => sum + e.attempts, 0);
    return {
      trackedCount: entries.length,
      dueCount: due.length,
      masteredCount: mastered.length,
      totalAttempts,
      entries: entries.sort((a, b) => a.masteryLevel - b.masteryLevel),
    };
  }, [settings.hifzProgress]);

  const startDeck = (deckId: string) => {
    router.push({ pathname: '/hifz-drill', params: { deckId } });
  };

  const startCustomAyah = (surahId: number, ayahNumber: number) => {
    router.push({
      pathname: '/hifz-drill',
      params: { surahId: String(surahId), ayah: String(ayahNumber) },
    });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.kicker, { color: palette.gold }]}>ARALIKLI TEKRAR • SM-2</Text>
            <Text style={[styles.title, { color: palette.text }]}>Hıfz Koçu</Text>
          </View>
          <View style={[styles.streakPill, { backgroundColor: palette.goldSoft, borderColor: palette.gold }]}>
            <Ionicons name="trophy-outline" size={14} color={palette.primary} />
            <Text style={[styles.streakText, { color: palette.primary }]}>
              {stats.masteredCount} Ezber
            </Text>
          </View>
        </View>

        {/* Mastery Hero */}
        <LinearGradient colors={palette.heroGradient} style={styles.heroCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.heroKicker}>AKILLI EZBER ASİSTANI</Text>
            <View style={styles.dueBadge}>
              <Text style={styles.dueBadgeText}>
                {stats.dueCount > 0 ? `${stats.dueCount} tekrar bekliyor` : 'Bugün hazır'}
              </Text>
            </View>
          </View>

          <Text style={styles.heroTitle}>
            Aşamalı Kelime Gizleme &amp; Boşluk Doldurma
          </Text>
          <Text style={styles.heroSub}>
            Ayetleri %30 → %60 → %100 gizleyerek veya eksik kelime testiyle ezberle; sistem tekrar gününü otomatik planlasın.
          </Text>

          <View style={styles.metricsRow}>
            <View style={styles.metricBox}>
              <Text style={styles.metricVal}>{stats.trackedCount}</Text>
              <Text style={styles.metricLbl}>Çalışılan Ayet</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricVal}>{stats.masteredCount}</Text>
              <Text style={styles.metricLbl}>Ustalaşılan</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricVal}>{stats.totalAttempts}</Text>
              <Text style={styles.metricLbl}>Tekrar Sayısı</Text>
            </View>
          </View>

          <Pressable
            onPress={() =>
              stats.dueCount > 0
                ? router.push({ pathname: '/hifz-drill', params: { mode: 'due' } })
                : startDeck('fatiha')
            }
            style={styles.heroCta}
          >
            <Ionicons name="play" size={16} color="#0A2D22" />
            <Text style={styles.heroCtaText}>
              {stats.dueCount > 0
                ? `Bekleyen ${stats.dueCount} Ayeti Tekrar Et`
                : 'Hızlı Ezber Seansına Başla'}
            </Text>
          </Pressable>
        </LinearGradient>

        {/* Curated Memorization Decks */}
        <Text style={[styles.sectionTitle, { color: palette.text }]}>Hazır Hıfz Programları</Text>
        <View style={styles.deckList}>
          {HIFZ_DECKS.map((deck) => {
            const masteredInDeck = deck.ayahs.filter((ref) => {
              const p = settings.hifzProgress[`${ref.surahId}:${ref.ayahNumber}`];
              return p && p.masteryLevel >= 4;
            }).length;
            const pct = Math.round((masteredInDeck / deck.ayahs.length) * 100);

            return (
              <Pressable
                key={deck.id}
                onPress={() => startDeck(deck.id)}
                style={[
                  styles.deckCard,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <View style={styles.deckTop}>
                  <View style={[styles.deckIcon, { backgroundColor: deck.accentColor }]}>
                    <Ionicons
                      name={deck.icon as keyof typeof Ionicons.glyphMap}
                      size={20}
                      color="#FAF6EE"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.rowBetween}>
                      <Text style={[styles.deckTitle, { color: palette.text }]}>{deck.title}</Text>
                      <View style={[styles.levelBadge, { backgroundColor: palette.surfaceSoft }]}>
                        <Text style={[styles.levelText, { color: palette.primary }]}>
                          {deck.level}
                        </Text>
                      </View>
                    </View>
                    <Text style={[styles.deckSub, { color: palette.textSecondary }]}>
                      {deck.subtitle}
                    </Text>
                  </View>
                </View>

                <View style={styles.deckFooter}>
                  <View style={[styles.progressTrack, { backgroundColor: palette.surfaceSoft }]}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${pct}%`, backgroundColor: palette.primary },
                      ]}
                    />
                  </View>
                  <Text style={[styles.pctText, { color: palette.primary }]}>
                    {masteredInDeck}/{deck.ayahs.length} (%{pct})
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* User's Tracked Ayahs */}
        {stats.entries.length > 0 ? (
          <>
            <Text style={[styles.sectionTitle, { color: palette.text }]}>
              Çalıştığım Ayetler ({stats.entries.length})
            </Text>
            <View style={{ gap: 8 }}>
              {stats.entries.slice(0, 10).map((item) => {
                const surah = getSurahMeta(item.surahId);
                const isDue = new Date(item.nextReviewIso).getTime() <= Date.now();
                return (
                  <Pressable
                    key={`${item.surahId}:${item.ayahNumber}`}
                    onPress={() => startCustomAyah(item.surahId, item.ayahNumber)}
                    style={[
                      styles.trackedRow,
                      { backgroundColor: palette.surface, borderColor: palette.border },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.trackedTitle, { color: palette.text }]}>
                        {surah.nameTr} Suresi, {item.ayahNumber}. Ayet
                      </Text>
                      <Text style={[styles.trackedSub, { color: palette.textSecondary }]}>
                        {isDue
                          ? 'Bugün tekrar zamanı'
                          : `${item.intervalDays} gün sonra tekrar • ${item.attempts} çalışma`}
                      </Text>
                    </View>
                    <View style={styles.starsRow}>
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <Ionicons
                          key={lvl}
                          name={lvl <= item.masteryLevel ? 'star' : 'star-outline'}
                          size={14}
                          color={lvl <= item.masteryLevel ? palette.gold : palette.textMuted}
                        />
                      ))}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 18, paddingBottom: 120, gap: 14 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { fontSize: 26, fontWeight: '800', marginTop: 2 },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1,
  },
  streakText: { fontSize: 12, fontWeight: '800' },
  heroCard: {
    borderRadius: 24,
    padding: 20,
    gap: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  heroKicker: { color: '#E4BE6B', fontSize: 10.5, fontWeight: '800', letterSpacing: 1 },
  dueBadge: {
    backgroundColor: 'rgba(228,190,107,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  dueBadgeText: { color: '#E4BE6B', fontSize: 11, fontWeight: '700' },
  heroTitle: { color: '#FAF6EE', fontSize: 20, fontWeight: '800', lineHeight: 26 },
  heroSub: { color: '#CBE0D7', fontSize: 13, lineHeight: 19 },
  metricsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  metricBox: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 14,
    paddingVertical: 10,
    alignItems: 'center',
  },
  metricVal: { color: '#FAF6EE', fontSize: 20, fontWeight: '800' },
  metricLbl: { color: '#BFD6CD', fontSize: 11, marginTop: 2 },
  heroCta: {
    marginTop: 6,
    backgroundColor: '#E4BE6B',
    borderRadius: 14,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  heroCtaText: { color: '#0A2D22', fontSize: 14, fontWeight: '800' },
  sectionTitle: { fontSize: 17, fontWeight: '800', marginTop: 4 },
  deckList: { gap: 10 },
  deckCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 15,
    gap: 12,
  },
  deckTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  deckIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deckTitle: { fontSize: 15.5, fontWeight: '800' },
  deckSub: { fontSize: 12, marginTop: 3 },
  levelBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  levelText: { fontSize: 10.5, fontWeight: '700' },
  deckFooter: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  progressTrack: { flex: 1, height: 7, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
  pctText: { fontSize: 11.5, fontWeight: '800' },
  trackedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  trackedTitle: { fontSize: 14.5, fontWeight: '700' },
  trackedSub: { fontSize: 12, marginTop: 2 },
  starsRow: { flexDirection: 'row', gap: 2 },
});

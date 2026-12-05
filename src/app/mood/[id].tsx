import React from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { MOODS } from '@/data/moods';
import { getAyah, getSurahMeta } from '@/data/quran';
import { useAppState } from '@/context/AppStateContext';
import { useAudioPlayerContext } from '@/context/AudioPlayerContext';

export default function MoodDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { palette } = useAppState();
  const { playAyah } = useAudioPlayerContext();

  const mood = MOODS.find((m) => m.id === id) ?? MOODS[0];

  const shareDua = () => {
    Share.share({
      message: `${mood.duaTitle}\n\n${mood.duaArabic}\n\n“${mood.duaTurkish}”\n\nNur Kur’an`,
    }).catch(() => {});
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: palette.bg }]}
      contentContainerStyle={styles.scroll}
    >
      <Stack.Screen options={{ title: mood.title }} />

      <LinearGradient colors={palette.heroGradient} style={styles.banner}>
        <Ionicons
          name={mood.icon as keyof typeof Ionicons.glyphMap}
          size={30}
          color="#E4BE6B"
        />
        <Text style={styles.bannerTitle}>{mood.title}</Text>
        <Text style={styles.bannerSub}>{mood.subtitle}</Text>
        <View style={styles.adviceBox}>
          <Text style={styles.adviceText}>{mood.advice}</Text>
        </View>
      </LinearGradient>

      <Text style={[styles.sectionTitle, { color: palette.text }]}>
        Kalbine Şifa Ayetler
      </Text>

      {mood.ayahRefs.map((ref) => {
        const surah = getSurahMeta(ref.surahId);
        const ayah = getAyah(ref.surahId, ref.ayahNumber);
        if (!ayah) return null;
        return (
          <View
            key={`${ref.surahId}:${ref.ayahNumber}`}
            style={[
              styles.ayahCard,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.refLabel, { color: palette.gold }]}>
                {surah.nameTr} Suresi, {ref.ayahNumber}. Ayet
              </Text>
              <View style={styles.cardBtns}>
                <Pressable
                  onPress={() => playAyah(ref.surahId, ref.ayahNumber, false)}
                  hitSlop={8}
                >
                  <Ionicons name="play-circle" size={24} color={palette.primary} />
                </Pressable>
                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/surah/[id]',
                      params: { id: String(ref.surahId), ayah: String(ref.ayahNumber) },
                    })
                  }
                  hitSlop={8}
                >
                  <Ionicons name="open-outline" size={20} color={palette.textSecondary} />
                </Pressable>
              </View>
            </View>
            <Text style={[styles.arabic, { color: palette.arabicText }]}>{ayah.ar}</Text>
            <Text style={[styles.meal, { color: palette.text }]}>“{ayah.tr}”</Text>
          </View>
        );
      })}

      <Text style={[styles.sectionTitle, { color: palette.text, marginTop: 6 }]}>
        {mood.duaTitle}
      </Text>
      <View
        style={[
          styles.duaCard,
          { backgroundColor: palette.goldSoft, borderColor: palette.gold },
        ]}
      >
        <Text style={[styles.arabic, { color: palette.primaryDark }]}>{mood.duaArabic}</Text>
        <Text style={[styles.meal, { color: palette.text }]}>{mood.duaTurkish}</Text>
        <Pressable
          onPress={shareDua}
          style={[styles.shareBtn, { backgroundColor: palette.primary }]}
        >
          <Ionicons name="share-outline" size={16} color={palette.onPrimary} />
          <Text style={{ color: palette.onPrimary, fontWeight: '700', fontSize: 13 }}>
            Duayı Paylaş
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 18, paddingBottom: 60, gap: 12 },
  banner: {
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    gap: 6,
  },
  bannerTitle: { color: '#FAF6EE', fontSize: 22, fontWeight: '800', marginTop: 4 },
  bannerSub: { color: '#C7DDD4', fontSize: 13.5 },
  adviceBox: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 14,
    padding: 12,
    marginTop: 10,
    width: '100%',
  },
  adviceText: { color: '#F3EFE6', fontSize: 13, lineHeight: 19, textAlign: 'center' },
  sectionTitle: { fontSize: 17, fontWeight: '800', marginTop: 6 },
  ayahCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  refLabel: { fontSize: 12, fontWeight: '800' },
  cardBtns: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  arabic: { fontSize: 24, lineHeight: 42, textAlign: 'right', fontWeight: '600' },
  meal: { fontSize: 15, lineHeight: 23 },
  duaCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 12,
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
    marginTop: 4,
  },
});

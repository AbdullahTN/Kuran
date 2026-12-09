import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAppState } from '@/context/AppStateContext';
import { useAudioPlayerContext } from '@/context/AudioPlayerContext';
import { HIFZ_DECKS } from '@/data/hifzDecks';
import { getAyah, getSurahAyahs, getSurahMeta } from '@/data/quran';

type DrillMode = 'mask' | 'quiz';
type MaskLevel = 30 | 60 | 100;

interface AyahRef {
  surahId: number;
  ayahNumber: number;
}

const DISTRACTOR_WORDS = [
  'ٱللَّهِ',
  'ٱلرَّحْمَٰنِ',
  'ٱلرَّحِيمِ',
  'رَبِّ',
  'ٱلْعَٰلَمِينَ',
  'يَوْمِ',
  'ٱلدِّينِ',
  'إِنَّ',
  'عَلَيْهِمْ',
  'هُوَ',
  'أَحَدٌ',
  'يُسْرًا',
  'ٱلْحَمْدُ',
  'ٱلصِّرَٰطَ',
];

function buildMaskedIndices(wordCount: number, pct: MaskLevel): Set<number> {
  const out = new Set<number>();
  if (wordCount <= 0) return out;
  if (pct === 100) {
    for (let i = 0; i < wordCount; i++) out.add(i);
    return out;
  }
  const target = Math.max(1, Math.round((wordCount * pct) / 100));
  const step = Math.max(1, Math.floor(wordCount / target));
  for (let i = 1; i < wordCount && out.size < target; i += step) {
    out.add(i);
  }
  if (out.size === 0) out.add(wordCount - 1);
  return out;
}

export default function HifzDrillScreen() {
  const { deckId, surahId, ayah, mode } = useLocalSearchParams<{
    deckId?: string;
    surahId?: string;
    ayah?: string;
    mode?: string;
  }>();
  const router = useRouter();
  const { palette, settings, recordHifzAttempt } = useAppState();
  const { playAyah, isPlaying, currentSurahId, currentAyahNumber, togglePlayPause, playbackRate, setPlaybackRate } =
    useAudioPlayerContext();

  const queue: AyahRef[] = useMemo(() => {
    if (mode === 'due') {
      const nowMs = Date.now();
      const due = Object.values(settings.hifzProgress)
        .filter((e) => new Date(e.nextReviewIso).getTime() <= nowMs)
        .map((e) => ({ surahId: e.surahId, ayahNumber: e.ayahNumber }));
      if (due.length > 0) return due;
    }
    if (deckId) {
      const deck = HIFZ_DECKS.find((d) => d.id === deckId);
      if (deck) return deck.ayahs;
    }
    if (surahId) {
      const sId = Number(surahId) || 1;
      const startAyah = Number(ayah) || 1;
      const all = getSurahAyahs(sId);
      return all.slice(startAyah - 1, startAyah + 6).map((a) => ({
        surahId: sId,
        ayahNumber: a.n,
      }));
    }
    return HIFZ_DECKS[0].ayahs;
  }, [deckId, surahId, ayah, mode, settings.hifzProgress]);

  const [index, setIndex] = useState(0);
  const [drillMode, setDrillMode] = useState<DrillMode>('mask');
  const [maskLevel, setMaskLevel] = useState<MaskLevel>(30);
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [quizSolved, setQuizSolved] = useState<boolean>(false);
  const [wrongOption, setWrongOption] = useState<string | null>(null);
  const [sessionDone, setSessionDone] = useState(false);
  const [sessionScore, setSessionScore] = useState({ total: 0, perfect: 0 });

  const currentRef = queue[Math.min(index, queue.length - 1)];
  const currentSurah = getSurahMeta(currentRef.surahId);
  const currentAyah = getAyah(currentRef.surahId, currentRef.ayahNumber);
  const words = useMemo(
    () => (currentAyah?.ar ?? '').split(/\s+/).filter(Boolean),
    [currentAyah?.ar]
  );

  const maskedSet = useMemo(
    () => buildMaskedIndices(words.length, maskLevel),
    [words.length, maskLevel]
  );

  // Pick a target blank word index for Quiz mode
  const quizBlankIdx = useMemo(() => {
    if (words.length <= 1) return 0;
    return Math.min(words.length - 1, Math.max(1, Math.floor(words.length / 2)));
  }, [words.length]);

  const quizOptions = useMemo(() => {
    const answer = words[quizBlankIdx] ?? '';
    const pool = new Set<string>([answer]);
    for (const w of words) {
      if (w !== answer && pool.size < 3) pool.add(w);
    }
    for (const d of DISTRACTOR_WORDS) {
      if (pool.size >= 4) break;
      if (d !== answer) pool.add(d);
    }
    // Deterministic shuffle per ayah
    const arr = Array.from(pool);
    const seed = currentRef.surahId * 31 + currentRef.ayahNumber * 7;
    return arr.sort((a, b) => ((a.charCodeAt(0) + seed) % 11) - ((b.charCodeAt(0) + seed) % 11));
  }, [words, quizBlankIdx, currentRef.surahId, currentRef.ayahNumber]);

  const isPlayingCurrent =
    isPlaying &&
    currentSurahId === currentRef.surahId &&
    currentAyahNumber === currentRef.ayahNumber;

  const progressRecord = settings.hifzProgress[`${currentRef.surahId}:${currentRef.ayahNumber}`];

  const resetCardState = () => {
    setRevealed({});
    setQuizSolved(false);
    setWrongOption(null);
  };

  const handleGrade = (grade: 'hard' | 'good' | 'perfect') => {
    if (settings.hapticsEnabled && Platform.OS !== 'web') {
      Haptics.impactAsync(
        grade === 'perfect'
          ? Haptics.ImpactFeedbackStyle.Medium
          : Haptics.ImpactFeedbackStyle.Light
      ).catch(() => {});
    }
    recordHifzAttempt(currentRef.surahId, currentRef.ayahNumber, grade);
    setSessionScore((prev) => ({
      total: prev.total + 1,
      perfect: prev.perfect + (grade === 'perfect' ? 1 : 0),
    }));
    resetCardState();
    if (index + 1 < queue.length) {
      setIndex(index + 1);
    } else {
      setSessionDone(true);
    }
  };

  const handleQuizOption = (option: string) => {
    const answer = words[quizBlankIdx];
    if (option === answer) {
      setQuizSolved(true);
      setWrongOption(null);
      if (settings.hapticsEnabled && Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
    } else {
      setWrongOption(option);
      if (settings.hapticsEnabled && Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      }
    }
  };

  if (sessionDone) {
    return (
      <View style={[styles.doneWrap, { backgroundColor: palette.bg }]}>
        <Stack.Screen options={{ title: 'Seans Tamamlandı' }} />
        <View style={[styles.doneCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <View style={[styles.doneBadge, { backgroundColor: palette.goldSoft }]}>
            <Ionicons name="checkmark-done" size={34} color={palette.primary} />
          </View>
          <Text style={[styles.doneTitle, { color: palette.text }]}>Maşallah! Seans Tamamlandı</Text>
          <Text style={[styles.doneSub, { color: palette.textSecondary }]}>
            {sessionScore.total} ayet çalışıldı • {sessionScore.perfect} mükemmel hatırlama. Tekrar takvimin otomatik güncellendi.
          </Text>
          <Pressable
            onPress={() => {
              setIndex(0);
              setSessionDone(false);
              setSessionScore({ total: 0, perfect: 0 });
              resetCardState();
            }}
            style={[styles.primaryBtn, { backgroundColor: palette.primary }]}
          >
            <Text style={{ color: palette.onPrimary, fontWeight: '800', fontSize: 14 }}>
              Seansı Tekrarla
            </Text>
          </Pressable>
          <Pressable
            onPress={() => router.back()}
            style={[styles.secondaryBtn, { borderColor: palette.border }]}
          >
            <Text style={{ color: palette.text, fontWeight: '700', fontSize: 14 }}>
              Hıfz Koçuna Dön
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: palette.bg }]}
      contentContainerStyle={styles.scroll}
    >
      <Stack.Screen
        options={{
          title: `${currentSurah.nameTr} • ${index + 1}/${queue.length}`,
        }}
      />

      {/* Mode Switcher */}
      <View style={[styles.segment, { backgroundColor: palette.surfaceSoft }]}>
        <Pressable
          onPress={() => {
            setDrillMode('mask');
            resetCardState();
          }}
          style={[styles.segBtn, drillMode === 'mask' && { backgroundColor: palette.surface }]}
        >
          <Text
            style={{
              color: drillMode === 'mask' ? palette.primary : palette.textSecondary,
              fontWeight: '700',
              fontSize: 13,
            }}
          >
            Kelime Gizleme
          </Text>
        </Pressable>
        <Pressable
          onPress={() => {
            setDrillMode('quiz');
            resetCardState();
          }}
          style={[styles.segBtn, drillMode === 'quiz' && { backgroundColor: palette.surface }]}
        >
          <Text
            style={{
              color: drillMode === 'quiz' ? palette.primary : palette.textSecondary,
              fontWeight: '700',
              fontSize: 13,
            }}
          >
            Boşluk Doldurma Testi
          </Text>
        </Pressable>
      </View>

      {/* Mask difficulty pills */}
      {drillMode === 'mask' ? (
        <View style={styles.maskRow}>
          {([30, 60, 100] as MaskLevel[]).map((lvl) => {
            const active = maskLevel === lvl;
            return (
              <Pressable
                key={lvl}
                onPress={() => {
                  setMaskLevel(lvl);
                  setRevealed({});
                }}
                style={[
                  styles.maskChip,
                  {
                    backgroundColor: active ? palette.primary : palette.surface,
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
                  {lvl === 30 ? 'Kolay (%30)' : lvl === 60 ? 'Orta (%60)' : 'Tam Ezber (%100)'}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {/* Main Interactive Ayah Card */}
      <View
        style={[
          styles.drillCard,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <View style={styles.rowBetween}>
          <Text style={[styles.refText, { color: palette.gold }]}>
            {currentSurah.nameTr} Suresi, {currentRef.ayahNumber}. Ayet
          </Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((s) => (
              <Ionicons
                key={s}
                name={s <= (progressRecord?.masteryLevel ?? 0) ? 'star' : 'star-outline'}
                size={14}
                color={s <= (progressRecord?.masteryLevel ?? 0) ? palette.gold : palette.textMuted}
              />
            ))}
          </View>
        </View>

        {/* Interactive Arabic Word Pills (RTL layout) */}
        <View style={styles.wordsRtlContainer}>
          {words.map((word, wIdx) => {
            if (drillMode === 'quiz') {
              const isBlank = wIdx === quizBlankIdx;
              if (isBlank && !quizSolved) {
                return (
                  <View
                    key={wIdx}
                    style={[
                      styles.blankSlot,
                      { backgroundColor: palette.goldSoft, borderColor: palette.gold },
                    ]}
                  >
                    <Text style={[styles.blankSlotText, { color: palette.primary }]}>?</Text>
                  </View>
                );
              }
              return (
                <View
                  key={wIdx}
                  style={[
                    styles.wordPill,
                    isBlank && quizSolved
                      ? { backgroundColor: palette.primary }
                      : { backgroundColor: 'transparent' },
                  ]}
                >
                  <Text
                    style={[
                      styles.wordAr,
                      { color: isBlank && quizSolved ? palette.onPrimary : palette.arabicText },
                    ]}
                  >
                    {word}
                  </Text>
                </View>
              );
            }

            const isMasked = maskedSet.has(wIdx) && !revealed[wIdx];
            return (
              <Pressable
                key={wIdx}
                onPress={() => {
                  if (!maskedSet.has(wIdx)) return;
                  if (settings.hapticsEnabled && Platform.OS !== 'web') {
                    Haptics.selectionAsync().catch(() => {});
                  }
                  setRevealed((prev) => ({ ...prev, [wIdx]: !prev[wIdx] }));
                }}
                style={[
                  styles.wordPill,
                  isMasked
                    ? { backgroundColor: palette.goldSoft, borderColor: palette.gold, borderWidth: 1 }
                    : maskedSet.has(wIdx)
                      ? { backgroundColor: palette.surfaceSoft }
                      : null,
                ]}
              >
                <Text
                  style={[
                    styles.wordAr,
                    { color: isMasked ? palette.gold : palette.arabicText },
                  ]}
                >
                  {isMasked ? '••••' : word}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Turkish Meal Hint */}
        <View style={[styles.mealHint, { backgroundColor: palette.bg }]}>
          <Text style={[styles.mealHintText, { color: palette.textSecondary }]}>
            “{currentAyah?.tr}”
          </Text>
        </View>

        {/* Audio Coach Bar */}
        <View style={styles.audioBar}>
          <Pressable
            onPress={() => {
              if (isPlayingCurrent) {
                togglePlayPause();
              } else {
                playAyah(currentRef.surahId, currentRef.ayahNumber, false);
              }
            }}
            style={[styles.audioBtn, { backgroundColor: palette.primary }]}
          >
            <Ionicons name={isPlayingCurrent ? 'pause' : 'volume-high'} size={16} color={palette.onPrimary} />
            <Text style={{ color: palette.onPrimary, fontSize: 13, fontWeight: '700' }}>
              {isPlayingCurrent ? 'Duraklat' : 'Ayeti Dinle'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setPlaybackRate(playbackRate === 0.75 ? 1 : 0.75)}
            style={[styles.speedBtn, { backgroundColor: palette.surfaceSoft }]}
          >
            <Text style={{ color: palette.primary, fontSize: 12, fontWeight: '800' }}>
              Hız: {playbackRate}x
            </Text>
          </Pressable>

          {drillMode === 'mask' ? (
            <Pressable
              onPress={() => {
                const allShown = Object.keys(revealed).length >= maskedSet.size;
                if (allShown) {
                  setRevealed({});
                } else {
                  const next: Record<number, boolean> = {};
                  maskedSet.forEach((i) => {
                    next[i] = true;
                  });
                  setRevealed(next);
                }
              }}
              style={[styles.speedBtn, { backgroundColor: palette.goldSoft }]}
            >
              <Text style={{ color: palette.primary, fontSize: 12, fontWeight: '800' }}>
                Göster/Gizle
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Quiz Choices (when in Quiz mode) */}
      {drillMode === 'quiz' ? (
        <View style={styles.quizBox}>
          <Text style={[styles.quizPrompt, { color: palette.text }]}>
            {quizSolved ? 'Doğru kelimeyi buldun! ✓' : 'Boşluğa gelecek Arapça kelimeyi seç:'}
          </Text>
          <View style={styles.optionsGrid}>
            {quizOptions.map((opt) => {
              const isCorrectSelected = quizSolved && opt === words[quizBlankIdx];
              const isWrong = wrongOption === opt;
              return (
                <Pressable
                  key={opt}
                  onPress={() => handleQuizOption(opt)}
                  style={[
                    styles.optionBtn,
                    {
                      backgroundColor: isCorrectSelected
                        ? palette.primary
                        : isWrong
                          ? palette.danger
                          : palette.surface,
                      borderColor: isCorrectSelected
                        ? palette.primary
                        : isWrong
                          ? palette.danger
                          : palette.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.optionAr,
                      { color: isCorrectSelected || isWrong ? '#FFF' : palette.arabicText },
                    ]}
                  >
                    {opt}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* SM-2 Recall Rating */}
      <Text style={[styles.gradeHeading, { color: palette.textSecondary }]}>
        Ne kadar kolay hatırladın? (Sonraki tekrar süresini belirler)
      </Text>
      <View style={styles.gradeRow}>
        <Pressable
          onPress={() => handleGrade('hard')}
          style={[styles.gradeBtn, { backgroundColor: palette.surface, borderColor: palette.danger }]}
        >
          <Text style={[styles.gradeTitle, { color: palette.danger }]}>Zorlandım</Text>
          <Text style={[styles.gradeSub, { color: palette.textMuted }]}>Yarın tekrar</Text>
        </Pressable>

        <Pressable
          onPress={() => handleGrade('good')}
          style={[styles.gradeBtn, { backgroundColor: palette.goldSoft, borderColor: palette.gold }]}
        >
          <Text style={[styles.gradeTitle, { color: palette.primary }]}>Hatırladım</Text>
          <Text style={[styles.gradeSub, { color: palette.textSecondary }]}>+3 gün</Text>
        </Pressable>

        <Pressable
          onPress={() => handleGrade('perfect')}
          style={[styles.gradeBtn, { backgroundColor: palette.primary, borderColor: palette.primary }]}
        >
          <Text style={[styles.gradeTitle, { color: palette.onPrimary }]}>Mükemmel</Text>
          <Text style={[styles.gradeSub, { color: '#D2E4DD' }]}>+7 gün</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 18, paddingBottom: 50, gap: 14 },
  segment: { flexDirection: 'row', padding: 4, borderRadius: 14 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  maskRow: { flexDirection: 'row', gap: 8 },
  maskChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  drillCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    gap: 14,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  refText: { fontSize: 12.5, fontWeight: '800' },
  starsRow: { flexDirection: 'row', gap: 2 },
  wordsRtlContainer: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
    paddingVertical: 10,
  },
  wordPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  wordAr: {
    fontSize: 26,
    fontWeight: '600',
  },
  blankSlot: {
    minWidth: 68,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  blankSlotText: { fontSize: 22, fontWeight: '800' },
  mealHint: {
    borderRadius: 14,
    padding: 12,
  },
  mealHintText: { fontSize: 13.5, lineHeight: 20, fontStyle: 'italic' },
  audioBar: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  audioBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
  },
  speedBtn: {
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 12,
  },
  quizBox: { gap: 10 },
  quizPrompt: { fontSize: 14, fontWeight: '700', textAlign: 'center' },
  optionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  optionBtn: {
    width: '48%',
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: 'center',
  },
  optionAr: { fontSize: 24, fontWeight: '600' },
  gradeHeading: { fontSize: 12, textAlign: 'center', marginTop: 4 },
  gradeRow: { flexDirection: 'row', gap: 8 },
  gradeBtn: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1.5,
    paddingVertical: 13,
    alignItems: 'center',
    gap: 2,
  },
  gradeTitle: { fontSize: 13.5, fontWeight: '800' },
  gradeSub: { fontSize: 11 },
  doneWrap: { flex: 1, justifyContent: 'center', padding: 20 },
  doneCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 12,
  },
  doneBadge: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneTitle: { fontSize: 21, fontWeight: '800', textAlign: 'center' },
  doneSub: { fontSize: 13.5, lineHeight: 20, textAlign: 'center' },
  primaryBtn: {
    width: '100%',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  secondaryBtn: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
});

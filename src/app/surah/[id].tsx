import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAppState } from '@/context/AppStateContext';
import { useAudioPlayerContext } from '@/context/AudioPlayerContext';
import {
  type AyahData,
  getSurahAyahs,
  getSurahMeta,
  segmentTajweed,
  tokenizeAyahWords,
} from '@/data/quran';
import { getReciterById, RECITERS } from '@/data/reciters';
import { HIGHLIGHT_META, type HighlightColor } from '@/data/hifzDecks';
import { AyahShareModal } from '@/components/AyahShareModal';
import type { ThemeMode } from '@/theme/colors';

export default function SurahReaderScreen() {
  const { id, ayah: initialAyahParam } = useLocalSearchParams<{ id: string; ayah?: string }>();
  const router = useRouter();
  const surahId = Math.max(1, Math.min(114, Number(id) || 1));
  const initialAyah = Number(initialAyahParam) || 1;

  const {
    palette,
    settings,
    trial,
    setThemeMode,
    setArabicFontSize,
    setMealFontSize,
    toggleTransliteration,
    toggleTajweed,
    setSelectedReciterId,
    recordAyahRead,
    toggleBookmark,
    updateBookmarkNote,
    isBookmarked,
    setAyahHighlight,
    getAyahHighlight,
    addHifzTarget,
  } = useAppState();

  const {
    currentSurahId,
    currentAyahNumber,
    isPlaying,
    isBuffering,
    playbackRate,
    sleepTimerMinutes,
    memorization,
    downloadingSurahId,
    playAyah,
    togglePlayPause,
    setPlaybackRate,
    setSleepTimer,
    setMemorization,
    downloadSurahOffline,
    isSurahDownloaded,
  } = useAudioPlayerContext();

  const surah = useMemo(() => getSurahMeta(surahId), [surahId]);
  const ayahs = useMemo(() => getSurahAyahs(surahId), [surahId]);
  const reciter = useMemo(
    () => getReciterById(settings.selectedReciterId),
    [settings.selectedReciterId]
  );

  const listRef = useRef<FlatList<AyahData>>(null);

  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showHifzPanel, setShowHifzPanel] = useState(false);
  const [hideArabicForHifz, setHideArabicForHifz] = useState(false);
  const [revealedAyahs, setRevealedAyahs] = useState<Record<number, boolean>>({});
  const [wordInspectAyah, setWordInspectAyah] = useState<AyahData | null>(null);
  const [shareAyah, setShareAyah] = useState<AyahData | null>(null);
  const [noteAyah, setNoteAyah] = useState<AyahData | null>(null);
  const [noteDraft, setNoteDraft] = useState('');

  useEffect(() => {
    recordAyahRead(surahId, initialAyah);
  }, [surahId, initialAyah, recordAyahRead]);

  // Auto-scroll to playing ayah when playing this surah
  useEffect(() => {
    if (currentSurahId === surahId && currentAyahNumber && listRef.current) {
      const idx = currentAyahNumber - 1;
      if (idx >= 0 && idx < ayahs.length) {
        try {
          listRef.current.scrollToIndex({ index: idx, animated: true, viewPosition: 0.35 });
        } catch {
          // ignore before measurement
        }
      }
    }
  }, [currentSurahId, currentAyahNumber, surahId, ayahs.length]);

  const handleSurahPlay = () => {
    if (currentSurahId === surahId && currentAyahNumber) {
      togglePlayPause();
    } else {
      playAyah(surahId, initialAyah, true);
    }
  };

  const handleDownloadOffline = async () => {
    if (!trial.isPro) {
      router.push('/paywall');
      return;
    }
    const ok = await downloadSurahOffline(surahId);
    Alert.alert(
      ok ? 'İndirildi' : 'İndirme Başarısız',
      ok
        ? `${surah.nameTr} Suresi (${reciter.name}) çevrimdışı dinleme için kaydedildi.`
        : 'Bağlantınızı kontrol edip tekrar deneyin.'
    );
  };

  const openNoteEditor = (item: AyahData) => {
    const existing = settings.bookmarks.find(
      (b) => b.surahId === surahId && b.ayahNumber === item.n
    );
    setNoteDraft(existing?.note ?? '');
    setNoteAyah(item);
  };

  const renderArabicText = (item: AyahData) => {
    const blurred = hideArabicForHifz && !revealedAyahs[item.n];
    if (blurred) {
      return (
        <Pressable
          onPress={() => setRevealedAyahs((prev) => ({ ...prev, [item.n]: true }))}
          style={[styles.hiddenBox, { backgroundColor: palette.surfaceSoft, borderColor: palette.border }]}
        >
          <Ionicons name="eye-outline" size={18} color={palette.primary} />
          <Text style={[styles.hiddenText, { color: palette.primary }]}>
            Ezber kontrolü — Ayeti görmek için dokun
          </Text>
        </Pressable>
      );
    }

    if (!settings.showTajweed) {
      return (
        <Text
          style={[
            styles.arabicText,
            {
              color: palette.arabicText,
              fontSize: settings.arabicFontSize,
              lineHeight: settings.arabicFontSize * 1.8,
            },
          ]}
        >
          {item.ar}
        </Text>
      );
    }

    const segments = segmentTajweed(item.ar);
    return (
      <Text
        style={[
          styles.arabicText,
          {
            color: palette.arabicText,
            fontSize: settings.arabicFontSize,
            lineHeight: settings.arabicFontSize * 1.8,
          },
        ]}
      >
        {segments.map((seg, i) => {
          const color =
            seg.rule === 'normal' ? palette.arabicText : palette.tajweed[seg.rule];
          return (
            <Text key={i} style={{ color }}>
              {seg.text}
            </Text>
          );
        })}
      </Text>
    );
  };

  const renderAyah = ({ item }: { item: AyahData }) => {
    const isActive = currentSurahId === surahId && currentAyahNumber === item.n;
    const bookmarked = isBookmarked(surahId, item.n);
    const highlight = getAyahHighlight(surahId, item.n);
    const highlightStyle = highlight ? HIGHLIGHT_META[highlight] : null;
    const existingNote = settings.bookmarks.find(
      (b) => b.surahId === surahId && b.ayahNumber === item.n
    )?.note;

    const cardBg = isActive
      ? palette.goldSoft
      : highlightStyle
        ? palette.isDark
          ? highlightStyle.bgDark
          : highlightStyle.bg
        : palette.surface;

    const cardBorder = isActive
      ? palette.gold
      : highlightStyle
        ? highlightStyle.dot
        : palette.border;

    return (
      <View
        style={[
          styles.ayahCard,
          {
            backgroundColor: cardBg,
            borderColor: cardBorder,
          },
        ]}
      >
        {/* Top bar */}
        <View style={styles.ayahHeader}>
          <View style={[styles.ayahPill, { backgroundColor: palette.surfaceSoft }]}>
            <Text style={[styles.ayahPillText, { color: palette.primary }]}>
              {surahId}:{item.n} • Cüz {item.j} • S.{item.p}
            </Text>
          </View>

          <View style={styles.ayahActions}>
            <Pressable
              onPress={() => {
                if (isActive && isPlaying) {
                  togglePlayPause();
                } else {
                  playAyah(surahId, item.n, true);
                }
              }}
              style={styles.actionIcon}
              hitSlop={8}
            >
              <Ionicons
                name={isActive && isPlaying ? 'pause-circle' : 'play-circle-outline'}
                size={22}
                color={palette.primary}
              />
            </Pressable>
            <Pressable
              onPress={() => setWordInspectAyah(item)}
              style={styles.actionIcon}
              hitSlop={8}
            >
              <Ionicons name="language-outline" size={19} color={palette.textSecondary} />
            </Pressable>
            <Pressable
              onPress={() => toggleBookmark(surahId, item.n)}
              style={styles.actionIcon}
              hitSlop={8}
            >
              <Ionicons
                name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                size={19}
                color={bookmarked ? palette.gold : palette.textSecondary}
              />
            </Pressable>
            <Pressable
              onPress={() => openNoteEditor(item)}
              style={styles.actionIcon}
              hitSlop={8}
            >
              <Ionicons
                name={existingNote ? 'document-text' : 'document-text-outline'}
                size={19}
                color={existingNote ? palette.primary : palette.textSecondary}
              />
            </Pressable>
            <Pressable
              onPress={() => setShareAyah(item)}
              style={styles.actionIcon}
              hitSlop={8}
            >
              <Ionicons name="share-outline" size={19} color={palette.textSecondary} />
            </Pressable>
          </View>
        </View>

        {renderArabicText(item)}

        {settings.showTransliteration ? (
          <Text style={[styles.translit, { color: palette.primaryLight }]}>{item.tl}</Text>
        ) : null}

        <Text
          style={[
            styles.meal,
            {
              color: palette.text,
              fontSize: settings.mealFontSize,
              lineHeight: settings.mealFontSize * 1.55,
            },
          ]}
        >
          {item.tr}
        </Text>

        {existingNote ? (
          <View style={[styles.savedNoteBox, { backgroundColor: palette.surfaceSoft }]}>
            <Ionicons name="create-outline" size={14} color={palette.primary} />
            <Text style={[styles.savedNoteText, { color: palette.textSecondary }]}>
              {existingNote}
            </Text>
          </View>
        ) : null}

        {/* 4-Color Highlighting + Hıfz Coach Quick Hook */}
        <View style={styles.studyFooter}>
          <View style={styles.highlightRow}>
            {(Object.keys(HIGHLIGHT_META) as HighlightColor[]).map((colorKey) => {
              const meta = HIGHLIGHT_META[colorKey];
              const active = highlight === colorKey;
              return (
                <Pressable
                  key={colorKey}
                  onPress={() => setAyahHighlight(surahId, item.n, active ? null : colorKey)}
                  hitSlop={6}
                  style={[
                    styles.colorDotBtn,
                    {
                      backgroundColor: meta.dot,
                      opacity: active ? 1 : 0.35,
                      transform: [{ scale: active ? 1.18 : 1 }],
                    },
                  ]}
                />
              );
            })}
            {highlightStyle ? (
              <Text style={{ color: highlightStyle.dot, fontSize: 11, fontWeight: '700', marginLeft: 4 }}>
                {highlightStyle.label}
              </Text>
            ) : null}
          </View>

          <Pressable
            onPress={() => {
              addHifzTarget(surahId, item.n);
              router.push({
                pathname: '/hifz-drill',
                params: { surahId: String(surahId), ayah: String(item.n) },
              });
            }}
            style={[styles.hifzQuickBtn, { backgroundColor: palette.surfaceSoft }]}
          >
            <Ionicons name="school-outline" size={13} color={palette.primary} />
            <Text style={{ color: palette.primary, fontSize: 11.5, fontWeight: '700' }}>
              Hıfz Çalış
            </Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: palette.bg }]}>
      <Stack.Screen
        options={{
          title: `${surah.nameTr} Suresi`,
          headerRight: () => (
            <View style={styles.headerBtns}>
              <Pressable onPress={() => setShowHifzPanel((v) => !v)} hitSlop={8}>
                <Ionicons
                  name="repeat"
                  size={21}
                  color={showHifzPanel || memorization.enabled ? palette.gold : palette.text}
                />
              </Pressable>
              <Pressable onPress={() => setShowSettingsModal(true)} hitSlop={8}>
                <Ionicons name="text-outline" size={21} color={palette.text} />
              </Pressable>
            </View>
          ),
        }}
      />

      {/* Memorization / Hıfz Bar */}
      {showHifzPanel ? (
        <View
          style={[
            styles.hifzBar,
            { backgroundColor: palette.surface, borderBottomColor: palette.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <Text style={[styles.hifzTitle, { color: palette.text }]}>
              Ezber (Hıfz) & Tekrar Modu
            </Text>
            <Pressable
              onPress={() => {
                const nextEnabled = !memorization.enabled;
                setMemorization({
                  enabled: nextEnabled,
                  startAyah: Math.min(memorization.startAyah, ayahs.length),
                  endAyah: Math.min(Math.max(memorization.endAyah, 1), ayahs.length),
                });
                if (nextEnabled) {
                  playAyah(surahId, Math.min(memorization.startAyah, ayahs.length), true);
                }
              }}
              style={[
                styles.smallChip,
                { backgroundColor: memorization.enabled ? palette.primary : palette.surfaceSoft },
              ]}
            >
              <Text
                style={{
                  color: memorization.enabled ? palette.onPrimary : palette.text,
                  fontSize: 12,
                  fontWeight: '700',
                }}
              >
                {memorization.enabled ? 'Döngü Açık' : 'Döngüyü Başlat'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.hifzControls}>
            <Pressable
              onPress={() => {
                setHideArabicForHifz((v) => !v);
                setRevealedAyahs({});
              }}
              style={[
                styles.smallChip,
                { backgroundColor: hideArabicForHifz ? palette.goldSoft : palette.surfaceSoft },
              ]}
            >
              <Text style={{ color: palette.primary, fontSize: 12, fontWeight: '700' }}>
                {hideArabicForHifz ? 'Arapça Gizli (Aktif)' : 'Arapçayı Gizle'}
              </Text>
            </Pressable>

            <View style={styles.rangeGroup}>
              <Text style={{ color: palette.textSecondary, fontSize: 12 }}>Tekrar:</Text>
              {[2, 3, 5].map((cnt) => (
                <Pressable
                  key={cnt}
                  onPress={() => setMemorization({ repeatEachAyah: cnt })}
                  style={[
                    styles.miniNumBtn,
                    {
                      backgroundColor:
                        memorization.repeatEachAyah === cnt ? palette.primary : palette.surfaceSoft,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color:
                        memorization.repeatEachAyah === cnt ? palette.onPrimary : palette.text,
                      fontSize: 12,
                      fontWeight: '700',
                    }}
                  >
                    {cnt}x
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      ) : null}

      <FlatList
        ref={listRef}
        data={ayahs}
        keyExtractor={(item) => String(item.n)}
        renderItem={renderAyah}
        contentContainerStyle={styles.listContent}
        onScrollToIndexFailed={() => {}}
        ListHeaderComponent={
          <LinearGradient colors={palette.heroGradient} style={styles.surahBanner}>
            <Text style={styles.bannerAr}>{surah.nameAr}</Text>
            <Text style={styles.bannerTr}>{surah.nameTr} Suresi</Text>
            <Text style={styles.bannerMeta}>
              {surah.meaningTr} • {surah.revelation} • {surah.ayahCount} Ayet
            </Text>

            {surahId !== 1 && surahId !== 9 ? (
              <Text style={styles.bismillah}>بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</Text>
            ) : null}

            <View style={styles.bannerControls}>
              <Pressable onPress={handleSurahPlay} style={styles.playSurahBtn}>
                <Ionicons
                  name={
                    isBuffering
                      ? 'hourglass-outline'
                      : currentSurahId === surahId && isPlaying
                        ? 'pause'
                        : 'play'
                  }
                  size={16}
                  color="#0A2D22"
                />
                <Text style={styles.playSurahText}>
                  {currentSurahId === surahId && isPlaying ? 'Duraklat' : 'Sureyi Dinle'}
                </Text>
              </Pressable>

              <Pressable onPress={handleDownloadOffline} style={styles.bannerOutlineBtn}>
                <Ionicons
                  name={
                    downloadingSurahId === surahId
                      ? 'hourglass-outline'
                      : isSurahDownloaded(surahId)
                        ? 'cloud-done'
                        : 'cloud-download-outline'
                  }
                  size={16}
                  color="#FAF6EE"
                />
                <Text style={styles.bannerOutlineText}>
                  {isSurahDownloaded(surahId)
                    ? 'İndirildi'
                    : trial.isPro
                      ? 'Çevrimdışı İndir'
                      : 'İndir (Pro)'}
                </Text>
              </Pressable>
            </View>

            <Text style={styles.reciterFoot}>
              Hafız: {reciter.name} • Hız: {playbackRate}x
              {sleepTimerMinutes ? ` • Uyku: ${sleepTimerMinutes} dk` : ''}
            </Text>
          </LinearGradient>
        }
      />

      {/* Reading & Audio Settings Modal */}
      <Modal
        visible={showSettingsModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSettingsModal(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
            <View style={styles.rowBetween}>
              <Text style={[styles.modalTitle, { color: palette.text }]}>
                Okuma & Ses Ayarları
              </Text>
              <Pressable onPress={() => setShowSettingsModal(false)} hitSlop={8}>
                <Ionicons name="close-circle" size={26} color={palette.textMuted} />
              </Pressable>
            </View>

            <ScrollView style={{ marginTop: 14 }} showsVerticalScrollIndicator={false}>
              {/* Theme selector */}
              <Text style={[styles.settingLabel, { color: palette.textSecondary }]}>Okuma Teması</Text>
              <View style={styles.chipRow}>
                {(
                  [
                    { key: 'cream', label: 'Krem' },
                    { key: 'sepia', label: 'Sepya Mushaf' },
                    { key: 'dark', label: 'Gece Zümrüt' },
                  ] as Array<{ key: ThemeMode; label: string }>
                ).map((t) => (
                  <Pressable
                    key={t.key}
                    onPress={() => setThemeMode(t.key)}
                    style={[
                      styles.settingChip,
                      {
                        backgroundColor:
                          settings.themeMode === t.key ? palette.primary : palette.surface,
                        borderColor: palette.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: settings.themeMode === t.key ? palette.onPrimary : palette.text,
                        fontWeight: '700',
                        fontSize: 13,
                      }}
                    >
                      {t.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Font size steppers */}
              <View style={styles.stepperRow}>
                <Text style={[styles.settingLabel, { color: palette.text }]}>
                  Arapça Boyutu ({settings.arabicFontSize}pt)
                </Text>
                <View style={styles.stepperBtns}>
                  <Pressable
                    onPress={() => setArabicFontSize(settings.arabicFontSize - 2)}
                    style={[styles.stepBtn, { backgroundColor: palette.surfaceSoft }]}
                  >
                    <Text style={{ color: palette.text, fontWeight: '800' }}>A-</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setArabicFontSize(settings.arabicFontSize + 2)}
                    style={[styles.stepBtn, { backgroundColor: palette.surfaceSoft }]}
                  >
                    <Text style={{ color: palette.text, fontWeight: '800' }}>A+</Text>
                  </Pressable>
                </View>
              </View>

              <View style={styles.stepperRow}>
                <Text style={[styles.settingLabel, { color: palette.text }]}>
                  Meal Boyutu ({settings.mealFontSize}pt)
                </Text>
                <View style={styles.stepperBtns}>
                  <Pressable
                    onPress={() => setMealFontSize(settings.mealFontSize - 1)}
                    style={[styles.stepBtn, { backgroundColor: palette.surfaceSoft }]}
                  >
                    <Text style={{ color: palette.text, fontWeight: '800' }}>A-</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setMealFontSize(settings.mealFontSize + 1)}
                    style={[styles.stepBtn, { backgroundColor: palette.surfaceSoft }]}
                  >
                    <Text style={{ color: palette.text, fontWeight: '800' }}>A+</Text>
                  </Pressable>
                </View>
              </View>

              {/* Toggles */}
              <View style={styles.chipRow}>
                <Pressable
                  onPress={toggleTransliteration}
                  style={[
                    styles.settingChip,
                    {
                      backgroundColor: settings.showTransliteration
                        ? palette.primary
                        : palette.surface,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: settings.showTransliteration ? palette.onPrimary : palette.text,
                      fontWeight: '700',
                      fontSize: 12.5,
                    }}
                  >
                    Okunuş: {settings.showTransliteration ? 'Açık' : 'Kapalı'}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={toggleTajweed}
                  style={[
                    styles.settingChip,
                    {
                      backgroundColor: settings.showTajweed ? palette.primary : palette.surface,
                      borderColor: palette.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: settings.showTajweed ? palette.onPrimary : palette.text,
                      fontWeight: '700',
                      fontSize: 12.5,
                    }}
                  >
                    Renkli Tecvid: {settings.showTajweed ? 'Açık' : 'Kapalı'}
                  </Text>
                </Pressable>
              </View>

              {/* Playback Speed */}
              <Text style={[styles.settingLabel, { color: palette.textSecondary, marginTop: 14 }]}>
                Sesli Okuma Hızı
              </Text>
              <View style={styles.chipRow}>
                {[0.75, 1, 1.25, 1.5].map((r) => (
                  <Pressable
                    key={r}
                    onPress={() => setPlaybackRate(r)}
                    style={[
                      styles.settingChip,
                      {
                        backgroundColor: playbackRate === r ? palette.primary : palette.surface,
                        borderColor: palette.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: playbackRate === r ? palette.onPrimary : palette.text,
                        fontWeight: '700',
                      }}
                    >
                      {r}x
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Sleep Timer */}
              <Text style={[styles.settingLabel, { color: palette.textSecondary, marginTop: 14 }]}>
                Uyku Zamanlayıcısı
              </Text>
              <View style={styles.chipRow}>
                {[null, 15, 30, 60].map((m) => (
                  <Pressable
                    key={String(m)}
                    onPress={() => setSleepTimer(m)}
                    style={[
                      styles.settingChip,
                      {
                        backgroundColor: sleepTimerMinutes === m ? palette.primary : palette.surface,
                        borderColor: palette.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: sleepTimerMinutes === m ? palette.onPrimary : palette.text,
                        fontWeight: '700',
                        fontSize: 12.5,
                      }}
                    >
                      {m === null ? 'Kapalı' : `${m} dk`}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Reciter Selection */}
              <Text style={[styles.settingLabel, { color: palette.textSecondary, marginTop: 14 }]}>
                Hafız (Kari) Seçimi
              </Text>
              <View style={{ gap: 8, marginTop: 6, marginBottom: 20 }}>
                {RECITERS.map((r) => {
                  const locked = r.isPro && !trial.isPro;
                  const selected = settings.selectedReciterId === r.id;
                  return (
                    <Pressable
                      key={r.id}
                      onPress={() => {
                        if (locked) {
                          setShowSettingsModal(false);
                          router.push('/paywall');
                          return;
                        }
                        setSelectedReciterId(r.id);
                      }}
                      style={[
                        styles.reciterRow,
                        {
                          backgroundColor: selected ? palette.goldSoft : palette.surface,
                          borderColor: selected ? palette.gold : palette.border,
                        },
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: palette.text, fontWeight: '700', fontSize: 14 }}>
                          {r.name}
                        </Text>
                        <Text style={{ color: palette.textSecondary, fontSize: 12 }}>
                          {r.subtitle}
                        </Text>
                      </View>
                      {locked ? (
                        <View style={[styles.proBadge, { backgroundColor: palette.primary }]}>
                          <Text style={{ color: '#E3BE6C', fontSize: 10, fontWeight: '800' }}>
                            PRO
                          </Text>
                        </View>
                      ) : selected ? (
                        <Ionicons name="checkmark-circle" size={20} color={palette.primary} />
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Word-by-Word Inspection Modal */}
      <Modal
        visible={wordInspectAyah !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setWordInspectAyah(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
            <View style={styles.rowBetween}>
              <Text style={[styles.modalTitle, { color: palette.text }]}>
                Kelime Kelime İnceleme • {surah.nameTr} {wordInspectAyah?.n}
              </Text>
              <Pressable onPress={() => setWordInspectAyah(null)} hitSlop={8}>
                <Ionicons name="close-circle" size={26} color={palette.textMuted} />
              </Pressable>
            </View>
            {wordInspectAyah ? (
              <ScrollView style={{ marginTop: 14 }} showsVerticalScrollIndicator={false}>
                <View style={styles.wordsWrap}>
                  {tokenizeAyahWords(wordInspectAyah).map((w, idx) => (
                    <View
                      key={idx}
                      style={[
                        styles.wordCard,
                        { backgroundColor: palette.surface, borderColor: palette.border },
                      ]}
                    >
                      <Text style={[styles.wordAr, { color: palette.arabicText }]}>{w.arabic}</Text>
                      {w.translit ? (
                        <Text style={[styles.wordTl, { color: palette.primary }]}>{w.translit}</Text>
                      ) : null}
                      <Text style={[styles.wordHint, { color: palette.textSecondary }]}>
                        {w.hint}
                      </Text>
                    </View>
                  ))}
                </View>
                <View style={[styles.fullMealRef, { backgroundColor: palette.surfaceSoft }]}>
                  <Text style={{ color: palette.gold, fontSize: 11, fontWeight: '800' }}>
                    TAM MEAL
                  </Text>
                  <Text style={{ color: palette.text, fontSize: 14, lineHeight: 22, marginTop: 4 }}>
                    {wordInspectAyah.tr}
                  </Text>
                </View>
              </ScrollView>
            ) : null}
          </View>
        </View>
      </Modal>

      {/* Note Editor Modal */}
      <Modal
        visible={noteAyah !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setNoteAyah(null)}
      >
        <View style={styles.centerBackdrop}>
          <View style={[styles.noteDialog, { backgroundColor: palette.bg, borderColor: palette.border }]}>
            <Text style={[styles.modalTitle, { color: palette.text }]}>
              Ayet Notu • {surah.nameTr} {noteAyah?.n}
            </Text>
            <TextInput
              value={noteDraft}
              onChangeText={setNoteDraft}
              placeholder="Bu ayetle ilgili tefekkür veya hatırlatma notunuz..."
              placeholderTextColor={palette.textMuted}
              multiline
              style={[
                styles.noteInput,
                { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text },
              ]}
            />
            <View style={styles.chipRow}>
              <Pressable
                onPress={() => setNoteAyah(null)}
                style={[styles.settingChip, { backgroundColor: palette.surfaceSoft, borderColor: palette.border }]}
              >
                <Text style={{ color: palette.text, fontWeight: '700' }}>İptal</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  if (noteAyah) {
                    updateBookmarkNote(surahId, noteAyah.n, noteDraft.trim());
                  }
                  setNoteAyah(null);
                }}
                style={[styles.settingChip, { backgroundColor: palette.primary, borderColor: palette.primary }]}
              >
                <Text style={{ color: palette.onPrimary, fontWeight: '700' }}>Kaydet</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Share Card Modal */}
      {shareAyah ? (
        <AyahShareModal
          visible
          onClose={() => setShareAyah(null)}
          surahName={surah.nameTr}
          ayahNumber={shareAyah.n}
          arabic={shareAyah.ar}
          turkish={shareAyah.tr}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  headerBtns: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  listContent: { padding: 16, paddingBottom: 110, gap: 12 },
  surahBanner: {
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
    marginBottom: 8,
  },
  bannerAr: { color: '#E4BE6B', fontSize: 28, fontWeight: '700' },
  bannerTr: { color: '#FAF6EE', fontSize: 22, fontWeight: '800', marginTop: 4 },
  bannerMeta: { color: '#CBE0D7', fontSize: 13, marginTop: 4 },
  bismillah: {
    color: '#FAF6EE',
    fontSize: 24,
    marginTop: 14,
    marginBottom: 4,
    fontWeight: '600',
  },
  bannerControls: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  playSurahBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E4BE6B',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 99,
  },
  playSurahText: { color: '#0A2D22', fontSize: 13, fontWeight: '800' },
  bannerOutlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(250,246,238,0.35)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 99,
  },
  bannerOutlineText: { color: '#FAF6EE', fontSize: 13, fontWeight: '700' },
  reciterFoot: {
    color: '#B5CEC4',
    fontSize: 11.5,
    marginTop: 12,
  },
  ayahCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  ayahHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ayahPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  ayahPillText: { fontSize: 11.5, fontWeight: '700' },
  ayahActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  actionIcon: { padding: 2 },
  arabicText: {
    textAlign: 'right',
    fontWeight: '500',
  },
  translit: {
    fontSize: 13.5,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  meal: {
    fontWeight: '400',
  },
  hiddenBox: {
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 18,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  hiddenText: { fontSize: 13, fontWeight: '700' },
  savedNoteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    padding: 10,
    borderRadius: 10,
  },
  savedNoteText: { flex: 1, fontSize: 12.5, lineHeight: 18 },
  studyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(130,140,135,0.22)',
  },
  highlightRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  colorDotBtn: { width: 16, height: 16, borderRadius: 8 },
  hifzQuickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 99,
  },
  hifzBar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 10,
  },
  hifzTitle: { fontSize: 14, fontWeight: '700' },
  hifzControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  smallChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  rangeGroup: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  miniNumBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.52)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    maxHeight: '82%',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderTopWidth: 1,
    padding: 20,
    paddingBottom: 30,
  },
  modalTitle: { fontSize: 17, fontWeight: '800' },
  settingLabel: { fontSize: 13, fontWeight: '700', marginBottom: 8 },
  chipRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  settingChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  stepperBtns: { flexDirection: 'row', gap: 8 },
  stepBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  reciterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
  },
  proBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  wordsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  wordCard: {
    width: '47%',
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 4,
  },
  wordAr: { fontSize: 22, textAlign: 'right', fontWeight: '600' },
  wordTl: { fontSize: 12.5, fontWeight: '700' },
  wordHint: { fontSize: 11.5, lineHeight: 16 },
  fullMealRef: {
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  centerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  noteDialog: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 18,
    gap: 12,
  },
  noteInput: {
    minHeight: 96,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    textAlignVertical: 'top',
    fontSize: 14,
  },
});

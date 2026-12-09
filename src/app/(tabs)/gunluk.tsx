import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppState } from '@/context/AppStateContext';
import {
  HIGHLIGHT_META,
  type HighlightColor,
  JOURNAL_MOODS,
  type JournalMoodId,
} from '@/data/hifzDecks';
import { getAyah, getSurahMeta } from '@/data/quran';
import { getDailyVerseForDate } from '@/data/dailyVerses';
import { AyahShareModal } from '@/components/AyahShareModal';

type GunlukTab = 'journal' | 'highlights';

const DAY_LABELS_TR = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

function getLast7Days(): Array<{ key: string; label: string }> {
  const result: Array<{ key: string; label: string }> = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    result.push({
      key: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`,
      label: DAY_LABELS_TR[d.getDay()],
    });
  }
  return result;
}

export default function GunlukScreen() {
  const router = useRouter();
  const { palette, settings, addJournalEntry, deleteJournalEntry, setAyahHighlight } =
    useAppState();

  const [tab, setTab] = useState<GunlukTab>('journal');
  const [highlightFilter, setHighlightFilter] = useState<HighlightColor | 'all'>('all');
  const [composerOpen, setComposerOpen] = useState(false);

  const dailyRef = useMemo(() => getDailyVerseForDate(new Date()), []);
  const dailySurah = getSurahMeta(dailyRef.surahId);
  const dailyAyah = getAyah(dailyRef.surahId, dailyRef.ayahNumber);

  const [moodId, setMoodId] = useState<JournalMoodId>('huzurlu');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [attachDailyVerse, setAttachDailyVerse] = useState(true);

  const [sharePayload, setSharePayload] = useState<{
    surahName: string;
    ayahNumber: number;
    arabic: string;
    turkish: string;
    reflection?: string;
  } | null>(null);

  const chartDays = useMemo(() => {
    const days = getLast7Days();
    const points = days.map((d) => {
      const log = settings.dailyActivityLog[d.key] ?? {
        reads: 0,
        hifzDrills: 0,
        reflections: 0,
      };
      const total = log.reads + log.hifzDrills * 2 + log.reflections * 3;
      return { ...d, ...log, total };
    });
    const maxVal = Math.max(4, ...points.map((p) => p.total));
    return { points, maxVal };
  }, [settings.dailyActivityLog]);

  const highlightList = useMemo(() => {
    return Object.entries(settings.ayahHighlights)
      .map(([key, color]) => {
        const [s, a] = key.split(':').map(Number);
        return { surahId: s, ayahNumber: a, color };
      })
      .filter((item) => highlightFilter === 'all' || item.color === highlightFilter);
  }, [settings.ayahHighlights, highlightFilter]);

  const handleSaveEntry = () => {
    if (!body.trim() && !title.trim()) return;
    addJournalEntry({
      moodId,
      title: title.trim() || 'Günün Tefekkürü',
      body: body.trim(),
      linkedSurahId: attachDailyVerse ? dailyRef.surahId : undefined,
      linkedAyahNumber: attachDailyVerse ? dailyRef.ayahNumber : undefined,
    });
    setTitle('');
    setBody('');
    setComposerOpen(false);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.kicker, { color: palette.gold }]}>MANEVİ GELİŞİM</Text>
            <Text style={[styles.title, { color: palette.text }]}>Tefekkür Günlüğü</Text>
          </View>
          <Pressable
            onPress={() => setComposerOpen(true)}
            style={[styles.newBtn, { backgroundColor: palette.primary }]}
          >
            <Ionicons name="create-outline" size={16} color={palette.onPrimary} />
            <Text style={[styles.newBtnText, { color: palette.onPrimary }]}>Yaz</Text>
          </Pressable>
        </View>

        {/* 7-Day Spiritual Analytics Card */}
        <LinearGradient colors={palette.heroGradient} style={styles.chartCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.chartKicker}>7 GÜNLÜK TEFEKKÜR &amp; OKUMA GRAFİĞİ</Text>
            <Text style={styles.chartStreak}>{settings.readingStreakDays} gün seri</Text>
          </View>

          <View style={styles.barsRow}>
            {chartDays.points.map((pt) => {
              const heightPct = Math.max(12, Math.round((pt.total / chartDays.maxVal) * 100));
              const isToday = pt.key === chartDays.points[chartDays.points.length - 1].key;
              return (
                <View key={pt.key} style={styles.barCol}>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          height: `${heightPct}%`,
                          backgroundColor: isToday ? '#E4BE6B' : 'rgba(228,190,107,0.52)',
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.barLabel, isToday && { color: '#E4BE6B', fontWeight: '800' }]}>
                    {pt.label}
                  </Text>
                </View>
              );
            })}
          </View>

          <View style={styles.summaryStrip}>
            <Text style={styles.summaryItem}>
              Not: {settings.journalEntries.length}
            </Text>
            <Text style={styles.summaryItem}>•</Text>
            <Text style={styles.summaryItem}>
              İşaretli Ayet: {Object.keys(settings.ayahHighlights).length}
            </Text>
            <Text style={styles.summaryItem}>•</Text>
            <Text style={styles.summaryItem}>
              Hıfz: {Object.keys(settings.hifzProgress).length}
            </Text>
          </View>
        </LinearGradient>

        {/* Segmented Tabs */}
        <View style={[styles.segment, { backgroundColor: palette.surfaceSoft }]}>
          <Pressable
            onPress={() => setTab('journal')}
            style={[styles.segBtn, tab === 'journal' && { backgroundColor: palette.surface }]}
          >
            <Text
              style={{
                color: tab === 'journal' ? palette.primary : palette.textSecondary,
                fontWeight: '700',
                fontSize: 13,
              }}
            >
              Günlüğüm ({settings.journalEntries.length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setTab('highlights')}
            style={[styles.segBtn, tab === 'highlights' && { backgroundColor: palette.surface }]}
          >
            <Text
              style={{
                color: tab === 'highlights' ? palette.primary : palette.textSecondary,
                fontWeight: '700',
                fontSize: 13,
              }}
            >
              Renkli İşaretler ({Object.keys(settings.ayahHighlights).length})
            </Text>
          </Pressable>
        </View>

        {tab === 'journal' ? (
          settings.journalEntries.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <Ionicons name="journal-outline" size={34} color={palette.gold} />
              <Text style={[styles.emptyTitle, { color: palette.text }]}>
                İlk Tefekkür Notunu Yaz
              </Text>
              <Text style={[styles.emptySub, { color: palette.textSecondary }]}>
                Günün ayeti sende nasıl bir his uyandırdı? Ruh halini seç, kısa bir tefekkür yaz ve kişisel manevi arşivini oluştur.
              </Text>
              <Pressable
                onPress={() => setComposerOpen(true)}
                style={[styles.emptyCta, { backgroundColor: palette.primary }]}
              >
                <Text style={{ color: palette.onPrimary, fontWeight: '800', fontSize: 13.5 }}>
                  + Bugünün Notunu Ekle
                </Text>
              </Pressable>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {settings.journalEntries.map((entry) => {
                const mood =
                  JOURNAL_MOODS.find((m) => m.id === entry.moodId) ?? JOURNAL_MOODS[0];
                const linkedSurah = entry.linkedSurahId
                  ? getSurahMeta(entry.linkedSurahId)
                  : null;
                const linkedAyah =
                  entry.linkedSurahId && entry.linkedAyahNumber
                    ? getAyah(entry.linkedSurahId, entry.linkedAyahNumber)
                    : null;

                return (
                  <View
                    key={entry.id}
                    style={[
                      styles.entryCard,
                      { backgroundColor: palette.surface, borderColor: palette.border },
                    ]}
                  >
                    <View style={styles.rowBetween}>
                      <View style={[styles.moodBadge, { backgroundColor: `${mood.color}20` }]}>
                        <Ionicons
                          name={mood.icon as keyof typeof Ionicons.glyphMap}
                          size={13}
                          color={mood.color}
                        />
                        <Text style={{ color: mood.color, fontSize: 11.5, fontWeight: '700' }}>
                          {mood.label}
                        </Text>
                      </View>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        {linkedSurah && linkedAyah ? (
                          <Pressable
                            onPress={() =>
                              setSharePayload({
                                surahName: linkedSurah.nameTr,
                                ayahNumber: linkedAyah.n,
                                arabic: linkedAyah.ar,
                                turkish: linkedAyah.tr,
                                reflection: entry.body,
                              })
                            }
                            hitSlop={8}
                          >
                            <Ionicons name="share-outline" size={18} color={palette.primary} />
                          </Pressable>
                        ) : null}
                        <Pressable onPress={() => deleteJournalEntry(entry.id)} hitSlop={8}>
                          <Ionicons name="trash-outline" size={17} color={palette.textMuted} />
                        </Pressable>
                      </View>
                    </View>

                    <Text style={[styles.entryTitle, { color: palette.text }]}>{entry.title}</Text>
                    <Text style={[styles.entryBody, { color: palette.textSecondary }]}>
                      {entry.body}
                    </Text>

                    {linkedSurah && linkedAyah ? (
                      <Pressable
                        onPress={() =>
                          router.push({
                            pathname: '/surah/[id]',
                            params: {
                              id: String(linkedSurah.id),
                              ayah: String(linkedAyah.n),
                            },
                          })
                        }
                        style={[styles.linkedBox, { backgroundColor: palette.bg }]}
                      >
                        <Text style={[styles.linkedRef, { color: palette.gold }]}>
                          {linkedSurah.nameTr} Suresi, {linkedAyah.n}. Ayet
                        </Text>
                        <Text
                          style={[styles.linkedMeal, { color: palette.textSecondary }]}
                          numberOfLines={2}
                        >
                          “{linkedAyah.tr}”
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                );
              })}
            </View>
          )
        ) : (
          <>
            {/* Color filter pills */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
              <Pressable
                onPress={() => setHighlightFilter('all')}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: highlightFilter === 'all' ? palette.primary : palette.surface,
                    borderColor: palette.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: highlightFilter === 'all' ? palette.onPrimary : palette.text,
                    fontSize: 12,
                    fontWeight: '700',
                  }}
                >
                  Tümü
                </Text>
              </Pressable>
              {(Object.keys(HIGHLIGHT_META) as HighlightColor[]).map((colorKey) => {
                const meta = HIGHLIGHT_META[colorKey];
                const active = highlightFilter === colorKey;
                return (
                  <Pressable
                    key={colorKey}
                    onPress={() => setHighlightFilter(colorKey)}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: active ? meta.dot : palette.surface,
                        borderColor: active ? meta.dot : palette.border,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.filterDot,
                        { backgroundColor: active ? '#FFF' : meta.dot },
                      ]}
                    />
                    <Text
                      style={{
                        color: active ? '#FFF' : palette.text,
                        fontSize: 12,
                        fontWeight: '700',
                      }}
                    >
                      {meta.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {highlightList.length === 0 ? (
              <View
                style={[
                  styles.emptyCard,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <Ionicons name="color-wand-outline" size={32} color={palette.gold} />
                <Text style={[styles.emptyTitle, { color: palette.text }]}>
                  Henüz Renkli İşaretleme Yok
                </Text>
                <Text style={[styles.emptySub, { color: palette.textSecondary }]}>
                  Kur’an okurken beğendiğin ayetleri Altın (Ezber), Zümrüt (Tefekkür), Safir (Dua) veya Yakut (Önemli) ile renklendirebilirsin.
                </Text>
              </View>
            ) : (
              <View style={{ gap: 10 }}>
                {highlightList.map((item) => {
                  const surah = getSurahMeta(item.surahId);
                  const ayah = getAyah(item.surahId, item.ayahNumber);
                  const meta = HIGHLIGHT_META[item.color];
                  if (!ayah) return null;
                  return (
                    <Pressable
                      key={`${item.surahId}:${item.ayahNumber}`}
                      onPress={() =>
                        router.push({
                          pathname: '/surah/[id]',
                          params: { id: String(item.surahId), ayah: String(item.ayahNumber) },
                        })
                      }
                      style={[
                        styles.entryCard,
                        {
                          backgroundColor: palette.isDark ? meta.bgDark : meta.bg,
                          borderColor: meta.dot,
                        },
                      ]}
                    >
                      <View style={styles.rowBetween}>
                        <Text style={{ color: meta.dot, fontSize: 12, fontWeight: '800' }}>
                          {meta.label.toUpperCase()} • {surah.nameTr} {item.ayahNumber}
                        </Text>
                        <Pressable
                          onPress={() => setAyahHighlight(item.surahId, item.ayahNumber, null)}
                          hitSlop={8}
                        >
                          <Ionicons name="close-circle-outline" size={18} color={palette.textMuted} />
                        </Pressable>
                      </View>
                      <Text style={[styles.highlightAr, { color: palette.arabicText }]} numberOfLines={2}>
                        {ayah.ar}
                      </Text>
                      <Text style={[styles.entryBody, { color: palette.text }]}>{ayah.tr}</Text>
                    </Pressable>
                  );
                })}
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* New Journal Entry Modal */}
      <Modal
        visible={composerOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setComposerOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
            <View style={styles.rowBetween}>
              <Text style={[styles.modalTitle, { color: palette.text }]}>Yeni Tefekkür Notu</Text>
              <Pressable onPress={() => setComposerOpen(false)} hitSlop={8}>
                <Ionicons name="close-circle" size={26} color={palette.textMuted} />
              </Pressable>
            </View>

            <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
              Bugünkü Ruh Halin
            </Text>
            <View style={styles.moodGrid}>
              {JOURNAL_MOODS.map((m) => {
                const selected = moodId === m.id;
                return (
                  <Pressable
                    key={m.id}
                    onPress={() => setMoodId(m.id)}
                    style={[
                      styles.moodOption,
                      {
                        backgroundColor: selected ? m.color : palette.surface,
                        borderColor: selected ? m.color : palette.border,
                      },
                    ]}
                  >
                    <Ionicons
                      name={m.icon as keyof typeof Ionicons.glyphMap}
                      size={14}
                      color={selected ? '#FFF' : m.color}
                    />
                    <Text
                      style={{
                        color: selected ? '#FFF' : palette.text,
                        fontSize: 12,
                        fontWeight: '700',
                      }}
                    >
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Başlık (örn. Sabır üzerine tefekkür)"
              placeholderTextColor={palette.textMuted}
              style={[
                styles.input,
                { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text },
              ]}
            />

            <TextInput
              value={body}
              onChangeText={setBody}
              placeholder="Bu ayet veya gün sende nasıl bir iz bıraktı?"
              placeholderTextColor={palette.textMuted}
              multiline
              style={[
                styles.textarea,
                { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text },
              ]}
            />

            <Pressable
              onPress={() => setAttachDailyVerse((v) => !v)}
              style={[
                styles.attachToggle,
                { backgroundColor: palette.surfaceSoft, borderColor: palette.border },
              ]}
            >
              <Ionicons
                name={attachDailyVerse ? 'checkbox' : 'square-outline'}
                size={18}
                color={palette.primary}
              />
              <Text style={{ color: palette.text, fontSize: 12.5, flex: 1 }}>
                Günün Ayetini bağla ({dailySurah.nameTr} {dailyRef.ayahNumber}: “{dailyAyah?.tr.slice(0, 42)}...”)
              </Text>
            </Pressable>

            <Pressable
              onPress={handleSaveEntry}
              style={[styles.saveBtn, { backgroundColor: palette.primary }]}
            >
              <Text style={{ color: palette.onPrimary, fontSize: 15, fontWeight: '800' }}>
                Günlüğe Kaydet
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {sharePayload ? (
        <AyahShareModal
          visible
          onClose={() => setSharePayload(null)}
          surahName={sharePayload.surahName}
          ayahNumber={sharePayload.ayahNumber}
          arabic={sharePayload.arabic}
          turkish={sharePayload.turkish}
          reflection={sharePayload.reflection}
        />
      ) : null}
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
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 99,
  },
  newBtnText: { fontSize: 13, fontWeight: '800' },
  chartCard: {
    borderRadius: 24,
    padding: 18,
    gap: 14,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  chartKicker: { color: '#E4BE6B', fontSize: 10.5, fontWeight: '800', letterSpacing: 0.9 },
  chartStreak: { color: '#FAF6EE', fontSize: 12, fontWeight: '700' },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 92,
    gap: 8,
  },
  barCol: { flex: 1, alignItems: 'center', gap: 6, height: '100%' },
  barTrack: {
    flex: 1,
    width: '65%',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 8,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: { width: '100%', borderRadius: 8 },
  barLabel: { color: '#C8DDD5', fontSize: 11, fontWeight: '600' },
  summaryStrip: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingTop: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.18)',
  },
  summaryItem: { color: '#D4E4DD', fontSize: 12, fontWeight: '600' },
  segment: { flexDirection: 'row', padding: 4, borderRadius: 14 },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  emptyCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  emptyTitle: { fontSize: 17, fontWeight: '800' },
  emptySub: { fontSize: 13, lineHeight: 20, textAlign: 'center' },
  emptyCta: {
    marginTop: 6,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
  },
  entryCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 15,
    gap: 8,
  },
  moodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
  },
  entryTitle: { fontSize: 16, fontWeight: '800' },
  entryBody: { fontSize: 13.5, lineHeight: 20 },
  linkedBox: {
    borderRadius: 12,
    padding: 10,
    marginTop: 4,
    gap: 3,
  },
  linkedRef: { fontSize: 11.5, fontWeight: '800' },
  linkedMeal: { fontSize: 12.5, lineHeight: 18, fontStyle: 'italic' },
  filterRow: { gap: 8, paddingVertical: 2 },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 99,
    borderWidth: 1,
  },
  filterDot: { width: 8, height: 8, borderRadius: 4 },
  highlightAr: { fontSize: 22, textAlign: 'right', lineHeight: 36, fontWeight: '600' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderTopWidth: 1,
    padding: 20,
    paddingBottom: 32,
    gap: 12,
  },
  modalTitle: { fontSize: 18, fontWeight: '800' },
  fieldLabel: { fontSize: 12.5, fontWeight: '700' },
  moodGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  moodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 99,
    borderWidth: 1,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
  },
  textarea: {
    minHeight: 96,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  attachToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  saveBtn: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
});

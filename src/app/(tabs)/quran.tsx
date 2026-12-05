import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppState } from '@/context/AppStateContext';
import { useAudioPlayerContext } from '@/context/AudioPlayerContext';
import {
  getAyah,
  getJuzList,
  getSurahMeta,
  searchQuran,
  SURAHS,
  type SurahMeta,
} from '@/data/quran';

type QuranTab = 'surahs' | 'juz' | 'bookmarks';

export default function QuranScreen() {
  const router = useRouter();
  const { palette, settings } = useAppState();
  const { isSurahDownloaded } = useAudioPlayerContext();
  const [tab, setTab] = useState<QuranTab>('surahs');
  const [query, setQuery] = useState('');

  const lastSurah = getSurahMeta(settings.lastRead.surahId);
  const juzList = useMemo(() => getJuzList(), []);

  const filteredSurahs = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    if (!q) return SURAHS;
    return SURAHS.filter(
      (s) =>
        s.nameTr.toLocaleLowerCase('tr-TR').includes(q) ||
        s.meaningTr.toLocaleLowerCase('tr-TR').includes(q) ||
        String(s.id) === q
    );
  }, [query]);

  const ayahSearchResults = useMemo(() => {
    if (query.trim().length < 3) return [];
    return searchQuran(query, 30);
  }, [query]);

  const openSurah = (surahId: number, ayah?: number) => {
    router.push({
      pathname: '/surah/[id]',
      params: ayah ? { id: String(surahId), ayah: String(ayah) } : { id: String(surahId) },
    });
  };

  const renderSurahRow = ({ item }: { item: SurahMeta }) => {
    const downloaded = isSurahDownloaded(item.id);
    return (
      <Pressable
        onPress={() => openSurah(item.id)}
        style={[
          styles.surahRow,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <View style={[styles.numBadge, { backgroundColor: palette.goldSoft, borderColor: palette.gold }]}>
          <Text style={[styles.numText, { color: palette.primary }]}>{item.id}</Text>
        </View>
        <View style={styles.surahMeta}>
          <View style={styles.nameRow}>
            <Text style={[styles.surahTr, { color: palette.text }]}>{item.nameTr}</Text>
            {downloaded ? (
              <Ionicons name="cloud-done" size={14} color={palette.success} />
            ) : null}
          </View>
          <Text style={[styles.surahSub, { color: palette.textSecondary }]}>
            {item.meaningTr} • {item.revelation} • {item.ayahCount} ayet
          </Text>
        </View>
        <Text style={[styles.surahAr, { color: palette.primary }]}>{item.nameAr}</Text>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.bg }]} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.kicker, { color: palette.gold }]}>KUR’AN-I KERİM</Text>
          <Text style={[styles.title, { color: palette.text }]}>Oku & Dinle</Text>
        </View>
        <Pressable
          onPress={() => router.push('/hatim')}
          style={[styles.hatimBtn, { backgroundColor: palette.goldSoft, borderColor: palette.gold }]}
        >
          <Ionicons name="layers-outline" size={16} color={palette.primary} />
          <Text style={[styles.hatimBtnText, { color: palette.primary }]}>
            Hatim ({settings.completedJuz.length}/30)
          </Text>
        </Pressable>
      </View>

      {/* Search bar */}
      <View
        style={[
          styles.searchBox,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <Ionicons name="search-outline" size={18} color={palette.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Sure adı veya meal içinde kelime ara..."
          placeholderTextColor={palette.textMuted}
          style={[styles.searchInput, { color: palette.text }]}
        />
        {query.length > 0 ? (
          <Pressable onPress={() => setQuery('')} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={palette.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {/* Continue Reading Banner */}
      {query.length === 0 ? (
        <Pressable
          onPress={() => openSurah(settings.lastRead.surahId, settings.lastRead.ayahNumber)}
          style={[styles.continueCard, { backgroundColor: palette.primary }]}
        >
          <View style={styles.continueLeft}>
            <Text style={styles.continueKicker}>KALDIĞIN YERDEN DEVAM ET</Text>
            <Text style={styles.continueTitle}>
              {lastSurah.nameTr} Suresi • {settings.lastRead.ayahNumber}. Ayet
            </Text>
            <Text style={styles.continueSub}>
              Bugün {settings.dailyReadAyahs}/{settings.dailyGoalAyahs} ayet • {settings.readingStreakDays} günlük seri
            </Text>
          </View>
          <View style={styles.continueIcon}>
            <Ionicons name="arrow-forward" size={20} color="#0A2D22" />
          </View>
        </Pressable>
      ) : null}

      {/* Segmented tabs */}
      {query.length < 3 ? (
        <View style={[styles.tabs, { backgroundColor: palette.surfaceSoft }]}>
          {(
            [
              { key: 'surahs', label: 'Sureler (114)' },
              { key: 'juz', label: 'Cüzler (30)' },
              { key: 'bookmarks', label: `Yer İmleri (${settings.bookmarks.length})` },
            ] as Array<{ key: QuranTab; label: string }>
          ).map((item) => {
            const active = tab === item.key;
            return (
              <Pressable
                key={item.key}
                onPress={() => setTab(item.key)}
                style={[
                  styles.tabItem,
                  active && { backgroundColor: palette.surface },
                ]}
              >
                <Text
                  style={[
                    styles.tabLabel,
                    { color: active ? palette.primary : palette.textSecondary },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {/* Full-text ayah search results when query >= 3 chars */}
      {query.trim().length >= 3 ? (
        <FlatList
          data={ayahSearchResults}
          keyExtractor={(item) => `${item.surahId}:${item.ayahNumber}`}
          contentContainerStyle={styles.listPad}
          ListHeaderComponent={
            <View style={styles.searchSectionHeader}>
              {filteredSurahs.length > 0 ? (
                <View style={{ marginBottom: 14 }}>
                  <Text style={[styles.sectionLabel, { color: palette.textSecondary }]}>
                    Eşleşen Sureler ({filteredSurahs.length})
                  </Text>
                  {filteredSurahs.slice(0, 4).map((s) => (
                    <View key={s.id} style={{ marginTop: 8 }}>
                      {renderSurahRow({ item: s })}
                    </View>
                  ))}
                </View>
              ) : null}
              <Text style={[styles.sectionLabel, { color: palette.textSecondary }]}>
                Meal Sonuçları ({ayahSearchResults.length})
              </Text>
            </View>
          }
          ListEmptyComponent={
            <Text style={[styles.emptyText, { color: palette.textMuted }]}>
              “{query}” için ayet meali bulunamadı.
            </Text>
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => openSurah(item.surahId, item.ayahNumber)}
              style={[
                styles.searchResultCard,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <Text style={[styles.searchResultRef, { color: palette.gold }]}>
                {item.surahNameTr} Suresi, {item.ayahNumber}. Ayet
              </Text>
              <Text style={[styles.searchResultAr, { color: palette.arabicText }]} numberOfLines={2}>
                {item.arabic}
              </Text>
              <Text style={[styles.searchResultTr, { color: palette.text }]}>{item.turkish}</Text>
            </Pressable>
          )}
        />
      ) : tab === 'surahs' ? (
        <FlatList
          data={filteredSurahs}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderSurahRow}
          contentContainerStyle={styles.listPad}
          initialNumToRender={16}
        />
      ) : tab === 'juz' ? (
        <FlatList
          data={juzList}
          keyExtractor={(item) => String(item.juz)}
          contentContainerStyle={styles.listPad}
          renderItem={({ item }) => {
            const done = settings.completedJuz.includes(item.juz);
            return (
              <Pressable
                onPress={() => openSurah(item.startSurahId, item.startAyah)}
                style={[
                  styles.surahRow,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <View
                  style={[
                    styles.numBadge,
                    {
                      backgroundColor: done ? palette.primary : palette.goldSoft,
                      borderColor: done ? palette.primary : palette.gold,
                    },
                  ]}
                >
                  <Text style={[styles.numText, { color: done ? palette.onPrimary : palette.primary }]}>
                    {item.juz}
                  </Text>
                </View>
                <View style={styles.surahMeta}>
                  <Text style={[styles.surahTr, { color: palette.text }]}>{item.juz}. Cüz</Text>
                  <Text style={[styles.surahSub, { color: palette.textSecondary }]}>
                    Başlangıç: {item.startSurahName} Suresi, {item.startAyah}. Ayet
                  </Text>
                </View>
                <Ionicons
                  name={done ? 'checkmark-circle' : 'chevron-forward'}
                  size={20}
                  color={done ? palette.success : palette.textMuted}
                />
              </Pressable>
            );
          }}
        />
      ) : (
        <FlatList
          data={settings.bookmarks}
          keyExtractor={(item) => `${item.surahId}:${item.ayahNumber}`}
          contentContainerStyle={styles.listPad}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Ionicons name="bookmark-outline" size={36} color={palette.textMuted} />
              <Text style={[styles.emptyTitle, { color: palette.text }]}>Henüz yer imi yok</Text>
              <Text style={[styles.emptyText, { color: palette.textSecondary }]}>
                Okuduğunuz ayetleri yer imlerine ekleyip kişisel notlar alabilirsiniz.
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const s = getSurahMeta(item.surahId);
            const a = getAyah(item.surahId, item.ayahNumber);
            return (
              <Pressable
                onPress={() => openSurah(item.surahId, item.ayahNumber)}
                style={[
                  styles.searchResultCard,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <Text style={[styles.searchResultRef, { color: palette.gold }]}>
                  {s.nameTr} Suresi, {item.ayahNumber}. Ayet
                </Text>
                <Text style={[styles.searchResultTr, { color: palette.text }]} numberOfLines={3}>
                  {a?.tr}
                </Text>
                {item.note ? (
                  <View style={[styles.notePill, { backgroundColor: palette.goldSoft }]}>
                    <Ionicons name="document-text-outline" size={13} color={palette.primary} />
                    <Text style={[styles.notePillText, { color: palette.primary }]}>
                      {item.note}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kicker: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    marginTop: 2,
  },
  hatimBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 99,
    borderWidth: 1,
  },
  hatimBtnText: {
    fontSize: 12,
    fontWeight: '700',
  },
  searchBox: {
    marginHorizontal: 18,
    marginBottom: 12,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  continueCard: {
    marginHorizontal: 18,
    marginBottom: 12,
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  continueLeft: { flex: 1, paddingRight: 10 },
  continueKicker: {
    color: '#E3BE6C',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  continueTitle: {
    color: '#FAF6EE',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 3,
  },
  continueSub: {
    color: '#CBE0D7',
    fontSize: 12,
    marginTop: 2,
  },
  continueIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#E3BE6C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabs: {
    marginHorizontal: 18,
    marginBottom: 10,
    padding: 4,
    borderRadius: 14,
    flexDirection: 'row',
  },
  tabItem: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabLabel: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  listPad: {
    paddingHorizontal: 18,
    paddingBottom: 120,
    gap: 10,
  },
  surahRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  numBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: {
    fontSize: 14,
    fontWeight: '800',
  },
  surahMeta: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  surahTr: { fontSize: 16, fontWeight: '700' },
  surahSub: { fontSize: 12, marginTop: 2 },
  surahAr: { fontSize: 20, fontWeight: '600' },
  searchSectionHeader: { marginBottom: 8 },
  sectionLabel: { fontSize: 12, fontWeight: '700', marginBottom: 4 },
  searchResultCard: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  searchResultRef: { fontSize: 12, fontWeight: '800' },
  searchResultAr: { fontSize: 20, textAlign: 'right', lineHeight: 34 },
  searchResultTr: { fontSize: 14, lineHeight: 21 },
  notePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    marginTop: 4,
  },
  notePillText: { fontSize: 12, fontWeight: '600', flex: 1 },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
    gap: 8,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700' },
  emptyText: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
});

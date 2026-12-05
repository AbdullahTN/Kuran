import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ESMAUL_HUSNA } from '@/data/esmaulHusna';
import { useAppState } from '@/context/AppStateContext';

export default function EsmaScreen() {
  const { palette } = useAppState();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    if (!q) return ESMAUL_HUSNA;
    return ESMAUL_HUSNA.filter(
      (item) =>
        item.name.toLocaleLowerCase('tr-TR').includes(q) ||
        item.meaning.toLocaleLowerCase('tr-TR').includes(q) ||
        String(item.id) === q
    );
  }, [query]);

  return (
    <View style={[styles.root, { backgroundColor: palette.bg }]}>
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
          placeholder="İsim veya anlam ara (örn. Rahmân, Şifa, Sabûr)..."
          placeholderTextColor={palette.textMuted}
          style={[styles.input, { color: palette.text }]}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View
            style={[
              styles.card,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <View style={[styles.numBox, { backgroundColor: palette.goldSoft }]}>
              <Text style={[styles.numText, { color: palette.primary }]}>{item.id}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: palette.text }]}>{item.name}</Text>
              <Text style={[styles.meaning, { color: palette.textSecondary }]}>
                {item.meaning}
              </Text>
            </View>
            <Text style={[styles.arabic, { color: palette.gold }]}>{item.arabic}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  searchBox: {
    margin: 16,
    marginBottom: 8,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: { flex: 1, fontSize: 14 },
  list: { padding: 16, paddingTop: 6, paddingBottom: 40, gap: 10 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  numBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numText: { fontSize: 13, fontWeight: '800' },
  name: { fontSize: 16, fontWeight: '800' },
  meaning: { fontSize: 12.5, lineHeight: 18, marginTop: 2 },
  arabic: { fontSize: 24, fontWeight: '700' },
});

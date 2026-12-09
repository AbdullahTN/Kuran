import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAppState } from '@/context/AppStateContext';

interface AyahShareModalProps {
  visible: boolean;
  onClose: () => void;
  surahName: string;
  ayahNumber: number;
  arabic: string;
  turkish: string;
  reflection?: string;
}

type CardTheme = 'emerald' | 'cream' | 'obsidian' | 'sapphire' | 'burgundy';

const CARD_THEMES: Record<
  CardTheme,
  { label: string; gradient: [string, string, string]; text: string; sub: string; gold: string }
> = {
  emerald: {
    label: 'Zümrüt',
    gradient: ['#0A392B', '#10533F', '#186B52'],
    text: '#FAF6EE',
    sub: '#D4E4DD',
    gold: '#E5BE6C',
  },
  cream: {
    label: 'Mushaf',
    gradient: ['#FBF7EE', '#F3E9D3', '#EADBB9'],
    text: '#1C2420',
    sub: '#4D5C55',
    gold: '#A87D28',
  },
  obsidian: {
    label: 'Gece',
    gradient: ['#0B1411', '#13221D', '#1B3029'],
    text: '#FAF6EE',
    sub: '#B8CAC3',
    gold: '#E5BE6C',
  },
  sapphire: {
    label: 'Safir',
    gradient: ['#0E2439', '#173857', '#204C73'],
    text: '#F5F7FA',
    sub: '#CBD9E6',
    gold: '#E5BE6C',
  },
  burgundy: {
    label: 'Yakut',
    gradient: ['#3A141E', '#571E2C', '#702739'],
    text: '#FAF4F5',
    sub: '#E6CDD3',
    gold: '#E5BE6C',
  },
};

export function AyahShareModal({
  visible,
  onClose,
  surahName,
  ayahNumber,
  arabic,
  turkish,
  reflection,
}: AyahShareModalProps) {
  const { palette } = useAppState();
  const [cardTheme, setCardTheme] = useState<CardTheme>('emerald');
  const [showArabic, setShowArabic] = useState(true);
  const [customNote, setCustomNote] = useState(reflection ?? '');
  const active = CARD_THEMES[cardTheme];

  const handleShareText = async () => {
    const body = [
      showArabic ? arabic : '',
      showArabic ? '' : '',
      `“${turkish}”`,
      customNote.trim() ? `\nTefekkür: ${customNote.trim()}` : '',
      `\n— ${surahName} Suresi, ${ayahNumber}. Ayet`,
      'Nur Kur’an • Hıfz & Tefekkür',
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await Share.share({ message: body });
    } catch {
      // dismissed
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
          <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: palette.text }]}>Ayet Kart Stüdyosu</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close-circle" size={26} color={palette.textMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <LinearGradient colors={active.gradient} style={styles.card}>
              <View style={[styles.ornamentLine, { backgroundColor: active.gold }]} />
              <Text style={[styles.cardTag, { color: active.gold }]}>
                NUR KUR’AN • {surahName.toUpperCase()} {ayahNumber}
              </Text>
              {showArabic ? (
                <Text style={[styles.cardArabic, { color: active.text }]}>{arabic}</Text>
              ) : null}
              <Text style={[styles.cardMeal, { color: active.sub }]}>“{turkish}”</Text>
              {customNote.trim() ? (
                <Text style={[styles.cardReflection, { color: active.sub }]}>
                  {customNote.trim()}
                </Text>
              ) : null}
              <View style={styles.cardFooter}>
                <Text style={[styles.cardRef, { color: active.gold }]}>
                  {surahName} Suresi, {ayahNumber}. Ayet
                </Text>
              </View>
            </LinearGradient>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.themeRow}
            >
              {(Object.keys(CARD_THEMES) as CardTheme[]).map((key) => {
                const selected = cardTheme === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => setCardTheme(key)}
                    style={[
                      styles.themeChip,
                      {
                        backgroundColor: selected ? palette.primary : palette.surface,
                        borderColor: selected ? palette.primary : palette.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.themeChipText,
                        { color: selected ? palette.onPrimary : palette.text },
                      ]}
                    >
                      {CARD_THEMES[key].label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.controlsRow}>
              <Pressable
                onPress={() => setShowArabic((v) => !v)}
                style={[
                  styles.toggleChip,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <Ionicons
                  name={showArabic ? 'eye' : 'eye-off-outline'}
                  size={15}
                  color={palette.primary}
                />
                <Text style={{ color: palette.text, fontSize: 12, fontWeight: '700' }}>
                  Arapça: {showArabic ? 'Açık' : 'Kapalı'}
                </Text>
              </Pressable>
            </View>

            <TextInput
              value={customNote}
              onChangeText={setCustomNote}
              placeholder="Kartın altına kişisel tefekkür notu ekle (isteğe bağlı)..."
              placeholderTextColor={palette.textMuted}
              style={[
                styles.noteInput,
                { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text },
              ]}
            />

            <Pressable
              onPress={handleShareText}
              style={[styles.shareBtn, { backgroundColor: palette.primary }]}
            >
              <Ionicons name="share-outline" size={20} color={palette.onPrimary} />
              <Text style={[styles.shareBtnText, { color: palette.onPrimary }]}>
                WhatsApp / Story / Mesaj ile Paylaş
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '88%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    padding: 20,
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  card: {
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    marginBottom: 14,
  },
  ornamentLine: {
    width: 44,
    height: 3,
    borderRadius: 2,
    marginBottom: 14,
  },
  cardTag: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 14,
  },
  cardArabic: {
    fontSize: 23,
    lineHeight: 40,
    textAlign: 'center',
    fontWeight: '600',
    marginBottom: 12,
  },
  cardMeal: {
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
    fontWeight: '500',
  },
  cardReflection: {
    fontSize: 12.5,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
    opacity: 0.9,
  },
  cardFooter: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(229,190,108,0.35)',
    width: '100%',
    alignItems: 'center',
  },
  cardRef: {
    fontSize: 12,
    fontWeight: '700',
  },
  themeRow: {
    gap: 8,
    marginBottom: 12,
  },
  themeChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  themeChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 10,
  },
  toggleChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  noteInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
    marginBottom: 14,
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 15,
    borderRadius: 16,
  },
  shareBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
});

import React, { useState } from 'react';
import { Modal, Pressable, Share, StyleSheet, Text, View } from 'react-native';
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

type CardTheme = 'emerald' | 'cream' | 'obsidian';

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
    label: 'Mushaf Krem',
    gradient: ['#FBF7EE', '#F3E9D3', '#EADBB9'],
    text: '#1C2420',
    sub: '#4D5C55',
    gold: '#A87D28',
  },
  obsidian: {
    label: 'Gece Altın',
    gradient: ['#0B1411', '#13221D', '#1B3029'],
    text: '#FAF6EE',
    sub: '#B8CAC3',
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
  const active = CARD_THEMES[cardTheme];

  const handleShareText = async () => {
    const body = [
      arabic,
      '',
      `“${turkish}”`,
      reflection ? `\n${reflection}` : '',
      `\n— ${surahName} Suresi, ${ayahNumber}. Ayet`,
      'Nur Kur’an ile paylaşıldı',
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
            <Text style={[styles.headerTitle, { color: palette.text }]}>Ayet Paylaşım Kartı</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close-circle" size={26} color={palette.textMuted} />
            </Pressable>
          </View>

          <LinearGradient colors={active.gradient} style={styles.card}>
            <View style={[styles.ornamentLine, { backgroundColor: active.gold }]} />
            <Text style={[styles.cardTag, { color: active.gold }]}>
              NUR KUR’AN • {surahName.toUpperCase()} {ayahNumber}
            </Text>
            <Text style={[styles.cardArabic, { color: active.text }]}>{arabic}</Text>
            <Text style={[styles.cardMeal, { color: active.sub }]}>“{turkish}”</Text>
            {reflection ? (
              <Text style={[styles.cardReflection, { color: active.sub }]}>{reflection}</Text>
            ) : null}
            <View style={styles.cardFooter}>
              <Text style={[styles.cardRef, { color: active.gold }]}>
                {surahName} Suresi, {ayahNumber}. Ayet
              </Text>
            </View>
          </LinearGradient>

          <View style={styles.themeRow}>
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
          </View>

          <Pressable
            onPress={handleShareText}
            style={[styles.shareBtn, { backgroundColor: palette.primary }]}
          >
            <Ionicons name="share-outline" size={20} color={palette.onPrimary} />
            <Text style={[styles.shareBtnText, { color: palette.onPrimary }]}>
              WhatsApp / Story / Mesaj ile Paylaş
            </Text>
          </Pressable>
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
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    padding: 20,
    paddingBottom: 34,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  card: {
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    marginBottom: 16,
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
    fontSize: 24,
    lineHeight: 42,
    textAlign: 'center',
    fontWeight: '600',
    marginBottom: 14,
  },
  cardMeal: {
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
    fontWeight: '500',
  },
  cardReflection: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 10,
    opacity: 0.88,
  },
  cardFooter: {
    marginTop: 18,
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
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  themeChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  themeChipText: {
    fontSize: 13,
    fontWeight: '600',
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

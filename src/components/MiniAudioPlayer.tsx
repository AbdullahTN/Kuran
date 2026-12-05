import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAudioPlayerContext } from '@/context/AudioPlayerContext';
import { useAppState } from '@/context/AppStateContext';
import { getSurahMeta } from '@/data/quran';
import { getReciterById } from '@/data/reciters';

export function MiniAudioPlayer({ bottomOffset = 12 }: { bottomOffset?: number }) {
  const router = useRouter();
  const { palette, settings } = useAppState();
  const {
    currentSurahId,
    currentAyahNumber,
    isPlaying,
    isBuffering,
    togglePlayPause,
    nextAyah,
    stopPlayback,
    sleepSecondsLeft,
  } = useAudioPlayerContext();

  if (!currentSurahId || !currentAyahNumber) return null;

  const surah = getSurahMeta(currentSurahId);
  const reciter = getReciterById(settings.selectedReciterId);

  return (
    <View
      style={[
        styles.wrapper,
        {
          bottom: bottomOffset,
          backgroundColor: palette.primaryDark,
          borderColor: palette.gold,
        },
      ]}
    >
      <Pressable
        style={styles.info}
        onPress={() =>
          router.push({
            pathname: '/surah/[id]',
            params: { id: String(currentSurahId), ayah: String(currentAyahNumber) },
          })
        }
      >
        <View style={[styles.badge, { backgroundColor: palette.gold }]}>
          <Ionicons name="musical-notes" size={14} color="#0A281F" />
        </View>
        <View style={styles.textCol}>
          <Text style={styles.title} numberOfLines={1}>
            {surah.nameTr} Suresi • {currentAyahNumber}. Ayet
          </Text>
          <Text style={styles.sub} numberOfLines={1}>
            {reciter.name}
            {sleepSecondsLeft ? ` • Uyku: ${Math.ceil(sleepSecondsLeft / 60)} dk` : ''}
          </Text>
        </View>
      </Pressable>

      <View style={styles.controls}>
        <Pressable onPress={togglePlayPause} style={styles.iconBtn} hitSlop={8}>
          <Ionicons
            name={isBuffering ? 'hourglass-outline' : isPlaying ? 'pause' : 'play'}
            size={20}
            color="#FAF6EE"
          />
        </Pressable>
        <Pressable onPress={nextAyah} style={styles.iconBtn} hitSlop={8}>
          <Ionicons name="play-skip-forward" size={18} color="#E2BC6B" />
        </Pressable>
        <Pressable onPress={stopPlayback} style={styles.iconBtn} hitSlop={8}>
          <Ionicons name="close" size={18} color="#AFC7BE" />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 14,
    right: 14,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  info: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginRight: 8,
  },
  badge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textCol: {
    flex: 1,
  },
  title: {
    color: '#FAF6EE',
    fontSize: 13,
    fontWeight: '700',
  },
  sub: {
    color: '#BDD3CA',
    fontSize: 11,
    marginTop: 1,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconBtn: {
    padding: 6,
  },
});

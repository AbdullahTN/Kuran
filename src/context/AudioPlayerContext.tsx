import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';
import { getAyah, getSurahAyahs, getSurahMeta } from '@/data/quran';
import { getAyahAudioUrl, getReciterById, getSurahAudioUrl, type Reciter } from '@/data/reciters';
import { useAppState } from '@/context/AppStateContext';
import { endLiveActivities, startOrUpdateLiveActivity } from '@/services/widgetSync';

export interface MemorizationLoop {
  enabled: boolean;
  startAyah: number;
  endAyah: number;
  repeatEachAyah: number;
}

interface AudioPlayerContextValue {
  currentSurahId: number | null;
  currentAyahNumber: number | null;
  isPlaying: boolean;
  isBuffering: boolean;
  playbackRate: number;
  sleepTimerMinutes: number | null;
  sleepSecondsLeft: number | null;
  memorization: MemorizationLoop;
  downloadingSurahId: number | null;
  playAyah: (surahId: number, ayahNumber: number, autoAdvance?: boolean) => void;
  togglePlayPause: () => void;
  stopPlayback: () => void;
  nextAyah: () => void;
  prevAyah: () => void;
  setPlaybackRate: (rate: number) => void;
  setSleepTimer: (minutes: number | null) => void;
  setMemorization: (loop: Partial<MemorizationLoop>) => void;
  downloadSurahOffline: (surahId: number) => Promise<boolean>;
  isSurahDownloaded: (surahId: number) => boolean;
}

const AudioPlayerContext = createContext<AudioPlayerContextValue | null>(null);

export function AudioPlayerProvider({ children }: { children: React.ReactNode }) {
  const { settings, markSurahDownloaded, recordAyahRead } = useAppState();
  const player = useAudioPlayer(null, { updateInterval: 400 });
  const status = useAudioPlayerStatus(player);

  const [currentSurahId, setCurrentSurahId] = useState<number | null>(null);
  const [currentAyahNumber, setCurrentAyahNumber] = useState<number | null>(null);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [playbackRate, setPlaybackRateState] = useState(1.0);
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number | null>(null);
  const [sleepSecondsLeft, setSleepSecondsLeft] = useState<number | null>(null);
  const [downloadingSurahId, setDownloadingSurahId] = useState<number | null>(null);
  const [memorization, setMemorizationState] = useState<MemorizationLoop>({
    enabled: false,
    startAyah: 1,
    endAyah: 5,
    repeatEachAyah: 3,
  });

  const repeatCounterRef = useRef(0);
  const lastFinishedKeyRef = useRef<string | null>(null);

  const reciter: Reciter = useMemo(
    () => getReciterById(settings.selectedReciterId),
    [settings.selectedReciterId]
  );

  // Configure iOS/Android background audio session
  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    }).catch(() => {});
  }, []);

  const loadAndPlay = useCallback(
    (surahId: number, ayahNumber: number, shouldAdvance = true) => {
      const ayah = getAyah(surahId, ayahNumber);
      if (!ayah) return;
      const surah = getSurahMeta(surahId);
      const url = getAyahAudioUrl(reciter, ayah.g);

      setCurrentSurahId(surahId);
      setCurrentAyahNumber(ayahNumber);
      setAutoAdvance(shouldAdvance);
      lastFinishedKeyRef.current = null;
      recordAyahRead(surahId, ayahNumber);

      try {
        player.replace({ uri: url });
        player.setPlaybackRate(playbackRate);
        if (Platform.OS !== 'web') {
          player.setActiveForLockScreen(true, {
            title: `${surah.nameTr} Suresi • ${ayahNumber}. Ayet`,
            artist: reciter.name,
            albumTitle: 'Nur Kur’an Tilavet',
          });
        }
        player.play();

        startOrUpdateLiveActivity(
          'recitation',
          `${surah.nameTr} • ${ayahNumber}. Ayet`,
          reciter.name,
          `${ayahNumber}/${surah.ayahCount}`
        );
      } catch {
        // Ignore transient playback error
      }
    },
    [player, playbackRate, reciter, recordAyahRead]
  );

  // Auto-advance & Memorization loop when an ayah finishes
  useEffect(() => {
    if (!status.didJustFinish || !currentSurahId || !currentAyahNumber) return;
    const finishedKey = `${currentSurahId}:${currentAyahNumber}:${status.currentTime}`;
    if (lastFinishedKeyRef.current === finishedKey) return;
    lastFinishedKeyRef.current = finishedKey;

    if (memorization.enabled) {
      if (repeatCounterRef.current + 1 < memorization.repeatEachAyah) {
        repeatCounterRef.current += 1;
        loadAndPlay(currentSurahId, currentAyahNumber, true);
        return;
      }
      repeatCounterRef.current = 0;
      const nextNum =
        currentAyahNumber < memorization.endAyah
          ? currentAyahNumber + 1
          : memorization.startAyah;
      loadAndPlay(currentSurahId, nextNum, true);
      return;
    }

    if (!autoAdvance) return;

    const ayahs = getSurahAyahs(currentSurahId);
    if (currentAyahNumber < ayahs.length) {
      loadAndPlay(currentSurahId, currentAyahNumber + 1, true);
    } else {
      endLiveActivities();
    }
  }, [status.didJustFinish, status.currentTime, currentSurahId, currentAyahNumber, autoAdvance, memorization, loadAndPlay]);

  // Sleep timer countdown
  useEffect(() => {
    if (sleepSecondsLeft === null) return;
    if (sleepSecondsLeft <= 0) {
      player.pause();
      setSleepTimerMinutes(null);
      setSleepSecondsLeft(null);
      endLiveActivities();
      return;
    }
    const id = setTimeout(() => {
      setSleepSecondsLeft((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => clearTimeout(id);
  }, [sleepSecondsLeft, player]);

  const togglePlayPause = useCallback(() => {
    if (status.playing) {
      player.pause();
    } else if (currentSurahId && currentAyahNumber) {
      player.play();
    }
  }, [status.playing, player, currentSurahId, currentAyahNumber]);

  const stopPlayback = useCallback(() => {
    player.pause();
    if (Platform.OS !== 'web') {
      try {
        player.setActiveForLockScreen(false);
      } catch {
        // ignore
      }
    }
    setCurrentSurahId(null);
    setCurrentAyahNumber(null);
    endLiveActivities();
  }, [player]);

  const nextAyah = useCallback(() => {
    if (!currentSurahId || !currentAyahNumber) return;
    const total = getSurahAyahs(currentSurahId).length;
    if (currentAyahNumber < total) {
      repeatCounterRef.current = 0;
      loadAndPlay(currentSurahId, currentAyahNumber + 1, autoAdvance);
    }
  }, [currentSurahId, currentAyahNumber, autoAdvance, loadAndPlay]);

  const prevAyah = useCallback(() => {
    if (!currentSurahId || !currentAyahNumber) return;
    if (currentAyahNumber > 1) {
      repeatCounterRef.current = 0;
      loadAndPlay(currentSurahId, currentAyahNumber - 1, autoAdvance);
    }
  }, [currentSurahId, currentAyahNumber, autoAdvance, loadAndPlay]);

  const setPlaybackRate = useCallback(
    (rate: number) => {
      setPlaybackRateState(rate);
      try {
        player.setPlaybackRate(rate);
      } catch {
        // ignore
      }
    },
    [player]
  );

  const setSleepTimer = useCallback((minutes: number | null) => {
    setSleepTimerMinutes(minutes);
    setSleepSecondsLeft(minutes ? minutes * 60 : null);
  }, []);

  const setMemorization = useCallback((loop: Partial<MemorizationLoop>) => {
    repeatCounterRef.current = 0;
    setMemorizationState((prev) => ({ ...prev, ...loop }));
  }, []);

  const downloadSurahOffline = useCallback(
    async (surahId: number): Promise<boolean> => {
      if (Platform.OS === 'web') {
        markSurahDownloaded(reciter.id, surahId);
        return true;
      }
      try {
        setDownloadingSurahId(surahId);
        const dir = new Directory(Paths.document, 'nur_audio', reciter.id);
        if (!dir.exists) {
          dir.create({ intermediates: true, idempotent: true });
        }
        const target = new File(dir, `surah_${surahId}.mp3`);
        const url = getSurahAudioUrl(reciter, surahId);
        await File.downloadFileAsync(url, target, { idempotent: true });
        markSurahDownloaded(reciter.id, surahId);
        return true;
      } catch {
        return false;
      } finally {
        setDownloadingSurahId(null);
      }
    },
    [reciter, markSurahDownloaded]
  );

  const isSurahDownloaded = useCallback(
    (surahId: number) => {
      const list = settings.downloadedSurahs[reciter.id] ?? [];
      return list.includes(surahId);
    },
    [settings.downloadedSurahs, reciter.id]
  );

  const value = useMemo<AudioPlayerContextValue>(
    () => ({
      currentSurahId,
      currentAyahNumber,
      isPlaying: status.playing,
      isBuffering: status.isBuffering,
      playbackRate,
      sleepTimerMinutes,
      sleepSecondsLeft,
      memorization,
      downloadingSurahId,
      playAyah: loadAndPlay,
      togglePlayPause,
      stopPlayback,
      nextAyah,
      prevAyah,
      setPlaybackRate,
      setSleepTimer,
      setMemorization,
      downloadSurahOffline,
      isSurahDownloaded,
    }),
    [
      currentSurahId,
      currentAyahNumber,
      status.playing,
      status.isBuffering,
      playbackRate,
      sleepTimerMinutes,
      sleepSecondsLeft,
      memorization,
      downloadingSurahId,
      loadAndPlay,
      togglePlayPause,
      stopPlayback,
      nextAyah,
      prevAyah,
      setPlaybackRate,
      setSleepTimer,
      setMemorization,
      downloadSurahOffline,
      isSurahDownloaded,
    ]
  );

  return <AudioPlayerContext.Provider value={value}>{children}</AudioPlayerContext.Provider>;
}

export function useAudioPlayerContext(): AudioPlayerContextValue {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) throw new Error('useAudioPlayerContext must be used inside AudioPlayerProvider');
  return ctx;
}

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { Magnetometer } from 'expo-sensors';
import * as Haptics from 'expo-haptics';
import { useAppState } from '@/context/AppStateContext';
import { calculatePrayerSummary, TURKEY_CITIES } from '@/services/prayerService';
import { endLiveActivities, startOrUpdateLiveActivity } from '@/services/widgetSync';

export default function IbadetScreen() {
  const { palette, settings, setCity } = useAppState();
  const [now, setNow] = useState(() => new Date());
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [heading, setHeading] = useState(0);
  const [sensorAvailable, setSensorAvailable] = useState(true);
  const [liveActivityOn, setLiveActivityOn] = useState(false);
  const alignedHapticRef = useRef(false);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const summary = useMemo(
    () => calculatePrayerSummary(settings.city, now),
    [settings.city, now]
  );

  // Live Magnetometer for Qibla Compass
  useEffect(() => {
    if (Platform.OS === 'web') {
      setSensorAvailable(false);
      return;
    }
    let sub: { remove: () => void } | null = null;
    Magnetometer.isAvailableAsync()
      .then((available) => {
        setSensorAvailable(available);
        if (!available) return;
        Magnetometer.setUpdateInterval(120);
        sub = Magnetometer.addListener((data) => {
          let angle = Math.atan2(data.y, data.x) * (180 / Math.PI);
          angle = angle - 90;
          if (angle < 0) angle += 360;
          setHeading(Math.round(angle));
        });
      })
      .catch(() => setSensorAvailable(false));

    return () => {
      sub?.remove();
    };
  }, []);

  const qiblaDelta = useMemo(() => {
    let diff = (summary.qiblaDirection - heading + 360) % 360;
    if (diff > 180) diff -= 360;
    return diff;
  }, [summary.qiblaDirection, heading]);

  const isAligned = Math.abs(qiblaDelta) <= 6;

  useEffect(() => {
    if (isAligned && !alignedHapticRef.current && settings.hapticsEnabled && Platform.OS !== 'web') {
      alignedHapticRef.current = true;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else if (!isAligned) {
      alignedHapticRef.current = false;
    }
  }, [isAligned, settings.hapticsEnabled]);

  const handleUseGps = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Konum', 'Web önizlemede şehir listesinden seçim yapabilirsiniz.');
      return;
    }
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (perm.status !== 'granted') {
        Alert.alert('İzin Gerekli', 'Otomatik konum için konum izni vermeniz gerekiyor.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({});
      const rev = await Location.reverseGeocodeAsync({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      const label = rev[0]?.city || rev[0]?.subregion || 'Konumum';
      setCity({
        name: label,
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      setCityModalOpen(false);
    } catch {
      Alert.alert('Konum Alınamadı', 'Şehir listesinden manuel seçim yapabilirsiniz.');
    }
  };

  const togglePrayerLiveActivity = () => {
    if (liveActivityOn) {
      endLiveActivities();
      setLiveActivityOn(false);
      return;
    }
    startOrUpdateLiveActivity(
      'prayer',
      `${summary.nextPrayer.label} Vaktine Kalan`,
      `${settings.city.name} • Vakit: ${summary.nextPrayer.formatted}`,
      summary.countdownText
    );
    setLiveActivityOn(true);
    if (Platform.OS !== 'ios') {
      Alert.alert(
        'Dynamic Island & Live Activity',
        'Canlı vakit geri sayımı iPhone (iOS 16.2+) cihazlarda Dinamik Ada ve Kilit Ekranında görünür.'
      );
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.kicker, { color: palette.gold }]}>DİYANET UYUMLU</Text>
            <Text style={[styles.title, { color: palette.text }]}>Namaz & Kıble</Text>
          </View>
          <Pressable
            onPress={() => setCityModalOpen(true)}
            style={[styles.cityBtn, { backgroundColor: palette.surface, borderColor: palette.border }]}
          >
            <Ionicons name="location-outline" size={16} color={palette.primary} />
            <Text style={[styles.cityBtnText, { color: palette.text }]}>{settings.city.name}</Text>
            <Ionicons name="chevron-down" size={14} color={palette.textMuted} />
          </Pressable>
        </View>

        {/* Next Prayer Hero */}
        <LinearGradient colors={palette.heroGradient} style={styles.heroCard}>
          <View style={styles.rowBetween}>
            <Text style={styles.heroKicker}>SIRADAKİ VAKİT • {summary.nextPrayer.label.toUpperCase()}</Text>
            <Text style={styles.heroTime}>{summary.nextPrayer.formatted}</Text>
          </View>
          <Text style={styles.countdown}>{summary.countdownText}</Text>
          <View style={styles.heroBottom}>
            <Text style={styles.heroCity}>{settings.city.name} için hesaplandı</Text>
            <Pressable onPress={togglePrayerLiveActivity} style={styles.liveBtn}>
              <Ionicons
                name={liveActivityOn ? 'radio' : 'phone-portrait-outline'}
                size={14}
                color="#0A2D22"
              />
              <Text style={styles.liveBtnText}>
                {liveActivityOn ? 'Dinamik Ada Aktif' : 'Dinamik Ada’ya Sabitle'}
              </Text>
            </Pressable>
          </View>
        </LinearGradient>

        {/* 6 Prayer Times Grid */}
        <View style={[styles.scheduleCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          {summary.items.map((item, idx) => {
            const isNext = item.key === summary.nextPrayer.key;
            return (
              <View
                key={item.key}
                style={[
                  styles.prayerRow,
                  idx < summary.items.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: palette.border,
                  },
                  isNext && { backgroundColor: palette.goldSoft, borderRadius: 12 },
                ]}
              >
                <View style={styles.rowLeft}>
                  <Ionicons
                    name={isNext ? 'notifications' : 'time-outline'}
                    size={17}
                    color={isNext ? palette.primary : palette.textMuted}
                  />
                  <Text
                    style={[
                      styles.prayerName,
                      { color: isNext ? palette.primary : palette.text },
                    ]}
                  >
                    {item.label}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.prayerVal,
                    { color: isNext ? palette.primary : palette.text },
                  ]}
                >
                  {item.formatted}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Interactive Qibla Compass */}
        <View
          style={[
            styles.qiblaCard,
            {
              backgroundColor: palette.surface,
              borderColor: isAligned ? palette.success : palette.border,
            },
          ]}
        >
          <View style={styles.rowBetween}>
            <View>
              <Text style={[styles.kicker, { color: palette.gold }]}>KIBLE PUSULASI</Text>
              <Text style={[styles.qiblaHeading, { color: palette.text }]}>
                Kâbe Açısı: {Math.round(summary.qiblaDirection)}°
              </Text>
            </View>
            <View
              style={[
                styles.alignPill,
                { backgroundColor: isAligned ? palette.success : palette.surfaceSoft },
              ]}
            >
              <Text
                style={{
                  color: isAligned ? '#FFF' : palette.textSecondary,
                  fontSize: 11.5,
                  fontWeight: '700',
                }}
              >
                {isAligned ? 'Kıbleye Hizalandı ✓' : `${Math.abs(Math.round(qiblaDelta))}° çevir`}
              </Text>
            </View>
          </View>

          <View style={styles.compassWrap}>
            <View
              style={[
                styles.compassRing,
                {
                  borderColor: isAligned ? palette.success : palette.gold,
                  backgroundColor: palette.bg,
                },
              ]}
            >
              <Text style={[styles.cardinalN, { color: palette.textMuted }]}>K</Text>
              <Text style={[styles.cardinalS, { color: palette.textMuted }]}>G</Text>
              <Text style={[styles.cardinalE, { color: palette.textMuted }]}>D</Text>
              <Text style={[styles.cardinalW, { color: palette.textMuted }]}>B</Text>

              <View
                style={[
                  styles.needleContainer,
                  { transform: [{ rotate: `${qiblaDelta}deg` }] },
                ]}
              >
                <View style={[styles.needleTip, { backgroundColor: palette.primary }]}>
                  <Ionicons name="navigate" size={24} color="#E4BE6B" />
                </View>
              </View>
            </View>
          </View>

          <Text style={[styles.compassHint, { color: palette.textSecondary }]}>
            {sensorAvailable
              ? 'Telefonu yere paralel tutun. Kıbleye tam döndüğünüzde hafif titreşimle bildirilir.'
              : `Pusula sensörü yalnızca mobil cihazlarda aktiftir. ${settings.city.name} için Kıble açısı kuzeyden saat yönünde ${Math.round(summary.qiblaDirection)}°.’dir.`}
          </Text>
        </View>
      </ScrollView>

      {/* City Picker Modal */}
      <Modal
        visible={cityModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setCityModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { backgroundColor: palette.bg, borderColor: palette.border }]}>
            <View style={styles.rowBetween}>
              <Text style={[styles.modalTitle, { color: palette.text }]}>Şehir Seçin</Text>
              <Pressable onPress={() => setCityModalOpen(false)} hitSlop={8}>
                <Ionicons name="close-circle" size={26} color={palette.textMuted} />
              </Pressable>
            </View>

            <Pressable
              onPress={handleUseGps}
              style={[styles.gpsBtn, { backgroundColor: palette.primary }]}
            >
              <Ionicons name="locate" size={18} color={palette.onPrimary} />
              <Text style={[styles.gpsBtnText, { color: palette.onPrimary }]}>
                GPS ile Otomatik Bul
              </Text>
            </Pressable>

            <ScrollView style={{ marginTop: 10 }}>
              {TURKEY_CITIES.map((c) => {
                const selected = c.name === settings.city.name;
                return (
                  <Pressable
                    key={c.name}
                    onPress={() => {
                      setCity(c);
                      setCityModalOpen(false);
                    }}
                    style={[
                      styles.cityRow,
                      {
                        backgroundColor: selected ? palette.goldSoft : palette.surface,
                        borderColor: palette.border,
                      },
                    ]}
                  >
                    <Text style={{ color: palette.text, fontWeight: '700', fontSize: 15 }}>
                      {c.name}
                    </Text>
                    {selected ? (
                      <Ionicons name="checkmark-circle" size={20} color={palette.primary} />
                    ) : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  title: { fontSize: 25, fontWeight: '800', marginTop: 2 },
  cityBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 99,
    borderWidth: 1,
  },
  cityBtnText: { fontSize: 13, fontWeight: '700' },
  heroCard: {
    borderRadius: 24,
    padding: 20,
    gap: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroKicker: { color: '#E4BE6B', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  heroTime: { color: '#FAF6EE', fontSize: 15, fontWeight: '700' },
  countdown: {
    color: '#FAF6EE',
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  heroBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  heroCity: { color: '#C7DDD4', fontSize: 12 },
  liveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#E4BE6B',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
  },
  liveBtnText: { color: '#0A2D22', fontSize: 11.5, fontWeight: '800' },
  scheduleCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 8,
  },
  prayerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 13,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  prayerName: { fontSize: 15, fontWeight: '700' },
  prayerVal: { fontSize: 16, fontWeight: '800' },
  qiblaCard: {
    borderRadius: 22,
    borderWidth: 1.5,
    padding: 18,
    gap: 14,
  },
  qiblaHeading: { fontSize: 17, fontWeight: '800', marginTop: 2 },
  alignPill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 99 },
  compassWrap: { alignItems: 'center', paddingVertical: 8 },
  compassRing: {
    width: 196,
    height: 196,
    borderRadius: 98,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardinalN: { position: 'absolute', top: 10, fontSize: 12, fontWeight: '800' },
  cardinalS: { position: 'absolute', bottom: 10, fontSize: 12, fontWeight: '800' },
  cardinalE: { position: 'absolute', right: 12, fontSize: 12, fontWeight: '800' },
  cardinalW: { position: 'absolute', left: 12, fontSize: 12, fontWeight: '800' },
  needleContainer: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  needleTip: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compassHint: { fontSize: 12.5, textAlign: 'center', lineHeight: 18 },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    maxHeight: '75%',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderTopWidth: 1,
    padding: 20,
    paddingBottom: 30,
  },
  modalTitle: { fontSize: 18, fontWeight: '800' },
  gpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
    marginTop: 14,
  },
  gpsBtnText: { fontSize: 14, fontWeight: '700' },
  cityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
});

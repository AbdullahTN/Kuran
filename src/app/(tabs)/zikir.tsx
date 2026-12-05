import React, { useMemo, useState } from 'react';
import {
  Modal,
  Platform,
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
import * as Haptics from 'expo-haptics';
import { useAppState } from '@/context/AppStateContext';

export default function ZikirScreen() {
  const {
    palette,
    settings,
    incrementZikir,
    resetActiveZikir,
    setActiveZikirId,
    addCustomZikir,
    toggleHaptics,
  } = useAppState();

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customTarget, setCustomTarget] = useState('33');

  const active = useMemo(
    () =>
      settings.zikirPresets.find((z) => z.id === settings.activeZikirId) ??
      settings.zikirPresets[0],
    [settings.zikirPresets, settings.activeZikirId]
  );

  const cycleCount = active.count % active.target;
  const completedRounds = Math.floor(active.count / active.target);

  const handleTap = () => {
    const { reachedTarget } = incrementZikir();
    if (settings.hapticsEnabled && Platform.OS !== 'web') {
      if (reachedTarget) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
    }
  };

  const handleSaveCustom = () => {
    if (!customTitle.trim()) return;
    addCustomZikir(customTitle, Number(customTarget) || 33);
    setCustomTitle('');
    setCustomTarget('33');
    setAddModalOpen(false);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: palette.bg }]} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.kicker, { color: palette.gold }]}>HAPTIC TESBİH</Text>
          <Text style={[styles.title, { color: palette.text }]}>Zikirmatik</Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={toggleHaptics}
            style={[styles.iconPill, { backgroundColor: palette.surface, borderColor: palette.border }]}
          >
            <Ionicons
              name={settings.hapticsEnabled ? 'pulse' : 'volume-mute-outline'}
              size={18}
              color={settings.hapticsEnabled ? palette.primary : palette.textMuted}
            />
          </Pressable>
          <Pressable
            onPress={() => setAddModalOpen(true)}
            style={[styles.iconPill, { backgroundColor: palette.goldSoft, borderColor: palette.gold }]}
          >
            <Ionicons name="add" size={20} color={palette.primary} />
          </Pressable>
        </View>
      </View>

      {/* Preset Selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.presetRow}
        style={styles.presetScroll}
      >
        {settings.zikirPresets.map((item) => {
          const selected = item.id === active.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => setActiveZikirId(item.id)}
              style={[
                styles.presetChip,
                {
                  backgroundColor: selected ? palette.primary : palette.surface,
                  borderColor: selected ? palette.primary : palette.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.presetText,
                  { color: selected ? palette.onPrimary : palette.text },
                ]}
              >
                {item.title} ({item.target})
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Active Zikir Display & Giant Tactile Ring */}
      <View style={styles.centerStage}>
        <Text style={[styles.arabicTitle, { color: palette.primary }]}>{active.arabic}</Text>
        <Text style={[styles.latinTitle, { color: palette.textSecondary }]}>
          {active.title} • Hedef: {active.target} • Tur: {completedRounds}
        </Text>

        <Pressable
          onPress={handleTap}
          style={({ pressed }) => [
            styles.tapOuter,
            {
              borderColor: palette.gold,
              transform: [{ scale: pressed ? 0.96 : 1 }],
            },
          ]}
        >
          <LinearGradient colors={palette.heroGradient} style={styles.tapInner}>
            <Text style={styles.countBig}>{active.count}</Text>
            <Text style={styles.countProgress}>
              {cycleCount === 0 && active.count > 0 ? active.target : cycleCount} / {active.target}
            </Text>
            <Text style={styles.tapHint}>Zikir için dokun</Text>
          </LinearGradient>
        </Pressable>

        <View style={styles.bottomControls}>
          <View
            style={[
              styles.statPill,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.statLabel, { color: palette.textMuted }]}>TOPLAM ZİKİR</Text>
            <Text style={[styles.statVal, { color: palette.text }]}>
              {settings.totalLifetimeZikir}
            </Text>
          </View>

          <Pressable
            onPress={resetActiveZikir}
            style={[
              styles.resetBtn,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Ionicons name="refresh-outline" size={18} color={palette.textSecondary} />
            <Text style={[styles.resetText, { color: palette.textSecondary }]}>Sıfırla</Text>
          </Pressable>
        </View>
      </View>

      {/* Add Custom Zikir Modal */}
      <Modal
        visible={addModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setAddModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.dialog, { backgroundColor: palette.bg, borderColor: palette.border }]}>
            <Text style={[styles.dialogTitle, { color: palette.text }]}>Özel Zikir Ekle</Text>
            <TextInput
              value={customTitle}
              onChangeText={setCustomTitle}
              placeholder="Örn: Yâ Fettâh veya Hasbünallah"
              placeholderTextColor={palette.textMuted}
              style={[
                styles.input,
                { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text },
              ]}
            />
            <TextInput
              value={customTarget}
              onChangeText={setCustomTarget}
              keyboardType="number-pad"
              placeholder="Hedef sayı (örn. 33, 99, 100)"
              placeholderTextColor={palette.textMuted}
              style={[
                styles.input,
                { backgroundColor: palette.surface, borderColor: palette.border, color: palette.text },
              ]}
            />
            <View style={styles.dialogRow}>
              <Pressable
                onPress={() => setAddModalOpen(false)}
                style={[styles.dialogBtn, { backgroundColor: palette.surfaceSoft }]}
              >
                <Text style={{ color: palette.text, fontWeight: '700' }}>İptal</Text>
              </Pressable>
              <Pressable
                onPress={handleSaveCustom}
                style={[styles.dialogBtn, { backgroundColor: palette.primary }]}
              >
                <Text style={{ color: palette.onPrimary, fontWeight: '700' }}>Ekle</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    paddingHorizontal: 18,
    paddingTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { fontSize: 26, fontWeight: '800', marginTop: 2 },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconPill: {
    width: 40,
    height: 40,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetScroll: { maxHeight: 54, marginTop: 12 },
  presetRow: { paddingHorizontal: 18, gap: 8, alignItems: 'center' },
  presetChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 99,
    borderWidth: 1,
  },
  presetText: { fontSize: 13, fontWeight: '700' },
  centerStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingBottom: 90,
  },
  arabicTitle: {
    fontSize: 30,
    fontWeight: '700',
    textAlign: 'center',
  },
  latinTitle: {
    fontSize: 13.5,
    fontWeight: '600',
    marginTop: 6,
    marginBottom: 24,
  },
  tapOuter: {
    width: 248,
    height: 248,
    borderRadius: 124,
    borderWidth: 4,
    padding: 8,
    shadowColor: '#0A3528',
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
  },
  tapInner: {
    flex: 1,
    borderRadius: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBig: {
    color: '#FAF6EE',
    fontSize: 66,
    fontWeight: '800',
  },
  countProgress: {
    color: '#E4BE6B',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 2,
  },
  tapHint: {
    color: '#B8D0C6',
    fontSize: 12,
    marginTop: 12,
  },
  bottomControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 28,
  },
  statPill: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 10,
    alignItems: 'center',
  },
  statLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  statVal: { fontSize: 17, fontWeight: '800', marginTop: 2 },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 18,
    paddingVertical: 15,
  },
  resetText: { fontSize: 14, fontWeight: '700' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.52)',
    justifyContent: 'center',
    padding: 20,
  },
  dialog: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  dialogTitle: { fontSize: 18, fontWeight: '800' },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
  },
  dialogRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  dialogBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
});

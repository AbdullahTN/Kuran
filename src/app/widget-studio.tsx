import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppState } from '@/context/AppStateContext';
import { buildWidgetPropsForDate } from '@/services/widgetSync';
import { WidgetPreviewCard } from '@/components/WidgetPreviewCard';
import type { WidgetVisualStyle } from '@/widgets/DailyVerseWidget';

type PreviewSize = 'small' | 'medium' | 'large' | 'lockscreen';

export default function WidgetStudioScreen() {
  const router = useRouter();
  const { palette, settings, trial, setWidgetStyle, simulateTrialState } = useAppState();
  const [previewSize, setPreviewSize] = useState<PreviewSize>('medium');

  const previewProps = useMemo(
    () => buildWidgetPropsForDate(new Date(), trial, settings.widgetStyle),
    [trial, settings.widgetStyle]
  );

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: palette.bg }]}
      contentContainerStyle={styles.scroll}
    >
      {/* Trial / Pro status header */}
      <View
        style={[
          styles.statusCard,
          {
            backgroundColor: trial.isWidgetUnlocked ? palette.surface : palette.goldSoft,
            borderColor: trial.isWidgetUnlocked ? palette.border : palette.gold,
          },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text style={[styles.kicker, { color: palette.gold }]}>
            APPLE WIDGETKIT DURUMU
          </Text>
          <Text style={[styles.statusTitle, { color: palette.text }]}>
            {trial.isPro
              ? 'Nur Pro Aktif — Sınırsız Widget'
              : trial.isTrialActive
                ? `14 Günlük Ücretsiz Deneme: ${trial.daysRemaining} Gün Kaldı`
                : '14 Günlük Deneme Sona Erdi (Widget Kilitli)'}
          </Text>
          <Text style={[styles.statusSub, { color: palette.textSecondary }]}>
            {trial.isPro
              ? 'Ana ekran, Kilit ekranı ve StandBy widget’ları her gece 00:01’de otomatik yenilenir.'
              : trial.isTrialActive
                ? 'Kredi kartı gerekmeden 14 gün boyunca tüm widget boyutlarını kullanabilirsiniz.'
                : 'Widget’ınız 15. günde otomatik olarak kilitlenir. Pro ile anında devam edin.'}
          </Text>
        </View>
        {!trial.isPro ? (
          <Pressable
            onPress={() => router.push('/paywall')}
            style={[styles.unlockBtn, { backgroundColor: palette.primary }]}
          >
            <Text style={{ color: palette.onPrimary, fontSize: 12, fontWeight: '800' }}>
              Pro’yu Aç
            </Text>
          </Pressable>
        ) : null}
      </View>

      {/* Size Selector */}
      <View style={[styles.segmentRow, { backgroundColor: palette.surfaceSoft }]}>
        {(
          [
            { key: 'small', label: 'Küçük' },
            { key: 'medium', label: 'Orta' },
            { key: 'large', label: 'Büyük' },
            { key: 'lockscreen', label: 'Kilit Ekranı' },
          ] as Array<{ key: PreviewSize; label: string }>
        ).map((s) => (
          <Pressable
            key={s.key}
            onPress={() => setPreviewSize(s.key)}
            style={[
              styles.segmentBtn,
              previewSize === s.key && { backgroundColor: palette.surface },
            ]}
          >
            <Text
              style={{
                color: previewSize === s.key ? palette.primary : palette.textSecondary,
                fontSize: 12,
                fontWeight: '700',
              }}
            >
              {s.label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Live Preview */}
      <WidgetPreviewCard props={previewProps} size={previewSize} />

      {/* Visual Style Selector */}
      <Text style={[styles.sectionTitle, { color: palette.text }]}>Widget Renk Teması</Text>
      <View style={styles.styleRow}>
        {(
          [
            { key: 'emerald', label: 'Zümrüt Yeşili', dot: '#0E4D3B', proOnly: false },
            { key: 'cream', label: 'Mushaf Krem', dot: '#EADBB9', proOnly: true },
            { key: 'obsidian', label: 'Gece Altın', dot: '#0D1714', proOnly: true },
          ] as Array<{ key: WidgetVisualStyle; label: string; dot: string; proOnly: boolean }>
        ).map((st) => {
          const selected = settings.widgetStyle === st.key;
          const locked = st.proOnly && !trial.isPro;
          return (
            <Pressable
              key={st.key}
              onPress={() => {
                if (locked) {
                  router.push('/paywall');
                  return;
                }
                setWidgetStyle(st.key);
              }}
              style={[
                styles.styleChip,
                {
                  backgroundColor: selected ? palette.goldSoft : palette.surface,
                  borderColor: selected ? palette.gold : palette.border,
                },
              ]}
            >
              <View style={[styles.colorDot, { backgroundColor: st.dot }]} />
              <Text style={{ color: palette.text, fontSize: 12.5, fontWeight: '700' }}>
                {st.label}
              </Text>
              {locked ? <Ionicons name="lock-closed" size={12} color={palette.gold} /> : null}
            </Pressable>
          );
        })}
      </View>

      {/* How to add on iPhone */}
      <View
        style={[
          styles.guideCard,
          { backgroundColor: palette.surface, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: palette.text, marginTop: 0 }]}>
          iPhone’a Nasıl Eklenir?
        </Text>
        <Text style={[styles.guideStep, { color: palette.textSecondary }]}>
          1. iPhone Ana Ekranında boş bir alana uzun basın.
        </Text>
        <Text style={[styles.guideStep, { color: palette.textSecondary }]}>
          2. Sol üst köşedeki “Düzenle → Araç Takımı Ekle (+)” butonuna dokunun.
        </Text>
        <Text style={[styles.guideStep, { color: palette.textSecondary }]}>
          3. Arama çubuğuna “Nur Kur’an” yazıp Küçük, Orta veya Büyük Günün Ayeti’ni seçin.
        </Text>
        <Text style={[styles.guideStep, { color: palette.textSecondary }]}>
          4. Kilit Ekranı için: Kilit ekranına uzun basın → Özelleştir → Saat altına Günün Ayeti ekleyin.
        </Text>
      </View>

      {/* Live 14-day Trial Simulator (dev builds only — hidden in App Store release) */}
      {__DEV__ ? (
        <View
          style={[
            styles.guideCard,
            { backgroundColor: palette.surfaceSoft, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.kicker, { color: palette.gold }]}>CANLI TEST SİMÜLATÖRÜ</Text>
          <Text style={[styles.statusSub, { color: palette.textSecondary }]}>
            14 günlük ücretsiz deneme ve 15. gün kilit davranışını anında test edin:
          </Text>
          <View style={styles.simRow}>
            <Pressable
              onPress={() => simulateTrialState('day1')}
              style={[styles.simBtn, { backgroundColor: palette.surface, borderColor: palette.border }]}
            >
              <Text style={{ color: palette.text, fontSize: 11.5, fontWeight: '700' }}>1. Gün</Text>
            </Pressable>
            <Pressable
              onPress={() => simulateTrialState('day13')}
              style={[styles.simBtn, { backgroundColor: palette.surface, borderColor: palette.border }]}
            >
              <Text style={{ color: palette.text, fontSize: 11.5, fontWeight: '700' }}>Son Gün</Text>
            </Pressable>
            <Pressable
              onPress={() => simulateTrialState('expired')}
              style={[styles.simBtn, { backgroundColor: palette.surface, borderColor: palette.danger }]}
            >
              <Text style={{ color: palette.danger, fontSize: 11.5, fontWeight: '700' }}>
                15. Gün (Kilit)
              </Text>
            </Pressable>
            <Pressable
              onPress={() => simulateTrialState('pro')}
              style={[styles.simBtn, { backgroundColor: palette.primary, borderColor: palette.primary }]}
            >
              <Text style={{ color: palette.onPrimary, fontSize: 11.5, fontWeight: '700' }}>
                Pro Aktif
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { padding: 18, paddingBottom: 60, gap: 16 },
  statusCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  kicker: { fontSize: 10.5, fontWeight: '800', letterSpacing: 1 },
  statusTitle: { fontSize: 15, fontWeight: '800', marginTop: 3 },
  statusSub: { fontSize: 12, lineHeight: 17, marginTop: 3 },
  unlockBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  segmentRow: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', marginTop: 4 },
  styleRow: { flexDirection: 'row', gap: 8 },
  styleChip: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 6,
  },
  colorDot: { width: 22, height: 22, borderRadius: 11, borderWidth: 1, borderColor: '#C59A42' },
  guideCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  guideStep: { fontSize: 13, lineHeight: 19 },
  simRow: { flexDirection: 'row', gap: 6, marginTop: 4 },
  simBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
});

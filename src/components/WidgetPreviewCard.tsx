import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import type { DailyVerseWidgetProps } from '@/widgets/DailyVerseWidget';

interface WidgetPreviewCardProps {
  props: DailyVerseWidgetProps;
  size: 'small' | 'medium' | 'large' | 'lockscreen';
}

export function WidgetPreviewCard({ props, size }: WidgetPreviewCardProps) {
  const gradient: [string, string] =
    props.visualStyle === 'cream'
      ? ['#FAF6EE', '#EFE4CE']
      : props.visualStyle === 'obsidian'
        ? ['#0B1512', '#172A23']
        : ['#0B3E2F', '#15624B'];

  const textColor = props.visualStyle === 'cream' ? '#1A2420' : '#FAF6EE';
  const subColor = props.visualStyle === 'cream' ? '#4F6059' : '#CFE2DA';
  const goldColor = props.visualStyle === 'cream' ? '#AD812A' : '#E3BD6B';

  if (size === 'lockscreen') {
    return (
      <View style={styles.lockFrame}>
        <Text style={styles.lockClock}>09:41</Text>
        <View style={styles.lockWidgetBox}>
          {props.isLocked ? (
            <>
              <View style={styles.rowBetween}>
                <Text style={styles.lockLabel}>Günün Ayeti • Nur Pro</Text>
                <Ionicons name="lock-closed" size={12} color="#E3BD6B" />
              </View>
              <Text style={styles.lockText} numberOfLines={2}>
                14 günlük ücretsiz deneme bitti. Devam etmek için Pro’yu açın.
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.lockLabel}>
                {props.surahName} • {props.ayahNumber}. Ayet
              </Text>
              <Text style={styles.lockText} numberOfLines={3}>
                {props.shortQuote || props.turkish}
              </Text>
            </>
          )}
        </View>
      </View>
    );
  }

  const heightStyle =
    size === 'small' ? styles.smallBox : size === 'large' ? styles.largeBox : styles.mediumBox;

  return (
    <LinearGradient colors={gradient} style={[styles.widgetBox, heightStyle]}>
      {props.isLocked ? (
        <View style={styles.lockedContainer}>
          <View style={styles.rowBetween}>
            <Text style={[styles.kicker, { color: goldColor }]}>NUR KUR’AN PRO</Text>
            <Ionicons name="lock-closed" size={14} color={goldColor} />
          </View>
          <View>
            <Text style={[styles.lockedTitle, { color: textColor }]}>
              14 günlük widget denemeniz sona erdi
            </Text>
            <Text style={[styles.lockedDesc, { color: subColor }]} numberOfLines={2}>
              Ana ekran ve kilit ekranında Günün Ayeti’ne devam etmek için Pro’ya geçin.
            </Text>
          </View>
          <Text style={[styles.cta, { color: goldColor }]}>Pro’yu Aç →</Text>
        </View>
      ) : (
        <View style={styles.contentWrap}>
          <View style={styles.rowBetween}>
            <Text style={[styles.kicker, { color: goldColor }]} numberOfLines={1}>
              GÜNÜN AYETİ {size !== 'small' ? `• ${props.surahName.toUpperCase()} ${props.ayahNumber}` : ''}
            </Text>
            {!props.isPro && props.trialDaysLeft > 0 && size !== 'small' ? (
              <View style={styles.trialPill}>
                <Text style={styles.trialPillText}>{props.trialDaysLeft} gün ücretsiz</Text>
              </View>
            ) : null}
          </View>

          {size !== 'small' ? (
            <Text
              style={[
                styles.arabic,
                { color: textColor, fontSize: size === 'large' ? 22 : 17 },
              ]}
              numberOfLines={size === 'large' ? 3 : 2}
            >
              {props.arabic}
            </Text>
          ) : null}

          <Text
            style={[
              styles.meal,
              { color: size === 'small' ? textColor : subColor, fontSize: size === 'large' ? 14 : 12.5 },
            ]}
            numberOfLines={size === 'large' ? 4 : size === 'small' ? 4 : 2}
          >
            “{props.turkish}”
          </Text>

          {size === 'large' ? (
            <Text style={[styles.reflection, { color: subColor }]} numberOfLines={2}>
              {props.reflection}
            </Text>
          ) : null}

          <View style={styles.rowBetween}>
            <Text style={[styles.footerRef, { color: goldColor }]}>
              {props.surahName}, {props.ayahNumber}
            </Text>
            {size !== 'small' ? (
              <Text style={[styles.footerAction, { color: subColor }]}>Dinle & Oku →</Text>
            ) : null}
          </View>
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  widgetBox: {
    borderRadius: 24,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  smallBox: {
    width: 170,
    height: 170,
    alignSelf: 'center',
  },
  mediumBox: {
    width: '100%',
    minHeight: 166,
  },
  largeBox: {
    width: '100%',
    minHeight: 280,
  },
  contentWrap: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 8,
  },
  lockedContainer: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  kicker: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  trialPill: {
    backgroundColor: 'rgba(227,189,107,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 99,
  },
  trialPillText: {
    color: '#E3BD6B',
    fontSize: 10,
    fontWeight: '700',
  },
  arabic: {
    textAlign: 'right',
    fontWeight: '600',
    lineHeight: 32,
  },
  meal: {
    lineHeight: 19,
    fontWeight: '500',
  },
  reflection: {
    fontSize: 12,
    lineHeight: 17,
    opacity: 0.85,
  },
  footerRef: {
    fontSize: 11,
    fontWeight: '700',
  },
  footerAction: {
    fontSize: 11,
    fontWeight: '600',
  },
  lockedTitle: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  lockedDesc: {
    fontSize: 12,
    lineHeight: 17,
  },
  cta: {
    fontSize: 12,
    fontWeight: '800',
  },
  lockFrame: {
    backgroundColor: '#121D1A',
    borderRadius: 24,
    padding: 20,
    alignItems: 'center',
  },
  lockClock: {
    color: '#FAF6EE',
    fontSize: 48,
    fontWeight: '700',
    letterSpacing: -1,
    marginBottom: 14,
  },
  lockWidgetBox: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14,
    padding: 12,
    gap: 4,
  },
  lockLabel: {
    color: '#E3BD6B',
    fontSize: 11,
    fontWeight: '700',
  },
  lockText: {
    color: '#F3EFE6',
    fontSize: 12,
    lineHeight: 17,
  },
});

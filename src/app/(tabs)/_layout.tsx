import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppState } from '@/context/AppStateContext';
import { MiniAudioPlayer } from '@/components/MiniAudioPlayer';

export default function TabsLayout() {
  const { palette } = useAppState();
  const insets = useSafeAreaInsets();
  const tabBarHeight = 60 + Math.max(insets.bottom, 8);

  return (
    <View style={styles.root}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: palette.primary,
          tabBarInactiveTintColor: palette.textMuted,
          tabBarStyle: {
            backgroundColor: palette.tabBarBg,
            borderTopColor: palette.border,
            height: tabBarHeight,
            paddingBottom: Math.max(insets.bottom, 8),
            paddingTop: 6,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Bugün',
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="sparkles-outline"
                size={size}
                color={typeof color === 'string' ? color : palette.primary}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="hifz"
          options={{
            title: 'Hıfz',
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="school-outline"
                size={size}
                color={typeof color === 'string' ? color : palette.primary}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="quran"
          options={{
            title: 'Kur’an',
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="book-outline"
                size={size}
                color={typeof color === 'string' ? color : palette.primary}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="gunluk"
          options={{
            title: 'Günlük',
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="journal-outline"
                size={size}
                color={typeof color === 'string' ? color : palette.primary}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="ayarlar"
          options={{
            title: 'Ayarlar',
            tabBarIcon: ({ color, size }) => (
              <Ionicons
                name="options-outline"
                size={size}
                color={typeof color === 'string' ? color : palette.primary}
              />
            ),
          }}
        />
        {/* Secondary utility screens kept reachable via links, hidden from bottom tab bar */}
        <Tabs.Screen name="ibadet" options={{ href: null }} />
        <Tabs.Screen name="zikir" options={{ href: null }} />
      </Tabs>
      <MiniAudioPlayer bottomOffset={tabBarHeight + 10} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});

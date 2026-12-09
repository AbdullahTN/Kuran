import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppStateProvider, useAppState } from '@/context/AppStateContext';
import { AudioPlayerProvider } from '@/context/AudioPlayerContext';

function RootNavigator() {
  const { palette } = useAppState();

  return (
    <>
      <StatusBar style={palette.isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: palette.bg },
          headerTintColor: palette.text,
          headerShadowVisible: false,
          contentStyle: { backgroundColor: palette.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="surah/[id]"
          options={{
            title: 'Sure Okuma',
            headerBackTitle: 'Geri',
          }}
        />
        <Stack.Screen
          name="paywall"
          options={{
            presentation: 'modal',
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="widget-studio"
          options={{
            title: 'Apple Widget Stüdyosu',
            headerBackTitle: 'Geri',
          }}
        />
        <Stack.Screen
          name="esma"
          options={{
            title: 'Esmaül Hüsna (99 İsim)',
            headerBackTitle: 'Geri',
          }}
        />
        <Stack.Screen
          name="hatim"
          options={{
            title: 'Hatim & Ortak Cüz',
            headerBackTitle: 'Geri',
          }}
        />
        <Stack.Screen
          name="mood/[id]"
          options={{
            title: 'Ruh Haline Göre Ayet',
            headerBackTitle: 'Geri',
          }}
        />
        <Stack.Screen
          name="hifz-drill"
          options={{
            title: 'İnteraktif Hıfz Çalışması',
            headerBackTitle: 'Geri',
          }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppStateProvider>
        <AudioPlayerProvider>
          <RootNavigator />
        </AudioPlayerProvider>
      </AppStateProvider>
    </SafeAreaProvider>
  );
}

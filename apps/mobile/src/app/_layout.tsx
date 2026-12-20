import React from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Geist_400Regular, Geist_500Medium, Geist_600SemiBold, Geist_700Bold } from '@expo-google-fonts/geist';
import {
  CormorantGaramond_500Medium,
  CormorantGaramond_500Medium_Italic,
  CormorantGaramond_600SemiBold,
} from '@expo-google-fonts/cormorant-garamond';
import { AppearanceProvider, palettes } from '@apex/ui';
import { SessionProvider } from '../lib/session';
import { Toast } from '../components/chrome';
import { RouteGuard } from '../lib/RouteGuard';

export default function RootLayout() {
  const [loaded] = useFonts({
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
    Geist_700Bold,
    CormorantGaramond_500Medium,
    CormorantGaramond_500Medium_Italic,
    CormorantGaramond_600SemiBold,
  });

  if (!loaded) return <View style={{ flex: 1, backgroundColor: palettes.dark.ink }} />;

  return (
    <SafeAreaProvider>
      <AppearanceProvider>
        <SessionProvider>
          <StatusBar style="light" />
          <RouteGuard>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palettes.dark.ink } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="viewer/[id]" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
            <Stack.Screen name="create" options={{ presentation: 'modal' }} />
          </Stack>
          </RouteGuard>
          <Toast />
        </SessionProvider>
      </AppearanceProvider>
    </SafeAreaProvider>
  );
}

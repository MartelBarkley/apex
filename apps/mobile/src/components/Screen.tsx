import React, { useCallback } from 'react';
import { View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { setStatusBarStyle } from 'expo-status-bar';
import { Surface, useTheme, type SurfaceKind } from '@apex/ui';

function Fill({ children }: { children: React.ReactNode }) {
  const { c, scheme } = useTheme();
  useFocusEffect(
    useCallback(() => {
      setStatusBarStyle(scheme === 'light' ? 'dark' : 'light');
    }, [scheme]),
  );
  return <View style={{ flex: 1, backgroundColor: c.ink }}>{children}</View>;
}

/** Sets a screen's surface kind (media = always dark, text = follows the phone) and paints its background. */
export function Screen({ kind, children }: { kind: SurfaceKind; children: React.ReactNode }) {
  return (
    <Surface kind={kind}>
      <Fill>{children}</Fill>
    </Surface>
  );
}

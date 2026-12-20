import React from 'react';
import { Animated, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { IconButton, Text, space, useTheme } from '@apex/ui';
import { Bell } from 'phosphor-react-native/src/icons/Bell';
import { ChatCircle } from 'phosphor-react-native/src/icons/ChatCircle';
import { Plus } from 'phosphor-react-native/src/icons/Plus';
import { CaretLeft } from 'phosphor-react-native/src/icons/CaretLeft';
import { ArrowLeft } from 'phosphor-react-native/src/icons/ArrowLeft';
import { flags } from '../lib/flags';
import { useSession } from '../lib/session';

export function Wordmark({ size = 20 }: { size?: number }) {
  const { c } = useTheme();
  return (
    <Text
      accessibilityRole="header"
      accessibilityLabel="APEX"
      style={{ fontFamily: 'Geist_700Bold', fontSize: size, letterSpacing: size * 0.28, color: c.text }}
    >
      APEX
    </Text>
  );
}

/** Top bar: Create, Notifications and Messages live here (Navigation in CLAUDE.md). */
export function TopBar({ title, wordmark, transparent }: { title?: string; wordmark?: boolean; /** Over media: no fill of its own. */ transparent?: boolean }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: transparent ? 'transparent' : c.ink }}>
      <View style={{ height: 52, flexDirection: 'row', alignItems: 'center', paddingStart: space.l, paddingEnd: space.xs }}>
        <View style={{ flex: 1 }}>{wordmark ? <Wordmark /> : <Text variant="largeTitle" accessibilityRole="header">{title}</Text>}</View>
        {flags.create ? (
          <IconButton label="Create" onPress={() => router.push('/create')}>
            <Plus size={24} color={c.text} />
          </IconButton>
        ) : null}
        {flags.notifications ? (
          <IconButton label="Notifications" onPress={() => router.push('/notifications')}>
            <Bell size={24} color={c.text} />
          </IconButton>
        ) : null}
        {flags.messages ? (
          <IconButton label="Messages" onPress={() => router.push('/messages')}>
            <ChatCircle size={24} color={c.text} />
          </IconButton>
        ) : null}
      </View>
    </View>
  );
}

/** Pushed screens: back plus an optional title and trailing actions. */
export function NavBar({ title, trailing, overlay }: { title?: string; trailing?: React.ReactNode; overlay?: boolean }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const Back = Platform.OS === 'android' ? ArrowLeft : CaretLeft;
  return (
    <View
      style={{
        paddingTop: insets.top,
        backgroundColor: overlay ? 'transparent' : c.ink,
        position: overlay ? 'absolute' : 'relative',
        top: 0,
        start: 0,
        end: 0,
        zIndex: 10,
      }}
    >
      <View style={{ height: 48, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.xs }}>
        <IconButton label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
          <Back size={24} color={c.text} />
        </IconButton>
        <View style={{ flex: 1 }}>
          {title ? (
            <Text variant="headline" numberOfLines={1} style={{ textAlign: Platform.OS === 'android' ? 'left' : 'center' }}>
              {title}
            </Text>
          ) : null}
        </View>
        <View style={{ flexDirection: 'row', minWidth: 44 }}>{trailing}</View>
      </View>
    </View>
  );
}

/** Small confirmation that floats above the tab bar. */
export function Toast() {
  const { toast } = useSession();
  const insets = useSafeAreaInsets();
  const opacity = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.timing(opacity, { toValue: toast ? 1 : 0, duration: 180, useNativeDriver: true }).start();
  }, [toast, opacity]);
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={{ position: 'absolute', alignSelf: 'center', bottom: insets.bottom + 96, opacity }}
    >
      {toast ? (
        <View style={{ backgroundColor: '#F5F5F7', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 999 }}>
          <Text variant="callout" style={{ color: '#0A0A0B' }}>
            {toast}
          </Text>
        </View>
      ) : null}
    </Animated.View>
  );
}

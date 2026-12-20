import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, PanResponder, Platform, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Text, space, useTheme } from '@apex/ui';
import { BookmarkSimple } from './icons';
import { useSession } from '../lib/session';

const THRESHOLD = 72;

/**
 * Swipe sideways on the card (outside the image) to save it. The image keeps its own
 * sideways swipe for the carousel. Screen reader users get a "Save" action instead.
 */
export function SwipeToSave({ id, what, children }: { id: string; what: string; children: React.ReactNode }) {
  const { c } = useTheme();
  const { saved, toggleSave, showToast } = useSession();
  const dx = useRef(new Animated.Value(0)).current;
  const isSaved = saved.has(id);
  const justSwiped = useRef(false);
  const wrap = useRef<React.ComponentRef<typeof View>>(null);

  // Web: the browser still fires a click after a drag. Swallow that one click so a swipe never opens the post.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = wrap.current as unknown as HTMLElement | null;
    if (!node?.addEventListener) return;
    const onClick = (e: MouseEvent) => {
      if (justSwiped.current) {
        justSwiped.current = false;
        e.stopPropagation();
        e.preventDefault();
      }
    };
    node.addEventListener('click', onClick, true);
    return () => node.removeEventListener('click', onClick, true);
  }, []);

  const commit = () => {
    const now = toggleSave(id);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const msg = now ? `${what} saved` : 'Removed from Saved';
    showToast(msg);
    AccessibilityInfo.announceForAccessibility(msg);
  };

  const pan = useRef(
    PanResponder.create({
      // Capture phase: a sideways drag is taken from the title and names underneath, so it never also counts as a tap.
      onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 12 && Math.abs(g.dx) > Math.abs(g.dy) * 1.6,
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => dx.setValue(Math.max(-140, Math.min(140, g.dx))),
      onPanResponderRelease: (_, g) => {
        justSwiped.current = true;
        setTimeout(() => (justSwiped.current = false), 300);
        if (Math.abs(g.dx) > THRESHOLD) commitRef.current();
        Animated.spring(dx, { toValue: 0, useNativeDriver: true, bounciness: 6 }).start();
      },
      onPanResponderTerminate: () => Animated.spring(dx, { toValue: 0, useNativeDriver: true }).start(),
    }),
  ).current;
  const commitRef = useRef(commit);
  commitRef.current = commit;

  const hintOpacity = dx.interpolate({ inputRange: [-THRESHOLD, -20, 0, 20, THRESHOLD], outputRange: [1, 0, 0, 0, 1] });

  return (
    <View
      ref={wrap}
      accessible={false}
      accessibilityActions={[{ name: 'save', label: isSaved ? 'Remove from Saved' : 'Save' }]}
      onAccessibilityAction={(e) => e.nativeEvent.actionName === 'save' && commit()}
    >
      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          start: 0,
          end: 0,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          gap: space.s,
          opacity: hintOpacity,
        }}
      >
        <BookmarkSimple size={22} color={c.accent} weight="fill" />
        <Text variant="headline" tone="accent">
          {isSaved ? 'Remove' : 'Save'}
        </Text>
      </Animated.View>
      <Animated.View
        {...pan.panHandlers}
        // Web: a drag would otherwise select the words under the pointer.
        style={[{ transform: [{ translateX: dx }], backgroundColor: c.ink }, Platform.OS === 'web' ? ({ userSelect: 'none' } as object) : null]}
      >
        {children}
      </Animated.View>
    </View>
  );
}

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, FlatList, Platform, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { router, useFocusEffect } from 'expo-router';
import { mock, tuning, type FeedItem } from '@apex/core';
import { Segmented, Text, space, useTheme } from '@apex/ui';
import { Screen } from '../../components/Screen';
import { TopBar } from '../../components/chrome';
import { FeedGig, FeedPost } from '../../components/feed';
import { flags } from '../../lib/flags';
import { useSession } from '../../lib/session';

/**
 * Home: scroll like Instagram. When someone stays on a post, it opens full screen
 * (Dec 16 meeting). Scrolling in the viewer brings them back here.
 *
 * Never auto-opens while scrolling, for gigs, for posts already opened this session,
 * with reduced motion or a screen reader on, or when the Appearance setting is off.
 */
function useAutoFullscreen() {
  const { autoFullscreen } = useSession();
  const [a11yBlocks, setA11yBlocks] = useState(false);
  const focused = useRef(false);
  const scrolling = useRef(false);
  // Only after the person has scrolled: never pop a post open the moment the app launches.
  const hasScrolled = useRef(false);
  const visible = useRef<string | null>(null);
  const opened = useRef(new Set<string>());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idle = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // On web, react-native-web can't detect a screen reader and always answers true, so only ask on phones.
    const sr = Platform.OS === 'web' ? Promise.resolve(false) : AccessibilityInfo.isScreenReaderEnabled();
    Promise.all([AccessibilityInfo.isReduceMotionEnabled(), sr])
      .then(([reduceMotion, screenReader]) => setA11yBlocks(reduceMotion || screenReader))
      .catch(() => {});
  }, []);

  const enabled = flags.feedAutoFullscreen && autoFullscreen && !a11yBlocks;

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  const arm = useCallback(() => {
    clear();
    const id = visible.current;
    if (!enabled || !focused.current || !hasScrolled.current || scrolling.current || !id || opened.current.has(id)) return;
    timer.current = setTimeout(() => {
      if (scrolling.current || !focused.current || visible.current !== id) return;
      opened.current.add(id);
      router.push(`/viewer/${id}`);
    }, tuning.feedDwellMs);
  }, [enabled]);

  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      return () => {
        focused.current = false;
        clear();
      };
    }, []),
  );

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: { item: FeedItem; isViewable: boolean }[] }) => {
    const post = viewableItems.find((v) => v.isViewable && v.item?.kind === 'post');
    visible.current = post ? post.item.id : null;
    armRef.current();
  }).current;
  const armRef = useRef(arm);
  armRef.current = arm;

  return {
    onViewableItemsChanged,
    viewabilityConfig: useRef({ itemVisiblePercentThreshold: tuning.feedDwellVisiblePercent }).current,
    // Any scroll event means "moving"; 160 ms without one means the scroll has settled.
    // Works the same on iOS, Android and web (where drag and momentum events don't fire for a wheel).
    scrollEventThrottle: 32,
    onScroll: () => {
      scrolling.current = true;
      hasScrolled.current = true;
      clear();
      if (idle.current) clearTimeout(idle.current);
      idle.current = setTimeout(() => {
        scrolling.current = false;
        armRef.current();
      }, 160);
    },
  };
}

type FeedTab = 'for-you' | 'following';

/**
 * The bar stays put, as on iOS: frosted glass that photos pass under, with a hairline only once
 * something is beneath it. Android gets the solid material instead (no blur on low-end devices).
 */
function FrostedBar({ scrollY, onHeight, children }: { scrollY: Animated.Value; onHeight: (h: number) => void; children: React.ReactNode }) {
  const { c } = useTheme();
  const hairline = scrollY.interpolate({ inputRange: [0, 12], outputRange: [0, 1], extrapolate: 'clamp' });
  const blur = Platform.OS !== 'android';
  return (
    <View onLayout={(e) => onHeight(e.nativeEvent.layout.height)} style={{ position: 'absolute', top: 0, start: 0, end: 0 }}>
      {blur ? (
        <BlurView intensity={60} tint="dark" style={{ position: 'absolute', top: 0, bottom: 0, start: 0, end: 0, backgroundColor: 'rgba(10,10,11,0.55)' }} />
      ) : (
        <View style={{ position: 'absolute', top: 0, bottom: 0, start: 0, end: 0, backgroundColor: c.material }} />
      )}
      {children}
      <Animated.View style={{ height: 0.5, backgroundColor: c.line, opacity: hairline }} />
    </View>
  );
}

export default function Home() {
  const [tab, setTab] = useState<FeedTab>('for-you');
  const [barHeight, setBarHeight] = useState(0);
  const dwell = useAutoFullscreen();
  const scrollY = useRef(new Animated.Value(0)).current;
  const list = useRef<FlatList>(null);
  const { me } = useSession();
  const data = tab === 'for-you' ? mock.homeFeed : mock.followingFeedOf(me.handle);

  return (
    <Screen kind="media">
      <FlatList
        ref={list}
        data={data}
        keyExtractor={(i) => i.id}
        contentContainerStyle={{ paddingTop: barHeight + space.s }}
        scrollIndicatorInsets={{ top: barHeight }}
        renderItem={({ item }) => (item.kind === 'post' ? <FeedPost post={item} /> : <FeedGig gig={item} />)}
        ListFooterComponent={
          <View style={{ alignItems: 'center', paddingVertical: space.xxxl, gap: space.xs }}>
            <Text variant="headline">You're up to date.</Text>
            <Text variant="footnote" tone="ash">
              That's everyone you follow since yesterday.
            </Text>
          </View>
        }
        {...dwell}
        onScroll={(e) => {
          dwell.onScroll();
          scrollY.setValue(e.nativeEvent.contentOffset.y);
        }}
      />
      <FrostedBar scrollY={scrollY} onHeight={(h) => h !== barHeight && setBarHeight(h)}>
        <TopBar wordmark transparent />
        <Segmented
          label="Feed"
          value={tab}
          onChange={(v) => {
            setTab(v);
            list.current?.scrollToOffset({ offset: 0, animated: false });
          }}
          options={[
            { value: 'for-you', label: 'For you' },
            { value: 'following', label: 'Following' },
          ]}
          style={{ marginHorizontal: space.l, marginBottom: space.m }}
        />
      </FrostedBar>
    </Screen>
  );
}

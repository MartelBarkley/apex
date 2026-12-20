import React, { useEffect, useRef } from 'react';
import { FlatList, PanResponder, Platform, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { mock } from '@apex/core';
import { CreditLine, IconButton, MediaPlaceholder, Surface, Text, space } from '@apex/ui';
import { X } from '../../components/icons';
import { useSession } from '../../lib/session';

/** Full screen, like Reels. Any vertical scroll returns to the feed, at the same spot. */
export default function Viewer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const post = mock.findPost(id);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { showAvail } = useSession();

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 16 && Math.abs(g.dy) > Math.abs(g.dx) * 1.4,
      onPanResponderRelease: (_, g) => {
        if (Math.abs(g.dy) > 40) close();
      },
    }),
  ).current;

  // Web: a mouse wheel or trackpad scroll isn't a touch drag, so listen for it directly.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    let done = false;
    const onWheel = (e: WheelEvent) => {
      if (!done && Math.abs(e.deltaY) > 20) {
        done = true;
        close();
      }
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!post) return null;

  return (
    <Surface kind="media">
      <View style={{ flex: 1, backgroundColor: '#000' }} {...pan.panHandlers}>
        <FlatList
          data={post.media}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(_, i) => String(i)}
          renderItem={({ item }) => (
            <View style={{ width, height, justifyContent: 'center' }}>
              <MediaPlaceholder tone={item.tone} style={{ width, height }} photo={item.photo} photoWidth={width} aspect={width / height} />
            </View>
          )}
        />
        <View style={{ position: 'absolute', top: insets.top, end: space.xs }}>
          <IconButton label="Close" onPress={close}>
            <X size={26} color="#F5F5F7" />
          </IconButton>
        </View>
        <View
          style={{
            position: 'absolute',
            start: 0,
            end: 0,
            bottom: 0,
            paddingHorizontal: space.l,
            paddingBottom: insets.bottom + space.l,
            paddingTop: space.xxl,
            backgroundColor: 'rgba(0,0,0,0.45)',
            gap: space.s,
          }}
        >
          <Text variant="postTitle">{post.title}</Text>
          <CreditLine
            credits={post.credits}
            resolve={mock.findPerson}
            showAvail={showAvail}
            onPerson={(h) => {
              router.back();
              router.push(`/person/${h}`);
            }}
            onMore={() => {
              router.back();
              router.push(`/post/${post.id}`);
            }}
          />
          <Text variant="footnote" tone="ash">
            Scroll to go back to your feed.
          </Text>
        </View>
      </View>
    </Surface>
  );
}

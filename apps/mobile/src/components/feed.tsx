import React, { useEffect, useRef, useState } from 'react';
import { Animated, FlatList, Pressable, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import type { Gig, Media, Post } from '@apex/core';
import { editorialIndex, formatDuration, formatPay, mock } from '@apex/core';
import {
  Capsule,
  CreditLine,
  FactsTable,
  IconButton,
  MediaPlaceholder,
  NATIVE_DRIVER,
  PersonMark,
  PressableScale,
  Text,
  motion,
  radii,
  space,
  useReducedMotion,
  usePop,
  useTheme,
} from '@apex/ui';
import { BookmarkSimple, Briefcase, DotsThree, Export, Heart, Play, SpeakerSlash } from './icons';
import { SwipeToSave } from './SwipeToSave';
import { useSession } from '../lib/session';

const INSET = space.l;
const ON_MEDIA = '#F5F5F7';

/**
 * Swipeable images, numbered like a magazine ("01 / 05"), never dots.
 * With onDoubleTap, one tap waits a beat to see if a second follows.
 */
export function Carousel({
  media,
  width,
  radius = radii.tile,
  onPress,
  onDoubleTap,
  overlay,
}: {
  media: Media[];
  width: number;
  radius?: number;
  onPress?: () => void;
  onDoubleTap?: () => void;
  /** Drawn over every image (author, heart burst). Doesn't block swipes or taps. */
  overlay?: React.ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const aspect = media[0]?.aspect ?? 4 / 5;
  const lastTap = useRef(0);
  const single = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (single.current && clearTimeout(single.current)), []);

  const tap = () => {
    if (!onDoubleTap) return onPress?.();
    const now = Date.now();
    if (now - lastTap.current < motion.doubleTapMs) {
      if (single.current) clearTimeout(single.current);
      lastTap.current = 0;
      onDoubleTap();
      return;
    }
    lastTap.current = now;
    single.current = setTimeout(() => onPress?.(), motion.doubleTapMs);
  };

  return (
    <View>
      <FlatList
        data={media}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(_, i) => String(i)}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item, index: i }) => (
          <Pressable
            onPress={tap}
            accessibilityLabel={item.photo?.alt ? `${item.photo.alt}, image ${i + 1} of ${media.length}` : `Image ${i + 1} of ${media.length}`}
            accessibilityRole="imagebutton"
            accessibilityHint={onDoubleTap ? 'Opens the post' : undefined}
          >
            <MediaPlaceholder tone={item.tone} aspect={aspect} radius={radius} style={{ width }} photo={item.photo} photoWidth={width}>
              {item.kind === 'video' ? <VideoBadge seconds={item.durationSec ?? 0} /> : null}
            </MediaPlaceholder>
          </Pressable>
        )}
      />
      {overlay ? (
        <View pointerEvents="box-none" style={{ position: 'absolute', top: 0, bottom: 0, start: 0, end: 0 }}>
          {overlay}
        </View>
      ) : null}
      {media.length > 1 ? (
        <View
          pointerEvents="none"
          style={{ position: 'absolute', top: space.m, end: space.m, backgroundColor: 'rgba(10,10,11,0.55)', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}
        >
          <Text variant="caption" style={{ color: ON_MEDIA, letterSpacing: 1 }}>
            {editorialIndex(index, media.length)}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

function VideoBadge({ seconds }: { seconds: number }) {
  return (
    <>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Play size={40} color="rgba(245,245,247,0.85)" weight="fill" />
      </View>
      <View style={{ position: 'absolute', bottom: space.m, start: space.m, flexDirection: 'row', gap: space.s, alignItems: 'center' }}>
        <SpeakerSlash size={16} color={ON_MEDIA} />
        <Text variant="caption" style={{ color: ON_MEDIA }}>
          {formatDuration(seconds)}
        </Text>
      </View>
    </>
  );
}

/** A small, soft heart where you double-tapped: it fades in, holds, fades out. The icon below fills too. */
function HeartBurst({ count }: { count: number }) {
  const scale = useRef(new Animated.Value(0.9)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!count || reduce) return;
    scale.setValue(motion.popFrom);
    opacity.setValue(0);
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: NATIVE_DRIVER, ...motion.pop }),
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 140, useNativeDriver: NATIVE_DRIVER }),
        Animated.delay(380),
        Animated.timing(opacity, { toValue: 0, duration: 260, useNativeDriver: NATIVE_DRIVER }),
      ]),
    ]).start();
  }, [count, reduce, scale, opacity]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{ position: 'absolute', top: 0, bottom: 0, start: 0, end: 0, alignItems: 'center', justifyContent: 'center', opacity, transform: [{ scale }] }}
    >
      <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: 'rgba(10,10,11,0.35)', alignItems: 'center', justifyContent: 'center' }}>
        <Heart size={44} color={ON_MEDIA} weight="fill" />
      </View>
    </Animated.View>
  );
}

export function FeedPost({ post }: { post: Post }) {
  const { c } = useTheme();
  const { width } = useWindowDimensions();
  const { saved, toggleSave, showToast, showAvail } = useSession();
  const author = mock.findPerson(post.author);
  const isSaved = saved.has(post.id);
  // Likes are private (decision 2): no count anywhere, only the filled heart for you.
  const [liked, setLiked] = useState(false);
  const [bursts, setBursts] = useState(0);
  const heartPop = usePop(liked);
  const savePop = usePop(isSaved);
  const open = () => router.push(`/post/${post.id}`);
  const feel = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  const likeByTap = () => {
    setLiked(true);
    setBursts((n) => n + 1);
    feel();
  };
  const subtitle = post.why ?? `${author?.roles[0] ?? (author?.kind === 'brand' ? 'Brand' : author?.kind === 'apex' ? 'Events' : '')} · ${post.city}`;

  return (
    <View style={{ paddingBottom: space.xxl }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, paddingStart: INSET, paddingEnd: space.xs, height: 56 }}>
        <Pressable onPress={() => router.push(`/person/${post.author}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, flex: 1 }} accessibilityRole="link">
          <PersonMark person={author} size={36} />
          <View style={{ flex: 1 }}>
            <Text variant="headline">{author?.name}</Text>
            <Text variant="footnote" tone="ash">
              {subtitle}
            </Text>
          </View>
        </Pressable>
        <IconButton label="More">
          <DotsThree size={24} color={c.stone} weight="bold" />
        </IconButton>
      </View>

      <View style={{ paddingHorizontal: INSET }}>
        <Carousel media={post.media} width={width - INSET * 2} onPress={open} onDoubleTap={likeByTap} overlay={<HeartBurst count={bursts} />} />
      </View>

      <SwipeToSave id={post.id} what="Look">
        <View style={{ paddingHorizontal: INSET, paddingTop: space.s }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginStart: -space.m }}>
            <IconButton
              label={liked ? 'Unlike' : 'Like'}
              accessibilityState={{ selected: liked }}
              onPress={() => {
                setLiked((v) => !v);
                feel();
              }}
            >
              <Animated.View style={heartPop}>
                <Heart size={24} color={c.text} weight={liked ? 'fill' : 'regular'} />
              </Animated.View>
            </IconButton>
            <IconButton label="Share">
              <Export size={24} color={c.text} />
            </IconButton>
            <View style={{ flex: 1 }} />
            <IconButton
              label={isSaved ? 'Remove from Saved' : 'Save'}
              accessibilityState={{ selected: isSaved }}
              onPress={() => {
                feel();
                showToast(toggleSave(post.id) ? 'Look saved' : 'Removed from Saved');
              }}
              style={{ marginEnd: -space.m }}
            >
              <Animated.View style={savePop}>
                <BookmarkSimple size={24} color={isSaved ? c.accent : c.text} weight={isSaved ? 'fill' : 'regular'} />
              </Animated.View>
            </IconButton>
          </View>
          <Pressable onPress={open} accessibilityRole="link">
            <Text variant="postTitle" style={{ marginBottom: space.s }}>
              {post.title}
            </Text>
          </Pressable>
          <CreditLine
            credits={post.credits}
            resolve={mock.findPerson}
            onPerson={(h) => router.push(`/person/${h}`)}
            onMore={open}
            showAvail={showAvail}
          />
        </View>
      </SwipeToSave>
    </View>
  );
}

/** Opportunities look different from posts: a card with a facts block and Apply, so they never read as an ad. */
export function FeedGig({ gig }: { gig: Gig }) {
  const { c } = useTheme();
  const { width } = useWindowDimensions();
  const poster = mock.findPerson(gig.poster);
  const open = () => router.push(`/gig/${gig.id}`);
  const tile = (width - INSET * 2 - space.l * 2 - space.s) / 2;

  return (
    <View style={{ paddingBottom: space.xxl, paddingHorizontal: INSET }}>
      <View style={{ borderRadius: radii.card, borderWidth: 1, borderColor: c.line, backgroundColor: c.surface, overflow: 'hidden' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, padding: space.l }}>
          <PersonMark person={poster} tone={gig.logoTone} size={40} />
          <View style={{ flex: 1 }}>
            <Text variant="headline">{poster?.name}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Briefcase size={13} color={c.accent} weight="fill" />
              <Text variant="footnote" tone="accent">
                Opportunity · {gig.postedAgo} ago
              </Text>
            </View>
          </View>
        </View>
        <PressableScale onPress={open} accessibilityRole="link" accessibilityLabel={`${gig.title}, moodboard`} style={{ paddingHorizontal: space.l }}>
          <View style={{ flexDirection: 'row', gap: space.s }}>
            {gig.moodboard.slice(0, 2).map((m, i) => (
              <MediaPlaceholder key={i} tone={m.tone} radius={radii.thumb} style={{ width: tile, height: tile * 1.2 }} photo={m.photo} photoWidth={tile} aspect={1 / 1.2} />
            ))}
          </View>
        </PressableScale>
        <SwipeToSave id={gig.id} what="Gig">
          <View style={{ padding: space.l, gap: space.m, backgroundColor: c.surface }}>
            <Pressable onPress={open} accessibilityRole="link">
              <Text variant="postTitle">{gig.title}.</Text>
            </Pressable>
            <FactsTable
              rows={[
                { key: 'Role', value: gig.lookingFor },
                { key: 'City', value: gig.city },
                { key: 'Dates', value: gig.dates },
                { key: 'Pay', value: formatPay(gig.pay) },
                { key: 'Apply by', value: gig.applyBy },
              ]}
            />
            <View style={{ flexDirection: 'row', gap: space.s, marginTop: space.xs }}>
              <Capsule title="Apply" kind="filled" style={{ flex: 1 }} onPress={() => router.push(`/gig/${gig.id}?apply=1`)} />
              <Capsule title="Details" kind="tint" onPress={open} />
            </View>
            <Text variant="footnote" tone="ash">
              Swipe sideways to save it for later.
            </Text>
          </View>
        </SwipeToSave>
      </View>
    </View>
  );
}

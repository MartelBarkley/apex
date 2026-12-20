import React from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { mock } from '@apex/core';
import { Capsule, Chip, CreditsBlock, IconButton, MediaPlaceholder, PersonMark, Text, radii, space, useTheme } from '@apex/ui';
import { NavBar } from '../../components/chrome';
import { Carousel } from '../../components/feed';
import { BookmarkSimple, DotsThree } from '../../components/icons';
import { Screen } from '../../components/Screen';
import { useSession } from '../../lib/session';

/** The credits block is the hinge of the product: inspiration turns into a person, a person into work. */
export default function PostDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const post = mock.findPost(id);
  const { width } = useWindowDimensions();
  const { saved, toggleSave, showToast, showAvail } = useSession();

  if (!post) {
    return (
      <Screen kind="media">
        <NavBar />
        <View style={{ padding: space.xxl, gap: space.m }}>
          <Text variant="title">This post is no longer available.</Text>
          <Text variant="body" tone="stone">
            It may have been removed by its author.
          </Text>
        </View>
      </Screen>
    );
  }

  const author = mock.findPerson(post.author);
  const isSaved = saved.has(post.id);
  const more = mock.postsBy(post.author).filter((p) => p.id !== post.id);
  return (
    <Screen kind="media">
      <NavBar
        trailing={
          <>
            <SaveButton saved={isSaved} onPress={() => showToast(toggleSave(post.id) ? 'Look saved' : 'Removed from Saved')} />
            <MoreButton />
          </>
        }
      />
      <ScrollView contentContainerStyle={{ paddingBottom: space.xxxl }}>
        <Carousel media={post.media} width={width} radius={0} />
        <View style={{ padding: space.l, gap: space.m }}>
          <Text variant="footnote" tone="ash">
            {post.city} · {post.date}
          </Text>
          <Text variant="display">{post.title}</Text>
          {post.caption ? (
            <Text variant="body" tone="stone">
              {post.caption}
            </Text>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, marginVertical: space.s }}>
            <Pressable onPress={() => router.push(post.author === mock.me.handle ? '/profile' : `/person/${post.author}`)} accessibilityRole="link" style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, flex: 1 }}>
              <PersonMark person={author} size={40} />
              <View style={{ flex: 1 }}>
                <Text variant="headline">{author?.name}</Text>
                <Text variant="footnote" tone="ash">
                  {author?.roles[0] ?? (author?.kind === 'brand' ? 'Brand' : 'Events')} · {author?.city}
                </Text>
              </View>
            </Pressable>
            <Capsule title="Follow" size="small" kind="tint" />
          </View>
          <Text variant="headline">Credits</Text>
          <CreditsBlock credits={post.credits} resolve={mock.findPerson} onPerson={(h) => router.push(`/person/${h}`)} showAvail={showAvail} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s, marginTop: space.s }}>
            {post.tags.map((t) => (
              <Chip key={t} label={t} />
            ))}
          </View>
          {more.length ? (
            <View style={{ gap: space.s, marginTop: space.l }}>
              <Text variant="headline">More from {author?.name}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.s }}>
                {more.map((p) => (
                  <Pressable key={p.id} onPress={() => router.push(`/post/${p.id}`)} accessibilityRole="link" accessibilityLabel={p.title}>
                    <MediaPlaceholder tone={p.media[0].tone} photo={p.media[0].photo} photoWidth={120} aspect={4 / 5} radius={radii.thumb} style={{ width: 120 }} />
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </Screen>
  );
}

function SaveButton({ saved, onPress }: { saved: boolean; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <IconButton label={saved ? 'Remove from Saved' : 'Save'} accessibilityState={{ selected: saved }} onPress={onPress}>
      <BookmarkSimple size={24} color={saved ? c.accent : c.text} weight={saved ? 'fill' : 'regular'} />
    </IconButton>
  );
}

function MoreButton() {
  const { c } = useTheme();
  return (
    <IconButton label="More">
      <DotsThree size={24} color={c.text} weight="bold" />
    </IconButton>
  );
}

import React, { useState } from 'react';
import { Pressable, ScrollView, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { mock } from '@apex/core';
import { Capsule, GigRow, Hairline, MediaPlaceholder, PersonMark, Segmented, StateView, Text, radii, space } from '@apex/ui';
import { TopBar } from '../../components/chrome';
import { Screen } from '../../components/Screen';
import { useSession } from '../../lib/session';

type Seg = 'looks' | 'people' | 'gigs' | 'events';

/** Sample saves until Saved has an API. */
const SAVED_PEOPLE = ['ineslaurent', 'leilahaddad', 'kofimensah', 'camillebrooks', 'dantecruz'];

/** Saves are the success measure. One tap to save; boards are optional and can be themed. */
export default function Saved() {
  const { width } = useWindowDimensions();
  const { saved, me } = useSession();
  const [seg, setSeg] = useState<Seg>('looks');
  const savedPosts = mock.posts.filter((p) => saved.has(p.id));
  const savedGigs = mock.gigs.filter((g) => saved.has(g.id));
  const tile = (width - space.l * 2 - space.m) / 2;

  return (
    <Screen kind="media">
      <TopBar title="Saved" />
      <ScrollView contentContainerStyle={{ paddingBottom: space.xxxl }}>
        <Segmented
          label="Saved"
          value={seg}
          onChange={setSeg}
          options={[
            { value: 'looks', label: 'Looks' },
            { value: 'people', label: 'People' },
            { value: 'gigs', label: 'Gigs', badge: savedGigs.length || undefined },
            { value: 'events', label: 'Events' },
          ]}
          style={{ marginHorizontal: space.l, marginBottom: space.l }}
        />

        {seg === 'looks' ? (
          <>
            {savedPosts.length ? (
              <View style={{ paddingHorizontal: space.l, marginBottom: space.xl }}>
                <Text variant="headline" style={{ marginBottom: space.s }}>
                  Saved this session
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.s }}>
                  {savedPosts.map((p) => (
                    <Pressable key={p.id} onPress={() => router.push(`/post/${p.id}`)} accessibilityRole="link" accessibilityLabel={p.title}>
                      <MediaPlaceholder tone={p.media[0].tone} photo={p.media[0].photo} photoWidth={110} aspect={4 / 5} radius={radii.thumb} style={{ width: 110 }} />
                    </Pressable>
                  ))}
                </ScrollView>
              </View>
            ) : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.l, marginBottom: space.m }}>
              <Text variant="title">Boards</Text>
              <Capsule title="New board" size="small" kind="tint" />
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.m, paddingHorizontal: space.l }}>
              {mock.boards.map((b) => (
                <Pressable key={b.id} style={{ width: tile, gap: space.s }} accessibilityRole="link" accessibilityLabel={`${b.name}, ${b.count} looks`}>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 2, borderRadius: radii.tile, overflow: 'hidden' }}>
                    {b.tones.map((t, i) => (
                      <MediaPlaceholder key={i} tone={t} photo={b.photos[i]} photoWidth={tile / 2} aspect={1} style={{ width: (tile - 2) / 2, height: (tile - 2) / 2 }} />
                    ))}
                  </View>
                  <View>
                    <Text variant="headline">{b.name}</Text>
                    <Text variant="footnote" tone="ash">
                      {b.count} looks{b.theme ? ` · ${b.theme} theme` : b.id === 'all' ? '' : b.shared ? ' · Shared' : ' · Private'}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </>
        ) : null}

        {seg === 'gigs' ? (
          savedGigs.length ? (
            <View style={{ paddingHorizontal: space.l }}>
              {savedGigs.map((g) => (
                <GigRow key={g.id} gig={g} poster={mock.findPerson(g.poster)} status={mock.gigStatusFor(g, me.handle)} onPress={() => router.push(`/gig/${g.id}`)} />
              ))}
            </View>
          ) : (
            <StateView title="No gigs saved yet." body="Swipe an opportunity sideways in Home to keep it here for later." />
          )
        ) : null}

        {seg === 'people' ? (
          <View style={{ paddingHorizontal: space.l }}>
            {SAVED_PEOPLE.map((h, i) => {
              const p = mock.findPerson(h)!;
              return (
                <View key={h}>
                  {i > 0 ? <Hairline inset={68} /> : null}
                  <Pressable onPress={() => router.push(`/person/${h}`)} accessibilityRole="link" style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.s }}>
                    <PersonMark person={p} size={52} />
                    <View style={{ flex: 1 }}>
                      <Text variant="headline">{p.name}</Text>
                      <Text variant="footnote" tone="ash">
                        {p.roles.join(', ')} · {p.city}
                      </Text>
                    </View>
                  </Pressable>
                </View>
              );
            })}
          </View>
        ) : null}
        {seg === 'events' ? (
          <View style={{ paddingHorizontal: space.l, gap: space.l }}>
            {mock.events.map((e) => (
              <Pressable key={e.id} onPress={() => router.push(`/event/${e.id}`)} accessibilityRole="link" style={{ gap: space.s }}>
                <MediaPlaceholder tone={e.tone} photo={e.photo} photoWidth={width - space.l * 2} aspect={16 / 9} radius={radii.tile} />
                <Text variant="headline">{e.series}</Text>
                <Text variant="footnote" tone="ash">
                  {e.dateLong} · {e.venue}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

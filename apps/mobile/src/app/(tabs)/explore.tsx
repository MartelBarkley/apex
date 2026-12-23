import React, { useState } from 'react';
import { Pressable, ScrollView, TextInput, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { canApply, formatDistance, kmBetween, mock, peopleNear, placeOfPerson } from '@apex/core';
import { AvailDot, Caption, Chip, GigRow, Hairline, MediaPlaceholder, PersonMark, SectionHeader, StateView, Text, radii, space, useTheme } from '@apex/ui';
import { TopBar } from '../../components/chrome';
import { Camera, MagnifyingGlass } from '../../components/icons';
import { Screen } from '../../components/Screen';
import { useSession } from '../../lib/session';

const SCOPES = ['All', 'Looks', 'People', 'Brands', 'Castings', 'Events'] as const;

function SearchField({ value, onChange }: { value: string; onChange: (s: string) => void }) {
  const { c } = useTheme();
  return (
    <View
      style={{
        marginHorizontal: space.l,
        height: 40,
        borderRadius: radii.tile,
        backgroundColor: c.surface,
        flexDirection: 'row',
        alignItems: 'center',
        paddingStart: space.m,
        gap: space.s,
      }}
    >
      <MagnifyingGlass size={18} color={c.ash} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder="Looks, people, castings"
        placeholderTextColor={c.ash}
        accessibilityLabel="Search looks, people, brands, castings and events"
        style={{ flex: 1, color: c.text, fontFamily: 'Geist_400Regular', fontSize: 15, height: 40 }}
      />
      <Pressable accessibilityRole="button" accessibilityLabel="Search with a photo" style={{ width: 44, height: 40, alignItems: 'center', justifyContent: 'center' }}>
        <Camera size={20} color={c.stone} />
      </Pressable>
    </View>
  );
}

/** Two-column masonry: tiles keep their true aspect ratio. */
function Masonry({ width }: { width: number }) {
  const gap = space.s;
  const col = (width - space.l * 2 - gap) / 2;
  const cols: (typeof mock.exploreGrid)[] = [[], []];
  const heights = [0, 0];
  for (const t of mock.exploreGrid) {
    const i = heights[0] <= heights[1] ? 0 : 1;
    cols[i].push(t);
    heights[i] += col / t.aspect;
  }
  return (
    <View style={{ flexDirection: 'row', gap, paddingHorizontal: space.l }}>
      {cols.map((items, ci) => (
        <View key={ci} style={{ flex: 1, gap }}>
          {items.map((t) => (
            <Pressable key={t.id} onPress={() => router.push(`/post/${t.postId}`)} accessibilityRole="imagebutton" accessibilityLabel="Look">
              <MediaPlaceholder tone={t.tone} aspect={t.aspect} radius={radii.thumb} photo={t.photo} photoWidth={col} />
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}

export default function Explore() {
  const { width } = useWindowDimensions();
  const { showAvail, me } = useSession();
  const [q, setQ] = useState('');
  const [scope, setScope] = useState<(typeof SCOPES)[number]>('All');
  // Near you: the viewer's own city, nearest first. Never a fallback city.
  const people = peopleNear(me, Object.values(mock.people)).filter((p) => p.kind === 'person' && p.roles.length > 0);
  const region = placeOfPerson(me)?.region ?? 'us';
  const event = mock.events[1];

  return (
    <Screen kind="media">
      <TopBar title="Explore" />
      <ScrollView contentContainerStyle={{ paddingBottom: space.xxxl }}>
        <SearchField value={q} onChange={setQ} />
        {q ? (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.s, padding: space.l }}>
              {SCOPES.map((s) => (
                <Chip key={s} label={s} selected={s === scope} onPress={() => setScope(s)} />
              ))}
            </ScrollView>
            <SearchResults q={q} scope={scope} />
          </>
        ) : (
          <Pressable
            onPress={() => router.push(`/event/${event.id}`)}
            accessibilityRole="link"
            style={{ margin: space.l }}
          >
            <MediaPlaceholder tone={event.tone} aspect={4 / 5} radius={radii.card} photo={event.photo} photoWidth={width - space.l * 2}>
              <View style={{ flex: 1, justifyContent: 'space-between', padding: space.xl }}>
                <Caption style={{ color: '#F5F5F7' }}>01 / Fashion in the city</Caption>
                <View style={{ gap: space.s }}>
                  <Text variant="display">APEX Miami.{'\n'}Art Basel week.</Text>
                  <Text variant="footnote" tone="stone">
                    {event.title.replace('.', '')} · Flow Wynwood
                  </Text>
                </View>
              </View>
            </MediaPlaceholder>
          </Pressable>
        )}

        {q ? null : (
          <>
        <SectionHeader title="Creatives near you" action={people.length ? 'See all' : undefined} />
        {people.length === 0 ? (
          <View style={{ paddingHorizontal: space.l, paddingBottom: space.xl }}>
            <StateView title="No one near you yet." body="As creatives in your city join, they show up here." />
          </View>
        ) : null}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.l, paddingHorizontal: space.l, paddingBottom: space.xl }}>
          {people.map((p) => (
            <Pressable key={p.handle} onPress={() => router.push(`/person/${p.handle}`)} style={{ width: 96, gap: space.xs }} accessibilityRole="link">
              <PersonMark person={p} size={96} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Text variant="callout" numberOfLines={1} style={{ flexShrink: 1 }}>
                  {p.name}
                </Text>
                {showAvail(p) ? <AvailDot size={6} /> : null}
              </View>
              <Text variant="footnote" tone="ash" numberOfLines={1}>
                {p.roles[0]}
              </Text>
              <Text variant="caption" tone="ash" numberOfLines={1}>
                {me.neighbourhood && p.neighbourhood ? formatDistance(kmBetween(me, p), region) : p.city}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <SectionHeader title="Looks for you" />
        <Masonry width={width} />
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

type Scope = (typeof SCOPES)[number];

/** Plain text match over the sample data. The real search adds visual similarity and ranking. */
function SearchResults({ q, scope }: { q: string; scope: Scope }) {
  const { width } = useWindowDimensions();
  const { showAvail, me } = useSession();
  const needle = q.trim().toLowerCase();
  const has = (...fields: (string | undefined)[]) => fields.some((f) => f?.toLowerCase().includes(needle));
  const everyone = Object.values(mock.people);
  const people = everyone.filter((p) => p.kind === 'person' && has(p.name, p.handle, p.city, ...p.roles));
  const brands = everyone.filter((p) => (p.kind === 'brand' || p.kind === 'agency') && has(p.name, p.handle, p.city, p.about));
  const looks = mock.posts.filter((p) => has(p.title, p.caption, p.city, ...p.tags, ...p.credits.map((c) => mock.findPerson(c.handle)?.name)));
  const castings = mock.gigs.filter((g) => !mock.isUnpaid(g) && has(g.title, g.lookingFor, g.city, mock.findPerson(g.poster)?.name, ...g.roles));
  const events = mock.events.filter((e) => has(e.title, e.series, e.venue));
  const show = (s: Scope) => scope === 'All' || scope === s;
  const tile = (width - space.l * 2 - space.s * 2) / 3;
  const total = (show('People') ? people.length : 0) + (show('Brands') ? brands.length : 0) + (show('Looks') ? looks.length : 0) + (show('Castings') ? castings.length : 0) + (show('Events') ? events.length : 0);

  if (!total) return <StateView title={`Nothing for "${q.trim()}".`} body="Try a name, a city, a role like stylist, or a look like satin." />;

  const PersonRow = ({ p }: { p: (typeof everyone)[number] }) => (
    <Pressable
      onPress={() => router.push(p.handle === me.handle ? '/profile' : `/person/${p.handle}`)}
      accessibilityRole="link"
      style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.s, minHeight: 56 }}
    >
      <PersonMark person={p} size={44} available={showAvail(p)} />
      <View style={{ flex: 1 }}>
        <Text variant="headline">{p.name}</Text>
        <Text variant="footnote" tone="ash">
          {p.roles.length ? p.roles.join(', ') : p.kind === 'agency' ? 'Agency' : 'Brand'} · {p.city}
        </Text>
      </View>
    </Pressable>
  );

  return (
    <View style={{ gap: space.xl, paddingBottom: space.xl }}>
      {show('People') && people.length ? (
        <View style={{ paddingHorizontal: space.l }}>
          <Text variant="title" style={{ marginBottom: space.s }}>People</Text>
          {people.slice(0, scope === 'All' ? 4 : 50).map((p, i) => (
            <View key={p.handle}>
              {i > 0 ? <Hairline inset={60} /> : null}
              <PersonRow p={p} />
            </View>
          ))}
        </View>
      ) : null}
      {show('Looks') && looks.length ? (
        <View style={{ paddingHorizontal: space.l }}>
          <Text variant="title" style={{ marginBottom: space.s }}>Looks</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>
            {looks.slice(0, scope === 'All' ? 6 : 60).map((p) => (
              <Pressable key={p.id} onPress={() => router.push(`/post/${p.id}`)} accessibilityRole="link" accessibilityLabel={p.title}>
                <MediaPlaceholder tone={p.media[0].tone} photo={p.media[0].photo} photoWidth={tile} aspect={4 / 5} radius={radii.thumb} style={{ width: tile }} />
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
      {show('Brands') && brands.length ? (
        <View style={{ paddingHorizontal: space.l }}>
          <Text variant="title" style={{ marginBottom: space.s }}>Brands</Text>
          {brands.map((p, i) => (
            <View key={p.handle}>
              {i > 0 ? <Hairline inset={60} /> : null}
              <PersonRow p={p} />
            </View>
          ))}
        </View>
      ) : null}
      {show('Castings') && castings.length ? (
        <View style={{ paddingHorizontal: space.l }}>
          <Text variant="title">Castings</Text>
          {castings.map((g, i) => (
            <View key={g.id}>
              {i > 0 ? <Hairline inset={68} /> : null}
              <GigRow gig={g} poster={mock.findPerson(g.poster)} status={mock.gigStatusFor(g, me.handle)} onPress={() => router.push(`/gig/${g.id}`)} onApply={canApply(me, g.poster) ? () => router.push(`/gig/${g.id}?apply=1`) : undefined} />
            </View>
          ))}
        </View>
      ) : null}
      {show('Events') && events.length ? (
        <View style={{ paddingHorizontal: space.l, gap: space.s }}>
          <Text variant="title">Events</Text>
          {events.map((e) => (
            <Pressable key={e.id} onPress={() => router.push(`/event/${e.id}`)} accessibilityRole="link" style={{ flexDirection: 'row', gap: space.m, alignItems: 'center' }}>
              <MediaPlaceholder tone={e.tone} photo={e.photo} photoWidth={56} aspect={4 / 5} radius={radii.thumb} style={{ width: 56 }} />
              <View style={{ flex: 1 }}>
                <Text variant="headline">{e.series}</Text>
                <Text variant="footnote" tone="ash">{e.dateLong}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

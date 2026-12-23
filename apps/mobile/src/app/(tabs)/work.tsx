import React, { useState } from 'react';
import { Pressable, ScrollView, Switch, View } from 'react-native';
import { router } from 'expo-router';
import { canApply, mock } from '@apex/core';
import {
  Capsule,
  Card,
  FactsTable,
  GigRow,
  Group,
  Hairline,
  PersonMark,
  SectionHeader,
  Segmented,
  StateView,
  StatusSteps,
  Text,
  space,
  useTheme,
} from '@apex/ui';
import { TopBar } from '../../components/chrome';
import { Screen } from '../../components/Screen';
import { useSession } from '../../lib/session';

type Seg = 'for-you' | 'saved' | 'applied' | 'booked';

/** Work follows the phone's light or dark setting: the calm "call sheet". Finite by design. */
export default function Work() {
  const { c } = useTheme('text');
  const [seg, setSeg] = useState<Seg>('for-you');
  const [showUnpaid, setShowUnpaid] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const { saved, me } = useSession();
  const savedGigs = mock.gigs.filter((g) => saved.has(g.id));
  const matches = mock.matchesFor(me, showUnpaid);
  const unpaidCount = mock.matchesFor(me, true).length - mock.matchesFor(me).length;
  const top = showAll ? matches : matches.slice(0, 6);
  const mine = mock.applicationsOf(me.handle);
  const open = mine.filter((a) => !a.closed);
  const booked = mock.bookingsOf(me.handle);
  const network = mock.gigs.filter((g) => mock.people[g.poster]?.kind === 'person' && mock.workedWith(me.handle).some((w) => w.person.handle === g.poster));

  const row = (g: (typeof mock.gigs)[number], i: number) => (
    <View key={g.id}>
      {i > 0 ? <Hairline inset={68} /> : null}
      <GigRow
        gig={g}
        poster={mock.findPerson(g.poster)}
        status={mock.gigStatusFor(g, me.handle)}
        onPress={() => router.push(`/gig/${g.id}`)}
        onApply={canApply(me, g.poster) ? () => router.push(`/gig/${g.id}?apply=1`) : undefined}
      />
    </View>
  );

  return (
    <Screen kind="text">
      <TopBar title="Work" />
      <ScrollView contentContainerStyle={{ paddingBottom: space.xxxl }}>
        <Segmented
          label="Work"
          value={seg}
          onChange={setSeg}
          options={[
            { value: 'for-you', label: 'For you' },
            { value: 'saved', label: 'Saved', badge: savedGigs.length || undefined },
            { value: 'applied', label: 'Applied', badge: open.length || undefined },
            { value: 'booked', label: 'Booked' },
          ]}
          style={{ marginHorizontal: space.l, marginBottom: space.l }}
        />

        {seg === 'for-you' ? (
          <>
            <Card style={{ marginHorizontal: space.l, marginBottom: space.xl, flexDirection: 'row', alignItems: 'center', borderRadius: 14 }}>
              <Text variant="callout" style={{ flex: 1 }}>
                {me.roles.length ? `${me.roles.join(' and ')} in ${me.city}` : `Gigs in ${me.city}`}
              </Text>
              <Pressable accessibilityRole="button" hitSlop={12}>
                <Text variant="callout" tone="accent">
                  Edit
                </Text>
              </Pressable>
            </Card>
            {mock.gigsBy(me.handle).length ? (
              <>
                <SectionHeader title="Your gigs" />
                <View style={{ paddingHorizontal: space.l, marginBottom: space.xl }}>{mock.gigsBy(me.handle).map(row)}</View>
              </>
            ) : null}
            <SectionHeader
              title="Top matches"
              action={matches.length > 6 ? (showAll ? 'Show fewer' : `See all ${matches.length}`) : undefined}
              onAction={() => setShowAll((v) => !v)}
            />
            <View style={{ paddingHorizontal: space.l }}>
              {matches.length === 0 ? (
                <StateView
                  title="No matches yet."
                  body={me.roles.length ? 'New gigs for your line of work show here.' : 'Add your line of work to your profile to get matched to gigs.'}
                />
              ) : null}
              {top.map(row)}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: space.m, minHeight: 48 }}>
                <View style={{ flex: 1 }}>
                  <Text variant="callout">Show unpaid gigs</Text>
                  <Text variant="footnote" tone="ash">
                    {unpaidCount} hidden. Unpaid gigs are off by default.
                  </Text>
                </View>
                <Switch value={showUnpaid} onValueChange={setShowUnpaid} accessibilityLabel="Show unpaid gigs" trackColor={{ true: c.accent, false: c.raised }} thumbColor="#FFFFFF" />
              </View>
              <Text variant="footnote" tone="ash">
                Matched on your book, roles, city and dates.
              </Text>
            </View>

            {network.length ? (
              <>
                <View style={{ height: space.xl }} />
                <SectionHeader title="From your network" />
                <View style={{ paddingHorizontal: space.l, gap: space.s }}>
                  {network.slice(0, 2).map((g) => {
                    const p = mock.findPerson(g.poster)!;
                    return (
                      <Pressable key={g.id} onPress={() => router.push(`/gig/${g.id}`)} accessibilityRole="link">
                        <Card style={{ borderRadius: 14, flexDirection: 'row', gap: space.m, alignItems: 'center' }}>
                          <PersonMark person={p} size={40} />
                          <Text variant="body" style={{ flex: 1 }}>
                            {p.name} is crewing {g.title} and needs {g.lookingFor.toLowerCase()}.
                          </Text>
                        </Card>
                      </Pressable>
                    );
                  })}
                  <Text variant="footnote" tone="ash">
                    People you've worked with, hiring directly. No agency in between.
                  </Text>
                </View>
              </>
            ) : null}

            <View style={{ alignItems: 'center', paddingTop: space.xxxl, gap: space.xs }}>
              <Text variant="headline">That's every match today.</Text>
              <Text variant="footnote" tone="ash">
                New matches arrive each morning.
              </Text>
            </View>
          </>
        ) : null}

        {seg === 'saved' ? (
          savedGigs.length ? (
            <View style={{ paddingHorizontal: space.l }}>{savedGigs.map(row)}</View>
          ) : (
            <StateView title="No saved gigs yet." body="Swipe a gig sideways in your feed, or tap Save on a gig, to keep it here." />
          )
        ) : null}

        {seg === 'applied' ? (
          <View style={{ paddingHorizontal: space.l, gap: space.l }}>
            {mine.length === 0 ? <StateView title="Nothing applied yet." body="Gigs you apply to show here, with where each one stands." /> : null}
            {mine.map((a) => {
              const g = mock.findGig(a.gigId);
              if (!g) return null;
              const poster = mock.findPerson(g.poster);
              return (
                <Pressable key={a.gigId} onPress={() => router.push(`/gig/${g.id}`)} accessibilityRole="link">
                  <Group style={{ padding: space.l, gap: space.m }}>
                    <View style={{ flexDirection: 'row', gap: space.m, alignItems: 'center' }}>
                      <PersonMark person={poster} tone={g.logoTone} size={40} />
                      <View style={{ flex: 1 }}>
                        <Text variant="headline" tone={a.closed ? 'stone' : 'text'}>
                          {g.title}
                        </Text>
                        <Text variant="footnote" tone="ash">
                          {poster?.name}, applied {a.applied}
                        </Text>
                      </View>
                    </View>
                    {a.closed ? (
                      <Text variant="footnote" tone="ash">
                        {a.closed}
                      </Text>
                    ) : (
                      <>
                        <StatusSteps steps={['Sent', 'Viewed', 'Shortlisted', 'Decision']} current={a.step} />
                        {a.note ? (
                          <Text variant="footnote" tone="stone">
                            {a.note}
                          </Text>
                        ) : null}
                      </>
                    )}
                  </Group>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {seg === 'booked' ? (
          booked.length ? (
            <View style={{ paddingHorizontal: space.l, gap: space.l }}>
              {booked.map((b) => {
                const who = mock.findPerson(b.with);
                return (
                  <Group key={b.id} style={{ padding: space.l, gap: space.m }}>
                    <View style={{ flexDirection: 'row', gap: space.m, alignItems: 'center' }}>
                      <PersonMark person={who} size={40} />
                      <View style={{ flex: 1 }}>
                        <Text variant="headline">{b.title}</Text>
                        <Text variant="footnote" tone="ash">
                          With {who?.name}
                        </Text>
                      </View>
                    </View>
                    <FactsTable
                      rows={[
                        { key: 'Date', value: b.dates },
                        { key: 'Call', value: b.callTime.replace('Call time ', '') },
                        { key: 'Where', value: b.place },
                        { key: 'Rate', value: b.rate },
                      ]}
                    />
                    <View style={{ flexDirection: 'row', gap: space.s }}>
                      <Capsule title="Message" kind="tint" style={{ flex: 1 }} onPress={() => router.push('/messages')} />
                      <Capsule title="Add to calendar" kind="tint" style={{ flex: 1 }} />
                    </View>
                  </Group>
                );
              })}
              <Text variant="footnote" tone="ash">
                Pay is agreed and paid directly between you and the client. APEX doesn't hold payments.
              </Text>
            </View>
          ) : (
            <StateView title="Nothing booked yet." body="Requests you accept land here." action="Browse gigs" onAction={() => setSeg('for-you')} />
          )
        ) : null}
      </ScrollView>
    </Screen>
  );
}

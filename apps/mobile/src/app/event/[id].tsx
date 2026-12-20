import React from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { mock } from '@apex/core';
import { Capsule, Caption, Group, Hairline, InfoStrip, MediaPlaceholder, Text, space, useTheme } from '@apex/ui';
import { NavBar } from '../../components/chrome';
import { Screen } from '../../components/Screen';
import { useSession } from '../../lib/session';

/** Reads like the show's programme. Each application track is a gig underneath. */
export default function EventPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const event = mock.findEvent(id);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { passClaimed } = useSession();
  if (!event) return null;
  const isPreview = event.tracks.length === 0;

  return (
    <Screen kind="media">
      <NavBar overlay />
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
        <MediaPlaceholder tone={event.tone} aspect={3 / 4} style={{ width }} photo={event.photo} photoWidth={width}>
          <View style={{ flex: 1, justifyContent: 'flex-end', padding: space.l, gap: space.s }}>
            <Caption tone="stone">{event.series}</Caption>
            <Text variant="display">{event.title}</Text>
          </View>
        </MediaPlaceholder>
        <InfoStrip
          style={{ marginVertical: space.l }}
          items={[
            { key: 'Date', value: event.dateLong.split(' ')[1], sub: event.dateLong.split(' ').slice(2, 3).join(' ') },
            { key: 'Doors', value: event.doors.split(' until')[0], sub: `until ${event.doors.split('until ')[1]}` },
            { key: 'Venue', value: event.venue.split(',')[0], sub: event.venue.includes(',') ? event.venue.split(', ')[1] : 'Map' },
          ]}
        />
        <Section n="01" title="The evening">
          <Text variant="body" tone="stone">
            {event.intro}
          </Text>
        </Section>
        {event.tracks.length ? (
          <Section n="02" title="Be part of it">
            <Group>
              {event.tracks.map((t, i) => (
                <View key={t.id}>
                  {i > 0 ? <Hairline inset={space.l} /> : null}
                  <View style={{ flexDirection: 'row', alignItems: 'center', padding: space.l, gap: space.m }}>
                    <View style={{ flex: 1 }}>
                      <Text variant="headline">{t.title}</Text>
                      <Text variant="footnote" tone="ash">
                        {t.who} · {t.closes}
                      </Text>
                    </View>
                    <Capsule
                      size="small"
                      kind="tint"
                      title={t.state === 'applied' ? 'Applied' : t.state === 'closed' ? 'Closed' : 'Apply'}
                      disabled={t.state === 'applied' || t.state === 'closed'}
                    />
                  </View>
                </View>
              ))}
            </Group>
          </Section>
        ) : null}
        <Section n={event.tracks.length ? '03' : '02'} title={isPreview ? 'Your pass' : 'After the runway'}>
          <Text variant="body" tone="stone">
            {event.after}
          </Text>
        </Section>
      </ScrollView>
      <StickyBar bottom={insets.bottom}>
        {isPreview ? (
          <Capsule title={passClaimed ? 'Show my pass' : 'Get my pass'} kind="filled" size="large" style={{ flex: 1 }} onPress={() => router.push('/pass')} />
        ) : (
          <>
            <Capsule title="Get tickets" kind="tint" size="large" style={{ flex: 1 }} />
            <Capsule title="Add to calendar" kind="outline" size="large" />
          </>
        )}
      </StickyBar>
    </Screen>
  );
}

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <View style={{ paddingHorizontal: space.l, marginBottom: space.xl, gap: space.s }}>
      <Caption>
        {n} / {title}
      </Caption>
      {children}
    </View>
  );
}

function StickyBar({ children, bottom }: { children: React.ReactNode; bottom: number }) {
  const { c } = useTheme();
  return (
    <View
      style={{
        position: 'absolute',
        start: 0,
        end: 0,
        bottom: 0,
        paddingTop: space.m,
        paddingHorizontal: space.l,
        paddingBottom: bottom + space.m,
        backgroundColor: c.material,
        flexDirection: 'row',
        gap: space.s,
        borderTopWidth: 0.5,
        borderColor: c.line,
      }}
    >
      {children}
    </View>
  );
}

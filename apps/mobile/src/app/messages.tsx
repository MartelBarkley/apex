import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { mock } from '@apex/core';
import { AvailDot, Capsule, Caption, FactsTable, Group, Hairline, PersonMark, Segmented, StateView, Text, space, useTheme } from '@apex/ui';
import { NavBar } from '../components/chrome';
import { Screen } from '../components/Screen';
import { useSession } from '../lib/session';

/** Not an open inbox: conversations open through bookings, applications and Worked with. */
export default function Messages() {
  const { c } = useTheme('text');
  const { showToast } = useSession();
  const [seg, setSeg] = useState<'messages' | 'requests'>('messages');
  const [handled, setHandled] = useState<Record<string, 'accepted' | 'declined'>>({});
  const pending = mock.bookingRequests.filter((r) => !handled[r.id]);

  return (
    <Screen kind="text">
      <NavBar title="Messages" />
      <ScrollView contentContainerStyle={{ paddingBottom: space.xxxl }}>
        <Segmented
          label="Inbox"
          value={seg}
          onChange={setSeg}
          options={[
            { value: 'messages', label: 'Messages' },
            { value: 'requests', label: 'Requests', badge: pending.length || undefined },
          ]}
          style={{ marginHorizontal: space.l, marginBottom: space.m }}
        />
        {seg === 'messages' ? (
          mock.threads.map((t, i) => {
            const p = mock.findPerson(t.with)!;
            return (
              <View key={t.id}>
                {i > 0 ? <Hairline inset={76} /> : null}
                <Pressable
                  onPress={() => router.push({ pathname: '/thread/[id]', params: { id: t.id } })}
                  accessibilityRole="button"
                  accessibilityLabel={`${p.name}${t.unread ? ', unread' : ''}. ${t.last}`}
                  style={({ pressed }) => ({ flexDirection: 'row', gap: space.m, paddingHorizontal: space.l, paddingVertical: space.m, opacity: pressed ? 0.7 : 1 })}
                >
                  <PersonMark person={p} size={48} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.s }}>
                      <Text variant="headline" style={{ flex: 1 }} numberOfLines={1}>
                        {p.name}
                      </Text>
                      <Text variant="footnote" tone={t.unread ? 'accent' : 'ash'}>
                        {t.when}
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
                      <Text variant="callout" tone={t.unread ? 'text' : 'stone'} numberOfLines={1} style={{ flex: 1 }}>
                        {t.last}
                      </Text>
                      {t.unread ? <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: c.accent }} /> : null}
                    </View>
                    <Text variant="footnote" tone="ash">
                      {t.context}
                    </Text>
                  </View>
                </Pressable>
              </View>
            );
          })
        ) : mock.bookingRequests.length ? (
          <View style={{ paddingHorizontal: space.l, gap: space.l }}>
            <Text variant="footnote" tone="ash">
              Brands reach you with a structured request. Accepting opens a conversation; declining is private.
            </Text>
            {mock.bookingRequests.map((r) => {
              const from = mock.findPerson(r.from)!;
              const state = handled[r.id];
              const gigCount = mock.gigsBy(from.handle).length;
              return (
                <Group key={r.id} style={{ padding: space.l, gap: space.l, opacity: state === 'declined' ? 0.6 : 1 }}>
                  <Pressable onPress={() => router.push(`/person/${from.handle}`)} accessibilityRole="link" style={{ flexDirection: 'row', gap: space.m, alignItems: 'center' }}>
                    <PersonMark person={from} size={44} />
                    <View style={{ flex: 1 }}>
                      <Text variant="headline">{from.name}</Text>
                      <Text variant="footnote" tone="ash">
                        {from.kind === 'agency' ? 'Agency' : 'Brand'}, {from.city} · {gigCount} {gigCount === 1 ? 'gig' : 'gigs'} posted
                      </Text>
                    </View>
                  </Pressable>
                  <Caption>Booking request</Caption>
                  <FactsTable
                    rows={[
                      { key: 'Role', value: r.role },
                      { key: 'Project', value: r.project },
                      { key: 'Dates', value: r.dates },
                      { key: 'Rate', value: r.rate },
                      { key: 'Usage', value: r.usage },
                    ]}
                  />
                  <Text variant="body" tone="stone">
                    "{r.message}"
                  </Text>
                  <Text variant="footnote" tone="ash">
                    Found you through {r.foundVia}
                  </Text>
                  {state === 'accepted' ? (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
                      <AvailDot />
                      <Text variant="callout" style={{ flex: 1 }}>
                        Accepted. Conversation open.
                      </Text>
                      <Capsule title="Message" size="small" kind="tint" onPress={() => setSeg('messages')} />
                    </View>
                  ) : state === 'declined' ? (
                    <Text variant="callout" tone="ash">
                      Declined. {from.name} sees that you're unavailable, not a reason.
                    </Text>
                  ) : (
                    <>
                      <Capsule
                        title="Accept and reply"
                        kind="filled"
                        onPress={() => {
                          setHandled((h) => ({ ...h, [r.id]: 'accepted' }));
                          showToast('Request accepted');
                        }}
                      />
                      <View style={{ flexDirection: 'row', gap: space.s }}>
                        <Capsule title="Decline" kind="tint" style={{ flex: 1 }} onPress={() => setHandled((h) => ({ ...h, [r.id]: 'declined' }))} />
                        <Capsule title="Report" kind="plain" />
                      </View>
                    </>
                  )}
                </Group>
              );
            })}
          </View>
        ) : (
          <StateView title="No requests." body="When a brand wants to book you, the request lands here." />
        )}
      </ScrollView>
    </Screen>
  );
}

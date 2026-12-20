import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router, type Href } from 'expo-router';
import type { Notice } from '@apex/core';
import { mock } from '@apex/core';
import { Capsule, Hairline, PersonMark, Segmented, StateView, Text, space, useTheme } from '@apex/ui';
import { NavBar } from '../components/chrome';
import { Screen } from '../components/Screen';
import { useSession } from '../lib/session';

const GROUPS: { key: Notice['group']; title: string }[] = [
  { key: 'today', title: 'Today' },
  { key: 'week', title: 'This week' },
  { key: 'earlier', title: 'Earlier' },
];

export default function Notifications() {
  const { c } = useTheme('text');
  const { showToast } = useSession();
  const [seg, setSeg] = useState<'all' | 'work' | 'activity'>('all');
  const [accepted, setAccepted] = useState<Set<string>>(new Set());
  const list = mock.notices.filter((n) => seg === 'all' || n.kind === seg);

  const Row = ({ n }: { n: Notice }) => {
    const who = n.who ? mock.findPerson(n.who) : undefined;
    return (
      <View style={{ paddingHorizontal: space.l, paddingVertical: space.m, gap: space.s }}>
        <Pressable
          disabled={!n.href}
          onPress={() => n.href && router.push(n.href as Href)}
          accessibilityRole={n.href ? 'link' : undefined}
          style={{ flexDirection: 'row', gap: space.m, alignItems: 'center' }}
        >
          {who ? <PersonMark person={who} size={40} /> : <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.surface }} />}
          <Text variant="body" style={{ flex: 1 }}>
            {n.text}
          </Text>
          <Text variant="footnote" tone="ash">
            {n.when}
          </Text>
        </Pressable>
        {n.credit ? (
          accepted.has(n.id) ? (
            <Text variant="footnote" tone="ash" style={{ marginStart: 40 + space.m }}>
              Credit accepted. It's on your profile now.
            </Text>
          ) : (
            <View style={{ flexDirection: 'row', gap: space.s, marginStart: 40 + space.m }}>
              <Capsule
                title="Accept"
                size="small"
                kind="filled"
                onPress={() => {
                  setAccepted((s) => new Set(s).add(n.id));
                  showToast('Credit accepted');
                }}
              />
              <Capsule title="Review" size="small" kind="tint" onPress={() => n.href && router.push(n.href as Href)} />
            </View>
          )
        ) : null}
      </View>
    );
  };

  return (
    <Screen kind="text">
      <NavBar title="Notifications" />
      <ScrollView contentContainerStyle={{ paddingBottom: space.xxxl }}>
        <Segmented
          label="Notifications"
          value={seg}
          onChange={setSeg}
          options={[
            { value: 'all', label: 'All' },
            { value: 'work', label: 'Work' },
            { value: 'activity', label: 'Activity' },
          ]}
          style={{ marginHorizontal: space.l, marginBottom: space.m }}
        />
        {list.length === 0 ? <StateView title="You're all caught up." /> : null}
        {GROUPS.map((g) => {
          const items = list.filter((n) => n.group === g.key);
          if (!items.length) return null;
          return (
            <View key={g.key}>
              <Text variant="headline" style={{ paddingHorizontal: space.l, paddingTop: space.l }}>
                {g.title}
              </Text>
              {items.map((n, i) => (
                <View key={n.id}>
                  {i > 0 ? <Hairline inset={space.l + 40 + space.m} /> : null}
                  <Row n={n} />
                </View>
              ))}
            </View>
          );
        })}
      </ScrollView>
    </Screen>
  );
}

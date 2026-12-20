import React from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Group, Hairline, IconButton, Text, space, useTheme } from '@apex/ui';
import { X } from '../components/icons';
import { Screen } from '../components/Screen';
import { useSession } from '../lib/session';

/** Create (+): Post for everyone; Casting call and Gig only for verified posters. */
export default function Create() {
  return (
    <Screen kind="text">
      <Body />
    </Screen>
  );
}

function Body() {
  const { c } = useTheme();
  const { viewer } = useSession();
  // Verified brands, agencies, APEX and any verified creative can post gigs (Dec 17 answer).
  const canPostGigs = viewer === 'brand' || viewer === 'creative';
  const options = [
    { title: 'Post', body: 'Photos or a video up to 60 seconds, with credits.' },
    ...(canPostGigs
      ? [
          { title: 'Casting call', body: 'A moodboard post linked to a gig.' },
          { title: 'Gig only', body: 'List it in Work without posting to the feed.' },
        ]
      : []),
  ];
  return (
    <View style={{ padding: space.l, gap: space.l }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text variant="largeTitle" style={{ flex: 1 }}>
          Create
        </Text>
        <IconButton label="Close" onPress={() => router.back()}>
          <X size={24} color={c.text} />
        </IconButton>
      </View>
      <Text variant="body" tone="stone">
        What are you making?
      </Text>
      <Group>
        {options.map((o, i) => (
          <View key={o.title}>
            {i > 0 ? <Hairline inset={space.l} /> : null}
            <Pressable accessibilityRole="button" style={{ padding: space.l, gap: 2 }}>
              <Text variant="headline">{o.title}</Text>
              <Text variant="footnote" tone="ash">
                {o.body}
              </Text>
            </Pressable>
          </View>
        ))}
      </Group>
      <Text variant="footnote" tone="ash">
        Prototype: the composers come in their own milestones.
      </Text>
    </View>
  );
}

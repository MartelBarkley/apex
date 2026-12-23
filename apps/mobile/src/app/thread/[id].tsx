import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { mock } from '@apex/core';
import { IconButton, PersonMark, StateView, Text, radii, space, useTheme } from '@apex/ui';
import { NavBar } from '../../components/chrome';
import { ArrowUp } from '../../components/icons';
import { Screen } from '../../components/Screen';

/** A conversation. PROTOTYPE: messages you send stay on this screen only. */
export default function Thread() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const thread = mock.findThread(id);
  const { c } = useTheme('text');
  const insets = useSafeAreaInsets();
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState<string[]>([]);

  if (!thread) {
    return (
      <Screen kind="text">
        <NavBar />
        <StateView title="This conversation is no longer available." />
      </Screen>
    );
  }
  const who = mock.findPerson(thread.with)!;
  const send = () => {
    const t = draft.trim();
    if (!t) return;
    setSent((s) => [...s, t]);
    setDraft('');
  };

  return (
    <Screen kind="text">
      <NavBar title={who.name} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ padding: space.l, gap: space.s }}>
          <Pressable onPress={() => router.push(`/person/${who.handle}`)} accessibilityRole="link" style={{ alignItems: 'center', gap: space.s, marginBottom: space.l }}>
            <PersonMark person={who} size={64} />
            <Text variant="headline">{who.name}</Text>
            <Text variant="footnote" tone="ash">
              {thread.context}
            </Text>
          </Pressable>
          {[...thread.messages, ...sent.map((text) => ({ type: 'text' as const, from: 'me' as const, text, when: 'Now' }))].map((m, i) => {
            const mine = m.from === 'me';
            return (
              <View key={i} style={{ alignItems: mine ? 'flex-end' : 'flex-start' }}>
                <View
                  style={{
                    maxWidth: '80%',
                    backgroundColor: mine ? c.accent : c.surface,
                    borderRadius: radii.tile,
                    paddingHorizontal: space.m,
                    paddingVertical: space.s,
                  }}
                >
                  <Text variant="body" tone={mine ? 'onAccent' : 'text'}>
                    {m.type === 'text' ? m.text : null}
                  </Text>
                </View>
                <Text variant="caption" tone="ash" style={{ marginTop: 2 }}>
                  {m.when}
                </Text>
              </View>
            );
          })}
        </ScrollView>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: space.s,
            paddingStart: space.l,
            paddingEnd: space.xs,
            paddingTop: space.s,
            paddingBottom: insets.bottom + space.s,
            borderTopWidth: 1,
            borderTopColor: c.line,
          }}
        >
          <TextInput
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={send}
            placeholder="Message"
            placeholderTextColor={c.ash}
            accessibilityLabel={`Message ${who.name}`}
            style={{ flex: 1, minHeight: 40, borderRadius: 20, backgroundColor: c.surface, paddingHorizontal: space.m, color: c.text, fontFamily: 'Geist_400Regular', fontSize: 15 }}
          />
          <IconButton label="Send" onPress={send} disabled={!draft.trim()}>
            <ArrowUp size={22} color={draft.trim() ? c.accent : c.ash} weight="bold" />
          </IconButton>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

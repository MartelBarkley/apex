import React from 'react';
import { ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { mock } from '@apex/core';
import { StateView } from '@apex/ui';
import { NavBar } from '../../components/chrome';
import { ProfileView } from '../../components/ProfileView';
import { Screen } from '../../components/Screen';
import { useSession } from '../../lib/session';

export default function Person() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const person = mock.findPerson(handle);
  const { me } = useSession();
  return (
    <Screen kind="media">
      <NavBar overlay />
      {person ? (
        <ScrollView>
          <ProfileView person={person} own={person.handle === me.handle} />
        </ScrollView>
      ) : (
        <StateView title="This profile is no longer available." action="Back to Explore" />
      )}
    </Screen>
  );
}

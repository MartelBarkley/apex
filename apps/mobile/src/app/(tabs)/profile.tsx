import React from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { mock } from '@apex/core';
import { IconButton, Text, space } from '@apex/ui';
import { ChartBar, Gear } from '../../components/icons';
import { ProfileView } from '../../components/ProfileView';
import { Screen } from '../../components/Screen';
import { useSession } from '../../lib/session';

export default function Profile() {
  const insets = useSafeAreaInsets();
  const { me } = useSession();
  return (
    <Screen kind="media">
      <View style={{ paddingTop: insets.top, height: insets.top + 52, flexDirection: 'row', alignItems: 'center', paddingStart: space.l, paddingEnd: space.xs }}>
        <Text variant="headline" style={{ flex: 1 }}>
          @{me.handle}
        </Text>
        <IconButton label="Insights">
          <ChartBar size={24} color="#F5F5F7" />
        </IconButton>
        <IconButton label="Settings" onPress={() => router.push('/settings')}>
          <Gear size={24} color="#F5F5F7" />
        </IconButton>
      </View>
      <ScrollView>
        <ProfileView person={me} own />
      </ScrollView>
    </Screen>
  );
}

import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { mock } from '@apex/core';
import {
  Avatar,
  AvailDot,
  Capsule,
  Caption,
  Chip,
  CreditLine,
  CreditsBlock,
  FactsTable,
  GigRow,
  InfoStrip,
  Logo,
  MediaPlaceholder,
  Segmented,
  Skeleton,
  StateView,
  StatusSteps,
  Text,
  palettes,
  radii,
  space,
  useTheme,
  type SurfaceKind,
} from '@apex/ui';
import { NavBar } from '../../components/chrome';
import { Screen } from '../../components/Screen';

/** One page that shows every component (build order step 1). Flip between media and text surfaces. */
export default function Catalog() {
  const [kind, setKind] = useState<SurfaceKind>('media');
  return (
    <Screen kind={kind}>
      <NavBar title="Components" />
      <Body kind={kind} setKind={setKind} />
    </Screen>
  );
}

function Swatch({ name, value }: { name: string; value: string }) {
  return (
    <View style={{ width: '25%', gap: 4, marginBottom: space.m }}>
      <View style={{ height: 40, borderRadius: radii.thumb, backgroundColor: value, borderWidth: 0.5, borderColor: 'rgba(128,128,128,0.4)' }} />
      <Text variant="footnote">{name}</Text>
    </View>
  );
}

function Body({ kind, setKind }: { kind: SurfaceKind; setKind: (k: SurfaceKind) => void }) {
  const { scheme } = useTheme();
  const [seg, setSeg] = useState('a');
  const [chip, setChip] = useState(true);
  const p = palettes[scheme];
  const S = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <View style={{ gap: space.m, marginBottom: space.xxl }}>
      <Caption>{title}</Caption>
      {children}
    </View>
  );
  return (
    <ScrollView contentContainerStyle={{ padding: space.l }}>
      <S title="Surface">
        <Segmented
          label="Surface"
          value={kind}
          onChange={setKind}
          options={[
            { value: 'media', label: 'Media (always dark)' },
            { value: 'text', label: 'Text (follows phone)' },
          ]}
        />
      </S>
      <S title="Color tokens">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {(['ink', 'surface', 'raised', 'text', 'stone', 'ash', 'accent', 'avail', 'alert'] as const).map((k) => (
            <Swatch key={k} name={k} value={p[k]} />
          ))}
        </View>
      </S>
      <S title="Type">
        <Text variant="largeTitle">Large title</Text>
        <Text variant="title">Title</Text>
        <Text variant="headline">Headline</Text>
        <Text variant="body">Body text reads like this.</Text>
        <Text variant="footnote" tone="ash">
          Footnote in ash
        </Text>
        <Caption>Caption · credit roles</Caption>
        <Text variant="display">Fashion lives here.</Text>
        <Text variant="postTitle">After dark, in ivory.</Text>
      </S>
      <S title="Buttons">
        <Capsule title="Apply" kind="filled" />
        <Capsule title="Follow" kind="tint" />
        <Capsule title="Browse all gigs" kind="outline" />
        <Capsule title="See the event" kind="plain" />
        <View style={{ flexDirection: 'row', gap: space.s }}>
          <Capsule title="Small" size="small" kind="tint" />
          <Capsule title="Disabled" size="small" kind="filled" disabled />
        </View>
      </S>
      <S title="Segmented and chips">
        <Segmented label="Example" value={seg} onChange={setSeg} options={[{ value: 'a', label: 'For you' }, { value: 'b', label: 'Saved', badge: 4 }, { value: 'c', label: 'Applied' }]} />
        <View style={{ flexDirection: 'row', gap: space.s, flexWrap: 'wrap' }}>
          <Chip label="Model" selected={chip} onPress={() => setChip(!chip)} />
          <Chip label="Miami · 25 mi" />
          <Chip label="Ivory" />
        </View>
      </S>
      <S title="People">
        <View style={{ flexDirection: 'row', gap: space.l, alignItems: 'center' }}>
          <Avatar name="Ama Owusu" tone={3} size={56} available />
          <Avatar name="Inès Laurent" tone={1} size={40} />
          <Logo name="Casa Ferro" tone={8} size={56} />
          <AvailDot />
        </View>
      </S>
      <S title="Media placeholder">
        <MediaPlaceholder tone={1} aspect={16 / 9} radius={radii.tile} />
      </S>
      <S title="Credit line">
        <CreditLine credits={mock.posts[0].credits} resolve={mock.findPerson} onPerson={() => {}} />
      </S>
      <S title="Credits block">
        <CreditsBlock credits={mock.posts[0].credits} resolve={mock.findPerson} onPerson={() => {}} />
      </S>
      <S title="Info strip">
        <View style={{ marginHorizontal: -space.l }}>
          <InfoStrip items={[{ key: 'Credits', value: '48', sub: 'on APEX' }, { key: 'Worked with', value: '23', sub: 'creatives' }, { key: 'APEX shows', value: '3', sub: 'walked' }]} />
        </View>
      </S>
      <S title="Facts table">
        <FactsTable rows={[{ key: 'Role', value: 'Models, women and men' }, { key: 'Dates', value: '12-14 Jan 2027' }, { key: 'Pay', value: '$800-1,200/day' }]} />
      </S>
      <S title="Gig row">
        <GigRow gig={mock.gigs[0]} poster={mock.findPerson('casaferro')} onPress={() => {}} />
      </S>
      <S title="Status">
        <StatusSteps steps={['Sent', 'Viewed', 'Shortlisted', 'Decision']} current={2} />
      </S>
      <S title="Loading">
        <Skeleton height={14} width="60%" />
        <Skeleton height={200} radius={radii.tile} />
      </S>
      <S title="Empty and error">
        <StateView title="No matches in Miami yet." body="New gigs arrive most weeks. Widen your search, or add a role." action="Widen to 50 mi" />
        <StateView title="Couldn't load more." action="Try again" />
      </S>
    </ScrollView>
  );
}

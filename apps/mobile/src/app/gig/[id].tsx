import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { canApply, formatHeight, formatMoney, formatPay, mock } from '@apex/core';
import {
  Capsule,
  Caption,
  Group,
  IconButton,
  InfoStrip,
  PersonMark,
  MediaPlaceholder,
  StatusSteps,
  Surface,
  Text,
  radii,
  space,
  useTheme,
} from '@apex/ui';
import { NavBar } from '../../components/chrome';
import { BookmarkSimple, Check, X } from '../../components/icons';
import { Screen } from '../../components/Screen';
import { useSession } from '../../lib/session';

/** A gig reads like an App Store product page. Follows the phone; media stays on a dark band. */
export default function GigDetail() {
  const { id, apply } = useLocalSearchParams<{ id: string; apply?: string }>();
  const gig = mock.findGig(id);
  const { c } = useTheme('text');
  const { saved, toggleSave, showToast, me } = useSession();
  const alreadyApplied = gig ? mock.gigStatusFor(gig, me.handle) !== 'open' : false;
  const ownGig = gig ? !canApply(me, gig.poster) : false;
  const [sheet, setSheet] = useState(apply === '1' && !alreadyApplied && !ownGig);
  const [sent, setSent] = useState(alreadyApplied);
  if (!gig) return null;
  const poster = mock.findPerson(gig.poster);
  const isSaved = saved.has(gig.id);
  const pay = 'unpaid' in gig.pay ? null : gig.pay;

  return (
    <Screen kind="text">
      <NavBar
        trailing={
          <SaveGig saved={isSaved} onPress={() => showToast(toggleSave(gig.id) ? 'Gig saved' : 'Removed from Saved')} />
        }
      />
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={{ flexDirection: 'row', gap: space.l, padding: space.l }}>
          <PersonMark person={poster} tone={gig.logoTone} size={96} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="title">{gig.title}</Text>
            <Pressable onPress={() => router.push(`/person/${gig.poster}`)} accessibilityRole="link" hitSlop={8}>
              <Text variant="callout" tone="accent">
                {poster?.name}
              </Text>
            </Pressable>
            <Text variant="footnote" tone="ash">
              {gig.lookingFor}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, marginTop: space.s }}>
              {ownGig ? (
                <Capsule title="View applicants" kind="tint" size="small" onPress={() => showToast('Applicants come later in the prototype')} />
              ) : (
                <Capsule title={sent ? 'Applied' : 'Apply'} kind="filled" size="small" disabled={sent} onPress={() => setSheet(true)} />
              )}
              <Text variant="footnote" tone="ash">
                Closes {gig.applyBy.replace(' 2026', '').replace(' 2027', '')}
              </Text>
            </View>
          </View>
        </View>

        <InfoStrip
          style={{ marginBottom: space.l }}
          items={[
            {
              key: 'Pay',
              value: pay ? formatMoney(pay.min) + (pay.max ? '+' : '') : 'Unpaid',
              sub: pay ? `${pay.max ? `up to ${formatMoney(pay.max)} ` : ''}per ${pay.per}` : 'Collaboration',
            },
            { key: 'Dates', value: gig.dates.split(' ')[0], sub: gig.dates.split(' ').slice(1).join(' ') },
            { key: 'City', value: gig.city.split(', ')[0], sub: gig.city.split(', ')[1] ?? '' },
            { key: 'Usage', value: gig.usage.split(', ').pop() ?? '', sub: gig.usage.split(', ').slice(0, 2).join(', ') },
          ]}
        />

        <Surface kind="media">
          <DarkBand>
            <Text variant="headline" style={{ paddingHorizontal: space.l, marginBottom: space.s }}>
              Moodboard
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.s, paddingHorizontal: space.l }}>
              {gig.moodboard.map((m, i) => (
                <MediaPlaceholder key={i} tone={m.tone} aspect={3 / 4} radius={radii.tile} style={{ width: 160 }} photo={m.photo} photoWidth={160} />
              ))}
            </ScrollView>
          </DarkBand>
        </Surface>

        <View style={{ padding: space.l, gap: space.l }}>
          <Text variant="body">{gig.description}</Text>
          {gig.matchReasons.length ? (
          <Group style={{ padding: space.l, gap: space.s }}>
            <Text variant="headline">Why you match</Text>
            {gig.matchReasons.map((r) => (
              <View key={r} style={{ flexDirection: 'row', gap: space.s, alignItems: 'center' }}>
                <Check size={16} color={c.avail} weight="bold" />
                <Text variant="callout">{r}</Text>
              </View>
            ))}
          </Group>
          ) : null}
          <View style={{ gap: space.s }}>
            <Text variant="headline">Requirements</Text>
            {gig.requirements.map((r) => (
              <View key={r} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text variant="callout">{r}</Text>
                <Text variant="callout" tone="ash">
                  {r === 'Walk video' ? 'Pinned' : 'On profile'}
                </Text>
              </View>
            ))}
          </View>
          <View style={{ gap: space.s }}>
            <Text variant="headline">Information</Text>
            {[
              ['Posted by', poster?.name ?? ''],
              ['Pay', formatPay(gig.pay)],
              ['Apply by', gig.applyBy],
            ].map(([k, v]) => (
              <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text variant="callout" tone="ash">
                  {k}
                </Text>
                <Text variant="callout">{v}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <ApplySheet
        visible={sheet}
        gigTitle={gig.title}
        posterName={poster?.name ?? ''}
        applyBy={gig.applyBy}
        onClose={() => setSheet(false)}
        onSent={() => {
          setSent(true);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        }}
      />
    </Screen>
  );
}

function DarkBand({ children }: { children: React.ReactNode }) {
  const { c } = useTheme();
  return <View style={{ backgroundColor: c.ink, paddingVertical: space.l }}>{children}</View>;
}

function SaveGig({ saved, onPress }: { saved: boolean; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <IconButton label={saved ? 'Remove gig from Saved' : 'Save gig'} accessibilityState={{ selected: saved }} onPress={onPress}>
      <BookmarkSimple size={24} color={saved ? c.accent : c.text} weight={saved ? 'fill' : 'regular'} />
    </IconButton>
  );
}

/** Two minutes, nothing retyped: the comp card is prefilled, the creative picks the work. */
function ApplySheet({
  visible,
  gigTitle,
  posterName,
  applyBy,
  onClose,
  onSent,
}: {
  visible: boolean;
  gigTitle: string;
  posterName: string;
  applyBy: string;
  onClose: () => void;
  onSent: () => void;
}) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const [done, setDone] = useState(false);
  const { me } = useSession();
  const m = me.measurements;
  const isModel = me.roles.includes('Model');
  // Models pick from looks they modeled; everyone else from any work they're credited on.
  const myImages = mock.posts
    .filter((p) => p.credits.some((cr) => cr.handle === me.handle && (!isModel || cr.role === 'Modeled by')))
    .flatMap((p) => p.media)
    .slice(0, 6);
  // Ask for 3 when there are 3; never more than the person has.
  const need = Math.min(3, myImages.length);
  const [picked, setPicked] = useState<number[]>(() => myImages.slice(0, need).map((_, i) => i));

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: c.ink, paddingBottom: insets.bottom }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', padding: space.xs }}>
          <IconButton label="Close" onPress={onClose}>
            <X size={22} color={c.text} />
          </IconButton>
          <Text variant="headline" style={{ flex: 1, textAlign: 'center' }}>
            {done ? '' : `Apply to ${posterName}`}
          </Text>
          <View style={{ width: 44 }} />
        </View>

        {done ? (
          <View style={{ flex: 1, padding: space.xl, gap: space.l, justifyContent: 'center' }}>
            <Text variant="largeTitle">Application sent.</Text>
            <Text variant="body" tone="stone">
              Applications close {applyBy}. You'll hear at every step.
            </Text>
            <StatusSteps steps={['Sent', 'Viewed', 'Shortlisted', 'Decision']} current={0} />
            <Capsule
              title="Back to Work"
              kind="tint"
              onPress={() => {
                onClose();
                router.navigate('/work');
              }}
            />
            <Text variant="footnote" tone="ash">
              You can withdraw any time before a decision.
            </Text>
          </View>
        ) : (
          <>
            <ScrollView contentContainerStyle={{ padding: space.l, gap: space.xl }}>
              <Group style={{ padding: space.l, gap: 2 }}>
                <Text variant="headline">{me.name}</Text>
                <Text variant="footnote" tone="stone">
                  {me.roles[0] ?? 'Applicant'}, {me.city}{me.agency ? ` · ${me.agency}` : ''}
                </Text>
                {m ? (
                  <Text variant="footnote" tone="ash">
                    {formatHeight(m.heightCm)}, {m.bustIn}-{m.waistIn}-{m.hipsIn}, shoe {m.shoeUs}
                  </Text>
                ) : null}
              </Group>
              <View style={{ gap: space.s }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text variant="headline">Choose 3 to 6 images</Text>
                  <Text variant="callout" tone="ash">
                    {picked.length} of {myImages.length}
                  </Text>
                </View>
                <Text variant="footnote" tone="ash">
                  Sorted by closest to the moodboard.
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.s }}>
                  {myImages.map((img, i) => {
                    const n = picked.indexOf(i);
                    return (
                      <Pressable
                        key={i}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: n >= 0 }}
                        accessibilityLabel={`Image ${i + 1}`}
                        onPress={() => setPicked((p) => (n >= 0 ? p.filter((x) => x !== i) : p.length < 6 ? [...p, i] : p))}
                        style={{ width: '31.5%' }}
                      >
                        <MediaPlaceholder tone={img.tone} photo={img.photo} photoWidth={120} aspect={3 / 4} radius={radii.thumb}>
                          {n >= 0 ? (
                            <View style={{ position: 'absolute', top: 6, end: 6, width: 24, height: 24, borderRadius: 12, backgroundColor: c.accent, alignItems: 'center', justifyContent: 'center' }}>
                              <Text variant="caption" tone="onAccent">
                                {String(n + 1).padStart(2, '0')}
                              </Text>
                            </View>
                          ) : null}
                        </MediaPlaceholder>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
              {isModel ? (
              <Group style={{ padding: space.l, flexDirection: 'row', alignItems: 'center', gap: space.m }}>
                <MediaPlaceholder tone={3} photo={me.cover} photoWidth={48} aspect={3 / 4} radius={radii.thumb} style={{ width: 48, height: 64 }} />
                <View style={{ flex: 1 }}>
                  <Caption>Walk video</Caption>
                  <Text variant="callout">Runway walk · 0:32</Text>
                  <Text variant="footnote" tone="ash">
                    Pinned on your profile
                  </Text>
                </View>
                <Text variant="callout" tone="accent">
                  Replace
                </Text>
              </Group>
              ) : null}
            </ScrollView>
            <View style={{ padding: space.l }}>
              <Capsule
                title="Send application"
                kind="filled"
                size="large"
                disabled={picked.length < need}
                onPress={() => {
                  setDone(true);
                  onSent();
                }}
              />
            </View>
          </>
        )}
      </View>
    </Modal>
  );
}

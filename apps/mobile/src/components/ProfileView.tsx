import React, { useState } from 'react';
import { Pressable, View, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import type { Person, Post } from '@apex/core';
import { canApply, canRequestBooking, formatHeight, mock } from '@apex/core';
import {
  AvailDot,
  Capsule,
  Caption,
  GigRow,
  Group,
  Hairline,
  InfoStrip,
  MediaPlaceholder,
  PersonMark,
  Segmented,
  StateView,
  Text,
  radii,
  space,
  useTheme,
} from '@apex/ui';
import { Play, SealCheck } from './icons';
import { useSession } from '../lib/session';

type Tab = 'book' | 'credited' | 'worked' | 'shows' | 'gigs';

const availabilityLabel = (p: Person) =>
  p.availability === 'available' ? 'Available now' : p.availability === 'open' ? (p.availableFrom ? `Open from ${p.availableFrom}` : 'Open to offers') : 'Not taking work';
const audienceLabel = (p: Person) =>
  ({ everyone: 'Everyone sees it', verified: 'Verified accounts see it', nobody: 'Only you see it' })[p.availAudience ?? 'everyone'];

/** A profile is a book, not a bio. Leads with proof: credits, Worked with, APEX shows. */
export function ProfileView({ person, own }: { person: Person; own?: boolean }) {
  const { c } = useTheme();
  const { width } = useWindowDimensions();
  const { showAvail, canSeeMeasurementsOf, me } = useSession();
  const canBook = !own && canRequestBooking(me, person);
  const isCreative = person.kind === 'person';
  const [tab, setTab] = useState<Tab>('book');

  const authored = mock.postsBy(person.handle);
  const credited = mock.postsCrediting(person.handle);
  const book = isCreative ? [...authored, ...credited].sort((a, b) => toTime(b.date) - toTime(a.date)) : authored;
  const shows = mock.posts.filter((p) => p.tags.includes('APEX Miami') && p.credits.some((cr) => cr.handle === person.handle));
  const worked = mock.workedWith(person.handle);
  const theirGigs = mock.gigsBy(person.handle);
  const avail = own ? person.availability === 'available' : showAvail(person);
  const m = person.measurements;
  const cover = person.cover ?? book[0]?.media[0]?.photo;

  const tabs: { value: Tab; label: string }[] = isCreative
    ? [
        { value: 'book', label: 'Book' },
        { value: 'credited', label: 'Credited' },
        { value: 'worked', label: 'Worked with' },
        { value: 'shows', label: 'Shows' },
      ]
    : [
        { value: 'book', label: 'Posts' },
        { value: 'gigs', label: 'Gigs' },
        { value: 'worked', label: 'Worked with' },
      ];
  const isModel = person.roles.includes('Model');

  return (
    <View>
      <MediaPlaceholder
        tone={person.tone}
        aspect={isCreative ? 4 / 5 : 16 / 10}
        style={{ width }}
        photo={cover}
        photoWidth={width}
        label={isModel ? `${person.name}, runway walk` : undefined}
      >
        {isModel ? (
          <>
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <Play size={44} color="rgba(245,245,247,0.85)" weight="fill" />
            </View>
            <View style={{ position: 'absolute', bottom: space.l, start: space.l }}>
              <Caption tone="stone" style={{ color: '#F5F5F7' }}>
                Runway walk · 0:32
              </Caption>
            </View>
          </>
        ) : (
          <View />
        )}
      </MediaPlaceholder>

      <View style={{ padding: space.l, gap: space.s }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
          {isCreative ? null : <PersonMark person={person} size={56} />}
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
              <Text variant="display" style={{ flexShrink: 1 }}>
                {person.name}
              </Text>
              {person.verified ? (
                <View accessible accessibilityLabel="Verified">
                  <SealCheck size={22} color={c.accent} weight="fill" />
                </View>
              ) : null}
            </View>
            <Text variant="body" tone="stone">
              {isCreative ? `${person.roles.join(', ')} · ${person.city}` : `${kindLabel(person)} · ${person.city}`}
            </Text>
          </View>
        </View>

        {own && isCreative ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Availability, ${availabilityLabel(person)}, ${audienceLabel(person)}`}
            style={{ flexDirection: 'row', alignItems: 'center', gap: space.s, backgroundColor: c.surface, padding: space.m, borderRadius: radii.tile, marginTop: space.xs }}
          >
            {person.availability === 'available' ? <AvailDot /> : null}
            <View style={{ flex: 1 }}>
              <Text variant="callout">Availability</Text>
              <Text variant="footnote" tone="ash">
                {availabilityLabel(person)} · {audienceLabel(person)}
              </Text>
            </View>
          </Pressable>
        ) : avail ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
            <AvailDot />
            <Text variant="callout">Available for work</Text>
          </View>
        ) : person.availableFrom && showAvail({ ...person, availability: 'available' }) ? (
          <Text variant="callout" tone="stone">
            Available from {person.availableFrom}
          </Text>
        ) : null}

        {person.kind === 'brand' && !person.verified ? (
          <Text variant="footnote" tone="ash">
            Verification in review. Can browse and save talent, can't post gigs yet.
          </Text>
        ) : null}

        <View style={{ flexDirection: 'row', gap: space.s, marginTop: space.s }}>
          {own ? (
            <>
              <Capsule title="Edit profile" kind="tint" style={{ flex: 1 }} />
              <Capsule title="Share profile" kind="tint" style={{ flex: 1 }} />
            </>
          ) : (
            <>
              {canBook ? <Capsule title="Request booking" kind="filled" style={{ flex: 1 }} /> : null}
              <Capsule title="Follow" kind={canBook ? 'tint' : 'filled'} style={canBook ? undefined : { flex: 1 }} />
            </>
          )}
        </View>
      </View>

      {person.stats ? (
        <InfoStrip
          style={{ marginBottom: space.l }}
          items={[
            { key: 'Credits', value: String(person.stats.credits), sub: 'on APEX' },
            { key: 'Worked with', value: String(person.stats.workedWith), sub: 'creatives' },
            { key: 'APEX shows', value: String(person.stats.shows), sub: 'walked' },
            { key: 'Followers', value: person.stats.followers, sub: 'people' },
          ]}
        />
      ) : !isCreative ? (
        <InfoStrip
          style={{ marginBottom: space.l }}
          items={[
            { key: 'Gigs', value: String(theirGigs.length), sub: 'open now' },
            { key: 'Posts', value: String(authored.length), sub: 'on APEX' },
            { key: 'Worked with', value: String(worked.length), sub: 'creatives' },
          ]}
        />
      ) : null}

      {person.bio || person.about ? (
        <Text variant="body" tone="stone" style={{ paddingHorizontal: space.l, marginBottom: space.l }}>
          {person.bio ?? person.about}
        </Text>
      ) : null}

      {m ? (
        own || canSeeMeasurementsOf(person) ? (
          <Group style={{ marginHorizontal: space.l, padding: space.l, marginBottom: space.l }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: space.m }}>
              <Text variant="headline">Measurements</Text>
              <Text variant="footnote" tone="ash">
                Verified brands
              </Text>
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: space.m }}>
              {[
                ['Height', formatHeight(m.heightCm)],
                ['Bust', String(m.bustIn)],
                ['Waist', String(m.waistIn)],
                ['Hips', String(m.hipsIn)],
                ['Shoe', String(m.shoeUs)],
                ['Hair', m.hair],
                ['Eyes', m.eyes],
                ['Agency', person.agency?.split(' ').slice(0, 2).join(' ') ?? 'None'],
              ].map(([k, v]) => (
                <View key={k} style={{ width: '25%' }}>
                  <Caption>{k}</Caption>
                  <Text variant="headline" style={{ fontVariant: ['tabular-nums'] }}>
                    {v}
                  </Text>
                </View>
              ))}
            </View>
          </Group>
        ) : (
          <Text variant="footnote" tone="ash" style={{ paddingHorizontal: space.l, marginBottom: space.l }}>
            Measurements are shared with verified brands.
          </Text>
        )
      ) : null}

      {isCreative && theirGigs.length ? (
        <View style={{ paddingHorizontal: space.l, marginBottom: space.l }}>
          <Text variant="headline">Hiring now</Text>
          {theirGigs.map((g, i) => (
            <View key={g.id}>
              {i > 0 ? <Hairline inset={68} /> : null}
              <GigRow gig={g} poster={person} status={mock.gigStatusFor(g, me.handle)} onPress={() => router.push(`/gig/${g.id}`)} onApply={canApply(me, g.poster) ? () => router.push(`/gig/${g.id}?apply=1`) : undefined} />
            </View>
          ))}
        </View>
      ) : null}

      <Segmented label="Profile sections" value={tab} onChange={setTab} options={tabs} style={{ marginHorizontal: space.l, marginBottom: space.m }} />

      <View style={{ paddingBottom: space.xxxl }}>
        {tab === 'book' ? (
          book.length ? (
            <PrintGrid posts={book} />
          ) : (
            <StateView title="No posts yet." body={own ? 'Post your first look and credit the team.' : `${person.name} hasn't posted yet.`} />
          )
        ) : null}

        {tab === 'credited' ? (
          credited.length ? (
            <View style={{ paddingHorizontal: space.l }}>
              <Text variant="footnote" tone="ash" style={{ marginBottom: space.m }}>
                Work other people posted and credited {own ? 'you' : person.name.split(' ')[0]} on.
              </Text>
              {credited.map((p, i) => (
                <View key={p.id}>
                  {i > 0 ? <Hairline inset={72} /> : null}
                  <CreditRow post={p} handle={person.handle} />
                </View>
              ))}
            </View>
          ) : (
            <StateView title="No credits yet." body="When someone credits you on a post, it shows here." />
          )
        ) : null}

        {tab === 'worked' ? (
          <View style={{ paddingHorizontal: space.l }}>
            {worked.map(({ person: p, shared }, i) => (
              <View key={p.handle}>
                {i > 0 ? <Hairline inset={60} /> : null}
                <Pressable
                  onPress={() => router.push(p.handle === me.handle ? '/profile' : `/person/${p.handle}`)}
                  accessibilityRole="link"
                  style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.s, minHeight: 56 }}
                >
                  <PersonMark person={p} size={44} available={showAvail(p)} />
                  <View style={{ flex: 1 }}>
                    <Text variant="headline">{p.name}</Text>
                    <Text variant="footnote" tone="ash">
                      {p.roles[0] ?? kindLabel(p)} · {shared} {shared === 1 ? 'credit' : 'credits'} together
                    </Text>
                  </View>
                </Pressable>
              </View>
            ))}
          </View>
        ) : null}

        {tab === 'shows' ? (
          shows.length ? (
            <PrintGrid posts={shows} />
          ) : (
            <StateView title="No APEX shows yet." body="Walk, design or work backstage at an APEX show and it appears here." />
          )
        ) : null}

        {tab === 'gigs' ? (
          theirGigs.length ? (
            <View style={{ paddingHorizontal: space.l }}>
              {theirGigs.map((g, i) => (
                <View key={g.id}>
                  {i > 0 ? <Hairline inset={68} /> : null}
                  <GigRow gig={g} poster={person} status={mock.gigStatusFor(g, me.handle)} onPress={() => router.push(`/gig/${g.id}`)} onApply={canApply(me, g.poster) ? () => router.push(`/gig/${g.id}?apply=1`) : undefined} />
                </View>
              ))}
            </View>
          ) : (
            <StateView title="No open gigs." body={person.verified ? 'New gigs from them will show here.' : 'Gigs open once APEX verifies this brand.'} />
          )
        ) : null}
      </View>
    </View>
  );
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function toTime(d: string) {
  const [day, mon, year] = d.split(' ');
  return new Date(Number(year), MONTHS.indexOf(mon), Number(day)).getTime();
}

function kindLabel(p: Person) {
  return p.kind === 'brand' ? 'Brand' : p.kind === 'agency' ? 'Agency' : p.kind === 'apex' ? 'Shows and events' : 'Member';
}

function CreditRow({ post, handle }: { post: Post; handle: string }) {
  const roles = post.credits.filter((cr) => cr.handle === handle).map((cr) => cr.role.replace(' by', ''));
  const author = mock.findPerson(post.author);
  return (
    <Pressable onPress={() => router.push(`/post/${post.id}`)} accessibilityRole="link" style={{ flexDirection: 'row', gap: space.m, paddingVertical: space.s, alignItems: 'center' }}>
      <MediaPlaceholder tone={post.media[0].tone} photo={post.media[0].photo} photoWidth={56} aspect={4 / 5} radius={radii.thumb} style={{ width: 56 }} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="headline" numberOfLines={1}>
          {post.title}
        </Text>
        <Text variant="footnote" tone="stone" numberOfLines={1}>
          {roles.join(', ')} · posted by {author?.name}
        </Text>
        <Text variant="footnote" tone="ash">
          {post.date}
        </Text>
      </View>
    </Pressable>
  );
}

/** Print rhythm: one full frame, then a pair. */
function PrintGrid({ posts }: { posts: Post[] }) {
  const { width } = useWindowDimensions();
  const full = width - space.l * 2;
  return (
    <View style={{ paddingHorizontal: space.l, gap: space.s }}>
      {posts.map((p, i) =>
        i % 3 === 0 ? (
          <Pressable key={p.id} onPress={() => router.push(`/post/${p.id}`)} accessibilityRole="link" accessibilityLabel={p.title}>
            <MediaPlaceholder tone={p.media[0].tone} photo={p.media[0].photo} photoWidth={full} aspect={4 / 5} radius={radii.thumb} />
          </Pressable>
        ) : i % 3 === 1 ? (
          <View key={p.id} style={{ flexDirection: 'row', gap: space.s }}>
            {[p, posts[i + 1]].filter(Boolean).map((q) => (
              <Pressable key={q.id} style={{ flex: 1 }} onPress={() => router.push(`/post/${q.id}`)} accessibilityRole="link" accessibilityLabel={q.title}>
                <MediaPlaceholder tone={q.media[0].tone} photo={q.media[0].photo} photoWidth={full / 2} aspect={3 / 4} radius={radii.thumb} />
              </Pressable>
            ))}
          </View>
        ) : null,
      )}
    </View>
  );
}

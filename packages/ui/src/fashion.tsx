/** APEX-specific components: credits, info strip, facts, gig rows. */
import React from 'react';
import { Pressable, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import type { Credit, CreditRole, Gig, Person } from '@apex/core';
import { formatPay } from '@apex/core';
import { useTheme } from './theme';
import { AvailDot, Avatar, Capsule, Caption, Logo, MediaPlaceholder, MIN_TOUCH, PressableScale, Text } from './primitives';
import { radii, space } from './tokens';

/** Masthead order: shot, modeled, makeup, hair, styled, designed. */
const ORDER: CreditRole[] = ['Shot by', 'Modeled by', 'Makeup by', 'Hair by', 'Styled by', 'Designed by'];
export const sortCredits = (cs: Credit[]) => [...cs].sort((a, b) => ORDER.indexOf(a.role) - ORDER.indexOf(b.role));

type Resolve = (handle: string) => Person | undefined;

/** A person's face in a circle; brands, agencies and APEX get a squircle logo. */
export function PersonMark({ person, size = 36, available, tone }: { person?: Person; size?: number; available?: boolean; tone?: number }) {
  if (!person) return <Avatar name="" tone={tone ?? 0} size={size} />;
  if (person.kind === 'person') {
    return <Avatar name={person.name} tone={person.tone} size={size} photo={person.photo} available={available} />;
  }
  return <Logo name={person.name} tone={tone ?? person.tone} size={size} />;
}

/** Feed credit line: two names and a count. Each name opens that person; "+ 3" opens the full credits. */
export function CreditLine({
  credits,
  resolve,
  onPerson,
  onMore,
  showAvail,
}: {
  credits: Credit[];
  resolve: Resolve;
  onPerson: (handle: string) => void;
  onMore?: () => void;
  /** The Available dot only shows to the audience the creative chose (decision 8). */
  showAvail?: (p: Person) => boolean;
}) {
  const sorted = sortCredits(credits);
  const shown = sorted.slice(0, 2);
  const rest = sorted.length - shown.length;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.l, rowGap: space.xs }}>
      {shown.map((cr) => {
        const p = resolve(cr.handle);
        if (!p) return null;
        return (
          <Pressable
            key={cr.role + cr.handle}
            onPress={() => onPerson(cr.handle)}
            accessibilityRole="link"
            accessibilityLabel={`${cr.role} ${p.name}${showAvail?.(p) ? ', available for work' : ''}`}
            hitSlop={{ top: 12, bottom: 12 }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
          >
            <Caption>{cr.role}</Caption>
            <Text variant="callout" tone={cr.pending ? 'ash' : 'text'}>
              {p.name}
            </Text>
            {showAvail?.(p) ? <AvailDot size={6} /> : null}
          </Pressable>
        );
      })}
      {rest > 0 ? (
        <Pressable onPress={onMore} accessibilityRole="button" accessibilityLabel={`${rest} more credits`} hitSlop={12}>
          <Text variant="callout" tone="stone">
            + {rest}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Full credits, set like a magazine credits page: one role per line, every name a door. */
export function CreditsBlock({
  credits,
  resolve,
  onPerson,
  showAvail,
}: {
  credits: Credit[];
  resolve: Resolve;
  onPerson: (handle: string) => void;
  showAvail?: (p: Person) => boolean;
}) {
  return (
    <View>
      {sortCredits(credits).map((cr) => {
        const p = resolve(cr.handle);
        if (!p) return null;
        return (
          <Pressable
            key={cr.role + cr.handle}
            disabled={cr.pending}
            onPress={() => onPerson(cr.handle)}
            accessibilityRole="link"
            accessibilityLabel={`${cr.role} ${p.name}${cr.pending ? ', credit requested' : ''}${showAvail?.(p) ? ', available for work' : ''}`}
            style={{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: space.m }}
          >
            <Caption style={{ width: 104 }}>{cr.role}</Caption>
            <PersonMark person={p} size={28} />
            <Text variant="headline" tone={cr.pending ? 'ash' : 'text'}>
              {p.name}
            </Text>
            {showAvail?.(p) && !cr.pending ? <AvailDot /> : null}
            {cr.pending ? (
              <Text variant="footnote" tone="ash">
                Credit requested
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/** The App Store info strip: key, big value, small sub. Scrolls sideways. */
export function InfoStrip({ items, style }: { items: { key: string; value: string; sub?: string }[]; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={style} contentContainerStyle={{ paddingHorizontal: space.l }}>
      {items.map((it, i) => (
        <View
          key={it.key}
          accessible
          accessibilityLabel={`${it.key}: ${it.value}${it.sub ? ` ${it.sub}` : ''}`}
          style={{
            minWidth: 96,
            paddingHorizontal: space.m,
            alignItems: 'center',
            gap: 2,
            borderStartWidth: i === 0 ? 0 : 0.5,
            borderColor: c.line,
          }}
        >
          <Caption>{it.key}</Caption>
          <Text variant="title" style={{ fontVariant: ['tabular-nums'] }}>
            {it.value}
          </Text>
          {it.sub ? (
            <Text variant="footnote" tone="ash">
              {it.sub}
            </Text>
          ) : null}
        </View>
      ))}
    </ScrollView>
  );
}

/** Facts grouped by spacing, not row lines. */
export function FactsTable({ rows }: { rows: { key: string; value: string }[] }) {
  return (
    <View style={{ gap: space.s }}>
      {rows.map((r) => (
        <View key={r.key} style={{ flexDirection: 'row', gap: space.m }} accessible accessibilityLabel={`${r.key}: ${r.value}`}>
          <Text variant="footnote" tone="ash" style={{ width: 72 }}>
            {r.key}
          </Text>
          <Text variant="footnote" style={{ flex: 1, fontVariant: ['tabular-nums'] }}>
            {r.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

/** Gig as an App Store row: logo squircle, title, two lines of facts, an Apply capsule. */
export function GigRow({
  gig,
  poster,
  onPress,
  onApply,
  trailing,
  status = 'open',
}: {
  gig: Gig;
  poster?: Person;
  /** This viewer's state for the gig. */
  status?: 'open' | 'applied' | 'closed';
  onPress: () => void;
  onApply?: () => void;
  trailing?: React.ReactNode;
}) {
  const applied = status !== 'open';
  const { c } = useTheme();
  const shot = gig.moodboard[0];
  // The row and the Apply capsule are siblings, never nested buttons.
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: space.m }}>
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${gig.title}, ${poster?.name ?? ''}, ${gig.city}, ${gig.dates}, ${formatPay(gig.pay)}`}
      style={{ flex: 1 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.m }}>
      {/* The shoot's own picture leads; who posted it sits on its corner. */}
      {shot?.photo ? (
        <View style={{ width: 60, height: 60 }}>
          <MediaPlaceholder tone={shot.tone} radius={radii.thumb} style={{ width: 56, height: 56 }} photo={shot.photo} photoWidth={56} aspect={1} />
          <View style={{ position: 'absolute', end: 0, bottom: 0, borderRadius: poster?.kind === 'person' ? 999 : 24 * radii.squircle + 2, borderWidth: 2, borderColor: c.ink }}>
            <PersonMark person={poster} tone={gig.logoTone} size={24} />
          </View>
        </View>
      ) : (
        <PersonMark person={poster} tone={gig.logoTone} size={56} />
      )}
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="headline" numberOfLines={1}>
          {gig.title}
        </Text>
        <Text variant="footnote" tone="stone" numberOfLines={1}>
          {poster?.name}, {gig.city.replace(', FL', '')}
        </Text>
        <Text variant="footnote" tone="ash" numberOfLines={1} style={{ fontVariant: ['tabular-nums'] }}>
          {gig.dates.replace(' 2027', '')} · {formatPay(gig.pay)}
        </Text>
      </View>
      </View>
    </PressableScale>
    {trailing ?? <Capsule title={applied ? 'Applied' : 'Apply'} size="small" kind="tint" disabled={applied} onPress={onApply} />}
    </View>
  );
}

export function StatusSteps({ steps, current }: { steps: string[]; current: number }) {
  const { c } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`Status: ${steps[current]}, step ${current + 1} of ${steps.length}`}
      style={{ flexDirection: 'row', gap: space.xs }}
    >
      {steps.map((s, i) => (
        <View key={s} style={{ flex: 1, gap: space.xs }}>
          <View style={{ height: 3, borderRadius: 2, backgroundColor: i <= current ? c.accent : c.raised }} />
          <Text variant="footnote" tone={i === current ? 'text' : 'ash'}>
            {s}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return <View style={[{ backgroundColor: c.surface, borderRadius: radii.card, padding: space.l }, style]}>{children}</View>;
}

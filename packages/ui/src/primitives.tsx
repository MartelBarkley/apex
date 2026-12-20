import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  I18nManager,
  PixelRatio,
  Platform,
  Pressable,
  Text as RNText,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { photoUrl, type Photo } from '@apex/core';
import { useTheme } from './theme';
import { motion, radii, space, touch, type as typeScale, type TypeVariant } from './tokens';

export const MIN_TOUCH = Platform.OS === 'android' ? touch.android : touch.ios;

/* ------------------------------------------------------------------ Motion */

/** The native driver isn't available on web; everything else runs animations off the JS thread. */
export const NATIVE_DRIVER = Platform.OS !== 'web';

/** True when the person asked the system for less motion. Springs then jump straight to their end. */
export function useReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduce).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub?.remove?.();
  }, []);
  return reduce;
}

/** Light tap felt in the hand. Silent where the device can't. */
export const tick = () => {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
};

/**
 * Sinks under a finger and springs back on release, so every control answers a touch.
 * Spread the handlers on a Pressable and the style on the Animated.View that should move.
 */
export function usePressScale(to: number = motion.press.button) {
  const scale = useRef(new Animated.Value(1)).current;
  const reduce = useReducedMotion();
  const go = (v: number) => {
    if (reduce) return;
    Animated.spring(scale, { toValue: v, useNativeDriver: NATIVE_DRIVER, ...(v === 1 ? motion.releaseSpring : motion.pressSpring) }).start();
  };
  return {
    scaleStyle: { transform: [{ scale }] },
    onPressIn: () => go(to),
    onPressOut: () => go(1),
  };
}

/** A one-shot pop when something becomes true (liked, saved, selected). */
export function usePop(on: boolean) {
  const scale = useRef(new Animated.Value(1)).current;
  const reduce = useReducedMotion();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (reduce || !on) return;
    scale.setValue(motion.popFrom);
    Animated.spring(scale, { toValue: 1, useNativeDriver: NATIVE_DRIVER, ...motion.pop }).start();
  }, [on, reduce, scale]);
  return { transform: [{ scale }] };
}

const chain =
  (a?: ((e: GestureResponderEvent) => void) | null, b?: () => void) =>
  (e: GestureResponderEvent) => {
    b?.();
    a?.(e);
  };

/** Any tappable surface (tile, card, row) that sinks slightly under a finger. */
export function PressableScale({
  to = motion.press.tile,
  style,
  children,
  onPressIn,
  onPressOut,
  ...rest
}: Omit<PressableProps, 'style' | 'children'> & { to?: number; style?: StyleProp<ViewStyle>; children: React.ReactNode }) {
  const p = usePressScale(to);
  return (
    <Animated.View style={[style, p.scaleStyle]}>
      <Pressable {...rest} onPressIn={chain(onPressIn, p.onPressIn)} onPressOut={chain(onPressOut, p.onPressOut)} style={{ flexGrow: 1 }}>
        {children}
      </Pressable>
    </Animated.View>
  );
}

/* ------------------------------------------------------------------ Text */

type Tone = 'text' | 'stone' | 'ash' | 'accent' | 'alert' | 'onAccent';

export function Text({
  variant = 'body',
  tone = 'text',
  style,
  ...rest
}: TextProps & { variant?: TypeVariant; tone?: Tone; style?: StyleProp<TextStyle> }) {
  const { c } = useTheme();
  return <RNText {...rest} style={[typeScale[variant], { color: c[tone] }, style]} />;
}

/** Uppercase tracked text is reserved for credit roles, editorial captions and info-strip keys. */
export function Caption({ children, tone = 'ash', style }: { children: React.ReactNode; tone?: Tone; style?: StyleProp<TextStyle> }) {
  return (
    <Text variant="caption" tone={tone} style={[{ textTransform: 'uppercase' }, style]}>
      {children}
    </Text>
  );
}

/* ------------------------------------------------------------------ Placeholders for media */

/** Tonal stand-ins that read like dark editorial photographs. Ten tones, picked by seed. */
const TONES: [string, string, string][] = [
  ['#2a2522', '#141212', '#0b0a0a'],
  ['#3a332c', '#1d1916', '#0d0b0a'],
  ['#2b2f38', '#161820', '#0a0b0e'],
  ['#4a3c33', '#241d19', '#100d0b'],
  ['#2f3a36', '#18201d', '#0b0f0d'],
  ['#3d2f36', '#1f171b', '#0e0a0c'],
  ['#3b3424', '#1e1a12', '#0e0c08'],
  ['#33302f', '#1a1817', '#0c0b0b'],
  ['#2a3340', '#151a22', '#0a0c10'],
  ['#3f3a38', '#201d1c', '#0e0d0d'],
];

export function MediaPlaceholder({
  tone,
  aspect,
  radius = 0,
  style,
  children,
  label,
  photo,
  photoWidth = 400,
}: {
  tone: number;
  aspect?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  label?: string;
  /** A real image. The tonal gradient shows while it loads, or if it fails. */
  photo?: Photo;
  /** Rendered width in points, so the CDN sends a right-sized file. */
  photoWidth?: number;
}) {
  const [a, b, d] = TONES[Math.abs(tone) % TONES.length];
  const px = Math.min(1600, Math.round(photoWidth * PixelRatio.get()));
  return (
    <View
      accessible={!!label}
      accessibilityRole={label ? 'image' : undefined}
      accessibilityLabel={label}
      style={[{ aspectRatio: aspect, borderRadius: radius, overflow: 'hidden', backgroundColor: d }, style]}
    >
      <LinearGradient colors={[a, b, d]} locations={[0, 0.55, 1]} start={{ x: 0.3, y: 0 }} end={{ x: 0.7, y: 1 }} style={{ flex: 1 }}>
        {photo ? (
          <Image
            source={{ uri: photoUrl(photo, px, aspect) }}
            style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}
            contentFit="cover"
            transition={motion.imageFadeMs}
            cachePolicy="memory-disk"
            accessible={false}
          />
        ) : null}
        {/* Without a photo: stage light from above and a vignette, so tiles read like dark photographs.
            With one: only a scrim below, and only when text sits on top. */}
        {!photo || children ? (
          <LinearGradient
            colors={photo ? ['rgba(0,0,0,0.25)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0.6)'] : ['rgba(255,255,255,0.07)', 'rgba(255,255,255,0)', 'rgba(0,0,0,0.35)']}
            locations={[0, 0.4, 1]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }}
          />
        ) : null}
        {children}
      </LinearGradient>
    </View>
  );
}

/* ------------------------------------------------------------------ Buttons */

type IconButtonProps = Omit<PressableProps, 'children'> & {
  /** Spoken name. Required: every icon-only button has one. */
  label: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** Icon-only button with a full-size touch area even when the icon is small. The icon sinks under a finger. */
export function IconButton({ label, children, style, onPressIn, onPressOut, ...rest }: IconButtonProps) {
  const p = usePressScale(motion.press.icon);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      onPressIn={chain(onPressIn, p.onPressIn)}
      onPressOut={chain(onPressOut, p.onPressOut)}
      style={[{ minWidth: MIN_TOUCH, minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }, style]}
      {...rest}
    >
      <Animated.View style={p.scaleStyle}>{children}</Animated.View>
    </Pressable>
  );
}

type CapsuleProps = Omit<PressableProps, 'children'> & {
  title: string;
  /** filled: the one conversion action on a screen. tint: secondary actions. plain: text only. */
  kind?: 'filled' | 'tint' | 'plain' | 'outline';
  size?: 'small' | 'regular' | 'large';
  icon?: React.ReactNode;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Capsule({ title, kind = 'tint', size = 'regular', icon, loading, style, disabled, onPressIn, onPressOut, ...rest }: CapsuleProps) {
  const { c } = useTheme();
  const p = usePressScale(motion.press.button);
  const h = size === 'small' ? 30 : size === 'large' ? 52 : 40;
  const bg = kind === 'filled' ? c.accent : kind === 'tint' ? c.raised : 'transparent';
  const fg = kind === 'filled' ? c.onAccent : kind === 'plain' ? c.accent : kind === 'outline' ? c.text : c.accent;
  // Small capsules keep their look but get the full touch area.
  const slop = Math.max(0, (MIN_TOUCH - h) / 2);
  // Layout styles from the caller go on the moving wrapper; the look stays on the capsule.
  return (
    <Animated.View style={[style, p.scaleStyle]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        accessibilityState={{ disabled: !!disabled, busy: !!loading }}
        disabled={disabled || loading}
        hitSlop={{ top: slop, bottom: slop, left: 4, right: 4 }}
        onPressIn={chain(onPressIn, p.onPressIn)}
        onPressOut={chain(onPressOut, p.onPressOut)}
        style={({ pressed }) => ({
          flexGrow: 1,
          height: h,
          paddingHorizontal: size === 'small' ? 14 : 20,
          borderRadius: radii.capsule,
          backgroundColor: bg,
          borderWidth: kind === 'outline' ? 1 : 0,
          borderColor: c.line,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: space.s,
          opacity: disabled ? 0.4 : pressed ? 0.88 : 1,
        })}
        {...rest}
      >
        {loading ? <ActivityIndicator color={fg} /> : icon}
        <RNText style={[size === 'small' ? typeScale.callout : typeScale.headline, { color: fg }]}>{title}</RNText>
      </Pressable>
    </Animated.View>
  );
}

/* ------------------------------------------------------------------ Segmented control */

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  style,
}: {
  options: { value: T; label: string; badge?: number }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useTheme();
  const reduce = useReducedMotion();
  const [width, setWidth] = useState(0);
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const x = useRef(new Animated.Value(index)).current;
  useEffect(() => {
    if (reduce) x.setValue(index);
    else Animated.spring(x, { toValue: index, useNativeDriver: NATIVE_DRIVER, ...motion.slide }).start();
  }, [index, reduce, x]);
  const seg = width ? (width - 6) / options.length : 0;
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={label}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      style={[{ flexDirection: 'row', backgroundColor: c.surface, borderRadius: radii.capsule, padding: 3 }, style]}
    >
      {/* The selected pill slides to its new place instead of jumping. Transforms don't mirror in RTL, so flip by hand. */}
      {seg ? (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 3,
            bottom: 3,
            start: 3,
            width: seg,
            borderRadius: radii.capsule,
            backgroundColor: c.raised,
            transform: [{ translateX: Animated.multiply(x, I18nManager.isRTL ? -seg : seg) }],
          }}
        />
      ) : null}
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={o.badge ? `${o.label}, ${o.badge}` : o.label}
            onPress={() => {
              if (!selected) tick();
              onChange(o.value);
            }}
            hitSlop={{ top: 6, bottom: 6 }}
            style={{
              flex: 1,
              height: 32,
              borderRadius: radii.capsule,
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
              gap: 6,
              // Until the row is measured, paint the pill the old way so nothing flashes.
              backgroundColor: !seg && selected ? c.raised : 'transparent',
            }}
          >
            <Text variant="callout" tone={selected ? 'text' : 'stone'}>
              {o.label}
            </Text>
            {o.badge ? (
              <Text variant="footnote" tone="ash">
                {o.badge}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

/* ------------------------------------------------------------------ Chips */

export function Chip({
  label,
  selected,
  onPress,
  style,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { c } = useTheme();
  const p = usePressScale(motion.press.button);
  return (
    <Animated.View style={p.scaleStyle}>
    <Pressable
      accessibilityRole={onPress ? 'checkbox' : 'text'}
      accessibilityState={onPress ? { checked: !!selected } : undefined}
      onPress={onPress ? () => (tick(), onPress()) : undefined}
      onPressIn={onPress ? p.onPressIn : undefined}
      onPressOut={onPress ? p.onPressOut : undefined}
      hitSlop={{ top: 7, bottom: 7 }}
      style={[
        {
          height: 30,
          paddingHorizontal: 14,
          borderRadius: radii.capsule,
          justifyContent: 'center',
          backgroundColor: selected ? c.text : c.raised,
        },
        style,
      ]}
    >
      <RNText style={[typeScale.callout, { color: selected ? c.ink : c.text }]}>{label}</RNText>
    </Pressable>
    </Animated.View>
  );
}

/* ------------------------------------------------------------------ People */

export function AvailDot({ size = 8, style }: { size?: number; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return (
    <View
      accessible
      accessibilityLabel="available for work"
      style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: c.avail }, style]}
    />
  );
}

export function Avatar({ name, tone, size = 36, available, photo }: { name: string; tone: number; size?: number; available?: boolean; photo?: Photo }) {
  const { c } = useTheme();
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('');
  return (
    <View style={{ width: size, height: size }}>
      <MediaPlaceholder tone={tone} radius={size / 2} style={{ width: size, height: size }} photo={photo} photoWidth={size} aspect={1}>
        {photo ? null : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <RNText style={{ color: 'rgba(245,245,247,0.7)', fontFamily: typeScale.callout.fontFamily, fontSize: size * 0.34 }}>
              {initials}
            </RNText>
          </View>
        )}
      </MediaPlaceholder>
      {available ? (
        <AvailDot
          size={Math.max(8, size * 0.24)}
          style={{ position: 'absolute', end: 0, bottom: 0, borderWidth: 2, borderColor: c.ink }}
        />
      ) : null}
    </View>
  );
}

/** Brand logos are squircles. */
export function Logo({ name, tone, size = 44 }: { name: string; tone: number; size?: number }) {
  return (
    <MediaPlaceholder tone={tone} radius={size * radii.squircle} style={{ width: size, height: size }} label={`${name} logo`}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <RNText style={{ color: 'rgba(245,245,247,0.85)', fontFamily: typeScale.storyTitle.fontFamily, fontSize: size * 0.42 }}>
          {name[0]}
        </RNText>
      </View>
    </MediaPlaceholder>
  );
}

/* ------------------------------------------------------------------ Layout bits */

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.l, marginBottom: space.s }}
    >
      <Text variant="title" accessibilityRole="header">
        {title}
      </Text>
      {action ? (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={12}>
          <Text variant="body" tone="accent">
            {action}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Group({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return <View style={[{ backgroundColor: c.surface, borderRadius: radii.tile, overflow: 'hidden' }, style]}>{children}</View>;
}

export function Hairline({ inset = 0 }: { inset?: number }) {
  const { c } = useTheme();
  return <View style={{ height: 0.5, backgroundColor: c.line, marginStart: inset }} />;
}

/* ------------------------------------------------------------------ States */

export function StateView({
  title,
  body,
  action,
  onAction,
  icon,
}: {
  title: string;
  body?: string;
  action?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}) {
  return (
    <View style={{ alignItems: 'center', paddingHorizontal: space.xxl, paddingVertical: space.xxxl, gap: space.m }}>
      {icon}
      <Text variant="title" style={{ textAlign: 'center' }} accessibilityRole="header">
        {title}
      </Text>
      {body ? (
        <Text variant="body" tone="stone" style={{ textAlign: 'center' }}>
          {body}
        </Text>
      ) : null}
      {action ? <Capsule title={action} kind="tint" onPress={onAction} style={{ marginTop: space.s }} /> : null}
    </View>
  );
}

export function Skeleton({ width, height, radius = radii.thumb, style }: { width?: number | `${number}%`; height: number; radius?: number; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return <View style={[{ width: width ?? '100%', height, borderRadius: radius, backgroundColor: c.surface }, style]} />;
}

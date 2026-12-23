# APEX

Monorepo for the APEX app. The brief is in `CLAUDE.md`; the wireframes are in `design/wireframes/`.

**Live prototype:** https://martelbarkley.github.io/apex/ (web build of `apps/mobile`, redeployed on every push to `main`; sample content only).

```
apps/mobile     Expo (React Native) app for iOS and Android. Also runs in a browser for quick looks.
packages/ui     Design tokens and components (placeholder colors and fonts until APEX's arrive)
packages/core   Feature flags, shared types, formatting, sample data
```

Still to come: `apps/web` (Next.js, server-rendered public pages) and `apps/api` (Spring Boot).

## Run the app

```
npm install
cd apps/mobile
npx expo start
```

- **On your phone:** install Expo Go from the App Store or Google Play, then scan the QR code in the terminal. Phone and computer must be on the same Wi-Fi.
- **In a browser:** press `w` in the terminal (or run `npx expo start --web`).

Everything shown is sample content from the wireframes. Nothing is saved or sent anywhere yet.

## Feature flags

Copy `apps/mobile/.env.example` to `apps/mobile/.env`, change it, and restart `npx expo start`.

- `EXPO_PUBLIC_APP_MODE=full` shows everything built so far.
- `EXPO_PUBLIC_APP_MODE=preview` shows only the Feb 12 event, pass and waitlist. Every other screen is off, including by direct link.
- `EXPO_PUBLIC_FLAG_<NAME>=on|off` turns one section on or off on top of the mode, for example `EXPO_PUBLIC_FLAG_WORK=off`.

Flag names and presets live in `packages/core/src/flags.ts`. Settings (gear on your profile) lists the current values.

## Prototype controls

In Settings:

- **View as** Ama in Miami, Jalen in Columbus, or Casa Ferro (a Miami brand). Everyone has the same access; "Creatives near you" follows the city of who you view as.
- **Verified** on or off for whoever you view as. Verified accounts can post gigs; verified brands and agencies can also see measurements.
- **Open posts full screen when I pause** turns the auto full screen on and off.
- **Component catalog** shows every component in both surfaces.

## Checks

```
npm run typecheck   # all workspaces
npm test            # rules in packages/core (Vitest)
```

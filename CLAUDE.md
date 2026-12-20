# APEX: build brief

APEX is a fashion platform for creatives (models, photographers, stylists, designers), brands and agencies, and fans. Creatives build a book of their work with credits, brands find and book talent through gigs and Casting Calls, and everyone discovers looks, people and APEX events.

Martel is CTO and owns this codebase.

## The wireframes are the spec

- They live in `design/wireframes/`: `index.html` plus 19 screen files (`01-onboarding.html` to `19-create-post.html`), version 5.
- Read `index.html` first. It lists every screen, the decisions the design assumes, and the state coverage table.
- Each screen file holds several lettered frames (A, B, C...), mobile and desktop web. Pink numbered markers are annotations, not UI: read them as notes on behavior and never build them.
- Structure, hierarchy, copy and behavior are decided. Final type, color, imagery and motion are not: they come with the design system (see "Placeholders").
- Where the Dec 16 meeting section below differs from a frame, the meeting wins, since it is newer. Anything else that disagrees, ask Martel.

## Before you write code

1. Read `index.html` and all 19 screens, then summarize the product back to Martel.
2. Propose a stack and a repo layout, with your reasons, and wait for his yes. The stack is not chosen yet. What the wireframes need:
   - Native apps for iOS and Android that share one codebase. The icon set (Phosphor) has a React Native package, so React Native is the working assumption.
   - A web app with the same five sections, where public profiles, posts, gigs and events are server-rendered, crawlable pages.
   - A shared design system package at `packages/ui` used by both.
   - A backend for accounts, posts and credits, gigs and applications, booking requests, messages, events, saves and media upload. Martel works mostly in Java and Spring Boot and in React with TypeScript, so weigh that.
   - An earlier plan (Nov 20) suggested one TypeScript codebase: Expo for mobile, Next.js for web, Supabase for the backend. Weigh it against the above.
3. Turn the build order below into small demoable milestones and wait for his yes.
4. Work in small pull requests. Don't start the next milestone until he approves the last one.

## Build order

1. Design system in `packages/ui`: tokens first, then components built to match the frames (post, credit line, comp card, gig row, facts table, sheets, segmented controls, chips, empty, loading and error states), plus one page that shows every component.
2. App shell: navigation (below), light and dark handling and themes (13), right-to-left support.
3. Waitlist sign-up and a short public preview (see the meeting section), ready before Feb 12, 2027.
4. Account and settings (17) and Onboarding (01).
5. Home feed (02), Post detail and credits (04), Create a post (19).
6. Profile and portfolio (06), Explore and search (03), Saved (12).
7. Work (07), Gig board (08), Gig detail and apply (09), Casting Call (05).
8. Messages (10) and Booking (18).
9. APEX events (11).
10. Android behavior (14), Arabic right to left (15) and global features (16) as a pass over everything built so far, plus anything they add.

## From the team meeting (Dec 16)

The team reviewed the wireframes. These change or add to the plan:

- The wireframes are concepts, not final. The team still wants the Home feed to stand out more.
- Waitlist first: a public waitlist sign-up and a short app preview are wanted before a low-key preview event around Feb 12, 2027. It is step 3 in the build order.
- Feed behavior: scroll like Instagram; when someone stays on a post it opens full screen like Reels or TikTok; scrolling again returns to the feed.
- Swipe to save: a sideways swipe saves a post to Saved. Opportunities (gigs) look different from regular posts in the feed and carry an Apply option; swiping one saves it to look at later.
- Saved boards can be themed by the user (for example an autumn look, a spring look).
- Keep credits; the team liked them.
- Later, not now: selling merch in the app, a paid seller tier, live shopping, boutiques before big retailers. Don't build these yet, but keep the data model open to them.
- NFC tags in clothing that open an item's page and prove it's real is a separate product. Leave it out of this app.

## Navigation

- Mobile: bottom tabs Home, Explore, Work, Saved, Profile, with Work in the center. Create ("+"), Notifications and Messages sit in the top bar.
- Web: the same five in a left rail under a Create button, with Notifications and Messages top right.

## Product decisions already made

Working answers from the design brief. Keep each easy to change in code.

1. Brands reach creatives through booking requests: a structured request (role, dates, rate, usage) that waits in Requests. Accepting opens a conversation. Fans can't message creatives.
2. No public like counts. Authors see their own numbers. Profiles lead with credits, Worked with and APEX shows; follower count is small.
3. Measurements are visible only to verified brands and agencies, and to anyone the model applies to. Never put them in server HTML for logged-out visitors.
4. Media surfaces (Home, Explore, profiles, viewers, events, Saved) are always dark. Work, Messages, notifications and forms follow the phone's light or dark setting. There is an in-app "Always dark" option.
5. Event tickets link out to a ticketing provider (provider not chosen yet).
6. APEX verifies brands and agencies by hand. Unverified brands can browse and save talent but not post gigs.
7. Only verified brands, agencies, APEX and verified photographers can post gigs. Every Casting Call needs a gig. Every gig states a pay range or is clearly labeled unpaid, and unpaid gigs are hidden from the board by default.
8. Availability has three states plus a visibility choice. The green Available dot shows only to the audience the creative chose; the default is verified brands. It's set in one place (Availability) and reached from onboarding, the profile, Settings and Work.
9. The label for a creative's applications is "Applied" everywhere. Search scopes are All, Looks, People, Brands, Castings, Events on every screen.

## Rules that apply to every screen

- Accessibility: every icon-only button has a spoken label; custom switches, checkboxes, radios, chips and segmented controls carry real roles and states; touch areas are at least 44pt on iOS and 48dp on Android even when the control looks smaller; consent and availability boxes start unticked; aim for WCAG 2.1 AA contrast.
- Right to left: use start and end, never left and right, for layout, overlays, switches, progress and sliders. The APEX wordmark keeps its Latin face and tracking in Arabic. No letter-spacing on Arabic text.
- States: build the loading, empty, error and first-time states in the index's state coverage table along with each screen, not afterwards.
- Global: units, currency and time zone follow the viewer's region (US region gets US units and sizes). Pay can show in two currencies; events show two clocks.
- Android: native controls and back gesture, no blur on low-end devices, Google-first sign-in, Android 13 notification permission.
- Copy: sentence case, no en or em dashes (ranges read 12-14 Jan), at most one middle dot in a metadata line.

## Placeholders

The colors and fonts in the wireframes are stand-ins until APEX sends its brand colors, fonts and logo. Build them as tokens swappable in one place:

| Token | Dark | Light |
|---|---|---|
| ink (background) | #0A0A0B | #FFFFFF |
| surface | #1C1C1E | #F2F2F7 |
| raised | #2C2C2E | #E5E5EA |
| text | #F5F5F7 | #0A0A0B |
| accent | #6E8BFF | #2F4FE0 |
| avail (green dot only, never small text) | #30D158 | #1E8E3E |
| alert | #FF6B5E | #B42318 |

- Corner radii: story cards 22px, tiles, lists, inputs and sheets 14px, thumbnails 10px. Controls are capsules, avatars circles, brand logos squircles, full-bleed media square.
- Fonts: Geist for UI, Cormorant Garamond (stand-in for a licensed high-contrast serif) for what people made and published: post titles, Casting Calls, story cards, events. Noto Sans Arabic and Noto Naskh Arabic for Arabic.
- Icons: Phosphor.

## Open questions: ask Martel, don't guess

- Stack, hosting and backend (see "Before you write code").
- APEX brand colors, fonts and logo.
- Ticketing provider for events.
- Age rule. The wireframes assume 16 and up to join and 18 and up for gigs; this still needs a lawyer's check.
- Not drawn yet: loading and error states for Saved, Notifications, Casting Call and Event; RTL onboarding, Messages, forms and profile; taste-picker alt text; one date and pay format. Propose these when you reach them.
- Who still sees a model's measurements after an application closes or is turned down.

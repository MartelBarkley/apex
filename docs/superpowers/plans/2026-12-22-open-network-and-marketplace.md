# Open network, local discovery and Marketplace: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved open network (same access for everyone, Instagram-style Requests, trust lines, recommendations), local first discovery and a Marketplace for creative supplies into the clickable prototype.

**Architecture:** Rules live as pure, tested functions in `packages/core` (`access.ts`, `trust.ts`, `places.ts`, `market.ts`); sample data stays in `mock.ts`. The app session (`apps/mobile/src/lib/session.tsx`) owns who is looking (persona plus a Verified toggle) and replaces the fixed `mock.me`. Screens in `apps/mobile` call the core rules; reusable pieces go in `packages/ui/src/fashion.tsx`.

**Tech stack:** Expo SDK 58, Expo Router, React Native 0.88 + react-native-web, TypeScript 6, npm workspaces. Adds Vitest (dev only) to `packages/core`.

**Spec:** `docs/superpowers/specs/2026-12-22-open-network-and-marketplace-design.md` (approved 2026-12-22). Read it alongside this plan.

## Milestones and pull requests

CLAUDE.md: small demoable milestones, one PR each, and **do not start the next milestone until Martel approves the last one.** Each milestone ends with a checkpoint task: push a branch, open a PR, stop.

| Milestone | Tasks | Demo |
|---|---|---|
| M1 Open network foundation | 1-5 | Settings > View as > Columbus designer: Explore shows Columbus creatives near you; brand with Verified off can't see measurements or post gigs |
| M2 Messages and trust | 6-8 | Requests inbox with Accept / Delete / Block; Message and Request booking on any profile; trust lines |
| M3 Marketplace | 9-12 | Market scope, For sale near you, listing detail, Message seller, List an item, For sale on profiles |
| M4 Recommendations and shop link | 13-14 | Write, approve and show recommendations; Shop link; catalog page updated |

Branch per milestone: `m1-open-network`, `m2-messages-trust`, `m3-marketplace`, `m4-recommendations`, each from `main` after the previous PR merges. `gh` is not installed on Martel's PC: push the branch and give Martel the GitHub "compare" link (`https://github.com/MartelBarkley/apex/compare/main...<branch>`) to open the PR.

## Global constraints

- Copy: sentence case, no en or em dashes (ranges with a hyphen: "12-14 Jan"), at most one middle dot in a metadata line.
- Accessibility: every icon-only button has `accessibilityLabel`; chips, toggles, segmented controls carry roles and states; touch targets use `MIN_TOUCH` (44pt iOS, 48dp Android).
- Right to left: `start`/`end`, never `left`/`right`, in new styles.
- Media surfaces (Market grid, listing detail photos, profiles) are always dark (`Screen kind="media"`); forms and Messages follow the system theme (`kind="text"`).
- Units and currency by region: US viewers get miles and USD alongside; others km.
- Never show an exact address. Listings and people carry a neighbourhood and city only.
- Measurements visible only to: the model themself; verified brands and agencies; anyone the model applied to; anyone whose booking request the model accepted.
- Gig posting (paid or unpaid): verified accounts only.
- Clothing, shoes, bags, jewellery and accessories cannot be listed.
- New stand-in photos, if any, are listed in `packages/core/PHOTO-CREDITS.md`.
- Loading, empty, error and first-time states ship with each new screen (use `StateView` and `Skeleton`).
- Checks before every commit: `npm run typecheck` (root) and `npm test -w @apex/core` pass.

## Review focus

1. **Viewer meets themself:** own profile, own listing, own thread. No Message seller, no trust line, no Request booking to self; owner actions instead. (Tests in Tasks 2, 6, 11.)
2. **A city with nothing near:** a persona whose city has no people or listings gets an empty state, never a silent fallback to Miami. (Tests in Tasks 3, 9.)
3. **Blocked people disappear:** after Block, their thread leaves Requests and their listings leave Market for that viewer. (Tests in Tasks 7, 9.)
4. **Verified off for a brand:** measurements hidden and gig options gone from Create, even though the persona is a brand. (Test in Task 2.)
5. **Foreign currency and long text:** a Lagos listing priced in NGN shows NGN with USD alongside for a US viewer; long titles truncate to two lines without breaking the card. (Test in Task 9; manual check in Task 10.)

---

## M1 Open network foundation

### Task 1: Test runner and model changes

**Files:**
- Modify: `packages/core/package.json`, `package.json` (root), `packages/core/src/model.ts`, `packages/core/src/mock.ts`, `packages/ui/src/fashion.tsx`, `apps/mobile/src/app/(tabs)/explore.tsx`
- Test: `packages/core/src/model.test.ts`

**Interfaces:**
- Produces (in `model.ts`):
  - `AccountKind = 'person' | 'brand' | 'agency' | 'apex'` (`'creative'` and `'fan'` removed; a former fan is `'person'` with `roles: []`).
  - `Role` gains: `'Fabric and textiles' | 'Trims and notions' | 'Pattern maker' | 'Sewing and production' | 'Tailor' | 'Printing and dyeing' | 'Equipment rental' | 'Studio space'`; export `MAKER_ROLES: Role[]` listing exactly these eight.
  - `Person` gains: `neighbourhood?: string; shopUrl?: string; availAudience?: 'everyone' | 'verified' | 'nobody'` (default everyone); `messagePolicy?: 'everyone' | 'following' | 'none'` (default everyone).
  - `ListingCategory = 'Fabric' | 'Deadstock' | 'Leather' | 'Yarn' | 'Trims and notions' | 'Patterns' | 'Sewing machines' | 'Dress forms' | 'Pattern tables' | 'Irons and steamers' | 'Cameras' | 'Lenses' | 'Lighting' | 'Backdrops' | 'Studio space'`.
  - `PriceUnit = 'each' | 'yd' | 'm' | 'bolt' | 'lot' | 'hr' | 'day'`.
  - `Listing = { id: string; kind: 'listing'; seller: string; title: string; category: ListingCategory; condition?: 'New' | 'Like new' | 'Used'; price: { money: Money; unit: PriceUnit } | { free: true }; quantity?: string; description: string; pickup: boolean; ships: boolean; neighbourhood: string; city: string; photos: Media[]; status: 'active' | 'sold'; soldAt?: string; postedAgo: string; tier?: string; fee?: Money }` (`tier`, `fee` unused, kept for the later paid seller tier).
  - `Recommendation = { id: string; from: string; to: string; text: string; status: 'pending' | 'shown' | 'hidden'; when: string }`.
  - `Thread` gains `startedBy: 'me' | 'them'; accepted?: boolean; listingId?: string`; message items become `{ from: 'me' | 'them'; when: string } & ({ type: 'text'; text: string } | { type: 'booking'; requestId: string } | { type: 'listing'; listingId: string })`.
  - `FeedItem` unchanged (listings stay out of Home).

- [ ] **Step 1:** Add `"vitest": "^3"` to `packages/core` devDependencies, script `"test": "vitest run"`; root script `"test": "npm test --workspaces --if-present"`. Run `npm install`.
- [ ] **Step 2: Write the failing test** `model.test.ts`:
  - `no person has kind 'fan' or 'creative'`: every `mock.people` value has kind in `['person','brand','agency','apex']`.
  - `MAKER_ROLES has the eight spec roles`: `expect(MAKER_ROLES).toEqual([...the eight in spec order])`.
  - `every thread message has a type`.
- [ ] **Step 3:** Run `npm test -w @apex/core`. Expected: FAIL.
- [ ] **Step 4:** Apply the model changes; migrate `mock.ts` (`'creative'`/`'fan'` to `'person'`, thread messages to `type: 'text'`, add `startedBy`), and fix every `kind === 'creative' || kind === 'fan'` check (`fashion.tsx` lines 19 and 203, `explore.tsx` line 150, `mock.ts` tone loop) to `kind === 'person'`.
- [ ] **Step 5:** `npm test -w @apex/core` PASS; `npm run typecheck` PASS.
- [ ] **Step 6:** Commit "Model: one person kind, maker roles, listing, recommendation and thread types".

### Task 2: Access rules

**Files:**
- Create: `packages/core/src/access.ts`; export from `packages/core/src/index.ts`
- Test: `packages/core/src/access.test.ts`

**Interfaces:**
- Produces:
  - `canSeeMeasurements(viewer: Person, model: Person, shares: { appliedTo: string[]; acceptedBookingsFrom: string[] }): boolean`
  - `canPostGigs(viewer: Person): boolean` (true when `viewer.verified`)
  - `showAvailTo(viewer: Person, person: Person, followsViewer: boolean): boolean` (only when `person.availability === 'available'`; audience `everyone` / `verified` (viewer.verified) / `nobody`; always true for self)
  - `canRequestBooking(viewer: Person, target: Person): boolean` (target is not viewer, `target.kind === 'person'`, `target.roles.length > 0`)

- [ ] **Step 1: Write the failing tests:**
  - self sees own measurements; verified brand sees; verified agency sees; **unverified brand does not**; **verified photographer (kind person) does not**; unverified person in `appliedTo` sees; unverified person in `acceptedBookingsFrom` sees; random person does not.
  - `canPostGigs`: verified person true, verified brand true, unverified brand false.
  - `showAvailTo`: default audience shows to an unverified person; `verified` audience hides from unverified and shows to verified; `nobody` hides from everyone but self; not available hides from all.
  - `canRequestBooking`: false for self, false for a brand target, false for a person with no roles, true otherwise.
- [ ] **Step 2:** Run, expect FAIL (module missing).
- [ ] **Step 3:** Implement the four functions.
- [ ] **Step 4:** Run, expect PASS.
- [ ] **Step 5:** Commit "Core: access rules for measurements, gigs, availability and booking".

### Task 3: Places and distance

**Files:**
- Create: `packages/core/src/places.ts`; export from index
- Test: `packages/core/src/places.test.ts`

**Interfaces:**
- Produces:
  - `PLACES: Record<string, { lat: number; lng: number; region: 'us' | 'other'; currency: string }>` keyed `"<Neighbourhood>, <City>"` and `"<City>"` for each city in the sample data (normalise existing variants such as `'Miami, FL'` and `'Lagos, NG'` to `'Miami'` and `'Lagos'` in `mock.ts`). Columbus neighbourhoods at least: Short North, German Village, Clintonville, Franklinton, Italian Village, Olde Towne East.
  - `placeOf(city: string, neighbourhood?: string): { lat: number; lng: number } | undefined` (neighbourhood first, then city centre)
  - `distanceKm(a: {lat,lng}, b: {lat,lng}): number` (haversine)
  - `formatDistance(km: number, region: 'us' | 'other'): string`: US in miles, others km; under 1 gives `"Under 1 mi"` / `"Under 1 km"`; otherwise rounded integer `"2 mi"`, `"4 km"`.
  - `peopleNear(viewer: Person, people: Person[], maxKm = 50): Person[]`: excludes viewer, same-metro within `maxKm`, nearest first.

- [ ] **Step 1: Write the failing tests:** Short North to German Village in Columbus formats as a small mile figure between `"1 mi"` and `"4 mi"`; Columbus to Miami is over 1,000 km; `formatDistance(0.4,'us') === 'Under 1 mi'`; `formatDistance(6.4,'other') === '6 km'`; `peopleNear` for a Columbus viewer returns only Columbus people, nearest first, never the viewer; **`peopleNear` for a viewer in a city with no one else returns `[]`**; every person and post city in `mock.ts` resolves via `placeOf`.
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run, expect PASS.
- [ ] **Step 5:** Commit "Core: places, distance and people near".

### Task 4: Columbus sample cast and personas

**Files:**
- Modify: `packages/core/src/mock.ts`
- Test: `packages/core/src/mock.test.ts`

**Interfaces:**
- Produces:
  - Eight Columbus people (made-up names, `kind: 'person'`, city `'Columbus'`, a neighbourhood each): a fabric and textiles seller, a trims and notions shop, a pattern maker, a tailor, two designers, a photographer, a studio space owner. One designer is the persona, handle `jalenbrooks`.
  - At least four Columbus posts whose credits link the persona with three of the eight, so `workedWith('jalenbrooks')` is non-empty.
  - `PERSONAS = { miami: 'amaowusu', columbus: 'jalenbrooks', brand: '<an existing verified Miami brand handle>' } as const`; `type PersonaKey = keyof typeof PERSONAS`.
  - `followingOf(handle: string): string[]` (existing `following` becomes the Miami persona's list; add lists for the other two).
  - `measurementShares(modelHandle: string): { appliedTo: string[]; acceptedBookingsFrom: string[] }` from `applications` and accepted `bookingRequests`.
  - `me` export removed (the session owns it).
- [ ] **Step 1: Write the failing tests:** `workedWith('jalenbrooks').length >= 3`; `peopleNear(people.jalenbrooks, Object.values(people))` has at least 7 entries; `followingOf` returns an array for all three personas.
- [ ] **Step 2:** Run, expect FAIL.
- [ ] **Step 3:** Add the data. Photos: reuse existing entries in `photos.ts`, or tone placeholders (`tone` only, no `photo`).
- [ ] **Step 4:** Run, expect PASS. Typecheck will fail where `mock.me` is used; that is fixed in Task 5, so commit both tasks together after Task 5 if needed.
- [ ] **Step 5:** Commit "Sample data: Columbus cast and personas".

### Task 5: Session personas and screens use the access rules

**Files:**
- Modify: `apps/mobile/src/lib/session.tsx`, `apps/mobile/src/app/settings.tsx`, `apps/mobile/src/app/create.tsx`, `apps/mobile/src/components/ProfileView.tsx`, `apps/mobile/src/app/(tabs)/explore.tsx`, `apps/mobile/src/app/(tabs)/profile.tsx`, `apps/mobile/src/app/(tabs)/work.tsx`, `apps/mobile/src/app/gig/[id].tsx`, `apps/mobile/src/app/pass.tsx`, `apps/mobile/src/app/person/[handle].tsx`, `apps/mobile/src/app/post/[id].tsx`, `apps/mobile/src/components/feed.tsx`, `apps/mobile/src/app/viewer/[id].tsx`

**Interfaces:**
- Consumes: Task 2 functions, Task 3 `peopleNear`, `formatDistance`, Task 4 `PERSONAS`, `followingOf`, `measurementShares`.
- Produces (session): `persona: PersonaKey; setPersona(k)`; `verified: boolean; setVerified(v)` (resets to the persona's own `verified` on persona change); `me: Person` (persona person with `verified` overridden); `following: string[]`; `showAvail(p: Person): boolean` (wraps `showAvailTo`); `canSeeMeasurementsOf(p: Person): boolean`; `canPostGigs: boolean`. Removed: `viewer`, `setViewer`, `canSeeMeasurements`, `canRequestBooking`, `ViewerKind`.

- [ ] **Step 1:** Rework the session as above; replace all 12 `mock.me` uses with `useSession().me`.
- [ ] **Step 2:** Settings: replace "View the app as" with a `Segmented` labelled "View as" (Ama in Miami, Jalen in Columbus, Brand in Miami; use the real sample names) and a switch "Verified" with `accessibilityRole="switch"` and state.
- [ ] **Step 3:** Create: gig options show when `canPostGigs`. ProfileView: measurements when `canSeeMeasurementsOf(person)`; "Measurements are shared with verified brands." copy unchanged; `availableFrom` line uses `canSeeMeasurementsOf` in place of `viewer === 'brand'`.
- [ ] **Step 4:** Explore "Creatives near you": `peopleNear(me, ...)` filtered to `roles.length > 0`, caption shows `formatDistance`; empty state "No one near you yet." when empty. Remove the hard-coded `'Miami'`.
- [ ] **Step 5: Verify:** `npm run typecheck`, `npm test -w @apex/core` PASS; `npx expo start --web` and click through: View as Jalen shows Columbus people near you; View as Brand with Verified on shows a model's measurements, off hides them and the gig options in Create; Home, Explore, Work, Saved, Profile, Messages still open without errors.
- [ ] **Step 6:** Commit "Prototype: personas, Verified toggle, near you by city".

### Task 5b: M1 checkpoint

- [ ] Update README "Prototype controls" (View as, Verified). Commit.
- [ ] `git push -u origin m1-open-network`; give Martel the compare link and the demo steps from the milestone table. **Stop until he approves and merges.**

## M2 Messages and trust

### Task 6: Trust lines

**Files:**
- Create: `packages/core/src/trust.ts`; export from index
- Test: `packages/core/src/trust.test.ts`

**Interfaces:**
- Produces: `trustLine(viewer: string, target: string, g: { workedWith: (h: string) => string[]; following: string[]; creditors: (h: string) => string[]; name: (h: string) => string }): string | null`. `creditors(h)` = authors of posts that credit `h`. Order (first match wins):
  1. viewer worked with target: `"Worked with you"`
  2. target worked with people the viewer worked with: `"Worked with {name}"` or `"Worked with {name} and {n} others you know"`
  3. someone the viewer follows credited the target: `"Credited by {name}"`
  4. people the viewer follows follow the target: skipped in the prototype (no follower graph); documented in a code comment
  5. otherwise `null`.
  Self (`viewer === target`) returns `null`. Never more than one middle dot; never "0 others".

- [ ] **Step 1: Write the failing tests** for each rule, for self returning `null`, for no connection returning `null`, and that `n` is singular-safe ("and 1 other you know").
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement. **Step 4:** Run, expect PASS.
- [ ] **Step 5:** Commit "Core: trust lines".

### Task 7: Inbox rules and Requests

**Files:**
- Modify: `packages/core/src/access.ts` (+ test), `packages/core/src/mock.ts`, `apps/mobile/src/lib/session.tsx`, `apps/mobile/src/app/messages.tsx`, `apps/mobile/src/app/thread/[id].tsx`, `apps/mobile/src/app/settings.tsx`

**Interfaces:**
- Produces:
  - `inboxOf(t: Thread, following: string[]): 'primary' | 'requests'`: primary when `t.startedBy === 'me'`, or `t.accepted`, or the viewer follows `t.with`; else requests.
  - `canStartThread(sender: Person, recipient: Person, recipientFollows: string[]): boolean` from `recipient.messagePolicy` (`everyone` true; `following` only if recipient follows sender; `none` false).
  - Session: `blocked: Set<string>; block(h)`; `acceptThread(id)`; `deleteThread(id)`; `threads: Thread[]` (session copy of `mock.threads`, with blocked handles removed); `myMessagePolicy`, `setMyMessagePolicy`.
  - Sample threads per persona include: one plain first message from a stranger, one booking request (existing `bookingRequests` become `type: 'booking'` messages inside threads), and (added in Task 11) one listing enquiry.
- [ ] **Step 1: Write failing tests** for `inboxOf` (each of the three primary cases, and a stranger's thread in requests) and `canStartThread` (three policies). Run, FAIL; implement; run, PASS.
- [ ] **Step 2:** Messages screen: `Segmented` "Primary" / "Requests" (badge = request count). Request row: avatar, name, trust line (Task 6), first line, and actions Accept, Delete, Block and report (each a labelled button, block asks to confirm). Opening a request shows the thread with a bar "Accept to reply" and the same three actions; the sender is not shown as read. Empty Requests state: "No message requests." First-time Primary state when no threads.
- [ ] **Step 3:** Thread: render `type: 'booking'` as the existing booking facts card with Accept and Decline; accepting adds the sender to the model's `acceptedBookingsFrom` in session state.
- [ ] **Step 4:** Settings > Messages: "Who can message you" segmented: Everyone, People you follow, No one new.
- [ ] **Step 5: Verify:** typecheck and tests PASS; in web: stranger's message sits in Requests, Accept moves it to Primary, Block removes it and the person's threads.
- [ ] **Step 6:** Commit "Messages: Primary and Requests, accept, delete, block".

### Task 8: Message and Request booking on profiles; trust lines on screens

**Files:**
- Modify: `apps/mobile/src/components/ProfileView.tsx`, `apps/mobile/src/app/thread/[id].tsx`, `apps/mobile/src/app/(tabs)/explore.tsx`, `packages/ui/src/fashion.tsx`
- Create: `apps/mobile/src/components/BookingSheet.tsx`

**Interfaces:**
- Produces: `TrustLine({ text }: { text: string | null })` in `fashion.tsx` (renders nothing for `null`; caption style, `accessibilityLabel` = text).
- Consumes: `canRequestBooking`, `canStartThread`, `trustLine`.

- [ ] **Step 1:** Profile header (not own profile): Follow and Message for everyone; Request booking added when `canRequestBooking(me, person)`. Message when `canStartThread` is false shows a toast "{name} isn't taking new messages." Message opens an existing thread or a new one (`startedBy: 'me'`).
- [ ] **Step 2:** `BookingSheet`: fields role, dates, rate, usage, message; Send creates a thread with a `type: 'booking'` message and toasts "Request sent".
- [ ] **Step 3:** Show `TrustLine` under the name in: Request rows, thread header, profile header (not own), People search results, Creatives near you.
- [ ] **Step 4: Verify** in web as Jalen: a Columbus maker shows "Worked with you" or "Worked with {name}"; own profile shows no trust line, no Message, no Request booking. Typecheck PASS.
- [ ] **Step 5:** Commit "Profiles: Message and Request booking for everyone, trust lines".
- [ ] **Step 6 (checkpoint):** push `m2-messages-trust`, compare link, demo steps. **Stop until approved and merged.**

## M3 Marketplace

### Task 9: Market rules and sample listings

**Files:**
- Create: `packages/core/src/market.ts`; export from index
- Modify: `packages/core/src/mock.ts`, `packages/core/src/format.ts`, `packages/core/src/flags.ts`
- Test: `packages/core/src/market.test.ts`

**Interfaces:**
- Produces:
  - `formatListingPrice(price: Listing['price']): string`: `"$14 / yd"`, `"$180"` for `each`, `"$40 / hr"`, `"Free"`.
  - `formatMoneyDual(m: Money, viewerCurrency: string): string`: same currency gives `formatMoney(m)`; otherwise `"₦45,000 (about $30)"` using `RATES_TO_USD: Record<string, number>` in `format.ts` (sample rates, labelled as such).
  - `type MarketFilters = { categories?: ListingCategory[]; pickup?: boolean; ships?: boolean; maxKm?: number; minPrice?: number; maxPrice?: number }`; `type MarketSort = 'nearest' | 'newest' | 'price'`.
  - `browseListings(all: Listing[], viewer: Person, opts: { filters: MarketFilters; sort: MarketSort; blocked: Set<string>; query?: string }): (Listing & { km: number })[]`: only `status === 'active'`; excludes blocked sellers; excludes the viewer's own; `query` matches title, description, category; price filters compare in USD via `RATES_TO_USD`; free counts as 0.
  - `listingsNear(all, viewer, maxKm = 50)`: `browseListings` with nearest sort and `maxKm`.
  - `BANNED_CATEGORY_WORDS` and `isAllowedTitle(title: string): boolean` (rejects clothing words such as dress, shirt, jacket, shoes, bag, jewellery, necklace, sneakers): used by the form as a soft check.
  - Flag `'market'` added to `FLAG_NAMES`; on in `full`, off in `preview`.
  - `mock.listings: Listing[]`: 16 listings: 8 in Columbus (fabric by the yard, deadstock lot, trims, a serger, a dress form, a pattern table, studio by the hour, a free bag of offcuts), 4 Miami, 2 Lagos priced in NGN, 2 New York; one Columbus listing `status: 'sold'`. Sellers are existing sample people. `findListing(id)`, `listingsBy(handle)`.
- [ ] **Step 1: Write failing tests:** the four price formats; NGN listing dual format for a USD viewer; `browseListings` for Jalen with no filters returns Columbus listings first and excludes the sold one and his own; `ships: true` filter; `maxKm: 25` excludes Miami; blocked seller excluded; **a viewer in a city with no listings gets `[]` from `listingsNear`**; `isAllowedTitle('Silk dress')` false, `isAllowedTitle('Silk charmeuse, 3 yd')` true; `PRESETS.preview.market === false`.
- [ ] **Step 2:** Run FAIL; implement; run PASS.
- [ ] **Step 3:** Commit "Core: market rules, listings sample data, market flag".

### Task 10: Market in Explore

**Files:**
- Modify: `apps/mobile/src/app/(tabs)/explore.tsx`, `apps/mobile/src/lib/flags.ts` (env read for `EXPO_PUBLIC_FLAG_MARKET`), `apps/mobile/src/lib/RouteGuard.tsx`, `apps/mobile/.env.example`, `packages/ui/src/fashion.tsx`
- Create: `apps/mobile/src/components/MarketGrid.tsx`

**Interfaces:**
- Produces: `ListingCard({ listing, km, saved, onSave, onPress })` in `fashion.tsx`: photo (square, thumb radius), price, title (2 lines max), `"{neighbourhood} · {distance}"` (one middle dot), bookmark `IconButton` labelled "Save {title}" / "Remove {title} from Saved" in the text area.
- Consumes: `browseListings`, `listingsNear`, `formatListingPrice`, `formatDistance`.

- [ ] **Step 1:** `SCOPES` becomes `['All','Looks','People','Brands','Castings','Market','Events']`; hide `Market` when the flag is off. Market scope renders `MarketGrid` (two columns on mobile, more on wide web) with a filter chip row (category, Pickup, Ships, distance 5/10/25/50 in viewer units, price) and a sort control (Nearest, Newest, Price). All scope shows up to 4 listing matches.
- [ ] **Step 2:** Explore home: shelf "For sale near you" (`listingsNear`, 8 max, horizontal) after "Creatives near you"; hidden when empty.
- [ ] **Step 3:** States: Skeleton grid while "loading" (simulate 400 ms on scope change), empty "Nothing for sale near you yet." with action "List an item", no-results "No listings match. Try fewer filters." with Clear filters.
- [ ] **Step 4:** RouteGuard: `['/listing', ['market']]`, `['/sell', ['market','create']]`.
- [ ] **Step 5: Verify:** typecheck; in web as Jalen, search "serger" in Market finds the Columbus serger; distance filter 25 hides Miami; a Lagos listing shows NGN with USD; a long title truncates at two lines; with `EXPO_PUBLIC_FLAG_MARKET=off` the scope and shelf are gone and `/listing/x` redirects.
- [ ] **Step 6:** Commit "Explore: Market scope, filters and For sale near you".

### Task 11: Listing detail and Message seller

**Files:**
- Create: `apps/mobile/src/app/listing/[id].tsx`
- Modify: `apps/mobile/src/app/_layout.tsx`, `apps/mobile/src/lib/session.tsx`, `apps/mobile/src/app/thread/[id].tsx`, `apps/mobile/src/app/(tabs)/saved.tsx`, `packages/core/src/mock.ts`

**Interfaces:**
- Session produces: `listings: Listing[]` (session copy), `addListing(l)`, `markSold(id)`, `deleteListing(id)`, `messageSeller(listingId): string` (returns thread id; reuses an existing thread for that listing).
- Thread with `listingId` pins a listing card (photo, title, price, status) at the top; seller sees "Mark as sold" on it.

- [ ] **Step 1:** Listing detail (`Screen kind="media"`): photo carousel, price (dual currency), title, Pickup / Ships, `"{neighbourhood}, {city} · {distance}"`, description, `FactsTable` (Category, Condition, Quantity), seller row with `TrustLine`, safety tip "Meet in a public place. Don't pay before you see it.", Report listing. Buttons: Message seller (primary) and Save. Owner sees Edit (toast "Editing comes later"), Mark as sold, Delete (confirm) and no Message seller. Not found state "This listing is gone."
- [ ] **Step 2:** Message seller creates a thread `startedBy: 'me'`, `listingId`, a prefilled draft "Is this still available?" in the composer; add one sample listing enquiry thread in the Columbus fabric seller's Requests.
- [ ] **Step 3:** Saved: listings can be saved and appear in Saved alongside posts and gigs.
- [ ] **Step 4: Verify:** typecheck; as Jalen open the serger, Message seller, thread shows the pinned card; switch to the seller persona is not needed: check own listing via a listing whose seller is Jalen shows owner actions only.
- [ ] **Step 5:** Commit "Marketplace: listing detail, Message seller, save listings".

### Task 12: List an item and For sale on profiles

**Files:**
- Create: `apps/mobile/src/app/sell.tsx`
- Modify: `apps/mobile/src/app/create.tsx`, `apps/mobile/src/components/ProfileView.tsx`

- [ ] **Step 1:** Create sheet gains "List an item" ("Fabric, tools, equipment or studio space. No clothing.") when the market flag is on.
- [ ] **Step 2:** `sell.tsx` form (`Screen kind="text"`): photos (pick from 6 sample photos, 1-10), title, category, condition (equipment categories only), price and unit or Free, quantity, description, Pickup / Ships checkboxes (start unticked, at least one required), neighbourhood (prefilled from profile). Note under title: "Clothing and accessories can't be listed. Add a Shop link to your profile to sell your pieces." `isAllowedTitle` false shows that note as an error and disables Post. Post calls `addListing` and opens the new listing.
- [ ] **Step 3:** Profile: "For sale" section (active listings, grid of `ListingCard`) when any; "Sold" (sold within 30 days, dimmed with "Sold") below it.
- [ ] **Step 4: Verify:** typecheck; post a listing as Jalen, it appears on his profile and in Market for the Miami persona only by distance filter; "Silk dress" title blocks posting; Mark as sold moves it to Sold.
- [ ] **Step 5:** Commit "Marketplace: List an item and For sale on profiles".
- [ ] **Step 6 (checkpoint):** README flags list gains `EXPO_PUBLIC_FLAG_MARKET`; push `m3-marketplace`, compare link, demo steps. **Stop until approved and merged.**

## M4 Recommendations and shop link

### Task 13: Recommendations

**Files:**
- Modify: `packages/core/src/access.ts` (+ test), `packages/core/src/mock.ts`, `apps/mobile/src/lib/session.tsx`, `apps/mobile/src/components/ProfileView.tsx`, `packages/ui/src/fashion.tsx`
- Create: `apps/mobile/src/components/RecommendSheet.tsx`

**Interfaces:**
- Produces: `canRecommend(viewer: string, target: string, workedWith: (h: string) => string[]): boolean` (not self, shares a confirmed credit). `RECOMMENDATION_MAX = 300`. `RecommendationCard({ rec, from, onPress })` in `fashion.tsx`. Session: `recommendations`, `addRecommendation(to, text)` (status `pending`), `setRecommendationStatus(id, 'shown' | 'hidden')`. `mock.recommendations`: 6 shown, 2 pending for Jalen.
- [ ] **Step 1: Failing tests** for `canRecommend` (self false, worked with true, stranger false). FAIL, implement, PASS.
- [ ] **Step 2:** Profile section "Recommendations" below Worked with: shown ones, newest first, 3 then "See all"; empty hidden on others' profiles. "Write a recommendation" button on profiles where `canRecommend`; sheet with counter `n / 300`, Send disabled over 300 or empty; toast "Sent. {name} approves it before it shows."
- [ ] **Step 3:** Own profile: "Waiting for your approval (n)" with Show and Hide per item; shown ones get a Hide action.
- [ ] **Step 4: Verify** typecheck and the flow in web. Commit "Profiles: recommendations".

### Task 14: Shop link, settings copy, catalog

**Files:**
- Modify: `packages/core/src/mock.ts`, `apps/mobile/src/components/ProfileView.tsx`, `apps/mobile/src/app/settings.tsx`, `apps/mobile/src/app/dev/catalog.tsx`, `README.md`

- [ ] **Step 1:** `shopUrl` on two designers (one Columbus); profile header capsule "Shop" (`accessibilityHint` "Opens their shop in your browser") opens it via `Linking.openURL`.
- [ ] **Step 2:** Settings > Verification row: "Anyone can apply. Verified accounts can post gigs. Verified brands and agencies can also see measurements." Settings > Availability copy: default audience "Everyone".
- [ ] **Step 3:** Catalog page shows `ListingCard`, `TrustLine`, `RecommendationCard` and a Request row in both surfaces.
- [ ] **Step 4: Verify** typecheck, tests, `npx expo export --platform web` succeeds. Commit "Shop link, verification copy, catalog".
- [ ] **Step 5 (checkpoint):** push `m4-recommendations`, compare link, demo steps. **Stop until approved and merged.**

## Out of scope

City pages (not in the prototype yet; their Makers and suppliers and For sale shelves come when city pages are built), onboarding (not in the prototype yet; the line-of-work picker with "Just here for fashion" and the maker roles lands with the Onboarding milestone, build step 4), real upload, real messaging or search, moderation tools, rate limits, any backend.

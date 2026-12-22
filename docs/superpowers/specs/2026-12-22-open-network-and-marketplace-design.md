# Open network, local discovery and Marketplace

Date: 2026-12-22. Decided with Martel in conversation. Status: draft for approval.

## Intent and why

APEX is meant to be the "perfect storm" of Instagram and LinkedIn for fashion: the looks, feed, follows and DMs of Instagram, plus the work history, network, jobs and "open to work" of LinkedIn. It should connect creatives worldwide **and** in their own city.

The story that started this: a designer friend of Martel's in Columbus, Ohio met a woman in his own city who sells fabric. He had no idea she existed, and she has no good way to reach local buyers. APEX should have made them find each other.

Three changes follow from that:

1. **One kind of account, same access for everyone** (like Instagram). The earlier plan split users into creatives, brands, agencies and fans with different powers. That adds limits that work against an open network.
2. **Marketplace**, like Facebook Marketplace, for anything creatives use (no clothes).
3. **Local first**: "near you" means the viewer's real city, and trust signals make a nearby stranger someone you would message.

## Decisions (Martel's)

- **Same access for everyone.** Line of work (model, designer, photographer, fabric seller...) is a profile label. It shapes matching and what you see; it never unlocks or blocks a feature. The `fan` account type goes away; a fan is someone with no line of work listed. Brand and agency profiles stay as profile types (they describe an organisation, not a permission level).
- **Two protections stay**, because they protect people rather than rank them:
  - Measurements are visible only to verified **brands and agencies**, and to anyone the model has applied to (decision 3 unchanged, still never in logged-out server HTML). A verified photographer, designer or seller does **not** see measurements by being verified; verification for them unlocks gig posting and the badge.
  - My call: a model **accepting** a booking request also grants that sender access, the same way applying does (both are the model choosing to share). Sending a request grants nothing.
  - Posting **paid** gigs requires verification (decision 7 unchanged in spirit; see "Gig posting" below).
  - Verification is a badge anyone can apply for, not a class of user.
- **Every other access limit is dropped.**
- **Messages work like Instagram.** Anyone can message anyone. Messages from people you don't follow land in **Requests**; the recipient can reply, ignore, or block and report. Replying moves the thread to the main inbox.
- **Network: Follow, plus Worked with.** Following is one tap and one-way. Worked with is earned only through shared, confirmed credits (as designed). No LinkedIn-style "Connect" button.
- **Marketplace like Facebook Marketplace.** Listings of anything creatives use to make the work. **No clothing or accessories**: designers sell those on their own sites. Money changes hands outside APEX.
- **Instagram + LinkedIn framing** applies to everything after this.

## What changes, by area

### Accounts and onboarding (01, 17)

- Onboarding no longer asks "Creative, Brand or Fan". It asks: name and handle, **line of work** (multi-select, includes "Just here for fashion" which sets no role), city. Brand or agency is a choice inside line of work ("I'm setting this up for a brand / agency"), leading to the brand profile setup and the verification application.
- New roles added to the role list, grouped as **Makers and suppliers**: Fabric and textiles, Trims and notions, Pattern maker, Sewing and production, Tailor, Printing and dyeing, Equipment rental, Studio space.
- Settings > Verification: anyone can apply. Copy explains what verification unlocks: the badge and posting gigs for everyone; for brands and agencies, also seeing measurements.

### Messages (10) and Booking (18)

- Two inbox views, as today: **Primary** and **Requests** (rename of the current "Inbox / Requests" segmented control).
- Requests holds: any first message from someone you don't follow, plus booking requests and listing enquiries from them. Sender sees no read receipt until the recipient replies or accepts.
- Request row actions: open, **Accept** (moves to Primary), **Delete**, **Block and report**. Opening without accepting does not mark it read for the sender.
- Message types inside a thread:
  - **Text** (new for first contact; previously not allowed).
  - **Booking request card**: role, dates, rate, usage, message. Accept or Decline. It is now one way to make an offer, not the only way to reach someone. Anyone can send one; the card shows the sender's verified badge if they have it.
  - **Listing card**: when a thread starts from "Message seller", the listing (photo, title, price) is pinned at the top of the thread. Seller can mark it sold from there.
- Trust line under the sender's name in Requests and in a new thread header (see Trust lines).
- Settings > Messages: "Who can message you": Everyone (default) / People you follow / No one new. "Send requests from people you've blocked" is not an option (blocked is blocked).
- Safety minimums: block, report, and a message rate limit for new accounts (backend; prototype shows only the UI).

### Network and profiles (06)

- Profile header buttons: **Follow** and **Message** for everyone. **Request booking** shows for any viewer when the profile owner has a work role (not only for verified brands).
- Worked with: unchanged (people you share confirmed credits with).
- **Recommendations** (new, from LinkedIn): someone you've worked with (shares a confirmed credit) can write a short note, up to 300 characters, on your profile. You approve before it shows, and can hide it later. Shown as a section on the profile below Worked with, newest first, three visible then "See all". Prototype builds all three parts (my call): the section, a "Write a recommendation" sheet on profiles of people you've worked with, and a "Waiting for your approval" list with Show and Hide on your own profile.
- **For sale** (new): a profile section listing the person's active Marketplace listings, shown only when they have any.
- **Shop link** (new): a designer or brand can add one link to their own store. Shown as a capsule "Shop" in the profile header that opens the site in the browser. APEX does not sell clothes.
- Available dot (decision 8): audience choice stays, default audience changes from "verified brands" to "everyone". The setting is still in one place (Availability).

### Trust lines (new)

A single line of social proof shown where you meet a stranger: Requests rows, thread headers, listing detail, people search results, "Near you" shelves. Picks the strongest one available, in order:

1. "Worked with {name}" (you share a credit)
2. "Worked with {name} and {n} others you know" (they share credits with people you've worked with)
3. "Credited by {name}" (someone you follow credited them)
4. "Followed by {name} and {n} others you follow"
5. Nothing (no line; never "0 mutuals")

At most one middle dot in the line (copy rule).

### Local first (03, 16)

- "Near you" uses the viewer's city from their profile (or device region before sign-in), not a fixed city.
- Explore home gains a **For sale near you** shelf (listings, nearest first) next to "Creatives near you".
- City pages (16-B) gain a **Makers and suppliers** shelf and a **For sale** shelf.
- People search gains a filter chip row when scope is People: line-of-work chips including "Makers and suppliers", and "Near me".
- Distance is shown from city centre to the seller's neighbourhood centre, rounded ("2 mi", "Columbus"). Never an exact address.

### Marketplace (new)

**What can be listed** (categories):

- Materials: fabric, deadstock, leather, yarn, trims and notions, patterns.
- Tools and equipment: sewing machines, sergers, dress forms, pattern tables, irons and steamers, camera bodies, lenses, lighting, backdrops.
- Space: studio or workroom rental (price per hour or day).

**Not allowed:** clothing, shoes, bags, jewellery and accessories. A listing form note says so and points designers to the Shop link. Reported listings in banned categories are removed.

**A listing has:** 1 to 10 photos, title, category, condition (New, Like new, Used) for equipment, price with unit (each, per yard, per metre, per bolt, per lot, per hour, per day) or "Free", quantity available (optional), description, **Pickup**, **Ships**, or both, and the seller's neighbourhood and city (from their profile, editable per listing).

**Where it lives:**

- Explore: new search scope **Market**. Scopes become All, Looks, People, Brands, Castings, Market, Events (changes product decision 9; Martel approved 2026-12-22). Explore home shelf "For sale near you".
- Create ("+"): the create sheet gains **List an item** next to New post.
- Profile: "For sale" section.
- Saved: listings can be saved like posts and gigs. Grid cards are too narrow for swipe to save (and the swipe must happen outside the image), so grid cards carry a bookmark button in the card's text area; listing detail has Save. Full-width listing rows (shelves, search All) keep swipe to save. (My call.)
- Home feed: no listings in the feed for now (keeps Home about looks and opportunities).

**Browse view (Market scope):** grid of listing cards, two columns on mobile. Card: photo, price, title, neighbourhood and distance. Filters: category, Pickup / Ships, distance (5, 10, 25, 50 mi or km by region), price range. Sort: nearest (default), newest, price.

```
┌──────────────┐ ┌──────────────┐
│   [photo]    │ │   [photo]    │
├──────────────┤ ├──────────────┤
│ $14 / yd     │ │ $180         │
│ Wool crepe,  │ │ Juki serger  │
│ navy         │ │ MO-654DE     │
│ Short North  │ │ Clintonville │
│ · 2 mi       │ │ · 4 mi       │
└──────────────┘ └──────────────┘
```

**Listing detail:** photo carousel, price, title, Pickup / Ships, neighbourhood and distance, description, facts table (category, condition, quantity), seller row with trust line, then **Message seller** (primary) and Save. Owner sees Edit, Mark as sold, Delete instead.

**Message seller** opens a thread with the listing card pinned and a suggested first message ("Is this still available?"), editable. Lands in the seller's Requests if they don't follow the buyer.

**Sold:** "Mark as sold" removes the listing from browse and search; it stays on the seller's profile under "Sold" for 30 days (my call), then archives.

**Money:** no checkout, no payments, no fees. Prices display in the seller's currency with the viewer's currency alongside when different (global rule). The data model keeps a `status` and optional `fee`/`tier` fields so a paid seller tier or checkout can come later without a migration.

**Fakes and safety (minimum):** report listing (reasons: prohibited item, scam, wrong category, offensive), report seller, and a standard safety tip on listing detail: "Meet in a public place. Don't pay before you see it." No in-app verification of items (NFC authenticity stays a separate product).

### Gig posting (07, 08)

- Posting a **paid** gig: verified accounts only (any line of work), as before.
- Posting an **unpaid** gig: also verified only. This is today's rule (decision 7 already requires verification for all gig posting); Martel's "keep the protection" keeps it whole. Unpaid gigs stay hidden from the board by default.
- Applying, saving and viewing gigs: everyone.

## Approaches considered

1. **Design doc, then build it into the clickable prototype** (chosen). The doc is the spec for screens the wireframes don't have. The prototype gets sample Columbus people and listings so the team can try it on the Pages link. Trade-off: the wireframes fall behind until redrawn.
2. Redraw the wireframes first, then build. Keeps the wireframes the single source of truth, but roughly doubles the time before anything is tappable.
3. Doc only, built later in the real app milestones. No extra work now, but the team doesn't see it until Messages and Profile milestones.

Martel picked 1 because his team reacts best to something they can tap.

## Prototype scope (what gets built now)

In `apps/mobile`, `packages/core`, `packages/ui`, with sample data only:

- Model: drop `fan` from `AccountKind`; add maker and supplier roles; add `Listing`, `Recommendation`, `shopUrl` on Person, `neighbourhood` on Person; thread `request` flag and message kinds (text, booking card, listing card).
- Sample data: about 8 Columbus people (a fabric seller, a trims shop, a pattern maker, a tailor, two designers, a photographer, a studio owner) and about 16 listings across Columbus, Miami and two other cities; a few recommendations; Requests containing a plain message, a listing enquiry and a booking request.
- Settings (prototype controls): replace "View the app as Creative / Verified brand / Fan" with **View as** and **Verified: on/off**. View as offers: the current Miami creative, a **Columbus designer** (with follows, credits and Worked with in Columbus, so trust lines and "Near you" are full), and a Miami brand (verified by default, to feel measurements). Switching persona switches city; there is no separate city switch. (My call: a city switch on a Miami persona would leave every Columbus trust line empty.)
- One permission model everywhere (the open network). The old creative / brand / fan gating is removed, not kept behind a flag. `EXPO_PUBLIC_FLAG_MARKET` turns only the Marketplace (Market scope, shelves, listing screens, List an item, For sale) on or off. Preview mode already hides everything but the pass, event and waitlist, so it needs no second model. (My call.)
- Screens: Market scope and filters in Explore, "For sale near you" shelf, listing detail, List an item form (no upload; picks from sample photos), Requests rework in Messages, listing card in threads, profile For sale, Recommendations, Shop link, trust lines.
- Feature flag `EXPO_PUBLIC_FLAG_MARKET` (on in `full`, off in `preview`).
- Photos: reuse the existing stand-in photo set where it fits (fabric and studio shots); tone placeholders otherwise. Any new stand-in photos are listed in `packages/core/PHOTO-CREDITS.md`.
- Loading, empty, error and first-time states for Market and Requests, built with the screens.

Not in the prototype: real search, real messaging, uploads, moderation tooling, a backend.

## Non-goals

- Selling clothes, shoes, bags or accessories in the app.
- Payments, checkout, escrow, fees, shipping labels.
- A Connect button or LinkedIn-style connection requests.
- Listings in the Home feed.
- Live shopping, boutiques, the paid seller tier (data model stays open to them).
- NFC authenticity (separate product).

## Anti-goals (would make this a failure even if it works)

- Marketplace turns APEX into a general classifieds app (furniture, phones, cars). Category list is closed; anything outside it is removed.
- Open messaging becomes a channel for harassing models. Requests, block, report and "Who can message you" must ship together with open messaging, never after.
- Removing the fan type quietly removes the measurements or gig-posting protections.
- Exact addresses leak anywhere (listings, profiles, server HTML).

## Constraints

- All CLAUDE.md screen rules apply: accessibility labels and roles, 44pt / 48dp targets, start/end not left/right, sentence case, no en or em dashes, one middle dot per metadata line, units and currency by region.
- Media surfaces (Market browse, listing detail photos) are always dark; the List an item form follows the system theme.
- Measurements never in logged-out server HTML.
- Waitlist and Feb 12 preview work is not delayed by this. In the real build order, Marketplace lands with Profile and Explore (step 6); open messaging with Messages (step 8).

## Changes to CLAUDE.md (Martel edits; proposed lines)

- Product decision 1 becomes: "Anyone can message anyone. Messages from people you don't follow land in Requests, where the recipient replies, ignores, or blocks and reports. Booking requests (role, dates, rate, usage) are a structured card inside a conversation."
- Product decision 6: "Unverified brands can browse and save talent but not post gigs" becomes "Anyone can apply for verification. Unverified accounts can do everything except see measurements and post gigs."
- Product decision 8: default audience for the Available dot becomes everyone.
- Product decision 9: search scopes become All, Looks, People, Brands, Castings, Market, Events.
- New decision: "Everyone has the same access. Line of work is a profile label for matching, not a permission. No fan account type."
- New decision: "Marketplace for anything creatives use (materials, tools, equipment, studio space). No clothing or accessories; designers link to their own shop. No payments in the app."
- New decision: "Network is Follow plus Worked with (earned through confirmed credits). Recommendations from people you've worked with."
- "Later, not now" list: remove "selling merch in the app" ambiguity by adding "Selling clothes stays out; Marketplace for creative supplies is in."

## Left to the builder

- Exact copy for empty states and form hints (follow the copy rules).
- Listing form field order and validation messages.
- Which existing stand-in photos map to which listings.
- Distance rounding and the km/mi switch, following `packages/core/src/format.ts`.

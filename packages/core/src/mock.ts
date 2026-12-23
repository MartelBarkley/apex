/**
 * Sample content so the app can be seen and felt before the API exists.
 * Every person, brand, gig and credit here is made up. Photos are stand-ins (see photos.ts).
 * Replace with API calls milestone by milestone.
 */
import type {
  ApexEvent,
  Application,
  Board,
  Booking,
  BookingRequest,
  FeedItem,
  Gig,
  Media,
  Notice,
  Person,
  Post,
  Thread,
} from './model';
import { photos as P, type Photo } from './photos';

/** A stable placeholder tone per photo, shown while the image loads. */
const toneOf = (p: Photo) => [...p.id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 10;
const img = (p: Photo, aspect = 4 / 5): Media => ({ kind: 'image', aspect, tone: toneOf(p), photo: p });
const vid = (p: Photo, durationSec: number): Media => ({ kind: 'video', aspect: 4 / 5, tone: toneOf(p), durationSec, photo: p });
const mood = (...ps: Photo[]) => ps.map((p) => img(p, 3 / 4));

/* ------------------------------------------------------------------ People */

type PersonInput = Omit<Person, 'tone'>;
const person = (p: PersonInput): Person => ({ ...p, tone: p.photo ? toneOf(p.photo) : 0 });

const list: Person[] = [

  // Columbus, Ohio: the "in your own backyard" cast. Tone placeholders stand in for portraits.
  ...([
    { handle: 'jalenbrooks', name: 'Jalen Brooks', roles: ['Designer'], neighbourhood: 'Short North', verified: false, availability: 'open', bio: 'Menswear and tailoring from Columbus. Small runs, cut in Short North.', stats: { credits: 14, workedWith: 6, shows: 0, followers: '640' } },
    { handle: 'doloresvance', name: 'Dolores Vance', roles: ['Fabric and textiles'], neighbourhood: 'German Village', bio: 'Wool, linen and silk by the yard. Mill ends and deadstock from Ohio and beyond. Open Saturdays.' },
    { handle: 'keishahart', name: 'Keisha Hart', roles: ['Trims and notions'], neighbourhood: 'Italian Village', bio: 'Buttons, zips, bias tape and interfacing. If it holds a garment together, I have it.' },
    { handle: 'owenpatel', name: 'Owen Patel', roles: ['Pattern maker'], neighbourhood: 'Clintonville', bio: 'Patterns and grading for small labels. Menswear blocks a speciality.' },
    { handle: 'salromano', name: 'Sal Romano', roles: ['Tailor', 'Sewing and production'], neighbourhood: 'Olde Towne East', bio: 'Forty years at the bench. Alterations, samples and short production runs.' },
    { handle: 'imanicole', name: 'Imani Cole', roles: ['Designer', 'Stylist'], neighbourhood: 'Franklinton', availability: 'available', bio: 'Womenswear and styling. Prints made in Columbus.' },
    { handle: 'maralind', name: 'Mara Lind', roles: ['Photographer'], neighbourhood: 'Short North', verified: true, availability: 'available', bio: 'Fashion and portrait photographer. Shoots for Columbus labels and visiting brands.' },
    { handle: 'ruthakande', name: 'Ruth Akande', roles: ['Studio space', 'Equipment rental'], neighbourhood: 'Franklinton', bio: 'Daylight studio with a cyc wall. Rent by the hour, lights included.' },
  ] as Omit<Person, 'kind' | 'city' | 'tone'>[]).map((p, i): Person => ({ ...p, kind: 'person', city: 'Columbus', tone: (i * 7) % 10 })),
  // You, in the prototype: a model who also does makeup.
  person({
    handle: 'amaowusu',
    name: 'Ama Owusu',
    kind: 'person',
    roles: ['Model', 'Makeup artist'],
    city: 'Miami',
    verified: true,
    availability: 'available',
    agency: 'North Coast Models',
    bio: 'Runway and editorial. Walked APEX Miami 2025. Based in Miami, travels for work. Also does makeup for friends and short-notice shoots.',
    stats: { credits: 48, workedWith: 23, shows: 3, followers: '1.2K' },
    measurements: { heightCm: 178, bustIn: 32, waistIn: 24, hipsIn: 35, shoeUs: 8, hair: 'Black', eyes: 'Brown' },
    photo: P.avAma,
    cover: P.blue1,
  }),
  person({
    handle: 'ineslaurent',
    name: 'Inès Laurent',
    kind: 'person',
    roles: ['Photographer'],
    city: 'Miami',
    verified: true,
    availability: 'open',
    availableFrom: '10 Jan',
    bio: 'Editorial, runway and beauty. Splits the year between Miami and Paris. Shoots on film when the budget allows.',
    stats: { credits: 112, workedWith: 41, shows: 2, followers: '8.4K' },
    photo: P.avInes,
    cover: P.gown1,
  }),
  person({
    handle: 'theomarchetti',
    name: 'Theo Marchetti',
    kind: 'person',
    roles: ['Photographer'],
    city: 'Miami',
    verified: true,
    availability: 'available',
    bio: 'Resort, swim and anything near water. First light or golden hour, nothing in between.',
    stats: { credits: 86, workedWith: 37, shows: 0, followers: '5.1K' },
    photo: P.avTheo,
    cover: P.linen2,
  }),
  person({
    handle: 'rafadominguez',
    name: 'Rafa Dominguez',
    kind: 'person',
    roles: ['Makeup artist'],
    city: 'Miami',
    availability: 'available',
    bio: 'Skin first. Backstage at APEX Miami two years running.',
    stats: { credits: 64, workedWith: 29, shows: 2, followers: '2.3K' },
    photo: P.avRafa,
    cover: P.beauty5,
  }),
  person({
    handle: 'junpark',
    name: 'Jun Park',
    kind: 'person',
    roles: ['Stylist'],
    city: 'New York',
    availability: 'available',
    bio: 'Menswear and quiet tailoring. Pulls from archives, returns everything pressed.',
    stats: { credits: 57, workedWith: 31, shows: 1, followers: '3.9K' },
    photo: P.avJun,
    cover: P.suit1,
  }),
  person({
    handle: 'kofimensah',
    name: 'Kofi Mensah',
    kind: 'person',
    roles: ['Designer'],
    city: 'Accra',
    verified: true,
    availability: 'open',
    availableFrom: '02 Feb',
    bio: 'Wax print and hand-woven cloth, cut for the street. Studio in Osu, shows in Miami and Lagos.',
    stats: { credits: 39, workedWith: 26, shows: 3, followers: '11K' },
    photo: P.avKofi,
    cover: P.printYellow,
  }),
  person({
    handle: 'sadebello',
    name: 'Sade Bello',
    kind: 'person',
    roles: ['Model'],
    city: 'Miami',
    availability: 'available',
    agency: 'Ninth Street Agency',
    bio: 'Editorial and runway. Lagos born, Miami based.',
    stats: { credits: 31, workedWith: 18, shows: 2, followers: '2.8K' },
    measurements: { heightCm: 180, bustIn: 33, waistIn: 25, hipsIn: 35, shoeUs: 9, hair: 'Black', eyes: 'Brown' },
    photo: P.avSade,
    cover: P.satin1,
  }),
  person({
    handle: 'margotvidal',
    name: 'Margot Vidal',
    kind: 'person',
    roles: ['Model'],
    city: 'Miami',
    availability: 'not_now',
    bio: 'Evening wear and beauty. Booked through March.',
    stats: { credits: 44, workedWith: 20, shows: 1, followers: '6.7K' },
    measurements: { heightCm: 176, bustIn: 32, waistIn: 24, hipsIn: 34, shoeUs: 8, hair: 'Blonde', eyes: 'Blue' },
    photo: P.avMargot,
    cover: P.gown2,
  }),
  person({
    handle: 'elenacosta',
    name: 'Elena Costa',
    kind: 'person',
    roles: ['Model'],
    city: 'Miami',
    availability: 'available',
    bio: 'Resort, swim and catalogue. Fast on set, good with sun.',
    stats: { credits: 27, workedWith: 14, shows: 0, followers: '1.9K' },
    measurements: { heightCm: 175, bustIn: 33, waistIn: 25, hipsIn: 36, shoeUs: 8, hair: 'Blonde', eyes: 'Green' },
    photo: P.avElena,
    cover: P.linen1,
  }),
  person({
    handle: 'marcusreid',
    name: 'Marcus Reid',
    kind: 'person',
    roles: ['Model'],
    city: 'New York',
    availability: 'available',
    bio: 'Menswear, tailoring and fit. Former tailor’s apprentice, so he knows how a jacket should sit.',
    stats: { credits: 35, workedWith: 17, shows: 1, followers: '2.2K' },
    measurements: { heightCm: 188, bustIn: 40, waistIn: 31, hipsIn: 38, shoeUs: 11, hair: 'Brown', eyes: 'Brown' },
    photo: P.avMarcus,
    cover: P.suit2,
  }),
  person({
    handle: 'yunaito',
    name: 'Yuna Ito',
    kind: 'person',
    roles: ['Model'],
    city: 'Los Angeles',
    availability: 'open',
    availableFrom: '15 Jan',
    bio: 'Street and sportswear. Skates, so she can actually do the trick in the campaign.',
    stats: { credits: 22, workedWith: 15, shows: 0, followers: '4.4K' },
    measurements: { heightCm: 170, bustIn: 31, waistIn: 23, hipsIn: 34, shoeUs: 7, hair: 'Black', eyes: 'Brown' },
    photo: P.avYuna,
    cover: P.street1,
  }),
  person({
    handle: 'adaezeokafor',
    name: 'Adaeze Okafor',
    kind: 'person',
    roles: ['Model'],
    city: 'Lagos',
    availability: 'available',
    bio: 'Runway and print. Walked Lagos and Miami this season.',
    stats: { credits: 29, workedWith: 21, shows: 2, followers: '3.1K' },
    measurements: { heightCm: 179, bustIn: 32, waistIn: 24, hipsIn: 35, shoeUs: 9, hair: 'Black', eyes: 'Brown' },
    photo: P.avAdaeze,
    cover: P.print2,
  }),
  person({
    handle: 'leilahaddad',
    name: 'Leila Haddad',
    kind: 'person',
    roles: ['Makeup artist'],
    city: 'Miami',
    verified: true,
    availability: 'available',
    bio: 'Color, graphic liner and beauty close-ups. Teaches a monthly class in Little Haiti.',
    stats: { credits: 73, workedWith: 34, shows: 2, followers: '9.2K' },
    photo: P.avLeila,
    cover: P.beauty1,
  }),
  person({
    handle: 'camillebrooks',
    name: 'Camille Brooks',
    kind: 'person',
    roles: ['Hair'],
    city: 'Miami',
    availability: 'available',
    bio: 'Session hair. Backstage lead for APEX Miami 2026.',
    stats: { credits: 51, workedWith: 30, shows: 2, followers: '2.6K' },
    photo: P.avCamille,
    cover: P.bts1,
  }),
  person({
    handle: 'dantecruz',
    name: 'Dante Cruz',
    kind: 'person',
    roles: ['Videographer'],
    city: 'Miami',
    verified: true,
    availability: 'open',
    availableFrom: '06 Jan',
    bio: 'Fashion film and music video. Shoots handheld, edits fast.',
    stats: { credits: 46, workedWith: 28, shows: 2, followers: '7.5K' },
    photo: P.avDante,
    cover: P.night1,
  }),
  person({
    handle: 'priyanair',
    name: 'Priya Nair',
    kind: 'person',
    roles: ['Designer'],
    city: 'London',
    availability: 'not_now',
    bio: 'Bridal and evening, made to order. Every piece cut in the studio.',
    stats: { credits: 18, workedWith: 12, shows: 1, followers: '5.8K' },
    photo: P.avPriya,
    cover: P.bridal1,
  }),
  person({
    handle: 'noahbennett',
    name: 'Noah Bennett',
    kind: 'person',
    roles: ['Creative director'],
    city: 'New York',
    verified: true,
    availability: 'open',
    availableFrom: '20 Jan',
    bio: 'Campaigns and lookbooks for independent labels. Ex-magazine.',
    stats: { credits: 61, workedWith: 44, shows: 0, followers: '12K' },
    photo: P.avNoah,
    cover: P.feather1,
  }),
  person({
    handle: 'zaraahmed',
    name: 'Zara Ahmed',
    kind: 'person',
    roles: ['Stylist'],
    city: 'Miami',
    availability: 'available',
    bio: 'Satin, slips and evening. Personal styling for events, editorial on weekends.',
    stats: { credits: 33, workedWith: 19, shows: 1, followers: '3.3K' },
    photo: P.avZara,
    cover: P.satin2,
  }),
  person({
    handle: 'tobiadeyemi',
    name: 'Tobi Adeyemi',
    kind: 'person',
    roles: ['Photographer'],
    city: 'Lagos',
    verified: true,
    availability: 'available',
    bio: 'Street portraits and runway in Lagos. Works with new designers first.',
    stats: { credits: 68, workedWith: 39, shows: 2, followers: '6.1K' },
    photo: P.avTobi,
    cover: P.lagos1,
  }),
  person({
    handle: 'lucasmoreau',
    name: 'Lucas Moreau',
    kind: 'person',
    roles: ['Model'],
    city: 'Paris',
    availability: 'available',
    bio: 'Runway in Paris and Milan, editorial anywhere.',
    stats: { credits: 26, workedWith: 16, shows: 1, followers: '3.0K' },
    measurements: { heightCm: 187, bustIn: 38, waistIn: 30, hipsIn: 37, shoeUs: 11, hair: 'Brown', eyes: 'Blue' },
    photo: P.avLucas,
    cover: P.redStudio,
  }),
  person({
    handle: 'kiaramendes',
    name: 'Kiara Mendes',
    kind: 'person',
    roles: ['Model'],
    city: 'Miami',
    availability: 'available',
    bio: 'Beauty and commercial. Signed this year, building a book.',
    stats: { credits: 12, workedWith: 9, shows: 1, followers: '840' },
    measurements: { heightCm: 174, bustIn: 32, waistIn: 25, hipsIn: 35, shoeUs: 8, hair: 'Black', eyes: 'Brown' },
    photo: P.avKiara,
    cover: P.red1,
  }),
  person({
    handle: 'omarivance',
    name: 'Omari Vance',
    kind: 'person',
    roles: ['Model'],
    city: 'Miami',
    availability: 'available',
    bio: 'Commercial and menswear. Also acts.',
    stats: { credits: 15, workedWith: 11, shows: 1, followers: '1.1K' },
    measurements: { heightCm: 185, bustIn: 39, waistIn: 31, hipsIn: 38, shoeUs: 11, hair: 'Black', eyes: 'Brown' },
    photo: P.avOmari,
  }),
  person({
    handle: 'jaylenbrooks',
    name: 'Jaylen Brooks',
    kind: 'person',
    roles: ['Model'],
    city: 'Atlanta',
    availability: 'open',
    availableFrom: '08 Jan',
    bio: 'Street and sportswear.',
    stats: { credits: 9, workedWith: 7, shows: 0, followers: '620' },
    measurements: { heightCm: 183, bustIn: 38, waistIn: 30, hipsIn: 37, shoeUs: 10, hair: 'Black', eyes: 'Brown' },
    photo: P.avJaylen,
  }),
  person({
    handle: 'niaokoro',
    name: 'Nia Okoro',
    kind: 'person',
    roles: ['Model', 'Stylist'],
    city: 'Houston',
    availability: 'available',
    bio: 'Model and stylist. Will travel for the right story.',
    stats: { credits: 19, workedWith: 13, shows: 0, followers: '1.5K' },
    photo: P.avNia,
  }),

  // Brands. Verified brands post gigs; unverified brands can browse and save talent only.
  person({ handle: 'casaferro', name: 'Casa Ferro', kind: 'brand', roles: [], city: 'Miami', verified: true, about: 'Ready-to-wear from Miami. Linen, leather and long summers.', cover: P.ferro1 }),
  person({ handle: 'saltandlinen', name: 'Salt & Linen', kind: 'brand', roles: [], city: 'Miami', verified: true, about: 'Resort and swim, made in small runs.', cover: P.linenStack }),
  person({ handle: 'northline', name: 'Northline', kind: 'brand', roles: [], city: 'New York', verified: true, about: 'Menswear. Tailoring you can wear on a bike.', cover: P.camel }),
  person({ handle: 'luzbeauty', name: 'Luz Beauty', kind: 'brand', roles: [], city: 'Miami', verified: true, about: 'Skin and color for every tone. Cruelty free.', cover: P.beauty4 }),
  person({ handle: 'maisonokoye', name: 'Maison Okoye', kind: 'brand', roles: [], city: 'Lagos', verified: true, about: 'Couture and occasion wear. Shows in Lagos each October.', cover: P.print4 }),
  person({ handle: 'velourbridal', name: 'Velour Bridal', kind: 'brand', roles: [], city: 'Miami', verified: false, about: 'Bridal boutique. Verification in review.', cover: P.bridal2 }),

  // Agencies can still join; the board doesn't need them to reach talent.
  person({ handle: 'ninthstreet', name: 'Ninth Street Agency', kind: 'agency', roles: [], city: 'Miami', verified: true, about: 'Boutique agency. 40 models, Miami and Paris.' }),
  person({ handle: 'northcoast', name: 'North Coast Models', kind: 'agency', roles: [], city: 'Miami', verified: true, about: 'Runway and editorial models.' }),

  person({ handle: 'mayajohnson', name: 'Maya Johnson', kind: 'person', roles: [], city: 'Orlando', bio: 'Saving looks for my wedding and everything after.', photo: P.avMaya }),
  { handle: 'apex', name: 'APEX', kind: 'apex', roles: [], city: 'Miami', verified: true, about: 'Runway shows, previews and the people behind them.', tone: 0 },
];

/** Brands and agencies get a fixed logo tone so their squircles differ. */
list.forEach((p, i) => {
  if (p.kind !== 'person') p.tone = (i * 3) % 10;
});

export const people: Record<string, Person> = Object.fromEntries(list.map((p) => [p.handle, p]));

/* ------------------------------------------------------------------ Posts */

const post = (p: Omit<Post, 'kind'>): Post => ({ kind: 'post', ...p });

export const posts: Post[] = [

  // Columbus
  post({
    id: 'cbus-overcoat',
    author: 'jalenbrooks',
    title: 'The overcoat, cut in Short North.',
    caption: 'Wool from down the road, a pattern drafted twice, and one long Saturday.',
    city: 'Columbus',
    date: '12 Dec 2026',
    media: [img(P.coat), img(P.camel)],
    credits: [
      { role: 'Designed by', handle: 'jalenbrooks' },
      { role: 'Shot by', handle: 'maralind' },
      { role: 'Styled by', handle: 'imanicole' },
    ],
    tags: ['Overcoat', 'Wool', 'Menswear'],
  }),
  post({
    id: 'cbus-studio',
    author: 'maralind',
    title: 'Daylight in Franklinton.',
    city: 'Columbus',
    date: '05 Dec 2026',
    media: [img(P.studio1), img(P.studio2)],
    credits: [
      { role: 'Shot by', handle: 'maralind' },
      { role: 'Designed by', handle: 'jalenbrooks' },
    ],
    tags: ['Studio', 'Tailoring'],
  }),
  post({
    id: 'cbus-prints',
    author: 'imanicole',
    title: 'Prints, made here.',
    caption: 'Screen printed in Columbus, sewn two streets away.',
    city: 'Columbus',
    date: '28 Nov 2026',
    media: [img(P.print5), img(P.print6)],
    credits: [
      { role: 'Designed by', handle: 'imanicole' },
      { role: 'Shot by', handle: 'maralind' },
    ],
    tags: ['Prints', 'Womenswear'],
  }),
  post({
    id: 'cbus-ama',
    author: 'jalenbrooks',
    title: 'Tailoring, on the road.',
    caption: 'Ama in the sample jacket on her way through Ohio.',
    city: 'Columbus',
    date: '20 Nov 2026',
    media: [img(P.suit2)],
    credits: [
      { role: 'Designed by', handle: 'jalenbrooks' },
      { role: 'Modeled by', handle: 'amaowusu' },
      { role: 'Shot by', handle: 'maralind' },
    ],
    tags: ['Tailoring', 'Jacket'],
  }),
  post({
    id: 'after-dark',
    author: 'ineslaurent',
    title: 'After dark, in sequins.',
    caption: 'A study in sequins and shadow for the Wynwood edition. Shot after the show, on a borrowed backdrop.',
    city: 'Miami',
    date: '14 Dec 2026',
    media: [img(P.gown1), img(P.gown2), img(P.gown4), img(P.gown3)],
    credits: [
      { role: 'Shot by', handle: 'ineslaurent' },
      { role: 'Modeled by', handle: 'margotvidal' },
      { role: 'Makeup by', handle: 'rafadominguez' },
      { role: 'Styled by', handle: 'zaraahmed', pending: true },
      { role: 'Hair by', handle: 'camillebrooks' },
    ],
    tags: ['Sequins', 'Column dress', 'Night', 'Gold'],
  }),
  post({
    id: 'woven-light',
    author: 'kofimensah',
    title: 'Woven light, in motion.',
    caption: 'SS27 in one take. Hand-woven cloth from Bonwire, cut in Osu.',
    city: 'Accra',
    date: '13 Dec 2026',
    media: [vid(P.printYellow, 42)],
    credits: [
      { role: 'Designed by', handle: 'kofimensah' },
      { role: 'Shot by', handle: 'tobiadeyemi' },
      { role: 'Modeled by', handle: 'adaezeokafor' },
    ],
    tags: ['Wax print', 'Motion', 'SS27'],
  }),
  post({
    id: 'blue-hour',
    author: 'amaowusu',
    title: 'Blue hour, black wool.',
    caption: 'Tests with Inès before the holidays. One light, one jacket, too much coffee.',
    city: 'Miami',
    date: '12 Dec 2026',
    media: [img(P.blue1), img(P.blue2), img(P.blue3)],
    credits: [
      { role: 'Modeled by', handle: 'amaowusu' },
      { role: 'Shot by', handle: 'ineslaurent' },
      { role: 'Styled by', handle: 'junpark' },
      { role: 'Makeup by', handle: 'amaowusu' },
    ],
    tags: ['Tailoring', 'Black', 'Studio', 'Tests'],
  }),
  post({
    id: 'salt-season',
    author: 'theomarchetti',
    title: 'Salt season.',
    caption: 'Resort tests on Key Biscayne at first light. Linen from Salt & Linen.',
    city: 'Miami',
    date: '11 Dec 2026',
    media: [img(P.linen1), img(P.linen2), img(P.linen3)],
    credits: [
      { role: 'Shot by', handle: 'theomarchetti' },
      { role: 'Modeled by', handle: 'elenacosta' },
      { role: 'Styled by', handle: 'zaraahmed' },
      { role: 'Designed by', handle: 'saltandlinen' },
    ],
    tags: ['Resort', 'Linen', 'Morning', 'White'],
    why: 'Similar to looks you saved',
  }),
  post({
    id: 'runway-miami-2026',
    author: 'apex',
    title: 'Four minutes on the runway.',
    caption: 'APEX Runway, Art Basel week. Thank you to every model, designer and the backstage team.',
    city: 'Miami',
    date: '05 Dec 2026',
    media: [img(P.run1), img(P.run2), img(P.run3), img(P.run4), img(P.run5), img(P.run6)],
    credits: [
      { role: 'Modeled by', handle: 'amaowusu' },
      { role: 'Modeled by', handle: 'sadebello' },
      { role: 'Modeled by', handle: 'adaezeokafor' },
      { role: 'Designed by', handle: 'kofimensah' },
      { role: 'Hair by', handle: 'camillebrooks' },
      { role: 'Makeup by', handle: 'leilahaddad' },
      { role: 'Shot by', handle: 'tobiadeyemi' },
    ],
    tags: ['Runway', 'APEX Miami', 'Art Basel'],
  }),
  post({
    id: 'quiet-tailoring',
    author: 'junpark',
    title: 'Quiet tailoring.',
    caption: 'Northline AW27, styled loose. Nothing pinned at the back.',
    city: 'New York',
    date: '10 Dec 2026',
    media: [img(P.suit1), img(P.suit2), img(P.suit3), img(P.suit4)],
    credits: [
      { role: 'Styled by', handle: 'junpark' },
      { role: 'Shot by', handle: 'noahbennett' },
      { role: 'Modeled by', handle: 'marcusreid' },
      { role: 'Designed by', handle: 'northline' },
    ],
    tags: ['Tailoring', 'Menswear', 'Navy'],
    why: 'Jun worked with people you follow',
  }),
  post({
    id: 'color-theory',
    author: 'leilahaddad',
    title: 'Color theory.',
    caption: 'Three looks, one palette. Everything from the Luz Beauty spring kit.',
    city: 'Miami',
    date: '09 Dec 2026',
    media: [img(P.beauty1), img(P.beauty2), img(P.beauty3)],
    credits: [
      { role: 'Makeup by', handle: 'leilahaddad' },
      { role: 'Shot by', handle: 'ineslaurent' },
      { role: 'Modeled by', handle: 'kiaramendes' },
    ],
    tags: ['Beauty', 'Graphic liner', 'Color'],
  }),
  post({
    id: 'prints-full-volume',
    author: 'tobiadeyemi',
    title: 'Prints, at full volume.',
    caption: 'Kofi’s SS27 on the streets of Yaba. No permits, very fast.',
    city: 'Lagos',
    date: '08 Dec 2026',
    media: [img(P.print2), img(P.print3), img(P.print6), img(P.print5)],
    credits: [
      { role: 'Shot by', handle: 'tobiadeyemi' },
      { role: 'Designed by', handle: 'kofimensah' },
      { role: 'Modeled by', handle: 'adaezeokafor' },
    ],
    tags: ['Wax print', 'Street', 'SS27'],
  }),
  post({
    id: 'midday-downtown',
    author: 'yunaito',
    title: 'Midday, downtown.',
    city: 'Los Angeles',
    date: '07 Dec 2026',
    media: [img(P.street1), img(P.street2), img(P.street3)],
    credits: [
      { role: 'Modeled by', handle: 'yunaito' },
      { role: 'Shot by', handle: 'dantecruz' },
      { role: 'Styled by', handle: 'niaokoro' },
    ],
    tags: ['Street', 'Sportswear', 'Sunglasses'],
    why: 'Popular with stylists this week',
  }),
  post({
    id: 'something-borrowed',
    author: 'priyanair',
    title: 'Something borrowed.',
    caption: 'Four gowns from the made-to-order line. Silk faille, hand-covered buttons.',
    city: 'London',
    date: '06 Dec 2026',
    media: [img(P.bridal1), img(P.bridal2), img(P.bridal3), img(P.bridal4)],
    credits: [
      { role: 'Designed by', handle: 'priyanair' },
      { role: 'Shot by', handle: 'ineslaurent' },
      { role: 'Hair by', handle: 'camillebrooks' },
    ],
    tags: ['Bridal', 'Ivory', 'Silk'],
  }),
  post({
    id: 'red-on-red',
    author: 'theomarchetti',
    title: 'Red, on red.',
    city: 'Miami',
    date: '04 Dec 2026',
    media: [img(P.red1), img(P.red2), img(P.red3)],
    credits: [
      { role: 'Shot by', handle: 'theomarchetti' },
      { role: 'Modeled by', handle: 'kiaramendes' },
      { role: 'Styled by', handle: 'zaraahmed' },
      { role: 'Makeup by', handle: 'rafadominguez' },
    ],
    tags: ['Red', 'Evening', 'Studio'],
  }),
  post({
    id: 'before-the-lights',
    author: 'camillebrooks',
    title: 'Before the lights.',
    caption: 'Backstage at APEX Runway. Forty minutes, twelve heads of hair.',
    city: 'Miami',
    date: '04 Dec 2026',
    media: [img(P.bts1), img(P.bts2), img(P.bts3), img(P.bts4)],
    credits: [
      { role: 'Hair by', handle: 'camillebrooks' },
      { role: 'Makeup by', handle: 'leilahaddad' },
      { role: 'Shot by', handle: 'dantecruz' },
    ],
    tags: ['Backstage', 'Hair', 'APEX Miami'],
  }),
  post({
    id: 'satin-hours',
    author: 'zaraahmed',
    title: 'Satin hours.',
    city: 'Miami',
    date: '03 Dec 2026',
    media: [img(P.satin1), img(P.satin2), img(P.satin3)],
    credits: [
      { role: 'Styled by', handle: 'zaraahmed' },
      { role: 'Shot by', handle: 'ineslaurent' },
      { role: 'Modeled by', handle: 'sadebello' },
      { role: 'Makeup by', handle: 'amaowusu' },
    ],
    tags: ['Satin', 'Slip dress', 'Evening'],
  }),
  post({
    id: 'pattern-day',
    author: 'priyanair',
    title: 'Pattern day.',
    caption: 'Where the gowns start: paper, chalk and a machine older than me.',
    city: 'London',
    date: '02 Dec 2026',
    media: [img(P.studio1), img(P.studio2), img(P.studio3), img(P.studio4)],
    credits: [{ role: 'Designed by', handle: 'priyanair' }],
    tags: ['Studio', 'Process', 'Bridal'],
  }),
  post({
    id: 'golden-hour-film',
    author: 'dantecruz',
    title: 'Golden hour, a short film.',
    city: 'Miami',
    date: '01 Dec 2026',
    media: [vid(P.desert, 58)],
    credits: [
      { role: 'Shot by', handle: 'dantecruz' },
      { role: 'Modeled by', handle: 'sadebello' },
      { role: 'Styled by', handle: 'zaraahmed' },
    ],
    tags: ['Fashion film', 'Black', 'Desert'],
  }),
  post({
    id: 'yellow',
    author: 'ineslaurent',
    title: 'Yellow, against the sky.',
    city: 'Miami',
    date: '29 Nov 2026',
    media: [img(P.yellow), img(P.sky)],
    credits: [
      { role: 'Shot by', handle: 'ineslaurent' },
      { role: 'Modeled by', handle: 'elenacosta' },
      { role: 'Styled by', handle: 'zaraahmed' },
    ],
    tags: ['Yellow', 'Pleats', 'Outdoor'],
  }),
  post({
    id: 'camel-and-grey',
    author: 'northline',
    title: 'Camel and grey.',
    caption: 'AW27 outerwear. Wool from a mill in Biella, made in New York.',
    city: 'New York',
    date: '27 Nov 2026',
    media: [img(P.camel), img(P.mens2), img(P.mens3)],
    credits: [
      { role: 'Designed by', handle: 'northline' },
      { role: 'Shot by', handle: 'noahbennett' },
      { role: 'Styled by', handle: 'junpark' },
      { role: 'Modeled by', handle: 'marcusreid' },
    ],
    tags: ['Outerwear', 'Camel', 'Menswear'],
  }),
  post({
    id: 'studio-no-notes',
    author: 'lucasmoreau',
    title: 'Studio, no notes.',
    city: 'Paris',
    date: '25 Nov 2026',
    media: [img(P.redStudio), img(P.menRoom)],
    credits: [
      { role: 'Modeled by', handle: 'lucasmoreau' },
      { role: 'Shot by', handle: 'ineslaurent' },
    ],
    tags: ['Menswear', 'Portrait', 'Color'],
  }),
  post({
    id: 'feathers',
    author: 'noahbennett',
    title: 'Feathers, in black and white.',
    caption: 'Treatments for an independent label’s SS27 campaign.',
    city: 'New York',
    date: '23 Nov 2026',
    media: [img(P.feather1), img(P.feather2), img(P.feather3)],
    credits: [
      { role: 'Shot by', handle: 'noahbennett' },
      { role: 'Modeled by', handle: 'margotvidal' },
      { role: 'Styled by', handle: 'junpark' },
    ],
    tags: ['Black and white', 'Feathers', 'Campaign'],
  }),
  post({
    id: 'ss27-preview',
    author: 'casaferro',
    title: 'SS27, a first look.',
    caption: 'Three pieces from the new season. The lookbook shoots in January.',
    city: 'Miami',
    date: '20 Nov 2026',
    media: [img(P.ferro1), img(P.ferro2), img(P.ferro3), img(P.ferro4)],
    credits: [
      { role: 'Designed by', handle: 'casaferro' },
      { role: 'Shot by', handle: 'theomarchetti' },
      { role: 'Modeled by', handle: 'sadebello' },
      { role: 'Modeled by', handle: 'amaowusu' },
    ],
    tags: ['SS27', 'Ready-to-wear', 'Black'],
  }),
  post({
    id: 'swim-tests',
    author: 'saltandlinen',
    title: 'Swim tests.',
    city: 'Miami',
    date: '18 Nov 2026',
    media: [img(P.swim1), img(P.swim2), img(P.swim3)],
    credits: [
      { role: 'Designed by', handle: 'saltandlinen' },
      { role: 'Shot by', handle: 'theomarchetti' },
      { role: 'Modeled by', handle: 'elenacosta' },
    ],
    tags: ['Swim', 'Resort', 'Beach'],
  }),
  post({
    id: 'glow-not-gloss',
    author: 'luzbeauty',
    title: 'Glow, not gloss.',
    city: 'Miami',
    date: '16 Nov 2026',
    media: [img(P.beauty4), img(P.beauty5), img(P.beauty6)],
    credits: [
      { role: 'Makeup by', handle: 'leilahaddad' },
      { role: 'Shot by', handle: 'ineslaurent' },
      { role: 'Modeled by', handle: 'kiaramendes' },
    ],
    tags: ['Beauty', 'Skin', 'Glow'],
  }),
  post({
    id: 'night-shift',
    author: 'dantecruz',
    title: 'Night shift.',
    city: 'Miami',
    date: '14 Nov 2026',
    media: [img(P.night1), img(P.night2), img(P.street5)],
    credits: [
      { role: 'Shot by', handle: 'dantecruz' },
      { role: 'Modeled by', handle: 'margotvidal' },
      { role: 'Styled by', handle: 'zaraahmed' },
    ],
    tags: ['Night', 'Sequins', 'Street'],
  }),
  post({
    id: 'yaba-street',
    author: 'tobiadeyemi',
    title: 'Yaba, on a Saturday.',
    city: 'Lagos',
    date: '12 Nov 2026',
    media: [img(P.lagos1), img(P.lagos2), img(P.lagos3)],
    credits: [{ role: 'Shot by', handle: 'tobiadeyemi' }],
    tags: ['Street', 'Portrait', 'Lagos'],
  }),
];

/* ------------------------------------------------------------------ Gigs */

const usd = (amount: number) => ({ amount, currency: 'USD' });

export const gigs: Gig[] = [
  {
    id: 'ss27-lookbook',
    kind: 'gig',
    poster: 'casaferro',
    title: 'SS27 Lookbook',
    lookingFor: 'Models, women and men',
    roles: ['Model'],
    city: 'Miami, FL',
    dates: '12-14 Jan 2027',
    applyBy: '20 Dec 2026',
    pay: { min: usd(800), max: usd(1200), per: 'day' },
    usage: 'Lookbook, e-com, 1 yr',
    requirements: ['Walk video', 'Measurements'],
    moodboard: mood(P.ferro4, P.ferro2, P.ferro1, P.ferro3),
    description: 'Three days on location in Wynwood for our SS27 lookbook. Natural hair and skin, strong walk. Fittings on 10 Jan.',
    matchReasons: ["Your book shares the moodboard's look", "You're in Miami", "You're free on these dates"],
    postedAgo: '2d',
    logoTone: people.casaferro.tone,
  },
  {
    id: 'luz-spring-campaign',
    kind: 'gig',
    poster: 'luzbeauty',
    title: 'Spring campaign',
    lookingFor: 'Model, beauty close-ups',
    roles: ['Model'],
    city: 'Miami, FL',
    dates: '18 Jan 2027',
    applyBy: '30 Dec 2026',
    pay: { min: usd(1500), per: 'day' },
    usage: 'Paid social and in-store, 2 yrs',
    requirements: ['Measurements', 'Clean skin, no tattoos on face or neck'],
    moodboard: mood(P.beauty4, P.beauty6, P.beauty7),
    description: 'One studio day for the spring launch. Skin first, very little makeup. We cast for range: every tone, every texture.',
    matchReasons: ['Beauty is 30% of your book', "You're in Miami on the date"],
    postedAgo: '5h',
    logoTone: people.luzbeauty.tone,
  },
  {
    id: 'swim-27',
    kind: 'gig',
    poster: 'theomarchetti',
    title: 'Swim 27',
    lookingFor: 'Model',
    roles: ['Model'],
    city: 'Miami, FL',
    dates: '22-23 Jan 2027',
    applyBy: '05 Jan 2027',
    pay: { min: usd(500), max: usd(700), per: 'day' },
    usage: 'Campaign, 6 months',
    requirements: ['Walk video'],
    moodboard: mood(P.swim2, P.swim3, P.swim4),
    description: 'Theo is crewing a two-day swim campaign for Salt & Linen on the beach. Golden hour, minimal styling.',
    matchReasons: ["You've worked with Theo twice", "You're in Miami"],
    postedAgo: '3d',
    logoTone: people.theomarchetti.tone,
  },
  {
    id: 'beauty-story',
    kind: 'gig',
    poster: 'ninthstreet',
    title: 'Beauty story',
    lookingFor: 'Model, editorial',
    roles: ['Model'],
    city: 'Miami, FL',
    dates: '08 Jan 2027',
    applyBy: '28 Dec 2026',
    pay: { min: usd(600), per: 'day' },
    usage: 'Editorial only',
    requirements: ['Measurements'],
    moodboard: mood(P.beauty7, P.beauty8, P.beauty9),
    description: 'Close-up beauty for a print editorial. Clean skin, one day in studio.',
    matchReasons: ["You're in Miami on the date"],
    postedAgo: '1w',
    logoTone: people.ninthstreet.tone,
  },
  {
    id: 'apex-preview-team',
    kind: 'gig',
    poster: 'apex',
    title: 'APEX Preview team',
    lookingFor: 'Models, hosts and a photographer',
    roles: ['Model', 'Photographer'],
    city: 'Miami, FL',
    dates: '12 Feb 2027',
    applyBy: '15 Jan 2027',
    pay: { min: usd(350), per: 'job' },
    usage: 'Event and APEX social, 1 yr',
    requirements: ['Walk video'],
    moodboard: mood(P.night1, P.party, P.run7),
    description: 'Help us open APEX to its first guests. Models walk a short presentation; hosts welcome people at the door. One rehearsal on 11 Feb.',
    matchReasons: ['You walked APEX Miami', "You're in Miami"],
    postedAgo: '1d',
    logoTone: 0,
  },
  {
    id: 'kofi-lookbook-crew',
    kind: 'gig',
    poster: 'kofimensah',
    title: 'Miami lookbook crew',
    lookingFor: 'Model and makeup artist',
    roles: ['Model', 'Makeup artist'],
    city: 'Miami, FL',
    dates: '04-05 Feb 2027',
    applyBy: '10 Jan 2027',
    pay: { min: usd(600), max: usd(900), per: 'job' },
    usage: 'Lookbook and social, 1 yr',
    requirements: ['Walk video'],
    moodboard: mood(P.crew1, P.crew2, P.print7),
    description: 'Kofi is shooting the SS27 lookbook in Miami before the preview. Small crew, two days, lunch on set. Booked straight from his book, no agency fees.',
    matchReasons: ['You do makeup and model', "You've worked with Kofi"],
    postedAgo: '6h',
    logoTone: people.kofimensah.tone,
  },
  {
    id: 'resort-catalogue',
    kind: 'gig',
    poster: 'saltandlinen',
    title: 'Resort 27 catalogue',
    lookingFor: 'Models, women',
    roles: ['Model'],
    city: 'Miami, FL',
    dates: '25-26 Jan 2027',
    applyBy: '08 Jan 2027',
    pay: { min: usd(700), max: usd(900), per: 'day' },
    usage: 'Catalogue and e-com, 2 yrs',
    requirements: ['Measurements'],
    moodboard: mood(P.linenStack, P.hat1, P.linen1),
    description: 'Two days of catalogue in a house on Key Biscayne. Thirty looks a day, so we need people who move fast.',
    matchReasons: ["You're in Miami"],
    postedAgo: '4d',
    logoTone: people.saltandlinen.tone,
  },
  {
    id: 'aw27-menswear',
    kind: 'gig',
    poster: 'northline',
    title: 'AW27 menswear lookbook',
    lookingFor: 'Models, men',
    roles: ['Model'],
    city: 'New York, NY',
    dates: '02-03 Feb 2027',
    applyBy: '12 Jan 2027',
    pay: { min: usd(1000), max: usd(1500), per: 'day' },
    usage: 'Lookbook, e-com and wholesale, 1 yr',
    requirements: ['Measurements', 'Walk video'],
    moodboard: mood(P.mens4, P.mens5, P.mens6),
    description: 'Outerwear and tailoring. Two days in our Brooklyn studio. Travel covered for out-of-town talent.',
    matchReasons: [],
    postedAgo: '2d',
    logoTone: people.northline.tone,
  },
  {
    id: 'lagos-show',
    kind: 'gig',
    poster: 'maisonokoye',
    title: 'Occasion show',
    lookingFor: 'Runway models',
    roles: ['Model'],
    city: 'Lagos, NG',
    dates: '06 Mar 2027',
    applyBy: '31 Jan 2027',
    pay: { min: usd(400), max: usd(600), per: 'job' },
    usage: 'Show and press',
    requirements: ['Walk video', 'Measurements'],
    moodboard: mood(P.print4, P.print5, P.print6),
    description: 'Twenty looks, one evening on Victoria Island. Fittings the day before. Flights not covered.',
    matchReasons: ['Runway is your strongest category'],
    postedAgo: '1w',
    logoTone: people.maisonokoye.tone,
  },
  {
    id: 'paris-runway',
    kind: 'gig',
    poster: 'ninthstreet',
    title: 'Paris runway casting',
    lookingFor: 'Runway models',
    roles: ['Model'],
    city: 'Paris, FR',
    dates: '02-08 Mar 2027',
    applyBy: '15 Jan 2027',
    pay: { min: { amount: 500, currency: 'EUR' }, max: { amount: 900, currency: 'EUR' }, per: 'day' },
    usage: 'Show only',
    requirements: ['Walk video', 'Measurements', 'Valid passport'],
    moodboard: mood(P.run8, P.run9, P.run10),
    description: 'Open casting for three independent shows during Paris Fashion Week. Apply once, we share your card with all three.',
    matchReasons: ['You walked 3 APEX shows'],
    postedAgo: '3d',
    logoTone: people.ninthstreet.tone,
  },
  {
    id: 'fit-model',
    kind: 'gig',
    poster: 'casaferro',
    title: 'Fit model, SS27',
    lookingFor: 'Fit model, size 4',
    roles: ['Model'],
    city: 'Miami, FL',
    dates: '05-09 Jan 2027',
    applyBy: '22 Dec 2026',
    pay: { min: usd(1600), per: 'job' },
    usage: 'No usage, fittings only',
    requirements: ['Measurements'],
    moodboard: mood(P.fit),
    description: 'Four half-day fittings in the studio. Exact measurements matter more than a book.',
    matchReasons: ['Your measurements match the size'],
    postedAgo: '1d',
    logoTone: people.casaferro.tone,
  },
  {
    id: 'music-video-stylist',
    kind: 'gig',
    poster: 'dantecruz',
    title: 'Music video',
    lookingFor: 'Stylist and makeup artist',
    roles: ['Stylist', 'Makeup artist'],
    city: 'Miami, FL',
    dates: '15 Jan 2027',
    applyBy: '04 Jan 2027',
    pay: { min: usd(500), max: usd(700), per: 'job' },
    usage: 'Music video and promo',
    requirements: ['Portfolio link'],
    moodboard: mood(P.night2, P.street5, P.street4),
    description: 'Night shoot for an independent artist. Three looks, one location, wraps by 2 AM.',
    matchReasons: ['You do makeup'],
    postedAgo: '2d',
    logoTone: people.dantecruz.tone,
  },
  {
    id: 'lagos-hair-editorial',
    kind: 'gig',
    poster: 'tobiadeyemi',
    title: 'Hair editorial',
    lookingFor: 'Hair stylist',
    roles: ['Hair'],
    city: 'Lagos, NG',
    dates: '20 Jan 2027',
    applyBy: '10 Jan 2027',
    pay: { min: usd(350), per: 'day' },
    usage: 'Editorial only',
    requirements: ['Portfolio link'],
    moodboard: mood(P.print8, P.print7),
    description: 'Sculptural hair for a magazine story. Six looks, natural textures only.',
    matchReasons: [],
    postedAgo: '5d',
    logoTone: people.tobiadeyemi.tone,
  },
  {
    id: 'test-shoot',
    kind: 'gig',
    poster: 'theomarchetti',
    title: 'Test shoot',
    lookingFor: 'New faces',
    roles: ['Model'],
    city: 'Miami, FL',
    dates: '09 Jan 2027',
    applyBy: '06 Jan 2027',
    pay: { unpaid: true },
    usage: 'Portfolio only, both sides',
    requirements: [],
    moodboard: mood(P.hat2, P.hat3),
    description: 'Unpaid test for new faces. You keep every image for your book. Three hours on the beach.',
    matchReasons: [],
    postedAgo: '1d',
    logoTone: people.theomarchetti.tone,
  },
];

export const isUnpaid = (g: Gig) => 'unpaid' in g.pay;

/** Gigs for your roles, strongest match first. Unpaid gigs are hidden from the board by default. */
export const matchesFor = (who: Person, includeUnpaid = false) =>
  gigs
    .filter((g) => g.roles.some((r) => who.roles.includes(r)) && (includeUnpaid || !isUnpaid(g)))
    .sort((a, b) => b.matchReasons.length - a.matchReasons.length);

/* ------------------------------------------------------------------ Home */

const byId = (id: string) => posts.find((p) => p.id === id)!;
const gigById = (id: string) => gigs.find((g) => g.id === id)!;

/** Home: posts from people you follow, matching gigs in the flow, then recommended. */
export const homeFeed: FeedItem[] = [
  byId('after-dark'),
  byId('woven-light'),
  gigById('ss27-lookbook'),
  byId('color-theory'),
  byId('salt-season'),
  byId('runway-miami-2026'),
  gigById('luz-spring-campaign'),
  byId('quiet-tailoring'),
  byId('prints-full-volume'),
  byId('red-on-red'),
  gigById('kofi-lookbook-crew'),
  byId('midday-downtown'),
  byId('before-the-lights'),
  byId('something-borrowed'),
  gigById('swim-27'),
  byId('satin-hours'),
  byId('golden-hour-film'),
  byId('feathers'),
  gigById('apex-preview-team'),
  byId('night-shift'),
  byId('yellow'),
];

/** People you follow, in the prototype. */
export const following = ['ineslaurent', 'kofimensah', 'theomarchetti', 'leilahaddad', 'junpark', 'camillebrooks', 'zaraahmed', 'apex'];

/** Who you can be in the prototype (Settings > View as). */
export const PERSONAS = { miami: 'amaowusu', columbus: 'jalenbrooks', brand: 'casaferro' } as const;
export type PersonaKey = keyof typeof PERSONAS;

const followingByHandle: Record<string, string[]> = {
  amaowusu: following,
  jalenbrooks: ['maralind', 'imanicole', 'doloresvance', 'amaowusu', 'apex'],
  casaferro: ['amaowusu', 'ineslaurent', 'apex'],
};
export const followingOf = (handle: string): string[] => followingByHandle[handle] ?? [];

/** Home's Following tab for this viewer. */
export const followingFeedOf = (handle: string): FeedItem[] => posts.filter((p) => followingOf(handle).includes(p.author));


/* ------------------------------------------------------------------ Work */

export const applications: Application[] = [
  { gigId: 'ss27-lookbook', applicant: 'amaowusu', applied: '15 Dec', step: 2, note: 'Shortlisted. Casa Ferro asked about a fitting on 10 Jan.' },
  { gigId: 'beauty-story', applicant: 'amaowusu', applied: '12 Dec', step: 1, note: 'Viewed by Ninth Street Agency.' },
  { gigId: 'paris-runway', applicant: 'amaowusu', applied: '16 Dec', step: 0 },
  { gigId: 'resort-catalogue', applicant: 'amaowusu', applied: '02 Dec', step: 3, closed: 'Not this time. Position filled, 14 Dec.' },
];

export const applicationsOf = (handle: string) => applications.filter((a) => a.applicant === handle);

/** Applied, closed or open, for this viewer. Every list shows Applied from here. */
export function gigStatusFor(g: Gig, handle: string): 'open' | 'applied' | 'closed' {
  const a = applications.find((x) => x.gigId === g.id && x.applicant === handle);
  return a ? (a.closed ? 'closed' : 'applied') : 'open';
}

export const bookings: Booking[] = [
  {
    id: 'coastal-issue',
    talent: 'amaowusu',
    title: 'Coastal issue, editorial',
    with: 'ineslaurent',
    dates: 'Wed 06 Jan 2027',
    rate: '$650/day',
    place: 'South Pointe, Miami Beach',
    callTime: 'Call time 6:30 AM',
  },
  {
    id: 'luz-backstage',
    talent: 'amaowusu',
    title: 'Luz Beauty launch, makeup',
    with: 'luzbeauty',
    dates: 'Sat 23 Jan 2027',
    rate: '$400/job',
    place: 'Design District, Miami',
    callTime: 'Call time 4:00 PM',
  },
];

export const bookingsOf = (handle: string) => bookings.filter((b) => b.talent === handle);

export const bookingRequests: BookingRequest[] = [
  {
    id: 'req-ninth',
    from: 'ninthstreet',
    role: 'Model',
    project: 'Beauty editorial',
    dates: '08 Jan 2027, one day',
    rate: '$600/day',
    usage: 'Editorial only',
    message: "We saw your work with Inès Laurent and think you'd be right for this story.",
    foundVia: 'Inès Laurent\'s post "After dark, in sequins."',
  },
  {
    id: 'req-northline',
    from: 'northline',
    role: 'Makeup artist',
    project: 'AW27 lookbook, women',
    dates: '04 Feb 2027, one day',
    rate: '$700/day',
    usage: 'Lookbook and e-com, 1 yr',
    message: 'Jun Park recommended you. We need clean, quiet skin for twelve looks.',
    foundVia: 'Worked with Jun Park',
  },
];

/* ------------------------------------------------------------------ Messages and notifications */

export const threads: Thread[] = [
  {
    id: 't-casaferro',
    with: 'casaferro',
    startedBy: 'them',
    accepted: true,
    when: '2h',
    last: 'Can you do a fitting on the 10th at 11?',
    context: 'SS27 Lookbook · Shortlisted',
    unread: true,
    messages: [
      { type: 'text', from: 'them', text: 'Hi Ama, thanks for applying. We loved the walk video.', when: 'Yesterday 4:12 PM' },
      { type: 'text', from: 'me', text: 'Thank you! Happy to come in whenever suits.', when: 'Yesterday 4:30 PM' },
      { type: 'text', from: 'them', text: 'Can you do a fitting on the 10th at 11?', when: '2h' },
    ],
  },
  {
    id: 't-ines',
    with: 'ineslaurent',
    startedBy: 'them',
    accepted: true,
    when: 'Yesterday',
    last: 'You: Sent the selects. The third frame is the one.',
    context: 'Worked with · 4 shoots',
    messages: [
      { type: 'text', from: 'them', text: 'Contact sheets are up. Pick your three?', when: 'Mon 9:02 AM' },
      { type: 'text', from: 'me', text: 'Sent the selects. The third frame is the one.', when: 'Yesterday' },
    ],
  },
  {
    id: 't-kofi',
    with: 'kofimensah',
    startedBy: 'them',
    accepted: true,
    when: 'Tue',
    last: 'The yellow one is yours for the preview if you want it.',
    context: 'Worked with · 2 shows',
    unread: true,
    messages: [
      { type: 'text', from: 'them', text: 'Back in Miami on the 3rd for the lookbook.', when: 'Tue 11:40 AM' },
      { type: 'text', from: 'them', text: 'The yellow one is yours for the preview if you want it.', when: 'Tue 11:41 AM' },
    ],
  },
  {
    id: 't-rafa',
    with: 'rafadominguez',
    startedBy: 'them',
    accepted: true,
    when: 'Mon',
    last: 'Photo',
    context: 'Worked with · 3 shoots',
    messages: [{ type: 'text', from: 'them', text: 'Photo', when: 'Mon' }],
  },
  {
    id: 't-apex',
    with: 'apex',
    startedBy: 'them',
    accepted: true,
    when: '12 Dec',
    last: 'Your pass for 12 Feb is ready in Saved.',
    context: 'APEX Preview · Miami',
    messages: [{ type: 'text', from: 'them', text: 'Your pass for 12 Feb is ready in Saved.', when: '12 Dec' }],
  },
];

export const notices: Notice[] = [
  { id: 'n1', group: 'today', kind: 'work', text: 'Casa Ferro shortlisted you for SS27 Lookbook.', when: '2h', who: 'casaferro', href: '/gig/ss27-lookbook' },
  { id: 'n2', group: 'today', kind: 'activity', text: 'Zara Ahmed credited you as Makeup artist on "Satin hours."', when: '5h', who: 'zaraahmed', href: '/post/satin-hours', credit: true },
  { id: 'n3', group: 'today', kind: 'work', text: '4 new matches for Model in Miami.', when: '8:00', href: '/work' },
  { id: 'n4', group: 'today', kind: 'work', text: 'Luz Beauty posted a gig that matches you.', when: '5h', who: 'luzbeauty', href: '/gig/luz-spring-campaign' },
  { id: 'n5', group: 'week', kind: 'work', text: 'Ninth Street Agency viewed your application.', when: 'Tue', who: 'ninthstreet', href: '/gig/beauty-story' },
  { id: 'n6', group: 'week', kind: 'activity', text: '14 brands viewed your profile.', when: 'Mon' },
  { id: 'n7', group: 'week', kind: 'activity', text: 'Inès Laurent and 11 others saved "Blue hour, black wool."', when: 'Sun', who: 'ineslaurent', href: '/post/blue-hour' },
  { id: 'n8', group: 'earlier', kind: 'activity', text: 'APEX credited you on "Four minutes on the runway."', when: '05 Dec', who: 'apex', href: '/post/runway-miami-2026' },
  { id: 'n9', group: 'earlier', kind: 'work', text: 'Salt & Linen filled the Resort 27 catalogue.', when: '14 Dec', who: 'saltandlinen' },
];

/* ------------------------------------------------------------------ Events */

export const events: ApexEvent[] = [
  {
    id: 'miami-preview-2027',
    series: 'APEX Preview · Miami',
    title: 'A first look, in private.',
    dateLong: 'Fri 12 February 2027',
    doors: '7 PM until 10 PM ET',
    venue: 'Wynwood, Miami',
    address: 'Address sent with your pass',
    intro: 'A low-key evening to see APEX before anyone else. The app is your way in: get your pass, show it at the door.',
    after: 'Everyone who gets a pass joins the APEX waitlist.',
    tracks: [],
    tone: 3,
    photo: P.night1,
  },
  {
    id: 'miami-runway-2026',
    series: 'APEX Runway · Miami',
    title: 'Runway presented by The Ethereal.',
    dateLong: 'Fri 4 December 2026',
    doors: '6 PM until 10 PM ET',
    venue: 'Flow Wynwood',
    address: '176 NW 25th St, Miami',
    intro: "More than a show. It's an experience. Designers, models and creatives on one runway during Art Basel week.",
    after: 'Post-show social presented by APEX and DAMARCREATIVECO.',
    tracks: [
      { id: 'walk', title: 'Walk the runway', who: 'Models', closes: 'Closes 25 Nov', state: 'applied' },
      { id: 'design', title: 'Be a designer', who: 'Designers', closes: 'Closed', state: 'closed' },
      { id: 'makeup', title: 'Makeup artists', who: 'Backstage team', closes: 'Closes 28 Nov', state: 'open' },
      { id: 'intern', title: 'Internship', who: 'Production and social', closes: 'Rolling', state: 'rolling' },
    ],
    tone: 1,
    photo: P.run1,
  },
];

/* ------------------------------------------------------------------ Saved */

export const boards: Board[] = [
  { id: 'all', name: 'All saves', count: 212, shared: false, tones: [1, 3, 5, 7], photos: [P.gown1, P.beauty1, P.print2, P.linen1] },
  { id: 'autumn', name: 'Autumn look', count: 31, shared: false, tones: [2, 4, 6, 8], photos: [P.camel, P.coat, P.mens3, P.edit1], theme: 'Autumn' },
  { id: 'spring', name: 'Spring look', count: 26, shared: false, tones: [3, 9, 1, 5], photos: [P.yellow, P.hat1, P.sky, P.edit3], theme: 'Spring' },
  { id: 'ss27', name: 'SS27 references', count: 48, shared: true, tones: [7, 2, 8, 4], photos: [P.ferro2, P.feather1, P.teal, P.green] },
  { id: 'miami', name: 'Miami shoot', count: 17, shared: true, tones: [1, 5, 3, 9], photos: [P.swim1, P.linen2, P.red1, P.night2] },
  { id: 'bridal', name: 'Bridal', count: 9, shared: false, tones: [7, 8, 2, 4], photos: [P.bridal1, P.bridal3, P.edit10, P.satin2] },
];

/* ------------------------------------------------------------------ Explore */

/** Every image in every post, spread so no two neighbors come from the same post. */
export const exploreGrid = (() => {
  const tiles: { id: string; tone: number; aspect: number; postId: string; photo?: Photo }[] = [];
  const shapes = [4 / 5, 2 / 3, 1, 3 / 4, 4 / 5];
  const maxLen = Math.max(...posts.map((p) => p.media.length));
  for (let round = 0; round < maxLen; round++) {
    for (const p of posts) {
      const m = p.media[round];
      if (!m) continue;
      tiles.push({ id: `${p.id}-${round}`, tone: m.tone, aspect: shapes[tiles.length % shapes.length], postId: p.id, photo: m.photo });
    }
  }
  return tiles;
})();

/* ------------------------------------------------------------------ Lookups */

export const findPerson = (handle: string) => people[handle];
export const findPost = (id: string) => posts.find((p) => p.id === id);
export const findGig = (id: string) => gigs.find((g) => g.id === id);
export const findEvent = (id: string) => events.find((e) => e.id === id);
export const findThread = (id: string) => threads.find((t) => t.id === id);
export const postsBy = (handle: string) => posts.filter((p) => p.author === handle);
export const postsCrediting = (handle: string) => posts.filter((p) => p.author !== handle && p.credits.some((c) => c.handle === handle));
export const gigsBy = (handle: string) => gigs.filter((g) => g.poster === handle);

/** People someone shares a credit with, most shared first. */
export const workedWith = (handle: string) => {
  const counts = new Map<string, number>();
  for (const p of posts) {
    const hs = new Set([p.author, ...p.credits.map((c) => c.handle)]);
    if (!hs.has(handle)) continue;
    hs.forEach((h) => h !== handle && counts.set(h, (counts.get(h) ?? 0) + 1));
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([h, n]) => ({ person: people[h], shared: n }))
    .filter((x) => x.person);
};

/**
 * Who a model has shared measurements with: posters of gigs they applied to (closed applications
 * excluded until the open question in CLAUDE.md is answered) and senders of booking requests they accepted.
 */
export function measurementShares(modelHandle: string): { appliedTo: string[]; acceptedBookingsFrom: string[] } {
  const appliedTo =
    applicationsOf(modelHandle).filter((a) => !a.closed).map((a) => findGig(a.gigId)?.poster).filter((h): h is string => !!h);
  return { appliedTo: [...new Set(appliedTo)], acceptedBookingsFrom: [] };
}

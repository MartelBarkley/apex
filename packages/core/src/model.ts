/** Domain types shared by the apps. Mirrors what the API will return; sample data lives in mock.ts. */
import type { Photo } from './photos';

export type Role =
  | 'Model'
  | 'Photographer'
  | 'Makeup artist'
  | 'Stylist'
  | 'Designer'
  | 'Hair'
  | 'Videographer'
  | 'Creative director'
  | 'Fabric and textiles'
  | 'Trims and notions'
  | 'Pattern maker'
  | 'Sewing and production'
  | 'Tailor'
  | 'Printing and dyeing'
  | 'Equipment rental'
  | 'Studio space';

/** Makers and suppliers: the people who supply materials, make the clothes or rent the tools. */
export const MAKER_ROLES: Role[] = [
  'Fabric and textiles',
  'Trims and notions',
  'Pattern maker',
  'Sewing and production',
  'Tailor',
  'Printing and dyeing',
  'Equipment rental',
  'Studio space',
];

/**
 * Everyone has the same access. Line of work (roles) is a label for matching, not a permission.
 * 'person' covers every individual, with or without roles; brand and agency describe an organisation.
 */
export type AccountKind = 'person' | 'brand' | 'agency' | 'apex';

export type Availability = 'available' | 'open' | 'not_now';

export type Person = {
  handle: string;
  name: string;
  kind: AccountKind;
  roles: Role[];
  city: string;
  verified?: boolean;
  availability?: Availability;
  availableFrom?: string;
  agency?: string;
  bio?: string;
  stats?: { credits: number; workedWith: number; shows: number; followers: string };
  /** Stored in centimetres; shown in the viewer's units. */
  measurements?: { heightCm: number; bustIn: number; waistIn: number; hipsIn: number; shoeUs: number; hair: string; eyes: string };
  /** Seed for the tonal placeholder portrait, shown while the photo loads. */
  tone: number;
  photo?: Photo;
  /** Profile cover, stands in for the runway walk video. */
  cover?: Photo;
  /** Brands and agencies: what they make or who they represent. */
  about?: string;
  /** Coarse location shown with distance. Never an exact address. */
  neighbourhood?: string;
  /** Designers and brands: a link to their own store. APEX does not sell clothes. */
  shopUrl?: string;
  /** Who sees the green Available dot. Default everyone. */
  availAudience?: 'everyone' | 'verified' | 'nobody';
  /** Who can start a new conversation. Default everyone. */
  messagePolicy?: 'everyone' | 'following' | 'none';
};

export type CreditRole = 'Shot by' | 'Modeled by' | 'Makeup by' | 'Hair by' | 'Styled by' | 'Designed by';

export type Credit = { role: CreditRole; handle: string; pending?: boolean };

export type Media = { kind: 'image' | 'video'; aspect: number; tone: number; durationSec?: number; photo?: Photo };

export type Post = {
  id: string;
  kind: 'post';
  author: string;
  title: string;
  caption?: string;
  city: string;
  date: string;
  media: Media[];
  credits: Credit[];
  tags: string[];
  why?: string;
};

export type Money = { amount: number; currency: string };

export type Gig = {
  id: string;
  kind: 'gig';
  poster: string;
  title: string;
  lookingFor: string;
  city: string;
  dates: string;
  applyBy: string;
  pay: { min: Money; max?: Money; per: 'day' | 'job' } | { unpaid: true };
  usage: string;
  requirements: string[];
  moodboard: Media[];
  description: string;
  matchReasons: string[];
  status?: 'open' | 'applied' | 'closed';
  postedAgo: string;
  logoTone: number;
  /** Roles the gig is for, used to match it to creatives. */
  roles: Role[];
};

export type FeedItem = Post | Gig;

export type EventTrack = { id: string; title: string; who: string; closes: string; state: 'open' | 'applied' | 'closed' | 'rolling' };

export type ApexEvent = {
  id: string;
  series: string;
  title: string;
  dateLong: string;
  doors: string;
  venue: string;
  address: string;
  intro: string;
  after: string;
  tracks: EventTrack[];
  tone: number;
  photo?: Photo;
};

export type Board = { id: string; name: string; count: number; shared: boolean; tones: number[]; photos: Photo[]; theme?: string };

export type Application = {
  gigId: string;
  /** Who applied. Applied state is per viewer, never stored on the gig. */
  applicant: string;
  applied: string;
  /** Index into Sent, Viewed, Shortlisted, Decision. */
  step: number;
  note?: string;
  closed?: string;
};

export type Booking = { id: string; title: string; /** Who is booked. */ talent: string; with: string; dates: string; rate: string; place: string; callTime: string };

export type BookingRequest = {
  id: string;
  from: string;
  role: string;
  project: string;
  dates: string;
  rate: string;
  usage: string;
  message: string;
  foundVia: string;
};

export type ThreadMessage = { from: 'me' | 'them'; when: string } & (
  | { type: 'text'; text: string }
  | { type: 'booking'; requestId: string }
  | { type: 'listing'; listingId: string }
);

export type Thread = {
  id: string;
  with: string;
  when: string;
  last: string;
  context: string;
  unread?: boolean;
  /** Who sent the first message. Threads someone else started land in Requests until accepted. */
  startedBy: 'me' | 'them';
  accepted?: boolean;
  /** Set when the thread started from "Message seller". */
  listingId?: string;
  messages: ThreadMessage[];
};

export type ListingCategory =
  | 'Fabric'
  | 'Deadstock'
  | 'Leather'
  | 'Yarn'
  | 'Trims and notions'
  | 'Patterns'
  | 'Sewing machines'
  | 'Dress forms'
  | 'Pattern tables'
  | 'Irons and steamers'
  | 'Cameras'
  | 'Lenses'
  | 'Lighting'
  | 'Backdrops'
  | 'Studio space';

export type PriceUnit = 'each' | 'yd' | 'm' | 'bolt' | 'lot' | 'hr' | 'day';

/** Marketplace listing: anything creatives use, never clothing. Money changes hands outside APEX. */
export type Listing = {
  id: string;
  kind: 'listing';
  seller: string;
  title: string;
  category: ListingCategory;
  condition?: 'New' | 'Like new' | 'Used';
  price: { money: Money; unit: PriceUnit } | { free: true };
  quantity?: string;
  description: string;
  pickup: boolean;
  ships: boolean;
  neighbourhood: string;
  city: string;
  photos: Media[];
  status: 'active' | 'sold';
  soldAt?: string;
  postedAgo: string;
  /** Reserved for the later paid seller tier and checkout. Unused now. */
  tier?: string;
  fee?: Money;
};

export type Recommendation = { id: string; from: string; to: string; text: string; status: 'pending' | 'shown' | 'hidden'; when: string };

export type Notice = {
  id: string;
  group: 'today' | 'week' | 'earlier';
  kind: 'work' | 'activity';
  text: string;
  when: string;
  who?: string;
  href?: string;
  credit?: boolean;
};

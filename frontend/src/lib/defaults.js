// Defaults for everything the editor can change beyond photos. Older published
// content is merged with these, so new labels always have a value.

export const DEFAULT_LABELS = {
  heroRoles: 'Photography · Wildlife · Aerial · Sport',
  scrollCue: 'Scroll',
  aboutEyebrow: 'About',
  aboutQuoteEyebrow: 'Remember…',
  workEyebrow: 'The portfolio',
  workTitle: 'Every frame',
  workTitleAccent: 'tells a story.',
  viewPortfolio: 'View the full portfolio',
  portfolioEyebrow: 'Portfolio',
  portfolioTitle: 'The full',
  portfolioTitleAccent: 'collection.',
  portfolioIntro: 'Every section of the collection in one place. Scroll through, or open any section to see all of its photos.',
  workIntro: 'For more than twenty years, I have photographed weddings and family celebrations, culture and festivals, wildlife, sport, food and the open road. This is a collection of that work. Open any category to explore it.',
  worksSuffix: 'photos',
  viewCollection: 'View the collection',
  eventsEyebrow: 'Events',
  eventsTitle: 'Get ready',
  eventsTitleAccent: 'for what’s next.',
  eventsTBA: 'Date to be announced',
  eventsSoon: 'Soon',
  eventsMore: 'Details & join',
  eventsBack: 'All events',
  eventsEnded: 'This event has ended',
  eventsWhen: 'When',
  eventsTime: 'Time',
  eventsWhere: 'Where',
  eventsJoin: 'Join event',
  joinTitle: 'Join {event}',
  joinIntro: 'Leave your details and Sunil will get in touch with everything you need to know.',
  joinName: 'Your name',
  joinPhone: 'Phone number',
  joinEmail: 'Email',
  joinMessage: 'Message (optional)',
  joinSend: 'Send',
  joinThanks: 'Thank you, {name}! Your request has been sent. Sunil will contact you with the details.',
  joinPrivacy: 'Your details are shared only with Sunil Singh, to organise this event.',
  eventsLive: 'Happening now',
  eventsUpcoming: 'Coming up',
  eventsDetails: 'Details',
  bannerLive: 'Live now',
  reelsEyebrow: 'In motion',
  reelsTitle: 'Reels from',
  reelsTitleAccent: 'the road.',
  reelsNote: 'Straight from my Instagram. Tap a reel to watch it there.',
  reelsWatch: 'Watch ↗',
  nextCollection: 'Next collection',
  groupEyebrow: 'Collection',
  groupSections: 'sections',
  groupViewAll: 'View all',
  footerEyebrow: 'Say hello',
  footerTitle: 'Let’s capture',
  footerTitleAccent: 'your story.',
  footerNote: 'All photographs by {name}. Please ask before reuse.',
  menuButton: 'Index',
  menuClose: 'Close',
  menuPortfolio: 'Portfolio',
  photoSoon: 'Photo coming soon',
};

/** What each label is, for the editor. Grouped in display order. */
export const LABEL_GROUPS = [
  ['Opening screen', [['heroRoles', 'Line under the tagline'], ['scrollCue', 'Scroll hint']]],
  ['About', [['aboutEyebrow', 'Small label'], ['aboutQuoteEyebrow', 'Small label above the quote']]],
  ['Work index', [['workEyebrow', 'Small label'], ['workTitle', 'Title, first line ({count} = number of entries)'], ['workTitleAccent', 'Title, highlighted line'], ['workIntro', 'Short description under the title'], ['viewPortfolio', 'Link under the list to the portfolio page'], ['worksSuffix', 'Word after each count'], ['viewCollection', 'Button under each section']]],
  ['Events', [['eventsEyebrow', 'Small label'], ['eventsTitle', 'Title, first line'], ['eventsTitleAccent', 'Title, highlighted line'], ['eventsLive', 'Badge for ongoing events'], ['eventsUpcoming', 'Label for upcoming events'], ['eventsDetails', 'Default link text'], ['eventsTBA', 'Shown when an event has no date yet'], ['eventsSoon', 'Date box for an event with no date yet'], ['bannerLive', 'Top banner label']]],
  ['Reels strip', [['reelsEyebrow', 'Small label'], ['reelsTitle', 'Title, first line'], ['reelsTitleAccent', 'Title, highlighted line'], ['reelsNote', 'Note beside the title'], ['reelsWatch', 'Link text on each reel']]],
  ['Portfolio page', [['portfolioEyebrow', 'Small label'], ['portfolioTitle', 'Title, first line'], ['portfolioTitleAccent', 'Title, highlighted line'], ['portfolioIntro', 'Short description']]],
  ['Event pages', [['eventsMore', 'Link on each event card'], ['eventsBack', 'Back link'], ['eventsEnded', 'Shown after an event is over'], ['eventsWhen', 'Label: date'], ['eventsTime', 'Label: time'], ['eventsWhere', 'Label: place'], ['eventsJoin', 'Join button']]],
  ['Join form', [['joinTitle', 'Title ({event} = event name)'], ['joinIntro', 'Line under the title'], ['joinName', 'Name field'], ['joinPhone', 'Phone field'], ['joinEmail', 'Email field'], ['joinMessage', 'Message field'], ['joinSend', 'Send button'], ['joinThanks', 'Thank-you message ({name} = their first name)'], ['joinPrivacy', 'Privacy note']]],
  ['Section pages', [['nextCollection', 'Label above the next section']]],
  ['Group pages', [['groupEyebrow', 'Small label above a group name'], ['groupSections', 'Word after the number of sections'], ['groupViewAll', 'Link at the end of an open group in the Index']]],
  ['Footer', [['footerEyebrow', 'Small label'], ['footerTitle', 'Big line, first part'], ['footerTitleAccent', 'Big line, highlighted part'], ['footerNote', 'Copyright note ({name} = his name)']]],
  ['Menu', [['menuButton', 'Index button'], ['menuClose', 'Close button'], ['menuPortfolio', 'Phone menu: heading that opens the category list']]],
  ['Gallery', [['photoSoon', 'Text on empty photo slots']]],
];

export const DEFAULT_NAV = [
  { id: 'nav-work', label: 'Work', href: '#work' },
  { id: 'nav-portfolio', label: 'Portfolio', href: '/portfolio' },
  { id: 'nav-about', label: 'About', href: '#about' },
  { id: 'nav-events', label: 'Events', href: '#events' },
  { id: 'nav-reels', label: 'Reels', href: '#reels' },
  { id: 'nav-contact', label: 'Contact', href: '#contact' },
];

export const normalizeContent = (c) => ({
  ...c,
  labels: { ...DEFAULT_LABELS, ...(c.labels || {}) },
  nav: c.nav?.length ? c.nav : DEFAULT_NAV,
  indexLinks: c.indexLinks || [],
  events: c.events || [],
  eventsPlacement: c.eventsPlacement || 'top',
  reels: c.reels || [],
});

export const groupSlug = (name) => String(name || '').toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');

/**
 * Index rows: a section on its own, or a group heading with its sections.
 * Sections sharing a `group` name are gathered where the first of them sits.
 */
export const groupRows = (categories) => {
  const rows = [];
  const groups = new Map();
  for (const c of categories) {
    const name = String(c.group || '').trim();
    if (!name) { rows.push({ kind: 'section', key: c.slug, cat: c }); continue; }
    const id = groupSlug(name);
    if (!groups.has(id)) {
      const row = { kind: 'group', key: `group-${id}`, slug: id, title: name, cats: [] };
      groups.set(id, row);
      rows.push(row);
    }
    groups.get(id).cats.push(c);
  }
  return rows;
};

/**
 * Inline style for a big title: --fit is the length of its longest word, so CSS can shrink
 * the font until that word fits the title's column (see .fit-title in styles.css).
 */
export const fitStyle = (...texts) => ({
  '--fit': Math.max(6, ...texts.join(' ').split(/\s+/).map((w) => [...w].length)),
});

/** Fills {name}, {count} style tokens. */
export const fill = (text, vars) => String(text ?? '').replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m));

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Splits events into ongoing and upcoming (past ones are dropped), sorted by date. */
export const sortEvents = (events = []) => {
  const t = today();
  const live = [];
  const next = [];
  const undated = [];
  events.forEach((e) => {
    if (e.hidden || !e.title) return;
    // An event with no date yet still shows, as "Date to be announced", after the dated ones.
    if (!e.start) { undated.push(e); return; }
    const end = e.end || e.start;
    if (end < t) return;
    (e.start <= t ? live : next).push(e);
  });
  const byStart = (a, b) => a.start.localeCompare(b.start);
  return { live: live.sort(byStart), next: [...next.sort(byStart), ...undated] };
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const parts = (iso) => { const [y, m, d] = iso.split('-').map(Number); return { y, m, d }; };

/** "6 Dec 2026", or "6–8 Dec 2026", or "28 Dec – 2 Jan 2027". */
export const formatRange = (start, end) => {
  if (!start) return '';
  const a = parts(start);
  if (!end || end === start) return `${a.d} ${MONTHS[a.m - 1]} ${a.y}`;
  const b = parts(end);
  if (a.y === b.y && a.m === b.m) return `${a.d}–${b.d} ${MONTHS[a.m - 1]} ${a.y}`;
  if (a.y === b.y) return `${a.d} ${MONTHS[a.m - 1]} – ${b.d} ${MONTHS[b.m - 1]} ${a.y}`;
  return `${a.d} ${MONTHS[a.m - 1]} ${a.y} – ${b.d} ${MONTHS[b.m - 1]} ${b.y}`;
};

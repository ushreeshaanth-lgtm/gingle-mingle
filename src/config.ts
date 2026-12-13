/**
 * ============================================================================
 * EVENT CONFIGURATION
 * Edit any event text, timing, venue, or programme items here without
 * touching any 3D or animation code.
 * ============================================================================
 */

export interface ProgrammeItem {
  number: string;
  title: string;
}

export interface ProgrammeSide {
  id: string;
  sideTitle: string;
  items: ProgrammeItem[];
}

export interface EventConfig {
  greeting: string;
  eventName: string;
  subtitle: string;
  department: string;
  college: string;
  departmentHeaderLine: string;
  heroChipText: string;
  date: string;
  time: string;
  venue: string;
  venueFull: string;
  /** ISO-8601 timestamp with explicit +05:30 IST offset */
  eventStartISO: string;
  /** ISO-8601 timestamp for event conclusion (5:00 PM IST) */
  eventEndISO: string;
  countdownMessages: {
    live: string;
    ended: string;
  };
  loadingText: string;
  scrollHint: string;
  globeTapHint: string;
  closingWish: string;
  universityLogoPath: string;
  programmeSides: ProgrammeSide[];
}

export const EVENT_CONFIG: EventConfig = {
  greeting: 'Merry Christmas',
  eventName: 'Jingle & Mingle',
  subtitle: 'A Blended Christmas',
  department: 'B.Sc Blended Program',
  college: 'Bharathiar University, Coimbatore',
  departmentHeaderLine: 'Bharathiar University · B.Sc Blended Program',
  heroChipText: '18 December 2026 · 2:00 PM',
  date: 'Friday, 18 December 2026',
  time: '2:00 PM to 5:00 PM',
  venue: 'Biology Lab',
  venueFull: 'Biology Lab, Bharathiar University',
  eventStartISO: '2026-12-18T14:00:00+05:30',
  eventEndISO: '2026-12-18T17:00:00+05:30',
  countdownMessages: {
    live: 'The celebration has begun! 🎄',
    ended: 'Thank you for celebrating with us',
  },
  loadingText: 'Preparing the magic…',
  scrollHint: 'Scroll to open the magic ↓',
  globeTapHint: 'Tap the globe to shake the snow',
  closingWish: 'Wishing you a Merry Christmas and a Happy New Year',
  universityLogoPath: '/assets/aistudio/images_e3cb7c95.jpg',
  programmeSides: [
    {
      id: 'opening',
      sideTitle: 'Opening',
      items: [
        { number: '01', title: 'Prayer Song (Invocation)' },
        { number: '02', title: 'Welcome Address' },
      ],
    },
    {
      id: 'the-message',
      sideTitle: 'The Message',
      items: [
        { number: '03', title: 'Christmas Message – Significance of Christmas' },
        { number: '04', title: 'Staff Address' },
      ],
    },
    {
      id: 'celebration',
      sideTitle: 'Celebration',
      items: [
        { number: '05', title: 'Christmas Carol – Group Singing' },
        { number: '06', title: 'Dance Performance' },
      ],
    },
    {
      id: 'secret-santa',
      sideTitle: 'Secret Santa',
      items: [{ number: '07', title: 'Secret Santa – Game and Gift Exchange' }],
    },
    {
      id: 'closing',
      sideTitle: 'Closing',
      items: [
        { number: '08', title: 'Vote of Thanks' },
        { number: '09', title: 'Cake Distribution' },
      ],
    },
  ],
};

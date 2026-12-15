export type ShowTag = "Ceremony" | "Hacking" | "Meal" | "Workshop" | "Judging";

export type ShowEvent = {
  time: string;
  title: string;
  tag: ShowTag;
  description: string;
  venue?: string;
  notes?: string[];
};

export type ShowDay = {
  label: string;
  title: string;
  kanji: string;
  blurb: string;
  events: ShowEvent[];
};

/** Kanji shown on each event's hanko (name seal). */
export const TAG_KANJI: Record<ShowTag, string> = {
  Ceremony: "式",
  Hacking: "創",
  Meal: "食",
  Workshop: "学",
  Judging: "審",
};

/** Sample agenda. Replace with the confirmed schedule when it is final. */
export const DAYS: ShowDay[] = [
  {
    label: "Day 1",
    title: "The Gathering",
    kanji: "壱",
    blurb: "Warriors arrive at the courtyard, the challenge is revealed and the forge is lit.",
    events: [
      {
        time: "09:00 AM – 10:30 AM",
        title: "Opening Ceremony & Check-in",
        tag: "Ceremony",
        description: "Teams arrive, collect their badges and settle in before the theme is revealed.",
        venue: "Main Auditorium",
        notes: ["Carry a college ID", "Check-in desks open at 8:30 AM"],
      },
      {
        time: "11:00 AM",
        title: "Hacking Begins",
        tag: "Hacking",
        description: "The forge is lit. Clocks start and teams begin building.",
        venue: "Hack Arena",
      },
      {
        time: "01:30 PM – 02:30 PM",
        title: "Midday Meal",
        tag: "Meal",
        description: "Lunch for all registered participants.",
        venue: "Mess Hall",
      },
      {
        time: "03:30 PM – 04:45 PM",
        title: "Workshop: Resilient Architecture & Rapid Prototyping",
        tag: "Workshop",
        description: "Design systems that survive failure and get a prototype running fast.",
        venue: "Seminar Hall",
        notes: ["Bring your laptop"],
      },
      {
        time: "07:30 PM – 09:00 PM",
        title: "First Mentor Check-in",
        tag: "Judging",
        description: "Mentors visit each team to review direction and unblock problems.",
        venue: "Hack Arena",
      },
      {
        time: "11:30 PM – 02:00 AM",
        title: "Midnight Fuel & Late-Night Build Sprint",
        tag: "Hacking",
        description: "Snacks, caffeine and a quiet push through the night.",
        venue: "Hack Arena",
      },
    ],
  },
  {
    label: "Day 2",
    title: "The Golden Seams",
    kanji: "弐",
    blurb: "The final push, the judging, and the moment every golden seam is revealed.",
    events: [
      {
        time: "08:00 AM",
        title: "Breakfast",
        tag: "Meal",
        description: "Fuel up for the final stretch.",
        venue: "Mess Hall",
      },
      {
        time: "11:00 AM",
        title: "Final Mentor Round",
        tag: "Judging",
        description: "Last feedback before submissions close.",
        venue: "Hack Arena",
      },
      {
        time: "01:00 PM",
        title: "Hacking Ends",
        tag: "Hacking",
        description: "Pens down. Final submissions lock.",
        venue: "Hack Arena",
      },
      {
        time: "03:00 PM",
        title: "Project Demos & Judging",
        tag: "Judging",
        description: "Each team presents to the judging panel.",
        venue: "Hack Arena",
      },
      {
        time: "06:00 PM",
        title: "Closing Ceremony & Prizes",
        tag: "Ceremony",
        description: "Winners are announced and the event closes.",
        venue: "Main Auditorium",
      },
    ],
  },
];

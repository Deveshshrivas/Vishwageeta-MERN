// == Home page static defaults (API fallback) =================================

export const homeDefaults = {
  slider: { slides: [] },
  ticker: { items: [] },
  about: {
    title: "",
    paragraph1: "",
    paragraph2: "",
    image: "",
    videoUrl: "",
    buttonText: "Read More",
  },
  faq: { title: "", subtitle: "", items: [] },
  cta: { title: "", text: "", buttonText: "Donate Now" },
  stats: { items: [] },
};

// == Default stats (shown until API returns custom values) ====================

export const DEFAULT_STATS = [
  { number: "10 million", label: "People trained to speak Samskrit" },
  { number: "100,000", label: "Samskrit teachers trained to teach" },
  { number: "6000", label: "Samskrit-Homes given shape" },
  { number: "4500", label: "Centers across 26 countries world-wide" },
];

// == Gita Swadhyay section cards ==============================================

export const GITA_ITEMS = [
  {
    id: "gita-swadhyay-mandal",
    title: "Gita Swadhyay Mandal",
    subtitle: "Spreading Gita from home to home",
    icon: "📖",
    color: "#FF6B00",
    gradient: "linear-gradient(135deg, #FF6B00, #e55000)",
    shortDesc:
      "Gita Sanskrit Swadhyay Mandal Scheme — spreading the message of Gita to every person",
    content: [
      {
        type: "shloka",
        text: "May Gita be spread from home to home, may there be good conduct and good thoughts.\nMay my India be as it was before, may the Jagadguru come once again.",
      },
      {
        type: "para",
        text: "With the aim of spreading the welfare message of Gita and the useful literature of Sanskrit to every home and every person, Vishwa Geeta Pratishthanam has launched the Gita Sanskrit Swadhyay Mandal Scheme.",
      },
      {
        type: "para",
        text: "The Gita Sanskrit Swadhyay Mandal is an important grassroots unit of the organisational structure of Vishwa Geeta Pratishthanam, contributing to fulfilling the work expansion and objectives of the institution.",
      },
      {
        type: "para",
        text: "According to local convenience, daily, weekly, fortnightly or monthly self-study circles are conducted at town, village, neighbourhood and locality level.",
      },
      {
        type: "para",
        text: "Based on the prescribed curriculum, Gita devotees gather for about one and a half hours and present with or without music. It includes sequential singing of at least 11 or 15 Gita verses and a brief explanation.",
      },
      {
        type: "para",
        text: "To ensure participation of every person, the coordinator and self-study head form their circle as per the attached form, send its information to the provincial and central Gita self-study head, and regularly conduct the Gita Sanskrit Swadhyay Mandal.",
      },
    ],
  },
  {
    id: "swadhyay-patrak",
    title: "Gita Swadhyay Patrak",
    subtitle: "Self-Study Circle Registration",
    icon: "📜",
    color: "#6B2C91",
    gradient: "linear-gradient(135deg, #6B2C91, #4a1a6b)",
    shortDesc: "Formation and registration form for the Gita Swadhyay Mandal",
    content: [
      {
        type: "para",
        text: "The Gita Swadhyay Patrak is an important document published by Vishwa Geeta Pratishthanam through which the Gita Swadhyay Mandal is formally formed and registered.",
      },
      {
        type: "para",
        text: "This form is filled with information about the circle coordinator, self-study head and members, and sent to the provincial and central office.",
      },
      {
        type: "para",
        text: "Through this form, a record is maintained of the regular activities, location, time and membership count of the self-study circle.",
      },
      {
        type: "para",
        text: "This form is an important means of bringing organisational strength to the propagation of Gita self-study. For more information, contact the central office.",
      },
    ],
  },
  {
    id: "geeta-saptotsav",
    title: "Gita Saptotsav",
    subtitle: "Seven Sacred Festivals",
    icon: "🪔",
    color: "#D4A017",
    gradient: "linear-gradient(135deg, #D4A017, #a07800)",
    shortDesc:
      "Seven sacred festivals celebrated every year by Vishwa Geeta Pratishthanam",
    content: [
      {
        type: "para",
        text: "Seven sacred festivals related to the Gita are organised every year by Vishwa Geeta Pratishthanam. These festivals are important occasions for Indian culture, spirituality and the propagation of Gita:",
      },
      {
        type: "utsav",
        items: [
          {
            num: "1",
            label: "First Festival",
            title: "New Year Welcome Ceremony",
            date: "Varsha Pratipada (Chaitra Shukla Pratipada)",
            icon: "🌅",
            desc: "On the auspicious occasion of the Hindu New Year, the new year is welcomed and celebrated. Gita recitation, yajna and cultural programmes are organised. A pledge is taken to imbibe the message of Gita in life.",
          },
          {
            num: "2",
            label: "Second Festival",
            title: "Shri Hanuman Jayanti Mahotsav",
            date: "Chaitra Shukla Purnima",
            icon: "🚩",
            desc: "A grand festival is organised on the birthday of Shri Hanuman Ji — the symbol of devotion, strength and service. Sundarkand recitation, Hanuman Chalisa and special recitation of the Bhakti Yoga section of the Gita are held.",
          },
          {
            num: "3",
            label: "Third Festival",
            title: "Adi Shankaracharya Jayanti",
            date: "Vaishakh Shukla Panchami",
            icon: "🕉️",
            desc: "On the birthday of Jagadguru Adi Shankaracharya Ji, special study of his Advaita Vedanta philosophy and Gita commentary is conducted. A scholars assembly and scripture discussion is organised.",
          },
          {
            num: "4",
            label: "Fourth Festival",
            title: "Guru Purnima & Vyas Jayanti",
            date: "Ashadhi Purnima",
            icon: "🙏",
            desc: "On the auspicious occasion of Maharshi Vedvyas Ji's birthday and Guru Purnima, the Guru-disciple tradition is honoured. Guru worship, Gita recitation and honouring of teachers is done.",
          },
          {
            num: "5",
            label: "Fifth Festival",
            title: "Shri Krishna Janmashtami",
            date: "Bhadrapad Krishna Ashtami — Foundation & Dedication Day",
            icon: "🦚",
            desc: "The Janmashtami of Lord Shri Krishna is also the Foundation and Dedication Day of Vishwa Geeta Pratishthanam. Night vigil, bhajan-kirtan, Gita recitation and special abhishek are organised.",
          },
          {
            num: "6",
            label: "Sixth Festival",
            title: "Gita Week & Gita Jayanti",
            date: "Margashirsha Shukla Ekadashi (Mokshada Ekadashi)",
            icon: "📖",
            desc: "The most important festival. On this day at Kurukshetra, Lord Shri Krishna gave the discourse of Gita to Arjuna. Gita Week is celebrated from 3 days before to 3 days after Ekadashi, with lecture series, competitions, uninterrupted recitation and conferences.",
          },
          {
            num: "7",
            label: "Seventh Festival",
            title: "Swadhyay Vasantotsav & Saraswati Jayanti",
            date: "Magh Shukla Panchami (Vasant Panchami)",
            icon: "🌸",
            desc: "On the birthday of Goddess Saraswati — deity of knowledge, wisdom and arts — the Swadhyay Vasantotsav is celebrated. Gita distribution among students, self-study competitions and cultural programmes are organised.",
          },
        ],
      },
    ],
  },
  {
    id: "geeta-jayanti",
    title: "Gita Jayanti Week",
    subtitle: "Seven-Day Grand Festival",
    icon: "🌸",
    color: "#c0392b",
    gradient: "linear-gradient(135deg, #c0392b, #8e1a1a)",
    shortDesc:
      "Gita Jayanti Week celebrated every year on Margashirsha Shukla Mokshada Ekadashi",
    content: [
      {
        type: "para",
        text: "Every year on Margashirsha Shukla Mokshada Ekadashi, Gita Jayanti is celebrated. With the cooperation of various educational institutions, Gita Week is celebrated from 3 days before to 3 days after:",
      },
      {
        type: "utsav",
        items: [
          {
            num: "1",
            label: "Day One",
            title: "Gita Public Awareness March",
            date: "Three days before Gita Jayanti",
            icon: "🚶",
            desc: "Gita Public Awareness March and Gita Family Conference are organised. An awareness march is taken out in towns and villages to spread the message of Gita from home to home.",
          },
          {
            num: "2",
            label: "Day Two",
            title: "School-Level Gita Lecture Series",
            date: "Two days before Gita Jayanti",
            icon: "🏫",
            desc: "Gita lecture series and various competitions are organised at school level. Verse recitation, essay writing, debate and painting competitions are held among students.",
          },
          {
            num: "3",
            label: "Day Three",
            title: "College-Level Gita Lecture Series",
            date: "One day before Gita Jayanti",
            icon: "🎓",
            desc: "Gita lecture series and various competitions are organised at college and university level. Lectures and discussions on Gita philosophy, Karma Yoga and life management are held among youth.",
          },
          {
            num: "4",
            label: "Day Four",
            title: "Collective Uninterrupted Gita Recitation & Yajna",
            date: "Gita Jayanti — Mokshada Ekadashi",
            icon: "🔥",
            desc: "On the main Gita Jayanti day, a grand collective uninterrupted Gita recitation and yajna is organised. Hundreds of Gita devotees gather and recite the complete Gita.",
          },
          {
            num: "5",
            label: "Day Five",
            title: "Devotional Music, Poetry & Gita Singing",
            date: "One day after Gita Jayanti",
            icon: "🎵",
            desc: "A beautiful programme of devotional music, poetry recitation and Gita singing is organised. Gita verses are sung in various ragas. This evening is filled with spiritual joy.",
          },
          {
            num: "6",
            label: "Day Six",
            title: "Gita Cultural Bhajan Evening & Poets Conference",
            date: "Two days after Gita Jayanti",
            icon: "🎤",
            desc: "A grand Gita cultural bhajan evening and poets conference is organised. Famous bhajan singers and poets sing the glory of the Gita through cultural presentations.",
          },
          {
            num: "7",
            label: "Day Seven",
            title: "Gita Conference, Prize Distribution & Closing",
            date: "Three days after Gita Jayanti",
            icon: "🏆",
            desc: "Gita Week concludes with a grand Gita conference and prize distribution ceremony. Winners of the week-long competitions are awarded and outstanding contributors to Gita service are honoured.",
          },
        ],
      },
    ],
  },
  {
    id: "membership",
    title: "Membership Circle",
    subtitle: "Join the Gita Family",
    icon: "🤝",
    color: "#2980b9",
    gradient: "linear-gradient(135deg, #2980b9, #1a5a8a)",
    shortDesc: "Become part of the vast family of Vishwa Geeta Pratishthanam",
    content: [
      {
        type: "para",
        text: "The Membership Circle of Vishwa Geeta Pratishthanam is for all Gita devotees who wish to participate in this sacred mission.",
      },
      {
        type: "para",
        text: "By becoming a member, you can contribute to this great yajna of Gita propagation. Members receive regular newsletters, event notifications and special spiritual material.",
      },
      {
        type: "para",
        text: "Annual and lifetime membership options are available. Through membership, you become part of the vast family of Vishwa Geeta Pratishthanam and get the opportunity to dedicate your life to Gita service.",
      },
    ],
    cta: { text: "Become a Member →", link: "/membership" },
  },
];

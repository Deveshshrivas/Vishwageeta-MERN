/**
 * Static geo data — mirrors backend/database/seeders/create-geo-regions-states.js exactly.
 * Used in navbar and StatePage to avoid API calls for region/state navigation.
 * Slugs are stable URL-safe identifiers used in routes: /state/:regionSlug/:stateSlug
 */
export const GEO_DATA = [
  {
    name: "North",
    slug: "north",
    states: [
      { name: "Delhi", slug: "delhi" },
      { name: "Uttar Pradesh", slug: "uttar-pradesh" },
      { name: "Uttarakhand", slug: "uttarakhand" },
      { name: "Haryana", slug: "haryana" },
      { name: "Punjab", slug: "punjab" },
      { name: "Himachal Pradesh", slug: "himachal-pradesh" },
      { name: "Jammu & Kashmir", slug: "jammu-and-kashmir" },
      { name: "Ladakh", slug: "ladakh" },
    ],
  },
  {
    name: "South",
    slug: "south",
    states: [
      { name: "Andhra Pradesh", slug: "andhra-pradesh" },
      { name: "Telangana", slug: "telangana" },
      { name: "Tamil Nadu", slug: "tamil-nadu" },
      { name: "Karnataka", slug: "karnataka" },
      { name: "Kerala", slug: "kerala" },
    ],
  },
  {
    name: "East",
    slug: "east",
    states: [
      { name: "Bihar", slug: "bihar" },
      { name: "Jharkhand", slug: "jharkhand" },
      { name: "Odisha", slug: "odisha" },
      { name: "West Bengal", slug: "west-bengal" },
    ],
  },
  {
    name: "West",
    slug: "west",
    states: [
      { name: "Gujarat", slug: "gujarat" },
      { name: "Rajasthan", slug: "rajasthan" },
      { name: "Maharashtra", slug: "maharashtra" },
      { name: "Goa", slug: "goa" },
    ],
  },
  {
    name: "Central",
    slug: "central",
    states: [
      { name: "Madhya Pradesh", slug: "madhya-pradesh" },
      { name: "Chhattisgarh", slug: "chhattisgarh" },
    ],
  },
  {
    name: "North-East",
    slug: "north-east",
    states: [
      { name: "Assam", slug: "assam" },
      { name: "Manipur", slug: "manipur" },
      { name: "Meghalaya", slug: "meghalaya" },
      { name: "Mizoram", slug: "mizoram" },
      { name: "Nagaland", slug: "nagaland" },
      { name: "Arunachal Pradesh", slug: "arunachal-pradesh" },
      { name: "Tripura", slug: "tripura" },
      { name: "Sikkim", slug: "sikkim" },
    ],
  },
];

/** Find a region by slug */
export const getRegionBySlug = (slug) => GEO_DATA.find((r) => r.slug === slug);

/** Find a state by slug within a region */
export const getStateBySlug = (regionSlug, stateSlug) =>
  getRegionBySlug(regionSlug)?.states.find((s) => s.slug === stateSlug);

/** Find which region a state belongs to, by state slug */
export const getRegionForState = (stateSlug) =>
  GEO_DATA.find((r) => r.states.some((s) => s.slug === stateSlug));

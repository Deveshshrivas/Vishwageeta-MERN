const { GeoRegion, GeoState } = require("../models");

/** Convert a display name to a URL-safe slug */
const toSlug = (name) =>
  name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const REGION_DATA = [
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

const seedGeoRegionsStates = async () => {
  console.log("Seeding geo_regions and geo_states...");

  for (const regionData of REGION_DATA) {
    const [region] = await GeoRegion.findOrCreate({
      where: { slug: regionData.slug },
      defaults: { name: regionData.name, slug: regionData.slug },
    });

    // Update name in case it changed
    await region.update({ name: regionData.name });

    for (const stateData of regionData.states) {
      const [state] = await GeoState.findOrCreate({
        where: { slug: stateData.slug },
        defaults: {
          name: stateData.name,
          slug: stateData.slug,
          region_id: region.id,
        },
      });
      await state.update({ name: stateData.name, region_id: region.id });
    }

    console.log(
      `  "${region.name}" (${region.slug}) — ${regionData.states.length} states`,
    );
  }

  console.log("geo_regions and geo_states seeded successfully");
};

module.exports = seedGeoRegionsStates;

const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const SEEDERS_DIR = path.join(__dirname, "..", "database", "seeders");

const AVAILABLE_SEEDERS = [
  "create-admin",
  "create-geo-regions-states",
  "seed-all",
];

const seederFile = process.argv[2];

if (!seederFile) {
  console.error("Error: Please specify a seeder file name");
  console.log("\nUsage: npm run seed <seeder-name>");
  console.log("\nAvailable seeders:");
  AVAILABLE_SEEDERS.forEach((s) => console.log(`  - ${s}`));
  process.exit(1);
}

if (!AVAILABLE_SEEDERS.includes(seederFile)) {
  console.error(`Error: Unknown seeder '${seederFile}'`);
  console.log("\nAvailable seeders:");
  AVAILABLE_SEEDERS.forEach((s) => console.log(`  - ${s}`));
  process.exit(1);
}

// seed-all manages its own connection and process.exit
if (seederFile === "seed-all") {
  require(path.join(SEEDERS_DIR, "seed-all.js"));
  return;
}

const { sequelize } = require("../database/models");
const seederFn = require(path.join(SEEDERS_DIR, `${seederFile}.js`));

(async () => {
  try {
    console.log(`Running seeder: ${seederFile}.js\n`);
    await sequelize.authenticate();
    await sequelize.sync();
    await seederFn();
    console.log("\nDone.");
    process.exit(0);
  } catch (error) {
    console.error("Error running seeder:", error.message);
    process.exit(1);
  }
})();

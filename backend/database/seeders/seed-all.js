require("dotenv").config({
  path: require("path").join(__dirname, "../../.env"),
});
const { sequelize } = require("../models");
const seedAdmin = require("./create-admin");
const seedGeoRegionsStates = require("./create-geo-regions-states");

const runAll = async () => {
  try {
    console.log("Connecting to database...");
    await sequelize.authenticate();
    console.log("Database connected");

    console.log("\nSyncing tables...");
    await sequelize.sync();
    console.log("Tables synced\n");

    await seedAdmin();
    await seedGeoRegionsStates();

    console.log("\nDatabase seeded successfully!");
    console.log("\nAdmin credentials:");
    console.log("  Email   : admin@gmail.com");
    console.log("  Password: Admin@123");

    process.exit(0);
  } catch (error) {
    console.error("\nSeeding failed:", error.message);
    process.exit(1);
  }
};

runAll();

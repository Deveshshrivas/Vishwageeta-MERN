const { User } = require("../models");

const seedAdmin = async () => {
  console.log("Seeding admin user...");
  await User.create({
    name: "Admin",
    email: "admin@gmail.com",
    password: "Admin@123",
    role: "admin",
  });
  console.log(
    "Admin user created — email: admin@gmail.com | password: Admin@123",
  );
};

module.exports = seedAdmin;

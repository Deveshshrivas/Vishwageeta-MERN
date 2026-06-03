"use strict";

// Merged: create-site-settings + add-social-links-to-site-settings
// Also removed refundContent/refundUpdated (feature removed)
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("site_settings", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      privacyContent: { type: Sequelize.TEXT("long") },
      privacyUpdated: { type: Sequelize.STRING, defaultValue: "March 2025" },
      termsContent: { type: Sequelize.TEXT("long") },
      termsUpdated: { type: Sequelize.STRING, defaultValue: "March 2025" },
      contactPhone: {
        type: Sequelize.STRING,
        defaultValue: "+91 123-456-7890",
      },
      contactPhone2: { type: Sequelize.STRING },
      contactEmail: {
        type: Sequelize.STRING,
        defaultValue: "info@newvishwageeta.org",
      },
      contactEmail2: { type: Sequelize.STRING },
      contactAddress: { type: Sequelize.TEXT },
      contactHours: {
        type: Sequelize.STRING,
        defaultValue: "Mon - Sat: 9:00 AM - 6:00 PM",
      },
      contactMapUrl: {
        type: Sequelize.STRING,
        defaultValue: "https://maps.google.com",
      },
      social_facebook: { type: Sequelize.STRING, allowNull: true },
      social_twitter: { type: Sequelize.STRING, allowNull: true },
      social_instagram: { type: Sequelize.STRING, allowNull: true },
      social_youtube: { type: Sequelize.STRING, allowNull: true },
      social_linkedin: { type: Sequelize.STRING, allowNull: true },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal(
          "CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP",
        ),
      },
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable("site_settings");
  },
};

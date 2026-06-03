const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const SiteSettings = sequelize.define(
  "SiteSettings",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    // Policy pages
    privacyContent: { type: DataTypes.TEXT("long") },
    privacyUpdated: { type: DataTypes.STRING, defaultValue: "March 2025" },
    termsContent: { type: DataTypes.TEXT("long") },
    termsUpdated: { type: DataTypes.STRING, defaultValue: "March 2025" },
    // Contact info
    contactPhone: { type: DataTypes.STRING, defaultValue: "+91 123-456-7890" },
    contactPhone2: { type: DataTypes.STRING },
    contactEmail: {
      type: DataTypes.STRING,
      defaultValue: "info@newvishwageeta.org",
    },
    contactEmail2: { type: DataTypes.STRING },
    contactAddress: { type: DataTypes.TEXT },
    contactHours: {
      type: DataTypes.STRING,
      defaultValue: "Mon - Sat: 9:00 AM - 6:00 PM",
    },
    contactMapUrl: {
      type: DataTypes.STRING,
      defaultValue: "https://maps.google.com",
    },
    // Social media
    social_facebook: { type: DataTypes.STRING },
    social_twitter: { type: DataTypes.STRING },
    social_instagram: { type: DataTypes.STRING },
    social_youtube: { type: DataTypes.STRING },
    social_linkedin: { type: DataTypes.STRING },
  },
  { tableName: "site_settings", timestamps: true },
);

module.exports = SiteSettings;

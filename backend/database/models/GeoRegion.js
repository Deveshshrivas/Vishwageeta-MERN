const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const GeoRegion = sequelize.define(
  "GeoRegion",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    slug: { type: DataTypes.STRING, allowNull: false, unique: true },
  },
  { tableName: "geo_regions", timestamps: true },
);

module.exports = GeoRegion;

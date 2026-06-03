const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const GeoState = sequelize.define(
  "GeoState",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false },
    slug: { type: DataTypes.STRING, allowNull: false, unique: true },
    region_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: "geo_regions", key: "id" },
    },
  },
  { tableName: "geo_states", timestamps: true },
);

module.exports = GeoState;

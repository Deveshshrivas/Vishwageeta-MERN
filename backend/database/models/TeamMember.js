const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const TeamMember = sequelize.define(
  "TeamMember",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    state_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "geo_states", key: "id" },
    },
    centre: { type: DataTypes.STRING(100), allowNull: false },
    contactPerson: { type: DataTypes.STRING(150), allowNull: false },
    mobile: { type: DataTypes.STRING(20), allowNull: false },
    designation: { type: DataTypes.STRING(100), allowNull: false },
    address: { type: DataTypes.TEXT, allowNull: true },
    sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  { tableName: "team_members", timestamps: true },
);

module.exports = TeamMember;

const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const ExecutiveMember = sequelize.define(
  "ExecutiveMember",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(200), allowNull: false },
    role: { type: DataTypes.STRING(150), allowNull: false },
    category: {
      type: DataTypes.STRING(100),
      defaultValue: "executive_committee",
    },
    phone: { type: DataTypes.STRING(30) },
    location: { type: DataTypes.STRING(150) },
    bio: { type: DataTypes.TEXT },
    image: { type: DataTypes.STRING(500) },
    sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  { tableName: "executive_members", timestamps: true },
);

module.exports = ExecutiveMember;

const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const MembershipPlan = sequelize.define(
  "MembershipPlan",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(100), allowNull: false },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    // NULL for lifetime plans
    duration_value: { type: DataTypes.TINYINT.UNSIGNED, allowNull: true },
    duration_unit: {
      type: DataTypes.ENUM("month", "year", "lifetime"),
      allowNull: false,
    },
    is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
  },
  {
    tableName: "membership_plans",
    timestamps: false,
    createdAt: "createdAt",
  },
);

module.exports = MembershipPlan;

const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const UserAddress = sequelize.define(
  "UserAddress",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    address_line1: { type: DataTypes.STRING(255), allowNull: false },
    address_line2: { type: DataTypes.STRING(255), allowNull: true },
    city: { type: DataTypes.STRING(100), allowNull: true },
    state: { type: DataTypes.STRING(100), allowNull: true },
    pincode: { type: DataTypes.STRING(20), allowNull: true },
    country: { type: DataTypes.STRING(100), allowNull: false, defaultValue: "India" },
    is_billing_default: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "user_addresses",
    timestamps: true,
    createdAt: "createdAt",
    updatedAt: false,
  },
);

module.exports = UserAddress;

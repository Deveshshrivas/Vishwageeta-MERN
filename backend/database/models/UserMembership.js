const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const UserMembership = sequelize.define(
  "UserMembership",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    planId: { type: DataTypes.INTEGER, allowNull: false },
    start_date: { type: DataTypes.DATEONLY, allowNull: false },
    // NULL means lifetime — never expires
    end_date: { type: DataTypes.DATEONLY, allowNull: true },
    status: {
      type: DataTypes.ENUM("pending", "active", "expired", "cancelled"),
      allowNull: false,
      defaultValue: "active",
    },
    payment_ref: { type: DataTypes.STRING(255), allowNull: true },
  },
  {
    tableName: "user_memberships",
    timestamps: false,
    createdAt: "createdAt",
  },
);

/**
 * Instance helper — returns true if this membership grants access right now.
 * Active membership: status = 'active' AND (end_date IS NULL OR end_date >= today)
 */
UserMembership.prototype.isCurrentlyActive = function () {
  if (this.status !== "active") return false;
  if (!this.end_date) return true; // lifetime
  return new Date(this.end_date) >= new Date(new Date().toDateString());
};

module.exports = UserMembership;

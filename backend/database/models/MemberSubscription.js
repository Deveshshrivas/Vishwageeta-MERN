const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const MemberSubscription = sequelize.define(
  "MemberSubscription",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    planId: { type: DataTypes.INTEGER, allowNull: false },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    startDate: { type: DataTypes.DATEONLY, allowNull: true },
    endDate: { type: DataTypes.DATEONLY, allowNull: true },
    status: {
      type: DataTypes.ENUM("pending", "active", "expired", "cancelled"),
      defaultValue: "pending",
    },
    razorpayOrderId: { type: DataTypes.STRING, allowNull: true },
    razorpayPaymentId: { type: DataTypes.STRING, allowNull: true },
    razorpaySignature: { type: DataTypes.STRING, allowNull: true },
    receiptNumber: { type: DataTypes.STRING, allowNull: true },
  },
  { tableName: "member_subscriptions", timestamps: true },
);

module.exports = MemberSubscription;

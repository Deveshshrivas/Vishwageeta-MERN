const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const AkshayNidhiPayment = sequelize.define(
  "AkshayNidhiPayment",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    receiptNumber: { type: DataTypes.STRING, unique: true },
    donorName: { type: DataTypes.STRING, allowNull: false },
    mobile: { type: DataTypes.STRING, allowNull: false },
    panNumber: { type: DataTypes.STRING, allowNull: true },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    merchantOrderId: { type: DataTypes.STRING, allowNull: true },
    transactionId: { type: DataTypes.STRING, allowNull: true },
    paymentStatus: {
      type: DataTypes.ENUM("pending", "completed", "failed"),
      defaultValue: "pending",
    },
  },
  {
    tableName: "akshay_nidhi_payments",
    timestamps: true,
    paranoid: true,
  },
);

module.exports = AkshayNidhiPayment;

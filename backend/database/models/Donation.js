const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const Donation = sequelize.define(
  'Donation',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    receiptNumber: { type: DataTypes.STRING, unique: true },
    donorName: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false },
    mobile: { type: DataTypes.STRING, allowNull: false },
    panNumber: { type: DataTypes.STRING, allowNull: true },
    pincode: { type: DataTypes.STRING, allowNull: false },
    state: { type: DataTypes.STRING, allowNull: false },
    city: { type: DataTypes.STRING, allowNull: false },
    address: { type: DataTypes.TEXT, allowNull: false },
    amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    merchantOrderId: { type: DataTypes.STRING, allowNull: true },
    transactionId: { type: DataTypes.STRING, allowNull: true },
    paymentStatus: {
      type: DataTypes.ENUM('pending', 'completed', 'failed'),
      defaultValue: 'pending',
    },
  },
  {
    tableName: 'donation_payments',
    timestamps: true,
    paranoid: true,
  }
);

module.exports = Donation;

const { DataTypes } = require('sequelize');
const sequelize = require('../../config/database');

const MemberPlan = sequelize.define(
  'MemberPlan',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING(150), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    durationType: {
      type: DataTypes.ENUM('months', 'years', 'lifetime'),
      allowNull: false,
      defaultValue: 'months',
    },
    durationValue: { type: DataTypes.INTEGER, allowNull: true },
    features: { type: DataTypes.JSON, allowNull: true },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
    sortOrder: { type: DataTypes.INTEGER, defaultValue: 0 },
  },
  { tableName: 'member_plans', timestamps: true }
);

module.exports = MemberPlan;

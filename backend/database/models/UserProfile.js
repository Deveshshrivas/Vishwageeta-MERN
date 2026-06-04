const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const UserProfile = sequelize.define(
  "UserProfile",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    phone: { type: DataTypes.STRING(20), allowNull: true },
    date_of_birth: { type: DataTypes.DATEONLY, allowNull: true },
    photo_url: { type: DataTypes.STRING(500), allowNull: true },
    fullName: { type: DataTypes.STRING(200), allowNull: true },
    fatherName: { type: DataTypes.STRING(200), allowNull: true },
    gender: { type: DataTypes.STRING(30), allowNull: true },
    state: { type: DataTypes.STRING(100), allowNull: true },
    district: { type: DataTypes.STRING(100), allowNull: true },
    city: { type: DataTypes.STRING(100), allowNull: true },
    pincode: { type: DataTypes.STRING(12), allowNull: true },
    address: { type: DataTypes.TEXT, allowNull: true },
    whatsapp: { type: DataTypes.STRING(20), allowNull: true },
    email: { type: DataTypes.STRING(150), allowNull: true },
    education: { type: DataTypes.STRING(150), allowNull: true },
    occupation: { type: DataTypes.STRING(150), allowNull: true },
    reference: { type: DataTypes.STRING(200), allowNull: true },
    declarationAccepted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "user_profiles",
    timestamps: true,
    createdAt: "createdAt",
    updatedAt: "updatedAt",
  },
);

module.exports = UserProfile;

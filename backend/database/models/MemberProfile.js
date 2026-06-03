const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const MemberProfile = sequelize.define(
  "MemberProfile",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false, unique: true },
    fullName: { type: DataTypes.STRING(200), allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: false },
    dob: { type: DataTypes.DATEONLY, allowNull: false },
    fatherName: { type: DataTypes.STRING(200), allowNull: false },
    state: { type: DataTypes.STRING(100), allowNull: false },
    city: { type: DataTypes.STRING(100), allowNull: false },
    address: { type: DataTypes.TEXT, allowNull: false },
    occupation: { type: DataTypes.STRING(150), allowNull: true },
    photo: { type: DataTypes.STRING(255), allowNull: true },
    isComplete: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  { tableName: "member_profiles", timestamps: true },
);

module.exports = MemberProfile;

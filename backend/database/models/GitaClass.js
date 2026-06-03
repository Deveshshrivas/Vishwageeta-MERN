const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const GitaClass = sequelize.define(
  "GitaClass",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    category: { type: DataTypes.STRING, allowNull: false },
    mode: {
      type: DataTypes.ENUM("online", "offline", "both"),
      defaultValue: "both",
    },
    medium: { type: DataTypes.STRING, allowNull: true },
    schedule: { type: DataTypes.STRING, allowNull: true },
    description: { type: DataTypes.TEXT, allowNull: true },
    meetLink: { type: DataTypes.STRING, allowNull: true },
    location: { type: DataTypes.STRING, allowNull: true },
    instructor: { type: DataTypes.STRING, allowNull: true },
    image: { type: DataTypes.STRING, allowNull: true },
    isFree: { type: DataTypes.BOOLEAN, defaultValue: true },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  { tableName: "gita_classes", timestamps: true },
);

module.exports = GitaClass;

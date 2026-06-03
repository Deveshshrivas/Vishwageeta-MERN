const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const WorkPlan = sequelize.define(
  "WorkPlan",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    year: { type: DataTypes.STRING(10), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    filePath: { type: DataTypes.STRING, allowNull: true },
    fileName: { type: DataTypes.STRING, allowNull: true },
    fileType: { type: DataTypes.STRING(50), allowNull: true },
    published: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  { tableName: "work_plans", timestamps: true },
);

module.exports = WorkPlan;

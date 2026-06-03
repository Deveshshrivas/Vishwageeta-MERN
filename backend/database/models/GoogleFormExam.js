const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const GoogleFormExam = sequelize.define(
  "GoogleFormExam",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING(255), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    google_form_url: { type: DataTypes.STRING(500), allowNull: false, unique: true },
    status: {
      type: DataTypes.ENUM("draft", "published"),
      defaultValue: "draft",
      allowNull: false,
    },
  },
  {
    tableName: "google_form_exams",
    timestamps: true,
  },
);

module.exports = GoogleFormExam;
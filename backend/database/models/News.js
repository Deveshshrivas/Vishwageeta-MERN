const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const News = sequelize.define(
  "News",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    content: { type: DataTypes.TEXT("long"), allowNull: false },
    excerpt: { type: DataTypes.STRING(500), allowNull: true },
    image: { type: DataTypes.STRING, allowNull: true },
    author: { type: DataTypes.STRING, allowNull: false, defaultValue: "Admin" },
    category: {
      type: DataTypes.STRING(100),
      allowNull: true,
      defaultValue: "General",
    },
    tags: { type: DataTypes.STRING, allowNull: true },
    published: { type: DataTypes.BOOLEAN, defaultValue: false },
  },
  {
    tableName: "news",
    timestamps: true,
  },
);

module.exports = News;

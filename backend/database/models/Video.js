const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const Video = sequelize.define(
  "Video",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    videoUrl: { type: DataTypes.STRING, allowNull: false },
    thumbnail: { type: DataTypes.STRING, allowNull: true },
  },
  { tableName: "videos", timestamps: true },
);

module.exports = Video;

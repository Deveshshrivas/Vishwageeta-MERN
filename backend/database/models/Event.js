const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const Event = sequelize.define(
  "Event",
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false },
    date: { type: DataTypes.DATE, allowNull: false },
    startTime: { type: DataTypes.STRING, allowNull: true },
    endTime: { type: DataTypes.STRING, allowNull: true },
    location: { type: DataTypes.STRING, allowNull: false },
    state_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: "geo_states", key: "id" },
    },
    link: { type: DataTypes.STRING, allowNull: true },
    image: { type: DataTypes.STRING, allowNull: true },
  },
  { tableName: "events", timestamps: true },
);

module.exports = Event;

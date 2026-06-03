const { DataTypes } = require("sequelize");
const sequelize = require("../../config/database");

const HomeContent = sequelize.define(
  "HomeContent",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    section: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    content: {
      type: DataTypes.TEXT("long"),
      allowNull: false,
      get() {
        const raw = this.getDataValue("content");
        return raw ? JSON.parse(raw) : {};
      },
      set(val) {
        this.setDataValue(
          "content",
          typeof val === "string" ? val : JSON.stringify(val),
        );
      },
    },
  },
  {
    tableName: "home_contents",
    timestamps: true,
  },
);

module.exports = HomeContent;

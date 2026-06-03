"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("books", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      slug: { type: Sequelize.STRING(300), allowNull: false, unique: true },
      title: { type: Sequelize.STRING(255), allowNull: false },
      author: { type: Sequelize.STRING(255), allowNull: false },
      category: { type: Sequelize.STRING(100), allowNull: false },
      genre: { type: Sequelize.STRING(100), allowNull: true, defaultValue: "" },
      description: { type: Sequelize.TEXT, allowNull: true },
      coverImage: { type: Sequelize.STRING, allowNull: true },
      pdfPath: { type: Sequelize.STRING, allowNull: true },
      isFree: { type: Sequelize.BOOLEAN, defaultValue: false },
      status: {
        type: Sequelize.ENUM("draft", "published"),
        defaultValue: "draft",
      },
      sortOrder: { type: Sequelize.INTEGER, defaultValue: 0 },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal(
          "CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP",
        ),
      },
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable("books");
  },
};

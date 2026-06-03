"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("news", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      title: { type: Sequelize.STRING, allowNull: false },
      content: { type: Sequelize.TEXT("long"), allowNull: false },
      excerpt: { type: Sequelize.STRING(500), allowNull: true },
      image: { type: Sequelize.STRING, allowNull: true },
      author: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: "Admin",
      },
      category: {
        type: Sequelize.STRING(100),
        allowNull: true,
        defaultValue: "General",
      },
      tags: { type: Sequelize.STRING, allowNull: true },
      published: { type: Sequelize.BOOLEAN, defaultValue: false },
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
    await queryInterface.dropTable("news");
  },
};

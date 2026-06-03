"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("home_contents", {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      section: { type: Sequelize.STRING(50), allowNull: false, unique: true },
      content: { type: Sequelize.TEXT("long"), allowNull: false },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable("home_contents");
  },
};

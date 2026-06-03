"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("executive_members", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      name: { type: Sequelize.STRING(200), allowNull: false },
      role: { type: Sequelize.STRING(150), allowNull: false },
      category: {
        type: Sequelize.STRING(100),
        defaultValue: "executive_committee",
      },
      phone: { type: Sequelize.STRING(30) },
      location: { type: Sequelize.STRING(150) },
      bio: { type: Sequelize.TEXT },
      image: { type: Sequelize.STRING(500) },
      sortOrder: { type: Sequelize.INTEGER, defaultValue: 0 },
      isActive: { type: Sequelize.BOOLEAN, defaultValue: true },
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
    await queryInterface.dropTable("executive_members");
  },
};

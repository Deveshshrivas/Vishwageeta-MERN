"use strict";

// Merged: create-team-members + alter-team-members-add-state-id (state_id included from the start)
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("team_members", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      state_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: "geo_states", key: "id" },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
      },
      centre: { type: Sequelize.STRING(100), allowNull: false },
      contactPerson: { type: Sequelize.STRING(150), allowNull: false },
      mobile: { type: Sequelize.STRING(20), allowNull: false },
      designation: { type: Sequelize.STRING(100), allowNull: false },
      address: { type: Sequelize.TEXT, allowNull: true },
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
    await queryInterface.addIndex("team_members", ["state_id"], {
      name: "team_members_state_id_idx",
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable("team_members");
  },
};

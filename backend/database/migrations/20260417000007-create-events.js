"use strict";

// Merged: create-events + alter-events-add-state-id (state_id included from the start)
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("events", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      title: { type: Sequelize.STRING, allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: false },
      date: { type: Sequelize.DATE, allowNull: false },
      startTime: { type: Sequelize.STRING, allowNull: true },
      endTime: { type: Sequelize.STRING, allowNull: true },
      location: { type: Sequelize.STRING, allowNull: false },
      state_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: "geo_states", key: "id" },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
      },
      link: { type: Sequelize.STRING, allowNull: true },
      image: { type: Sequelize.STRING, allowNull: true },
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
    await queryInterface.addIndex("events", ["state_id"], {
      name: "events_state_id_idx",
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable("events");
  },
};

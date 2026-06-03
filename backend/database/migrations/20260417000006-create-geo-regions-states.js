"use strict";

// Merged: create-geo-regions-states + add-slug-to-geo-tables
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("geo_regions", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      name: { type: Sequelize.STRING, allowNull: false },
      slug: { type: Sequelize.STRING, allowNull: false, defaultValue: "" },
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
    await queryInterface.addIndex("geo_regions", ["slug"], {
      unique: true,
      name: "geo_regions_slug_unique",
    });

    await queryInterface.createTable("geo_states", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      name: { type: Sequelize.STRING, allowNull: false },
      slug: { type: Sequelize.STRING, allowNull: false, defaultValue: "" },
      region_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: "geo_regions", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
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
    await queryInterface.addIndex("geo_states", ["region_id"], {
      name: "geo_states_region_id_idx",
    });
    await queryInterface.addIndex("geo_states", ["slug"], {
      unique: true,
      name: "geo_states_slug_unique",
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable("geo_states");
    await queryInterface.dropTable("geo_regions");
  },
};

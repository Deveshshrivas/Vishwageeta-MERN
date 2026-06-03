"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("user_memberships", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: "users", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      planId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: "membership_plans", key: "id" },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      start_date: { type: Sequelize.DATEONLY, allowNull: false },
      end_date: { type: Sequelize.DATEONLY, allowNull: true }, // NULL = lifetime
      status: {
        type: Sequelize.ENUM("active", "expired", "cancelled"),
        allowNull: false,
        defaultValue: "active",
      },
      payment_ref: { type: Sequelize.STRING(255), allowNull: true },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });

    await queryInterface.addIndex("user_memberships", ["userId"], {
      name: "user_memberships_user_id_idx",
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable("user_memberships");
  },
};

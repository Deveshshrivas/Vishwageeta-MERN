"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("akshay_nidhi_payments", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      receiptNumber: { type: Sequelize.STRING, unique: true, allowNull: true },
      donorName: { type: Sequelize.STRING, allowNull: false },
      mobile: { type: Sequelize.STRING, allowNull: false },
      panNumber: { type: Sequelize.STRING, allowNull: true },
      amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      merchantOrderId: { type: Sequelize.STRING, allowNull: true },
      transactionId: { type: Sequelize.STRING, allowNull: true },
      paymentStatus: {
        type: Sequelize.ENUM("pending", "completed", "failed"),
        defaultValue: "pending",
      },
      deletedAt: { type: Sequelize.DATE, allowNull: true },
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
    await queryInterface.dropTable("akshay_nidhi_payments");
  },
};

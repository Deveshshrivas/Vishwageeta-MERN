"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("user_profiles", "gender", {
      type: Sequelize.STRING(30),
      allowNull: true,
    });
    await queryInterface.addColumn("user_profiles", "whatsapp", {
      type: Sequelize.STRING(20),
      allowNull: true,
    });
    await queryInterface.addColumn("user_profiles", "email", {
      type: Sequelize.STRING(150),
      allowNull: true,
    });
    await queryInterface.addColumn("user_profiles", "district", {
      type: Sequelize.STRING(100),
      allowNull: true,
    });
    await queryInterface.addColumn("user_profiles", "pincode", {
      type: Sequelize.STRING(12),
      allowNull: true,
    });
    await queryInterface.addColumn("user_profiles", "education", {
      type: Sequelize.STRING(150),
      allowNull: true,
    });
    await queryInterface.addColumn("user_profiles", "reference", {
      type: Sequelize.STRING(200),
      allowNull: true,
    });
    await queryInterface.addColumn("user_profiles", "declarationAccepted", {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });
  },

  down: async (queryInterface) => {
    await queryInterface.removeColumn("user_profiles", "declarationAccepted");
    await queryInterface.removeColumn("user_profiles", "reference");
    await queryInterface.removeColumn("user_profiles", "education");
    await queryInterface.removeColumn("user_profiles", "pincode");
    await queryInterface.removeColumn("user_profiles", "district");
    await queryInterface.removeColumn("user_profiles", "email");
    await queryInterface.removeColumn("user_profiles", "whatsapp");
    await queryInterface.removeColumn("user_profiles", "gender");
  },
};

"use strict";

module.exports = {
  up: async (queryInterface) => {
    const sequelize = queryInterface.sequelize;
    const dialect = sequelize.getDialect();

    if (dialect === "mysql" || dialect === "mariadb") {
      await sequelize.query(
        "ALTER TABLE user_memberships MODIFY status ENUM('pending','active','expired','cancelled') NOT NULL DEFAULT 'active';",
      );
      return;
    }

    if (dialect === "postgres") {
      await sequelize.query(
        "ALTER TYPE enum_user_memberships_status ADD VALUE IF NOT EXISTS 'pending';",
      );
    }
  },

  down: async (queryInterface) => {
    const sequelize = queryInterface.sequelize;
    const dialect = sequelize.getDialect();

    if (dialect === "mysql" || dialect === "mariadb") {
      await sequelize.query(
        "ALTER TABLE user_memberships MODIFY status ENUM('active','expired','cancelled') NOT NULL DEFAULT 'active';",
      );
    }
  },
};

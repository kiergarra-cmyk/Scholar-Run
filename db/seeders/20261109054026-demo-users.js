'use strict';

const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface, Sequelize) {
    const passwordHash = await bcrypt.hash('ScholarPass123!', 10);

    await queryInterface.bulkInsert('users', [
      {
        school_id: '2099-0001',
        full_name: 'John Doe',
        role: 'player',
        email: 'johndoe@test.com',
        password_hash: passwordHash,
        created_at: new Date(),
      },
    ], {});
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', { school_id: '2099-0001' }, {});
  },
};
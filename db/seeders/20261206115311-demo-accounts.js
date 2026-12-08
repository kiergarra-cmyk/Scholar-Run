'use strict';

const DEMO_ACCOUNTS = [
  {
    school_id: '2099-0002',
    full_name: 'Demo Host',
    email: 'demo.host@cs313.test',
    role: 'HOST',
    password_hash: null,
    created_at: new Date(),
  },
  {
    school_id: '2099-0003',
    full_name: 'Demo Admin',
    email: 'demo.admin@cs313.test',
    role: 'ADMIN',
    password_hash: null,
    created_at: new Date(),
  },
];

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkUpdate(
      'users',
      { role: 'PLAYER' },
      { school_id: '2099-0001' }
    );
    await queryInterface.bulkInsert('users', DEMO_ACCOUNTS, { ignoreDuplicates: true });
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete(
      'users',
      { school_id: ['2099-0002', '2099-0003'] },
      {}
    );
    await queryInterface.bulkUpdate(
      'users',
      { role: 'player' },
      { school_id: '2099-0001' }
    );
  },
};

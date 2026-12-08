const userRepository = require('../repositories/user.repository');
const { conflict, notFound } = require('../errors/app-error');

async function list() {
  return userRepository.findAll();
}

async function changeRole(id, role, admin) {
  if (Number(id) === admin.user_id) {
    throw conflict('OWN_ROLE_CHANGE', 'Admins cannot change their own role.');
  }

  const user = await userRepository.findById(Number(id));
  if (!user) throw notFound('USER_NOT_FOUND', `No user has the id ${id}.`);

  return userRepository.update(user, { role });
}

module.exports = { list, changeRole };

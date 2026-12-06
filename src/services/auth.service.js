const userRepository = require('../repositories/user.repository');
const passwordHelper = require('../security/password');
const tokenHelper = require('../security/token');
const { badRequest, unauthorized } = require('../errors/app-error');

async function login({ school_id, password }) {
  if (!school_id || !password) {
    throw badRequest('VALIDATION_ERROR', 'school_id and password are required.');
  }

  const normalizedSchoolId = String(school_id).trim();
  const user = await userRepository.findForLogin(normalizedSchoolId);
  const isValid = user ? await passwordHelper.matches(password, user.password_hash) : false;

  if (!isValid) {
    throw unauthorized('Invalid school_id or password.', 'INVALID_CREDENTIALS');
  }

  const token = tokenHelper.issue(user);

  return {
    token,
    user: {
      user_id: user.user_id,
      school_id: user.school_id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
    },
  };
}

module.exports = { login };

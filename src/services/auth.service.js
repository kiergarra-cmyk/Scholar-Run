const userRepository = require('../repositories/user.repository');
const password = require('../security/password');
const tokenHelper = require('../security/token');
const { badRequest, conflict, unauthorized } = require('../errors/app-error');
const { constraintOf } = require('../errors/db-errors');
const constraintMap = require('../errors/constraint-map');

function accountConflict(error) {
  const constraint = constraintOf(error);
  if (constraintMap[constraint]) return constraintMap[constraint];

  const fields = error.fields || {};
  const paths = (error.errors || []).map((item) => item.path);
  if (fields.school_id || paths.includes('school_id')) return constraintMap.users_school_id_key;
  if (fields.email || paths.includes('email')) return constraintMap.users_email_key;
  return null;
}

async function register({ school_id, full_name, email, password: plain }) {
  const password_hash = await password.hash(plain);

  try {
    return await userRepository.create({
      school_id,
      full_name,
      email,
      role: 'PLAYER',
      password_hash,
    });
  } catch (error) {
    const mapped = accountConflict(error);
    if (!mapped) throw error;
    throw conflict(mapped.code, mapped.message);
  }
}

async function login({ school_id, password: plain }) {
  if (typeof school_id !== 'string' || typeof plain !== 'string') {
    throw badRequest('VALIDATION_ERROR', 'school_id and password are required.');
  }

  const normalizedSchoolId = school_id.trim();
  const user = await userRepository.findForLogin(normalizedSchoolId);
  const isValid = await password.matches(plain, user ? user.password_hash : null);

  if (!isValid) {
    throw unauthorized('Invalid school ID or password', 'INVALID_CREDENTIALS');
  }

  const token = tokenHelper.issue(user);
  const payload = tokenHelper.verify(token);

  return {
    token,
    token_type: 'Bearer',
    expires_in: payload.exp - payload.iat,
    user,
  };
}

module.exports = { register, login };

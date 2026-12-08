const tokenHelper = require('../security/token');
const { unauthorized } = require('../errors/app-error');

function requireAuth(req, res, next) {
  const authHeader = req.get('Authorization') || '';
  const [scheme, token] = authHeader.trim().split(/\s+/);

  if (scheme !== 'Bearer' || !token) {
    return next(unauthorized());
  }

  try {
    const payload = tokenHelper.verify(token);
    req.user = {
      user_id: Number(payload.sub),
      role: payload.role,
    };
    return next();
  } catch (err) {
    return next(unauthorized('Invalid or expired token.', 'INVALID_TOKEN'));
  }
}

module.exports = requireAuth;

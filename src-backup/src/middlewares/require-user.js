const { unauthorized, forbidden } = require('../errors/app-error');

function requireUser(...allowedRoles) {
  return (req, res, next) => {
    const user = req.user;

    if (!user) {
      return next(unauthorized());
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
      return next(forbidden());
    }

    return next();
  };
}

module.exports = requireUser;
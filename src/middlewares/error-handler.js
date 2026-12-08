// Last stop for any error thrown in a route. Four arguments = error handler.
function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const isServerFault = status >= 500;
  if (isServerFault) console.error('Request failed:', err.name, err.message, err.parent && err.parent.message);
  res.status(status).json({
    error: {
      code: isServerFault ? 'INTERNAL_ERROR' : err.code || 'BAD_REQUEST',
      message: isServerFault ? 'Something went wrong on the server.' : err.message,
    },
  });
}

module.exports = errorHandler;

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const status = Number.isInteger(err.statusCode)
    ? err.statusCode
    : Number.isInteger(err.status)
      ? err.status
      : 500;
  const safeStatus = status >= 400 && status < 500 ? status : 500;
  const message = safeStatus < 500
    ? err.message || 'Request failed'
    : 'Internal server error';

  if (safeStatus === 500) {
    console.error(err);
  }

  return res.status(safeStatus).json({ error: { message } });
}

module.exports = errorHandler;

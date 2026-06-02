// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const status = err.statusCode || 500;
  const message = status >= 500 ? 'Internal server error' : (err.message || 'Request failed');
  const details = err.details;

  if (process.env.NODE_ENV !== 'production') {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  return res.status(status).json({
    message,
    ...(details ? { details } : {}),
  });
}


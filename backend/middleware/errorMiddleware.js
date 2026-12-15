function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(error, _req, res, _next) {
  if (error.name === 'MulterError') {
    return res.status(error.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ error: error.message });
  }

  if (error.code === 11000) {
    const fields = Object.keys(error.keyPattern || {});
    return res.status(409).json({
      error: `A record with that ${fields.join(', ') || 'unique value'} already exists.`,
    });
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({ error: error.message });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ error: `Invalid ${error.path}.` });
  }

  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600
    ? error.status
    : 500;
  if (status === 500) {
    console.error(error);
  }
  res.status(status).json({ error: status === 500 ? 'Internal server error.' : error.message });
}

module.exports = { errorHandler, notFound };

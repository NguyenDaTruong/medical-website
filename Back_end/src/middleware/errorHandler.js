class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route không tồn tại: ${req.method} ${req.originalUrl}`,
  });
};

const errorHandler = (err, req, res, next) => {
  const status = err.status || 500;
  const payload = {
    success: false,
    message: err.message || 'Lỗi máy chủ',
  };
  if (err.details) payload.details = err.details;

  if (status >= 500) {
    console.error('[error]', err);
  }

  res.status(status).json(payload);
};

module.exports = {
  HttpError,
  notFoundHandler,
  errorHandler,
};

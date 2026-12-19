/* One error format for the whole API (slide: "Don't force the client to guess").
   Every error response looks like:
   { status, error, message, fieldErrors?, path, timestamp } */

const REASONS = {
  400: 'Bad Request',
  404: 'Not Found',
  405: 'Method Not Allowed',
  413: 'Payload Too Large',
  429: 'Too Many Requests',
  500: 'Internal Server Error'
};

class ApiError extends Error {
  constructor(status, message, fieldErrors) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

function sendError(req, res, status, message, fieldErrors) {
  res.status(status).json({
    status,
    error: REASONS[status] || 'Error',
    message,
    ...(fieldErrors && Object.keys(fieldErrors).length ? { fieldErrors } : {}),
    path: req.originalUrl,
    timestamp: new Date().toISOString()
  });
}

/* Use on a route: .all(methodNotAllowed(['GET'])) -> 405 with an Allow header */
function methodNotAllowed(allowed) {
  return (req, res) => {
    res.set('Allow', allowed.join(', '));
    sendError(req, res, 405, `${req.method} is not allowed here. Allowed: ${allowed.join(', ')}.`);
  };
}

module.exports = { ApiError, sendError, methodNotAllowed };

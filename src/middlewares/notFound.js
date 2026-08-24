// -----------------------------------------------------------------------
// notFound middleware.
// Catches any request that did not match a defined route and forwards a
// standardized 404 ApiError to the centralized error handler, instead of
// letting Express fall back to its default plain-text 404 page.
// -----------------------------------------------------------------------

const ApiError = require('../utils/ApiError');

function notFound(req, _res, next) {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

module.exports = notFound;

// -----------------------------------------------------------------------
// Generic validation middleware factory.
// Accepts a Joi schema and returns an Express middleware that validates
// req.body against it. On failure, forwards a 400 ApiError with a list of
// human-readable validation issues. On success, req.body is replaced with
// the validated (and type-coerced) value.
// -----------------------------------------------------------------------

const ApiError = require('../utils/ApiError');

function validate(schema) {
  return (req, _res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false, // collect all validation errors, not just the first
      stripUnknown: true // remove fields that are not part of the schema
    });

    if (error) {
      const details = error.details.map((d) => d.message.replace(/"/g, ''));
      return next(ApiError.badRequest('Validation failed', details));
    }

    req.body = value;
    return next();
  };
}

module.exports = validate;

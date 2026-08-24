// -----------------------------------------------------------------------
// Joi validation schemas for the "Items" resource.
// Keeping schemas separate from routes/controllers keeps validation rules
// easy to find, test, and reuse.
// -----------------------------------------------------------------------

const Joi = require('joi');

// Schema used when creating a new item (POST /api/v1/items)
const createItemSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required().messages({
    'string.empty': 'name is required',
    'string.min': 'name must be at least 2 characters long',
    'any.required': 'name is required'
  }),
  description: Joi.string().trim().max(500).allow('').default(''),
  quantity: Joi.number().integer().min(0).default(0)
});

// Schema used when updating an existing item (PUT /api/v1/items/:id)
// All fields are optional, but at least one must be supplied.
const updateItemSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100),
  description: Joi.string().trim().max(500).allow(''),
  quantity: Joi.number().integer().min(0)
})
  .min(1)
  .messages({
    'object.min': 'At least one field (name, description, quantity) must be provided'
  });

module.exports = {
  createItemSchema,
  updateItemSchema
};

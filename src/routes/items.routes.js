// -----------------------------------------------------------------------
// Items routes.
// Defines the REST endpoints for the "Items" CRUD resource and wires them
// to validation middleware and the items controller.
//
// Swagger/OpenAPI documentation is generated from the JSDoc comments
// below via swagger-jsdoc (see src/docs/swagger.js).
// -----------------------------------------------------------------------

const express = require('express');
const controller = require('../controllers/items.controller');
const validate = require('../middlewares/validate');
const { createItemSchema, updateItemSchema } = require('../validators/items.validator');

const router = express.Router();

/**
 * @openapi
 * components:
 *   schemas:
 *     Item:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: 3fa85f64-5717-4562-b3fc-2c963f66afa6
 *         name:
 *           type: string
 *           example: Wireless Mouse
 *         description:
 *           type: string
 *           example: Ergonomic wireless mouse
 *         quantity:
 *           type: integer
 *           example: 25
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     ItemInput:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         name:
 *           type: string
 *           example: Wireless Mouse
 *         description:
 *           type: string
 *           example: Ergonomic wireless mouse
 *         quantity:
 *           type: integer
 *           example: 25
 */

/**
 * @openapi
 * /api/v1/items:
 *   get:
 *     summary: List all items
 *     tags: [Items]
 *     responses:
 *       200:
 *         description: A list of items
 */
router.get('/', controller.getAllItems);

/**
 * @openapi
 * /api/v1/items/{id}:
 *   get:
 *     summary: Get a single item by id
 *     tags: [Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: The requested item
 *       404:
 *         description: Item not found
 */
router.get('/:id', controller.getItemById);

/**
 * @openapi
 * /api/v1/items:
 *   post:
 *     summary: Create a new item
 *     tags: [Items]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ItemInput'
 *     responses:
 *       201:
 *         description: Item created
 *       400:
 *         description: Validation error
 */
router.post('/', validate(createItemSchema), controller.createItem);

/**
 * @openapi
 * /api/v1/items/{id}:
 *   put:
 *     summary: Update an existing item
 *     tags: [Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ItemInput'
 *     responses:
 *       200:
 *         description: Item updated
 *       400:
 *         description: Validation error
 *       404:
 *         description: Item not found
 */
router.put('/:id', validate(updateItemSchema), controller.updateItem);

/**
 * @openapi
 * /api/v1/items/{id}:
 *   delete:
 *     summary: Delete an item
 *     tags: [Items]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Item deleted
 *       404:
 *         description: Item not found
 */
router.delete('/:id', controller.deleteItem);

module.exports = router;

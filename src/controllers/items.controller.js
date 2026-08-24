// -----------------------------------------------------------------------
// Items controller.
// Thin layer responsible only for translating HTTP requests into service
// calls and shaping HTTP responses. Business logic intentionally lives in
// items.service.js, keeping this file easy to read and unit test.
// -----------------------------------------------------------------------

const itemsService = require('../services/items.service');

// GET /api/v1/items
function getAllItems(req, res) {
  const items = itemsService.getAllItems();
  res.status(200).json({
    success: true,
    count: items.length,
    data: items
  });
}

// GET /api/v1/items/:id
function getItemById(req, res, next) {
  try {
    const item = itemsService.getItemById(req.params.id);
    res.status(200).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
}

// POST /api/v1/items
function createItem(req, res) {
  const item = itemsService.createItem(req.body);
  res.status(201).json({ success: true, data: item });
}

// PUT /api/v1/items/:id
function updateItem(req, res, next) {
  try {
    const item = itemsService.updateItem(req.params.id, req.body);
    res.status(200).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/v1/items/:id
function deleteItem(req, res, next) {
  try {
    itemsService.deleteItem(req.params.id);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem
};

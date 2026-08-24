// -----------------------------------------------------------------------
// Items service.
// Encapsulates all business/data logic for the "Items" resource, separate
// from HTTP concerns (which live in the controller). This project uses a
// simple in-memory array as its data store so the whole demo can run
// with zero external dependencies and zero cost - in a real production
// system this layer would talk to a database (Postgres, MongoDB, etc.).
// -----------------------------------------------------------------------

const { v4: uuidv4 } = require('uuid');
const ApiError = require('../utils/ApiError');

// In-memory "database". Module-level state is fine here because this is
// a single-process demo app; a real service would inject a DB client.
let items = [
  {
    id: uuidv4(),
    name: 'Sample Item',
    description: 'This is a seeded example item created on server startup',
    quantity: 10,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

function getAllItems() {
  return items;
}

function getItemById(id) {
  const item = items.find((i) => i.id === id);
  if (!item) {
    throw ApiError.notFound(`Item with id "${id}" not found`);
  }
  return item;
}

function createItem(data) {
  const now = new Date().toISOString();
  const newItem = {
    id: uuidv4(),
    name: data.name,
    description: data.description || '',
    quantity: data.quantity || 0,
    createdAt: now,
    updatedAt: now
  };
  items.push(newItem);
  return newItem;
}

function updateItem(id, data) {
  const item = getItemById(id); // throws 404 if not found
  Object.assign(item, data, { updatedAt: new Date().toISOString() });
  return item;
}

function deleteItem(id) {
  const index = items.findIndex((i) => i.id === id);
  if (index === -1) {
    throw ApiError.notFound(`Item with id "${id}" not found`);
  }
  const [removed] = items.splice(index, 1);
  return removed;
}

// Exposed for tests so each test file can start from a clean state.
function _resetStore() {
  items = [];
}

module.exports = {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  _resetStore
};

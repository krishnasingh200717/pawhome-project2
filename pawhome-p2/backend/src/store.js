/* Tiny storage layer for adoption requests.
   Project 2 is about the API, not databases, so requests live in memory and are
   also written to a JSON file, so they survive a server restart. */
const fs = require('fs');
const path = require('path');

function createStore(file) {
  let items = [];
  let nextId = 1;

  if (file) {
    try {
      items = JSON.parse(fs.readFileSync(file, 'utf8'));
      nextId = items.reduce((max, r) => Math.max(max, r.id), 0) + 1;
    } catch (_) { /* no file yet, start empty */ }
  }

  function persist() {
    if (!file) return;
    try {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(items, null, 2));
    } catch (err) {
      console.error('Could not write', file, err.message);
    }
  }

  return {
    all: () => items.slice(),
    find: id => items.find(r => r.id === id),
    add(data) {
      const id = nextId++;
      const record = { id, reference: 'PAW-' + String(id).padStart(4, '0'), ...data, status: 'received', createdAt: new Date().toISOString() };
      items.push(record);
      persist();
      return record;
    },
    remove(id) {
      const before = items.length;
      items = items.filter(r => r.id !== id);
      persist();
      return items.length < before;
    }
  };
}

module.exports = { createStore };

const express = require('express');
const pets = require('../data/pets');
const { ApiError, methodNotAllowed } = require('../errors');
const { parseId, validatePetQuery } = require('../validators');

const router = express.Router();

/* GET /api/pets   optional filters: type, gender, size, city, q, sort */
router
  .route('/')
  .get((req, res) => {
    const { errors, value } = validatePetQuery(req.query);
    if (Object.keys(errors).length) throw new ApiError(400, 'Invalid query parameters.', errors);

    const q = (value.q || '').toLowerCase();
    const list = pets
      .filter(p =>
        (!q || [p.name, p.breed, p.city, p.type].join(' ').toLowerCase().includes(q)) &&
        (!value.type || p.type === value.type) &&
        (!value.gender || p.gender === value.gender) &&
        (!value.size || p.size === value.size) &&
        (!value.city || p.city.toLowerCase() === value.city.toLowerCase()))
      .sort((a, b) => (value.sort === 'name' ? a.name.localeCompare(b.name) : b.id - a.id));

    res.json({ count: list.length, data: list });
  })
  .all(methodNotAllowed(['GET']));

/* GET /api/pets/:id */
router
  .route('/:id')
  .get((req, res) => {
    const id = parseId(req.params.id);
    if (id === null) throw new ApiError(400, 'Pet id must be a positive whole number.', { id: 'Invalid id.' });
    const pet = pets.find(p => p.id === id);
    if (!pet) throw new ApiError(404, `No pet found with id ${id}.`);
    res.json({ data: pet });
  })
  .all(methodNotAllowed(['GET']));

module.exports = router;

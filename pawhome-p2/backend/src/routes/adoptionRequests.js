const express = require('express');
const pets = require('../data/pets');
const { ApiError, methodNotAllowed } = require('../errors');
const { parseId, validateAdoptionRequest } = require('../validators');
const { rateLimit } = require('../rateLimit');

module.exports = function adoptionRoutes({ store, rateLimitMax }) {
  const router = express.Router();
  const findPet = id => pets.find(p => p.id === id);

  const idFrom = req => {
    const id = parseId(req.params.id);
    if (id === null) throw new ApiError(400, 'Request id must be a positive whole number.', { id: 'Invalid id.' });
    return id;
  };

  router
    .route('/')
    /* GET /api/adoption-requests    optional filter: ?petId=1 */
    .get((req, res) => {
      let list = store.all();
      if (req.query.petId !== undefined) {
        const petId = parseId(req.query.petId);
        if (petId === null) throw new ApiError(400, 'Invalid query parameters.', { petId: 'Must be a positive whole number.' });
        list = list.filter(r => r.petId === petId);
      }
      res.json({ count: list.length, data: list });
    })
    /* POST /api/adoption-requests   body: { petId, name, phone, address, home, had, reason } */
    .post(rateLimit({ max: rateLimitMax }), (req, res) => {
      const { errors, value } = validateAdoptionRequest(req.body, findPet);
      if (Object.keys(errors).length) throw new ApiError(400, 'Validation failed. Fix the highlighted fields.', errors);

      const { pet, ...fields } = value;
      /* the fee comes from the server's own data, never from the client */
      const record = store.add({ petId: pet.id, petName: pet.name, fee: pet.fee, ...fields });
      res
        .status(201)
        .location(`/api/adoption-requests/${record.id}`)
        .json({ message: `Adoption request for ${pet.name} received.`, data: record });
    })
    .all(methodNotAllowed(['GET', 'POST']));

  router
    .route('/:id')
    /* GET /api/adoption-requests/:id */
    .get((req, res) => {
      const id = idFrom(req);
      const record = store.find(id);
      if (!record) throw new ApiError(404, `No adoption request found with id ${id}.`);
      res.json({ data: record });
    })
    /* DELETE /api/adoption-requests/:id   204 No Content */
    .delete((req, res) => {
      const id = idFrom(req);
      if (!store.remove(id)) throw new ApiError(404, `No adoption request found with id ${id}.`);
      res.status(204).end();
    })
    .all(methodNotAllowed(['GET', 'DELETE']));

  return router;
};

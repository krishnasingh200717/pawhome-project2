/* PawHome API, DecodeLabs Full Stack Project 2: Backend API Development
   Run:  npm install  then  npm start   ->  http://localhost:3000 */
const path = require('path');
const express = require('express');
const { ApiError, sendError } = require('./src/errors');
const { createStore } = require('./src/store');
const petsRouter = require('./src/routes/pets');
const adoptionRoutes = require('./src/routes/adoptionRequests');

function createApp(options = {}) {
  const {
    dataFile = path.join(__dirname, 'data', 'requests.json'),
    rateLimitMax = 20,          /* max POST requests per minute per client */
    serveFrontend = true,
    logRequests = true
  } = options;

  const app = express();
  const store = createStore(dataFile);
  app.disable('x-powered-by');

  /* CORS: lets the frontend (Live Server on :5500, or opened as a file) call this API */
  app.use((req, res, next) => {
    res.set({
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    if (req.method === 'OPTIONS') return res.status(204).end();
    next();
  });

  /* small request log: METHOD /url -> status (time) */
  if (logRequests) {
    app.use((req, res, next) => {
      const start = Date.now();
      res.on('finish', () => console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start} ms)`));
      next();
    });
  }

  app.use(express.json({ limit: '10kb' }));

  /* ---------- API ---------- */
  app.get('/api', (req, res) => {
    res.json({
      name: 'PawHome API',
      version: '1.0.0',
      endpoints: [
        'GET    /api/health',
        'GET    /api/pets?type=&gender=&size=&city=&q=&sort=',
        'GET    /api/pets/:id',
        'GET    /api/adoption-requests?petId=',
        'POST   /api/adoption-requests',
        'GET    /api/adoption-requests/:id',
        'DELETE /api/adoption-requests/:id'
      ]
    });
  });
  app.get('/api/health', (req, res) => res.json({ status: 'ok', uptimeSeconds: Math.round(process.uptime()), time: new Date().toISOString() }));
  app.use('/api/pets', petsRouter);
  app.use('/api/adoption-requests', adoptionRoutes({ store, rateLimitMax }));

  /* anything else under /api is a 404 in JSON */
  app.use('/api', (req, res) => sendError(req, res, 404, `Route ${req.method} ${req.originalUrl} does not exist.`));

  /* ---------- frontend (optional): http://localhost:3000 opens the website ---------- */
  if (serveFrontend) app.use(express.static(path.join(__dirname, '..', 'frontend')));
  app.use((req, res) => sendError(req, res, 404, `Route ${req.method} ${req.originalUrl} does not exist.`));

  /* ---------- error handler: every thrown error ends up here ---------- */
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof ApiError) return sendError(req, res, err.status, err.message, err.fieldErrors);
    if (err.type === 'entity.parse.failed') return sendError(req, res, 400, 'Malformed JSON body. Check commas and quotes.');
    if (err.type === 'entity.too.large') return sendError(req, res, 413, 'Request body is too large (max 10 KB).');
    console.error(err);
    sendError(req, res, 500, 'Something went wrong on the server. Please try again.');
  });

  return app;
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  createApp().listen(port, () => {
    console.log(`PawHome API running at http://localhost:${port}`);
    console.log(`Website:    http://localhost:${port}/`);
    console.log(`API index:  http://localhost:${port}/api`);
  });
}

module.exports = { createApp };

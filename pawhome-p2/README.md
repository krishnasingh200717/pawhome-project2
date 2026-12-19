# PawHome: Project 2, Backend API Development

DecodeLabs Full Stack Development, Batch 2026.

A REST API for the PawHome pet adoption site, built with **Node.js and Express**. The Project 1 frontend (plain HTML, CSS and JavaScript) now loads pets from this API and sends the adoption form to it.

![Architecture](docs/architecture.svg)

## What this project covers (Project 2 requirements)

| Requirement | Where |
|---|---|
| Create API endpoints (GET / POST) | `GET /api/pets`, `GET /api/pets/:id`, `POST /api/adoption-requests` (plus GET and DELETE for requests) |
| Handle user input and responses | JSON body parsing, query filters, JSON responses with the right status codes |
| Validate basic data | `backend/src/validators.js`: format checks first, then logic checks (does the pet exist?) |
| RESTful naming | resources are nouns (`/pets`, `/adoption-requests`), methods are verbs |
| Semantic status codes | 200, 201, 204, 400, 404, 405, 413, 429, 500 |
| One error format | every error is `{ status, error, message, fieldErrors?, path, timestamp }` |
| Documentation | this README and `backend/requests.http` (executable examples) |

## How to run (VS Code)

1. Install **Node.js LTS** from nodejs.org (check with `node -v`).
2. Open this folder (`pawhome-p2`) in VS Code.
3. Open the terminal (`Ctrl + ~`) and run:
   ```
   cd backend
   npm install
   npm start
   ```
4. Open **http://localhost:3000** in the browser. The server also serves the website, so the frontend and API run together.
5. The footer of the site shows "Live data from the PawHome API" when the connection works.

Other ways: `npm run dev` restarts on every change, `npm test` runs the 17 automated tests.
If you open `frontend/index.html` with Live Server instead, it still calls the API on port 3000. If the API is off, the site shows sample data and says so in the footer.

## Test the API in VS Code

Install the extension **REST Client** (humao.rest-client), open `backend/requests.http` and click **Send Request** above each request. It has 18 ready requests covering every status code. Take a screenshot of each response for your submission.

## Endpoints

Base URL: `http://localhost:3000`

| Method | Path | What it does | Success | Errors |
|---|---|---|---|---|
| GET | `/api` | list of endpoints | 200 | |
| GET | `/api/health` | server status | 200 | |
| GET | `/api/pets` | list pets, optional filters | 200 | 400 bad filter |
| GET | `/api/pets/:id` | one pet | 200 | 400 bad id, 404 not found |
| GET | `/api/adoption-requests` | list requests, optional `?petId=` | 200 | 400 bad petId |
| POST | `/api/adoption-requests` | send an adoption request | 201 | 400 validation, 413 too large, 429 too many |
| GET | `/api/adoption-requests/:id` | one request | 200 | 400, 404 |
| DELETE | `/api/adoption-requests/:id` | cancel a request | 204 | 400, 404 |

Any other method on these paths gives **405** with an `Allow` header. Unknown routes give **404** in JSON.

### Filters for GET /api/pets

| Parameter | Values |
|---|---|
| `type` | Dog, Cat, Bird, Rabbit |
| `gender` | Male, Female |
| `size` | Small, Medium, Large |
| `city` | any city name (not case sensitive) |
| `q` | search text in name, breed, city or type |
| `sort` | `new` (default) or `name` |

Example: `GET /api/pets?type=Dog&city=Pune&sort=name`

## Request and response examples

### GET /api/pets/1 → 200

```json
{
  "data": {
    "id": 1, "name": "Bruno", "type": "Dog", "breed": "Golden Retriever",
    "age": "2 years", "gender": "Male", "size": "Large", "city": "Mumbai",
    "vacc": true, "fee": 500, "nature": "Playful and loyal",
    "about": "Bruno loves fetch and long walks. He is good with kids and other dogs.",
    "shelter": "Happy Tails Shelter"
  }
}
```

### POST /api/adoption-requests → 201 Created

Request body:

```json
{
  "petId": 1,
  "name": "Krishna",
  "phone": "9876543210",
  "address": "Andheri West, Mumbai",
  "home": "Flat",
  "had": "Yes",
  "reason": "I love dogs and I have time for one."
}
```

Response (header `Location: /api/adoption-requests/1`):

```json
{
  "message": "Adoption request for Bruno received.",
  "data": {
    "id": 1, "reference": "PAW-0001", "petId": 1, "petName": "Bruno", "fee": 500,
    "name": "Krishna", "phone": "9876543210", "address": "Andheri West, Mumbai",
    "home": "Flat", "had": "Yes", "reason": "I love dogs and I have time for one.",
    "status": "received", "createdAt": "2026-12-19T06:19:19.285Z"
  }
}
```

The `fee` and `status` are set by the server. Values sent by the client for them are ignored.

### POST with bad data → 400 Bad Request

```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed. Fix the highlighted fields.",
  "fieldErrors": {
    "name": "Name must be at least 2 characters.",
    "address": "Address must be at least 8 characters.",
    "reason": "Reason must be at least 10 characters.",
    "phone": "Enter a valid 10 digit mobile number."
  },
  "path": "/api/adoption-requests",
  "timestamp": "2026-12-19T06:19:19.293Z"
}
```

### GET /api/pets/999 → 404 Not Found

```json
{
  "status": 404,
  "error": "Not Found",
  "message": "No pet found with id 999.",
  "path": "/api/pets/999",
  "timestamp": "2026-12-19T06:19:19.299Z"
}
```

## Validation rules (POST /api/adoption-requests)

| Field | Rule |
|---|---|
| `petId` | required, whole number, and the pet must exist (logic check) |
| `name` | required text, 2 to 60 characters |
| `phone` | required, 10 digit Indian mobile number starting with 6, 7, 8 or 9 |
| `address` | required text, 8 to 200 characters |
| `home` | optional, one of Flat, House with yard, Rented home (default Flat) |
| `had` | optional, one of Yes, No (default No) |
| `reason` | required text, 10 to 500 characters |

Wrong types (a number or list instead of text), broken JSON and bodies over 10 KB are rejected without crashing the server.

## Status codes used

| Code | When |
|---|---|
| 200 OK | successful GET |
| 201 Created | adoption request created |
| 204 No Content | adoption request deleted |
| 400 Bad Request | invalid input or broken JSON |
| 404 Not Found | unknown pet, request or route |
| 405 Method Not Allowed | wrong method for a path |
| 413 Payload Too Large | body over 10 KB |
| 429 Too Many Requests | more than 20 POSTs per minute from one client |
| 500 Internal Server Error | unexpected server problem (logged, generic message to the client) |

401 and 403 are not used because this project has no login. That comes later.

## Project structure

```
pawhome-p2/
  backend/
    server.js                     app setup, CORS, JSON parsing, error handler
    requests.http                 18 test requests for the REST Client extension
    src/
      routes/pets.js              GET /api/pets, GET /api/pets/:id
      routes/adoptionRequests.js  GET, POST, DELETE for adoption requests
      validators.js               input validation (the gatekeeper)
      errors.js                   one JSON error format, 405 helper
      rateLimit.js                429 protection for POST
      store.js                    memory + JSON file storage
      data/pets.js                the 12 sample pets
    test/api.test.js              17 automated tests (npm test)
  frontend/                       PawHome website from Project 1, now calling the API
  docs/architecture.svg           request flow diagram
```

## What the frontend does with the API

- On start it calls `GET /api/pets`. If the server is not reachable (3 second timeout) it shows the built-in sample data and the footer says "API offline".
- The adoption form is checked in the browser first, then sent with `POST /api/adoption-requests`. If the server answers 400, the messages from `fieldErrors` appear under the right fields. If the server is offline, the request is saved on the device and the user is told.

## Notes

- Storage is memory plus `backend/data/requests.json`, because the slides say to master the API before databases. A database comes in a later project.
- Stack: Node.js 18 or newer, Express 5. No other runtime dependencies.

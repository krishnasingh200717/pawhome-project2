/* The Gatekeeper rule: never trust the client.
   Layer 1, syntactic validation: is the format correct? (type, length, pattern)
   Layer 2, semantic validation: is the logic valid? (does the pet exist?)
   Each validator returns { errors, value }. Empty `errors` means the input is valid. */

const TYPES = ['Dog', 'Cat', 'Bird', 'Rabbit'];
const GENDERS = ['Male', 'Female'];
const SIZES = ['Small', 'Medium', 'Large'];
const SORTS = ['new', 'name'];
const HOME_TYPES = ['Flat', 'House with yard', 'Rented home'];
const YES_NO = ['Yes', 'No'];
const PHONE = /^[6-9]\d{9}$/;

const isText = v => typeof v === 'string';

/* "12" -> 12. Anything else (abc, -1, 0, 1.5, 007) -> null */
function parseId(raw) {
  return typeof raw === 'string' && /^[1-9]\d{0,8}$/.test(raw) ? Number(raw) : null;
}

/* ---------- GET /api/pets?type=&gender=&size=&city=&q=&sort= ---------- */
function validatePetQuery(query) {
  const errors = {};
  const value = {};
  const oneOf = (key, list) => {
    if (query[key] === undefined || query[key] === '') return;
    if (!isText(query[key]) || !list.includes(query[key])) errors[key] = `Must be one of: ${list.join(', ')}.`;
    else value[key] = query[key];
  };
  oneOf('type', TYPES);
  oneOf('gender', GENDERS);
  oneOf('size', SIZES);
  oneOf('sort', SORTS);

  for (const [key, max] of [['city', 40], ['q', 50]]) {
    if (query[key] === undefined || query[key] === '') continue;
    if (!isText(query[key])) errors[key] = 'Send this parameter only once.';
    else if (query[key].trim().length > max) errors[key] = `Must be at most ${max} characters.`;
    else value[key] = query[key].trim();
  }
  return { errors, value };
}

/* ---------- POST /api/adoption-requests ---------- */
function validateAdoptionRequest(body, findPet) {
  const errors = {};
  const input = body && typeof body === 'object' && !Array.isArray(body) ? body : null;
  if (!input) return { errors: { body: 'Send a JSON object.' }, value: null };

  const text = (key, label, min, max) => {
    const raw = input[key];
    if (raw === undefined || raw === null || raw === '') { errors[key] = `${label} is required.`; return ''; }
    if (!isText(raw)) { errors[key] = `${label} must be text.`; return ''; }
    const v = raw.trim();
    if (v.length < min) errors[key] = `${label} must be at least ${min} characters.`;
    else if (v.length > max) errors[key] = `${label} must be at most ${max} characters.`;
    return v;
  };

  const name = text('name', 'Name', 2, 60);
  const address = text('address', 'Address', 8, 200);
  const reason = text('reason', 'Reason', 10, 500);

  let phone = '';
  if (input.phone === undefined || input.phone === null || input.phone === '') errors.phone = 'Phone is required.';
  else if (!isText(input.phone) || !PHONE.test(input.phone.trim())) errors.phone = 'Enter a valid 10 digit mobile number.';
  else phone = input.phone.trim();

  const choice = (key, label, list, fallback) => {
    if (input[key] === undefined || input[key] === '') return fallback;
    if (!isText(input[key]) || !list.includes(input[key])) { errors[key] = `${label} must be one of: ${list.join(', ')}.`; return fallback; }
    return input[key];
  };
  const home = choice('home', 'Home type', HOME_TYPES, 'Flat');
  const had = choice('had', 'Had a pet before', YES_NO, 'No');

  /* layer 2: the pet must really exist */
  let pet = null;
  if (input.petId === undefined || input.petId === null || input.petId === '') errors.petId = 'petId is required.';
  else {
    const id = Number.isInteger(input.petId) ? input.petId : parseId(String(input.petId));
    if (!id || id < 1) errors.petId = 'petId must be a positive whole number.';
    else {
      pet = findPet(id);
      if (!pet) errors.petId = `No pet with id ${id}.`;
    }
  }

  return { errors, value: { pet, name, phone, address, home, had, reason } };
}

module.exports = { TYPES, GENDERS, SIZES, SORTS, parseId, validatePetQuery, validateAdoptionRequest };

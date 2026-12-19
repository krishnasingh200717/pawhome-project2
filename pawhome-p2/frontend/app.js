/* =========================================================
   PawHome, Project 2: Frontend connected to the Backend API
   Plain HTML + CSS + vanilla JavaScript.
   Pets are loaded with GET /api/pets and adoption requests are sent
   with POST /api/adoption-requests. If the API is not running, the
   site falls back to the sample data below, so it never breaks.
   ========================================================= */
(() => {
'use strict';

/* ---------- Data ---------- */
/* Sample data, used only when the API is offline. */
/* img = photo link or path (e.g. 'images/bruno.jpg'). Leave '' to show only the emoji. */
/* fee = adoption fee in rupees (shelter care cost). 0 means free adoption. */
let pets = [
  {id:1,name:'Bruno',img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQNq0KV-_JxhxwRW5q7mIAC8JY4fjKiGcmauhW79TdadQ&s=10',type:'Dog',emoji:'🐶',breed:'Golden Retriever',age:'2 years',gender:'Male',size:'Large',city:'Mumbai',vacc:true,fee:500,nature:'Playful and loyal',about:'Bruno loves fetch and long walks. He is good with kids and other dogs.',shelter:'Happy Tails Shelter'},
  {id:2,name:'Luna',img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQi-69EeWUlT0PzxoFYkpaQiNieJOXpFyfgEQxJVcnuv8s_bnRutMAWCnWF&s=10',type:'Dog',emoji:'🐕',breed:'Labrador Mix',age:'6 years',gender:'Male',size:'Medium',city:'Pune',vacc:true,fee:300,nature:'Calm and cuddly',about:'Luna enjoys quiet afternoons and slow walks. Calm, gentle and great with kids.',shelter:'Whiskers Home'},
  {id:3,name:'Coco',img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSYfjqRpiCdn8VuR_7B-TnhhkaVSKt0pLFip8hw4vI5zu7joMzQBuob-Y9I&s=10',type:'Dog',emoji:'🐕',breed:'Beagle Mix',age:'3 years',gender:'Female',size:'Medium',city:'Mumbai',vacc:true,fee:400,nature:'Friendly and alert',about:'Coco was rescued from the street. She is smart and learns tricks quickly.',shelter:'Happy Tails Shelter'},
  {id:4,name:'Mittens',img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6PBsojZw0t5DzkR-rLG5Y5TI4PYS_fXKOtN6lOL56cIIdTdwvj2tuewem&s=10',type:'Cat',emoji:'🐈',breed:'Indian Shorthair',age:'6 months',gender:'Female',size:'Small',city:'Thane',vacc:false,fee:0,nature:'Curious kitten',about:'Mittens is full of energy and loves chasing anything that moves.',shelter:'Paws Care Trust'},
  {id:5,name:'Rocky',img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRDGh1bQTKFg_v2wqZqui9VU_-0aTsZYIoM4ZJjfUCZSQ&s=10',type:'Dog',emoji:'🦮',breed:'German Shepherd',age:'4 years',gender:'Male',size:'Large',city:'Pune',vacc:true,fee:600,nature:'Protective and trained',about:'Rocky knows basic commands and needs an owner with a big yard.',shelter:'Whiskers Home'},
  {id:6,name:'Snowy',img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT_lMFNhMOJ_d3llvE6m_2q5k-eExevfrDJNVKLp6a0tIGoSccJmFF-0U6X&s=10',type:'Rabbit',emoji:'🐰',breed:'Mini Lop',age:'1 year',gender:'Female',size:'Small',city:'Mumbai',vacc:true,fee:150,nature:'Gentle and shy',about:'Snowy likes carrots and soft corners. Best for a calm home.',shelter:'Paws Care Trust'},
  {id:7,name:'Kiwi',img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR3rWtTWFkSh-d329l9t8Rp0e2tKBtk2NAgCLcYMAPYNTjRiZowm-H-x3Y&s=10',type:'Bird',emoji:'🦜',breed:'Green Parrot',age:'2 years',gender:'Male',size:'Small',city:'Thane',vacc:false,fee:250,nature:'Talkative',about:'Kiwi can say a few words and loves company in the evening.',shelter:'Paws Care Trust'},
  {id:8,name:'Simba',img:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTMLllwyvrkL8VznRJD6QSaZ_S2m9fLfUfKfDHcUdepnWxRuztboDEZvwEn&s=10',type:'Cat',emoji:'😺',breed:'Orange Tabby',age:'2 years',gender:'Male',size:'Medium',city:'Mumbai',vacc:true,fee:350,nature:'Lazy and lovable',about:'Simba sleeps most of the day and wakes up for dinner and cuddles.',shelter:'Happy Tails Shelter'},
  {id:9,name:'Max',img:'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=600&q=80',type:'Dog',emoji:'🐕',breed:'Indian Pariah',age:'1 year',gender:'Male',size:'Medium',city:'Pune',vacc:true,fee:200,nature:'Energetic and friendly',about:'Max is a smart desi pup who loves running and learns new tricks fast.',shelter:'Whiskers Home'},
  {id:10,name:'Misty',img:'https://images.unsplash.com/photo-1574158622682-e40e69881006?auto=format&fit=crop&w=600&q=80',type:'Cat',emoji:'🐱',breed:'Persian',age:'3 years',gender:'Female',size:'Small',city:'Mumbai',vacc:true,fee:450,nature:'Calm and fluffy',about:'Misty enjoys soft blankets and gentle brushing. Best for a quiet home.',shelter:'Happy Tails Shelter'},
  {id:11,name:'Sunny',img:'https://images.unsplash.com/photo-1612024782955-49fae79e42bb?auto=format&fit=crop&w=600&q=80',type:'Bird',emoji:'🐦',breed:'Cockatiel',age:'1 year',gender:'Female',size:'Small',city:'Pune',vacc:false,fee:300,nature:'Cheerful singer',about:'Sunny whistles little tunes and loves sitting on a shoulder.',shelter:'Whiskers Home'},
  {id:12,name:'Cotton',img:'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=600&q=80',type:'Rabbit',emoji:'🐇',breed:'Holland Lop',age:'8 months',gender:'Male',size:'Small',city:'Thane',vacc:true,fee:180,nature:'Playful and curious',about:'Cotton hops around all evening and loves fresh greens.',shelter:'Paws Care Trust'}
];
const types = [['Dog','🐶'],['Cat','🐱'],['Bird','🦜'],['Rabbit','🐰']];

/* ---------- API client ---------- */
/* Served by the backend (http://localhost:3000) -> same origin. Anywhere else (Live Server, file, GitHub Pages) -> call localhost:3000. */
const API = location.port === '3000' ? '' : 'http://localhost:3000';
let apiOnline = false;

/* Returns { ok, status, body }. Throws only when the server cannot be reached (offline or timeout). */
async function api(path, { method = 'GET', json, timeout = 3000 } = {}){
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try{
    const res = await fetch(API + path, {
      method,
      signal: ctrl.signal,
      headers: json ? {'Content-Type': 'application/json'} : undefined,
      body: json ? JSON.stringify(json) : undefined
    });
    let body = null;
    try{ body = await res.json(); }catch(_){ /* 204 or empty body */ }
    return { ok: res.ok, status: res.status, body };
  } finally { clearTimeout(timer); }
}

async function loadPets(){
  try{
    const r = await api('/api/pets');
    if(r.ok && Array.isArray(r.body && r.body.data) && r.body.data.length){ pets = r.body.data; apiOnline = true; }
  }catch(_){ apiOnline = false; }
  const el = document.getElementById('apiStatus');
  el.textContent = apiOnline ? 'Live data from the PawHome API' : 'API offline, showing sample data';
  el.classList.toggle('is-online', apiOnline);
}

/* ---------- State ---------- */
const store = {
  get(key, fallback){ try{ const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }catch(_){ return fallback; } },
  set(key, value){ try{ localStorage.setItem(key, JSON.stringify(value)); }catch(_){ /* storage blocked: app still works */ } }
};
let favs = store.get('pawhome:favs', []);
let requests = store.get('pawhome:requests', []);
const filters = {q:'', type:'All', gender:'Any', size:'Any', city:'Any', sort:'new'};
const app = document.getElementById('app');

/* ---------- Helpers ---------- */
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const feeText = p => p.fee > 0 ? `₹${p.fee}` : 'Free';
/* the emoji is always rendered; the photo sits on top. If the photo link fails, it is removed (see error listener). */
const photo = (p, eager) => p.img
  ? `<img src="${esc(p.img)}" alt="${esc(p.name)}, ${esc(p.breed)}" width="600" height="450" referrerpolicy="no-referrer" decoding="async" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} data-fallback>`
  : '';
const options = (list, current) => list.map(v => {
  const [val, label] = Array.isArray(v) ? v : [v, v];
  return `<option value="${esc(val)}" ${val === current ? 'selected' : ''}>${esc(label)}</option>`;
}).join('');

let toastTimer;
function toast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}
function updateFavCount(){ document.getElementById('favCount').textContent = favs.length; }
function saveFavs(){ store.set('pawhome:favs', favs); updateFavCount(); }

/* ---------- Components ---------- */
function card(p){
  const saved = favs.includes(p.id);
  return `<article class="card">
    <div class="card__media">
      <span class="chip">${esc(p.type)}</span>
      <a class="card__pic" href="#/pet/${p.id}" tabindex="-1" aria-hidden="true"><span class="card__emoji">${p.emoji}</span>${photo(p)}</a>
      <button type="button" class="heart ${saved ? 'on' : ''}" data-fav="${p.id}" aria-pressed="${saved}" aria-label="Save ${esc(p.name)} to favourites">♥</button>
    </div>
    <div class="card__body">
      <h3><a href="#/pet/${p.id}">${esc(p.name)}</a></h3>
      <p>${esc(p.breed)}, ${esc(p.age)}, ${esc(p.gender)}</p>
      <p>${esc(p.city)}</p>
      <p class="fee">Adoption fee: ${feeText(p)}</p>
    </div>
  </article>`;
}

/* ---------- Views ---------- */
function homeView(){
  const cityCount = new Set(pets.map(p => p.city)).size;
  const vaccCount = pets.filter(p => p.vacc).length;
  return `<div class="wrap">
    <section class="hero" aria-labelledby="heroTitle">
      <div>
        <h1 id="heroTitle">Find your new <span class="accent">best friend</span></h1>
        <p class="lead">Every pet here is waiting for a home. Search by breed or city, meet them online and send an adoption request in two minutes.</p>
        <form class="search" id="heroSearch" role="search">
          <label class="sr-only" for="heroQ">Search pets by breed or city</label>
          <input id="heroQ" name="q" type="search" placeholder="Try Labrador or Pune">
          <button class="btn" type="submit">Search</button>
        </form>
        <ul class="stats" aria-label="PawHome at a glance">
          <li class="stat"><b>${pets.length}</b><span>Pets waiting</span></li>
          <li class="stat"><b>${cityCount}</b><span>Cities</span></li>
          <li class="stat"><b>${vaccCount}</b><span>Vaccinated</span></li>
        </ul>
      </div>
      <div class="hero__art" aria-hidden="true">
        <span class="hero__emoji">🐕</span>
        <img src="${esc(pets[0].img)}" alt="" width="600" height="450" fetchpriority="high" referrerpolicy="no-referrer" decoding="async" data-fallback>
      </div>
    </section>

    <section aria-labelledby="catTitle">
      <h2 id="catTitle">Who are you looking for?</h2>
      <ul class="cats">${types.map(([t, e]) => `<li><a class="cat" href="#/browse?type=${t}"><span aria-hidden="true">${e}</span><span>${t}s</span></a></li>`).join('')}</ul>
    </section>

    <section aria-labelledby="meetTitle">
      <h2 id="meetTitle">Meet some of our pets</h2>
      <div class="cards">${pets.slice(0, 4).map(card).join('')}</div>
      <p style="margin-top:1.5rem"><a class="btn btn--ghost" href="#/browse">See all pets</a></p>
    </section>

    <section aria-labelledby="howTitle">
      <h2 id="howTitle">How adoption works</h2>
      <ol class="steps">
        <li class="step"><h3>Find a pet</h3><p>Browse and filter by type, gender, size and city.</p></li>
        <li class="step"><h3>Send a request</h3><p>Fill the short adoption form. It takes about two minutes.</p></li>
        <li class="step"><h3>Meet and take home</h3><p>The shelter contacts you, and you bring your pet home.</p></li>
      </ol>
    </section>
  </div>`;
}

function browseView(){
  const cities = ['Any', ...new Set(pets.map(p => p.city))];
  return `<div class="wrap"><section aria-labelledby="browseTitle">
    <h1 id="browseTitle" style="font-size:var(--fs-h2);margin-bottom:1rem">Browse pets</h1>
    <div class="browse">
      <form class="filters" id="filterForm" role="search" aria-label="Filter pets">
        <div class="field field--full"><label for="fq">Search name, breed or city</label><input id="fq" type="search" value="${esc(filters.q)}"></div>
        <div class="field"><label for="ftype">Type</label><select id="ftype">${options(['All','Dog','Cat','Bird','Rabbit'], filters.type)}</select></div>
        <div class="field"><label for="fgender">Gender</label><select id="fgender">${options(['Any','Male','Female'], filters.gender)}</select></div>
        <div class="field"><label for="fsize">Size</label><select id="fsize">${options(['Any','Small','Medium','Large'], filters.size)}</select></div>
        <div class="field"><label for="fcity">City</label><select id="fcity">${options(cities, filters.city)}</select></div>
        <div class="field"><label for="fsort">Sort by</label><select id="fsort">${options([['new','Newest first'],['name','Name A to Z']], filters.sort)}</select></div>
        <div class="field field--full"><button type="button" class="btn btn--ghost" id="fclear">Clear filters</button></div>
      </form>
      <div>
        <p class="count" id="count" aria-live="polite"></p>
        <div id="grid" class="cards cards--wide"></div>
      </div>
    </div>
  </section></div>`;
}

function renderGrid(){
  const q = filters.q.trim().toLowerCase();
  const list = pets.filter(p =>
    (!q || [p.name, p.breed, p.city, p.type].join(' ').toLowerCase().includes(q))
    && (filters.type === 'All' || p.type === filters.type)
    && (filters.gender === 'Any' || p.gender === filters.gender)
    && (filters.size === 'Any' || p.size === filters.size)
    && (filters.city === 'Any' || p.city === filters.city));
  list.sort((a, b) => filters.sort === 'name' ? a.name.localeCompare(b.name) : b.id - a.id);
  document.getElementById('count').textContent = `${list.length} pet${list.length === 1 ? '' : 's'} found`;
  document.getElementById('grid').innerHTML = list.length
    ? list.map(card).join('')
    : `<div class="empty"><h2>No pets match these filters</h2><p>Clear a filter or try a different city.</p></div>`;
}

function detailView(id){
  const p = pets.find(x => x.id === +id);
  if(!p) return notFound();
  const fact = (k, v) => `<div class="fact"><dt>${k}</dt><dd>${esc(v)}</dd></div>`;
  const saved = favs.includes(p.id);
  return `<div class="wrap">
    <a class="back" href="#/browse">← Back to all pets</a>
    <article class="detail">
      <div class="detail__media"><span aria-hidden="true">${p.emoji}</span>${photo(p, true)}</div>
      <div class="detail__info">
        <h1>${esc(p.name)}</h1>
        <p class="muted">${esc(p.breed)} in ${esc(p.city)}</p>
        <div class="tags">
          ${p.vacc ? '<span class="tag">Vaccinated</span>' : '<span class="tag tag--fee">Vaccination pending</span>'}
          <span class="tag tag--fee">Adoption fee: ${feeText(p)}</span>
        </div>
        <dl class="facts">${fact('Age', p.age)}${fact('Gender', p.gender)}${fact('Size', p.size)}${fact('Nature', p.nature)}</dl>
        <p>${esc(p.about)}</p>
        <p class="care">Cared for by <b>${esc(p.shelter)}</b></p>
        <div class="actions">
          <a class="btn" href="#/adopt/${p.id}">Adopt ${esc(p.name)}</a>
          <button type="button" class="btn btn--ghost" data-fav="${p.id}" aria-pressed="${saved}">${saved ? 'Saved' : 'Save to favourites'}</button>
        </div>
      </div>
    </article>
  </div>`;
}

function field(id, label, control, hint){
  return `<div class="field"><label for="f-${id}">${label}</label>${control}<p class="error" id="err-${id}" role="alert"></p></div>`;
}

function adoptView(id){
  const p = pets.find(x => x.id === +id);
  if(!p) return notFound();
  const fee = p.fee > 0
    ? `<div class="summary"><span>Adoption fee (shelter care for ${esc(p.name)}), paid at the shelter</span><b>₹${p.fee}</b></div>`
    : `<div class="summary"><span>Adoption fee</span><b>Free</b></div>`;
  return `<div class="wrap">
    <form class="form" id="adoptForm" data-pet="${p.id}" novalidate aria-labelledby="adoptTitle">
      <a class="back" href="#/pet/${p.id}" style="margin-top:0">← Back to ${esc(p.name)}</a>
      <h1 id="adoptTitle" style="font-size:var(--fs-h2)">Adopt ${esc(p.name)}</h1>
      <p class="muted" style="margin:.5rem 0 1.25rem">Fill in your details. The shelter will call you within 2 days.</p>
      <div class="form__row">
        ${field('name', 'Full name', '<input id="f-name" name="name" autocomplete="name" required aria-describedby="err-name">')}
        ${field('phone', 'Phone number', '<input id="f-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" placeholder="10 digit mobile number" required aria-describedby="err-phone">')}
      </div>
      ${field('address', 'Address', '<textarea id="f-address" name="address" rows="2" autocomplete="street-address" required aria-describedby="err-address"></textarea>')}
      <div class="form__row">
        ${field('home', 'Home type', '<select id="f-home" name="home"><option>Flat</option><option>House with yard</option><option>Rented home</option></select>')}
        ${field('had', 'Had a pet before?', '<select id="f-had" name="had"><option>Yes</option><option>No</option></select>')}
      </div>
      ${field('reason', `Why do you want to adopt ${esc(p.name)}?`, '<textarea id="f-reason" name="reason" rows="3" required aria-describedby="err-reason"></textarea>')}
      ${fee}
      <p class="error" id="formError" role="alert"></p>
      <button class="btn" type="submit" id="adoptBtn">Send adoption request</button>
    </form>
  </div>`;
}

function doneView(o){
  return `<div class="wrap"><div class="done">
    <div class="done__icon" aria-hidden="true">${o.emoji}</div>
    <h1 style="font-size:var(--fs-h2);margin-top:.5rem">${esc(o.title)}</h1>
    <p class="muted">${esc(o.msg)}</p>
    <div class="actions">
      <a class="btn" href="#/browse">Browse more pets</a>
      <a class="btn btn--ghost" href="#/">Go home</a>
    </div>
  </div></div>`;
}

function favView(){
  const list = pets.filter(p => favs.includes(p.id));
  return `<div class="wrap"><section aria-labelledby="favTitle">
    <h1 id="favTitle" style="font-size:var(--fs-h2);margin-bottom:1rem">Your favourites</h1>
    ${list.length
      ? `<div class="cards">${list.map(card).join('')}</div>`
      : `<div class="empty"><h2>No favourites yet</h2><p>Tap the heart on any pet to save it here.</p><a class="btn" href="#/browse">Browse pets</a></div>`}
  </section></div>`;
}

function notFound(){
  return `<div class="wrap"><div class="empty" style="margin:2.5rem 0"><h1 style="font-size:var(--fs-h2)">Page not found</h1><p>That page does not exist.</p><a class="btn" href="#/">Go home</a></div></div>`;
}

/* ---------- Router (hash based, works when opened as a plain file) ---------- */
function render(){
  const [path, query] = (location.hash.slice(1) || '/').split('?');
  const [, page, id] = path.split('/');
  if(query){ const t = new URLSearchParams(query).get('type'); if(t) filters.type = t; }
  let key = page || 'home', title = 'Adopt a pet';

  if(!page){ app.innerHTML = homeView(); }
  else if(page === 'browse'){ app.innerHTML = browseView(); renderGrid(); title = 'Browse pets'; }
  else if(page === 'pet'){ app.innerHTML = detailView(id); key = 'browse'; title = (pets.find(x => x.id === +id) || {}).name || 'Pet'; }
  else if(page === 'adopt'){ app.innerHTML = adoptView(id); key = 'browse'; title = 'Adoption form'; }
  else if(page === 'favourites'){ app.innerHTML = favView(); title = 'Favourites'; }
  else { app.innerHTML = notFound(); key = ''; title = 'Page not found'; }

  document.title = `PawHome | ${title}`;
  document.querySelectorAll('[data-nav]').forEach(a => {
    if(a.dataset.nav === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}
function route(initial){
  render();
  window.scrollTo(0, 0);
  if(!initial) app.focus({preventScroll:true}); /* move focus to the new page for screen reader and keyboard users */
}

/* ---------- Events ---------- */
/* broken photo links: drop the <img>, the emoji underneath stays visible */
document.addEventListener('error', e => {
  if(e.target.tagName === 'IMG' && e.target.hasAttribute('data-fallback')) e.target.remove();
}, true);

document.addEventListener('click', e => {
  const t = e.target;

  if(t.closest('[data-skip]')){ e.preventDefault(); app.focus(); return; }

  const h = t.closest('[data-fav]');
  if(h){
    const id = +h.dataset.fav;
    favs = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id];
    saveFavs();
    const on = favs.includes(id);
    toast(on ? 'Saved to favourites' : 'Removed from favourites');
    if(location.hash.split('/')[1] === 'favourites'){ render(); return; }
    document.querySelectorAll(`[data-fav="${id}"]`).forEach(b => {
      b.setAttribute('aria-pressed', on);
      if(b.classList.contains('heart')) b.classList.toggle('on', on);
      else b.textContent = on ? 'Saved' : 'Save to favourites';
    });
    return;
  }

  if(t.id === 'fclear'){
    Object.assign(filters, {q:'', type:'All', gender:'Any', size:'Any', city:'Any', sort:'new'});
    app.innerHTML = browseView();
    renderGrid();
  }
});

document.addEventListener('input', e => {
  const map = {fq:'q', ftype:'type', fgender:'gender', fsize:'size', fcity:'city', fsort:'sort'};
  if(map[e.target.id]){ filters[map[e.target.id]] = e.target.value; renderGrid(); }
});

document.addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target;

  if(form.id === 'heroSearch'){
    filters.q = form.elements.q.value;
    filters.type = 'All';
    location.hash = '#/browse';
    return;
  }

  if(form.id === 'filterForm') return;

  if(form.id === 'adoptForm'){
    const p = pets.find(x => x.id === +form.dataset.pet);
    const data = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()]));
    const errors = {};
    if(data.name.length < 2) errors.name = 'Please enter your full name.';
    if(!/^[6-9]\d{9}$/.test(data.phone)) errors.phone = 'Enter a valid 10 digit mobile number.';
    if(data.address.length < 8) errors.address = 'Please enter your full address.';
    if(data.reason.length < 10) errors.reason = 'Tell us a little more (at least 10 characters).';

    ['name', 'phone', 'address', 'reason'].forEach(k => {
      document.getElementById(`err-${k}`).textContent = errors[k] || '';
      document.getElementById(`f-${k}`).setAttribute('aria-invalid', errors[k] ? 'true' : 'false');
    });
    const firstBad = Object.keys(errors)[0];
    if(firstBad){ document.getElementById(`f-${firstBad}`).focus(); return; }

    /* client checks passed: now the server validates again (never trust the client) */
    const formError = document.getElementById('formError');
    const btn = document.getElementById('adoptBtn');
    formError.textContent = '';
    btn.disabled = true;
    btn.textContent = 'Sending...';

    let done = null;
    try{
      const r = await api('/api/adoption-requests', { method: 'POST', json: { petId: p.id, ...data } });
      if(r.status === 201){
        done = { title: `Request sent, ${data.name}`, msg: `Your adoption request for ${p.name} is submitted. Reference: ${r.body.data.reference}. The shelter will contact you soon.` };
      } else if(r.status === 400 && r.body && r.body.fieldErrors){
        const extra = [];
        Object.entries(r.body.fieldErrors).forEach(([k, msg]) => {
          const err = document.getElementById(`err-${k}`);
          if(err){ err.textContent = msg; document.getElementById(`f-${k}`).setAttribute('aria-invalid', 'true'); }
          else extra.push(msg);
        });
        formError.textContent = extra.length ? extra.join(' ') : 'Please fix the highlighted fields.';
      } else if(r.status === 429){
        formError.textContent = 'Too many requests. Please wait a minute and try again.';
      } else {
        formError.textContent = (r.body && r.body.message) || 'Something went wrong. Please try again.';
      }
    }catch(_){
      /* API not reachable: keep the request on this device so nothing is lost */
      requests.push({ id: 'PAW-' + Date.now().toString(36).toUpperCase(), petId: p.id, petName: p.name, ...data, date: new Date().toLocaleString('en-IN') });
      store.set('pawhome:requests', requests);
      done = { title: `Request saved, ${data.name}`, msg: `The server is offline, so your request for ${p.name} is saved on this device. Start the API and send it again to reach the shelter.` };
    }

    if(done){
      app.innerHTML = doneView({ emoji: '🎉', ...done });
      window.scrollTo(0, 0);
      app.focus({preventScroll:true});
    } else {
      btn.disabled = false;
      btn.textContent = 'Send adoption request';
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      (firstInvalid || formError).scrollIntoView({block:'center'});
      if(firstInvalid) firstInvalid.focus();
    }
  }
});

window.addEventListener('hashchange', () => route(false));
updateFavCount();
app.setAttribute('aria-busy', 'true');
app.innerHTML = '<div class="wrap"><p class="muted" style="padding-block:3rem">Loading pets...</p></div>';
loadPets().finally(() => { app.removeAttribute('aria-busy'); route(true); });
})();

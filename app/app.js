// DealHound rendering: search, filters, sorting and the cross-store compare.
// All deal data lives in deals.js; this file only turns it into the page.
import { DEALS, SIGNAL_LABELS, STORES, CATEGORIES, CHECKED_LABEL } from './deals.js';

const grid = document.getElementById('deal-grid');
const countLine = document.getElementById('count-line');
const searchInput = document.getElementById('search');
const storeChips = document.getElementById('store-chips');
const categorySelect = document.getElementById('category');
const signalSelect = document.getElementById('signal');
const sortSelect = document.getElementById('sort');
const compareBox = document.getElementById('compare-box');

function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function discountPct(d) {
  return Math.round(100 * (1 - d.sale / d.usual));
}

function savedAmount(d) {
  return d.usual - d.sale;
}

function initials(name) {
  return name
    .replace(/[^A-Za-z0-9 ]/g, '')
    .split(' ')
    .filter((w) => w.length > 1 && !/^[0-9]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
}

function state() {
  return {
    q: searchInput.value.trim().toLowerCase(),
    store: storeChips.dataset.active || 'All',
    category: categorySelect.value,
    signal: signalSelect.value,
    sort: sortSelect.value,
  };
}

function applyFilters(list, s) {
  let out = list.filter((d) => {
    if (s.store !== 'All' && d.store !== s.store) return false;
    if (s.category !== 'All' && d.category !== s.category) return false;
    if (s.signal !== 'All' && d.signal !== s.signal) return false;
    if (s.q && !(d.name + ' ' + d.store + ' ' + d.category).toLowerCase().includes(s.q)) return false;
    return true;
  });
  if (s.sort === 'discount') out.sort((a, b) => discountPct(b) - discountPct(a) || savedAmount(b) - savedAmount(a));
  if (s.sort === 'saving') out.sort((a, b) => savedAmount(b) - savedAmount(a));
  if (s.sort === 'price') out.sort((a, b) => a.sale - b.sale);
  return out;
}

function card(d) {
  const pct = discountPct(d);
  const el = document.createElement('article');
  el.className = 'deal-card';
  el.innerHTML =
    '<div class="deal-top"><span class="deal-tile" aria-hidden="true">' +
    initials(d.name) +
    '</span><span class="deal-store">' +
    d.store +
    '</span><span class="deal-pct">-' +
    pct +
    '%</span></div>' +
    '<h3 class="deal-name">' +
    d.name +
    '</h3>' +
    '<p class="deal-cat">' +
    d.category +
    '</p>' +
    '<p class="deal-price"><span class="sale">' +
    money(d.sale) +
    '</span> <span class="usual">' +
    money(d.usual) +
    '</span></p>' +
    '<p class="deal-save">You save ' +
    money(savedAmount(d)) +
    '</p>' +
    '<p class="deal-signal signal-' +
    d.signal +
    '">' +
    SIGNAL_LABELS[d.signal] +
    '</p>' +
    '<p class="deal-evidence">' +
    d.evidence +
    '</p>' +
    '<p class="deal-checked">' +
    CHECKED_LABEL +
    ' · ' +
    d.source +
    '</p>' +
    '<a class="deal-link" href="' +
    d.url +
    '" target="_blank" rel="noopener">View deal at ' +
    d.store +
    ' →</a>';
  return el;
}

function render() {
  const s = state();
  const list = applyFilters(DEALS, s);
  grid.replaceChildren(...list.map(card));
  countLine.textContent =
    list.length +
    ' of ' +
    DEALS.length +
    ' deals' +
    (s.store !== 'All' ? ' · ' + s.store : '') +
    (s.category !== 'All' ? ' · ' + s.category : '') +
    (s.signal !== 'All' ? ' · ' + SIGNAL_LABELS[s.signal] : '') +
    (s.q ? ' · matching "' + searchInput.value.trim() + '"' : '');
}

function renderCompare() {
  const groups = [
    { name: 'Apple AirPods Pro 3', ids: ['airpods-pro-3-amazon', 'airpods-pro-3-bestbuy', 'airpods-pro-3-walmart', 'airpods-pro-3-target'] },
    { name: 'PlayStation DualSense controller', ids: ['dualsense-walmart', 'dualsense-target'] },
  ];
  compareBox.replaceChildren(
    ...groups.map((g) => {
      const rows = g.ids
        .map((id) => DEALS.find((d) => d.id === id))
        .filter(Boolean)
        .sort((a, b) => a.sale - b.sale);
      const best = rows[0];
      const wrap = document.createElement('div');
      wrap.className = 'compare-group';
      wrap.innerHTML =
        '<h3>' +
        g.name +
        '</h3>' +
        rows
          .map(
            (d) =>
              '<p class="compare-row' +
              (d === best ? ' compare-best' : '') +
              '"><span>' +
              d.store +
              '</span><span class="compare-price">' +
              money(d.sale) +
              '</span><span>' +
              (d === best ? 'Cheapest' : 'was ' + money(d.usual)) +
              '</span><a href="' +
              d.url +
              '" target="_blank" rel="noopener">Open →</a></p>',
          )
          .join('');
      return wrap;
    }),
  );
}

function renderStats() {
  const biggest = DEALS.reduce((a, b) => (savedAmount(b) > savedAmount(a) ? b : a));
  const avg = Math.round(DEALS.reduce((t, d) => t + discountPct(d), 0) / DEALS.length);
  document.getElementById('stat-deals').textContent = DEALS.length;
  document.getElementById('stat-stores').textContent = STORES.length;
  document.getElementById('stat-biggest').textContent = money(savedAmount(biggest));
  document.getElementById('stat-avg').textContent = avg + '%';
}

function buildChips() {
  ['All', ...STORES].forEach((name) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.textContent = name;
    b.setAttribute('aria-pressed', name === 'All' ? 'true' : 'false');
    b.addEventListener('click', () => {
      storeChips.dataset.active = name;
      storeChips.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c === b ? 'true' : 'false'));
      render();
    });
    storeChips.appendChild(b);
  });
  storeChips.dataset.active = 'All';
}

function buildCategories() {
  CATEGORIES.forEach((c) => {
    const o = document.createElement('option');
    o.value = c;
    o.textContent = c;
    categorySelect.appendChild(o);
  });
}

function readHash() {
  const params = new URLSearchParams(location.hash.slice(1));
  const store = params.get('store');
  if (store && (store === 'All' || STORES.includes(store))) {
    storeChips.dataset.active = store;
    storeChips.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', c.textContent === store ? 'true' : 'false'));
  }
  const q = params.get('q');
  if (q) searchInput.value = q;
}

function scrollToHash() {
  const params = new URLSearchParams(location.hash.slice(1));
  if (params.get('compare') === '1') {
    // Focused compare view: hide the deal grid so the cross-store comparison
    // sits at the top of the page instead of below 23 cards.
    document.body.classList.add('compare-view');
  }
}

[searchInput, categorySelect, signalSelect, sortSelect].forEach((el) => el.addEventListener('input', render));

buildChips();
buildCategories();
renderStats();
renderCompare();
readHash();
render();
scrollToHash();

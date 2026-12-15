// Страница Home: обычный каталог одежды с категориями и фильтрами
const CATS = ['All', 'Sweaters', 'Shirts', 'Polos', 'Sweatshirts', 'Trousers', 'Jeans'];
const SIZES = ['S', 'M', 'L', 'XL', '28', '30', '32', '34'];

const prices = products.map(p => p.price);
const minP = Math.min(...prices), maxP = Math.max(...prices);
const state = { cat: 'All', max: maxP, sizes: new Set(), colors: new Set(), sort: 'featured' };

const chipsEl = document.getElementById('chips');
const productsEl = document.getElementById('products');
const priceEl = document.getElementById('price');
const filtersEl = document.getElementById('filters');
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' kr';

function option(value, hex, set) {
  const l = document.createElement('label');
  l.className = 'opt';
  const i = document.createElement('input');
  i.type = 'checkbox';
  i.value = value;
  i.addEventListener('change', () => { i.checked ? set.add(value) : set.delete(value); renderShop(); });
  const s = document.createElement('span');
  if (hex) { const d = document.createElement('i'); d.className = 'dot'; d.style.background = hex; s.appendChild(d); }
  s.appendChild(document.createTextNode(value));
  l.append(i, s);
  return l;
}

function buildFilters() {
  CATS.forEach(c => {
    const b = document.createElement('button');
    b.className = 'chip';
    b.type = 'button';
    b.textContent = c;
    b.dataset.cat = c;
    b.addEventListener('click', () => { state.cat = c; renderShop(); });
    chipsEl.appendChild(b);
  });

  priceEl.min = minP; priceEl.max = maxP; priceEl.step = 10; priceEl.value = maxP;
  priceEl.addEventListener('input', () => { state.max = +priceEl.value; renderShop(); });

  SIZES.forEach(s => document.getElementById('sizes').appendChild(option(s, null, state.sizes)));
  Object.keys(COLORS).forEach(c => document.getElementById('colors').appendChild(option(c, COLORS[c], state.colors)));

  document.getElementById('sort').addEventListener('change', e => { state.sort = e.target.value; renderShop(); });
  document.getElementById('clear').addEventListener('click', clearFilters);
  const ft = document.getElementById('ftoggle');
  ft.addEventListener('click', () => ft.setAttribute('aria-expanded', filtersEl.classList.toggle('open')));
}

function clearFilters() {
  state.cat = 'All'; state.max = maxP; state.sizes.clear(); state.colors.clear(); state.sort = 'featured';
  priceEl.value = maxP;
  document.getElementById('sort').value = 'featured';
  filtersEl.querySelectorAll('input[type=checkbox]').forEach(i => { i.checked = false; });
  renderShop();
}

function renderShop() {
  chipsEl.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === state.cat));
  document.getElementById('priceOut').textContent = 'Up to ' + fmt(state.max);

  const list = products.filter(p =>
    (state.cat === 'All' || p.cat === state.cat) &&
    p.price <= state.max &&
    (!state.sizes.size || p.sizes.some(s => state.sizes.has(s))) &&
    (!state.colors.size || state.colors.has(p.color)));

  if (state.sort === 'low') list.sort((a, b) => a.price - b.price);
  else if (state.sort === 'high') list.sort((a, b) => b.price - a.price);
  else if (state.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
  else list.sort((a, b) => a.order - b.order);

  document.getElementById('count').textContent = list.length + (list.length === 1 ? ' item' : ' items');
  productsEl.innerHTML = '';

  if (!list.length) {
    productsEl.innerHTML = '<div class="empty">No items match these filters.<br><button type="button" id="emptyClear">Clear filters</button></div>';
    document.getElementById('emptyClear').addEventListener('click', clearFilters);
    return;
  }

  list.forEach(p => {
    const a = document.createElement('a');
    a.className = 'pcard';
    a.href = 'product.html?id=' + p.id;   // страница вещи
    const pic = document.createElement('span');
    pic.className = 'pimg';
    const img = new Image();
    img.alt = p.name;
    img.loading = 'lazy';
    img.onerror = () => { img.remove(); pic.style.background = COLORS[p.color]; };
    img.src = p.img;
    pic.appendChild(img);
    const info = document.createElement('span');
    info.innerHTML = '<span class="pname">' + p.name + '</span>' +
      '<span class="pmeta"><span class="pcolor"><i class="dot" style="background:' + COLORS[p.color] + '"></i>' + p.color + '</span><b>' + p.priceText + '</b></span>' +
      '<span class="psizes">' + p.sizes.join(' · ') + '</span>';
    a.append(pic, info);
    productsEl.appendChild(a);
  });
}

// меню на телефоне
const menu = document.getElementById('menu');
const burger = document.getElementById('burger');
burger.addEventListener('click', () => burger.setAttribute('aria-expanded', menu.classList.toggle('open')));

buildFilters();
// ссылка вида home.html#Jeans открывает нужную категорию
const hc = decodeURIComponent(location.hash.slice(1));
if (CATS.includes(hc)) state.cat = hc;
renderShop();
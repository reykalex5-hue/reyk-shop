// Простая корзина: хранится в браузере (localStorage) и работает на всех страницах.
// Нужен data.js (список products) на странице.
(function () {
  const KEY = 'reyk-bag';
  const find = id => products.find(p => p.id === id);
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' kr';

  const load = () => {
    try { return (JSON.parse(localStorage.getItem(KEY)) || []).filter(c => find(c.id) && c.qty > 0); }
    catch (e) { return []; }
  };
  let cart = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} };
  const count = () => cart.reduce((s, c) => s + c.qty, 0);

  // кнопка «Bag» в меню
  const menuRight = document.querySelector('.menu-right');
  const bagBtn = document.createElement('button');
  bagBtn.type = 'button';
  bagBtn.className = 'bag';
  bagBtn.setAttribute('aria-label', 'Open bag');
  bagBtn.innerHTML = 'Bag<span class="bag-n" id="bagN" hidden>0</span>';
  if (menuRight) menuRight.prepend(bagBtn);

  // окно корзины
  const wrap = document.createElement('div');
  wrap.className = 'bagwrap';
  wrap.hidden = true;
  wrap.innerHTML =
    '<div class="bag-back" id="bagBack"></div>' +
    '<aside class="bagpanel" role="dialog" aria-modal="true" aria-labelledby="bagTitle">' +
      '<div class="bag-head"><h2 id="bagTitle">Your bag</h2><button class="bag-x" id="bagX" type="button" aria-label="Close bag">✕</button></div>' +
      '<div class="bag-list" id="bagList"></div>' +
      '<div class="bag-foot" id="bagFoot"></div>' +
    '</aside>';
  document.body.appendChild(wrap);

  const list = wrap.querySelector('#bagList');
  const foot = wrap.querySelector('#bagFoot');
  const badge = document.getElementById('bagN');
  window.bagOpen = false;

  function update() {
    const n = count();
    if (badge) { badge.textContent = n; badge.hidden = !n; }
    bagBtn.setAttribute('aria-label', 'Open bag, ' + n + (n === 1 ? ' item' : ' items'));
    render();
  }

  function render() {
    if (!cart.length) {
      list.innerHTML = '<p class="bag-empty">Your bag is empty.</p><a class="bag-link" href="home.html">Shop all items</a>';
      foot.innerHTML = '';
      return;
    }
    list.innerHTML = cart.map((c, i) => {
      const p = find(c.id);
      return '<div class="bi">' +
        '<a class="bi-img" href="product.html?id=' + p.id + '"><img src="' + p.img + '" alt="' + p.name + '"></a>' +
        '<div class="bi-info"><b>' + p.name + '</b>' +
          '<span class="meta">Size ' + c.size + ' · ' + p.priceText + '</span>' +
          '<div class="bi-row">' +
            '<div class="qty"><button type="button" data-act="dec" data-i="' + i + '" aria-label="Decrease quantity">−</button>' +
              '<span aria-live="polite">' + c.qty + '</span>' +
              '<button type="button" data-act="inc" data-i="' + i + '" aria-label="Increase quantity">+</button></div>' +
            '<button class="bi-rm" type="button" data-act="rm" data-i="' + i + '" aria-label="Remove ' + p.name + '">Remove</button>' +
          '</div></div></div>';
    }).join('');
    const total = cart.reduce((s, c) => s + find(c.id).price * c.qty, 0);
    foot.innerHTML =
      '<div class="bag-total"><span>Total</span><b>' + fmt(total) + '</b></div>' +
      '<button class="bag-go" id="bagGo" type="button">Checkout</button>' +
      '<p class="bag-msg" id="bagMsg" role="status"></p>';
  }

  list.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const i = +b.dataset.i;
    if (b.dataset.act === 'inc') cart[i].qty = Math.min(cart[i].qty + 1, 9);
    if (b.dataset.act === 'dec') cart[i].qty -= 1;
    if (b.dataset.act === 'rm') cart[i].qty = 0;
    cart = cart.filter(c => c.qty > 0);
    save();
    update();
  });

  foot.addEventListener('click', e => {
    if (e.target.id === 'bagGo') {
      document.getElementById('bagMsg').textContent = 'This is a portfolio demo, so checkout is not connected.';
    }
  });

  let lastFocus = null, prevOverflow = '';
  function open() {
    if (window.bagOpen) return;
    lastFocus = document.activeElement;
    wrap.hidden = false;
    window.bagOpen = true;
    prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    wrap.querySelector('#bagX').focus();
  }
  function close() {
    if (!window.bagOpen) return;
    wrap.hidden = true;
    window.bagOpen = false;
    document.documentElement.style.overflow = prevOverflow;
    (lastFocus && lastFocus.focus ? lastFocus : bagBtn).focus();
  }

  bagBtn.addEventListener('click', () => {
    const m = document.getElementById('menu');
    if (m) m.classList.remove('open');
    const bg = document.getElementById('burger');
    if (bg) bg.setAttribute('aria-expanded', 'false');
    open();
  });
  wrap.querySelector('#bagX').addEventListener('click', close);
  wrap.querySelector('#bagBack').addEventListener('click', close);

  addEventListener('keydown', e => {
    if (!window.bagOpen) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'Tab') {            // фокус не уходит за окно корзины
      const f = [...wrap.querySelectorAll('button, a[href]')].filter(x => !x.disabled);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // если корзину поменяли на другой вкладке
  addEventListener('storage', e => { if (e.key === KEY) { cart = load(); update(); } });

  window.Bag = {
    add(id, size) {
      const it = cart.find(c => c.id === id && c.size === size);
      if (it) it.qty = Math.min(it.qty + 1, 9); else cart.push({ id, size, qty: 1 });
      save();
      update();
    },
    open
  };

  update();
})();
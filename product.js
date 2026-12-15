// Страница одной вещи: product.html?id=3  (данные берутся из data.js)
const root = document.getElementById('product');
const p = products.find(x => x.id === +new URLSearchParams(location.search).get('id'));

function cardOf(x) {
  return '<a class="pcard" href="product.html?id=' + x.id + '"><span class="pimg"><img src="' + x.img + '" alt="' + x.name + '"></span>' +
    '<span class="pname">' + x.name + '</span>' +
    '<span class="pmeta"><span class="pcolor"><i class="dot" style="background:' + COLORS[x.color] + '"></i>' + x.color + '</span><b>' + x.priceText + '</b></span></a>';
}

if (!p) {
  document.title = 'REYK | Item not found';
  root.innerHTML = '<div class="nf"><h1>Item not found</h1><a class="btn" href="home.html">Back to shop</a></div>';
} else {
  const mate = products[p.mate];
  document.title = 'REYK | ' + p.name;
  root.innerHTML =
    '<nav class="crumbs" aria-label="Breadcrumb"><a href="home.html">Home</a> / <a href="home.html#' + p.cat + '">' + p.cat + '</a> / <span aria-current="page">' + p.name + '</span></nav>' +
    '<div class="detail">' +
      '<div class="photo" id="photo"><img src="' + p.img + '" alt="' + p.name + '"></div>' +
      '<div class="info">' +
        '<p class="cat">' + p.cat + '</p>' +
        '<h1>' + p.name + '</h1>' +
        '<p class="price">' + p.priceText + '</p>' +
        '<p class="desc">' + p.desc + '</p>' +
        '<h2>Size</h2>' +
        '<div class="sizes" id="sizes" role="group" aria-label="Size">' +
          p.sizes.map(s => '<button type="button" aria-pressed="false">' + s + '</button>').join('') + '</div>' +
        '<dl class="facts">' +
          '<div><dt>Color</dt><dd><i class="dot" style="background:' + COLORS[p.color] + '"></i>' + p.color + '</dd></div>' +
          '<div><dt>Material</dt><dd>' + p.material + '</dd></div>' +
          '<div><dt>Fit</dt><dd>' + p.fit + '</dd></div>' +
          '<div><dt>Care</dt><dd>' + p.care + '</dd></div>' +
          '<div><dt>Look</dt><dd>' + looks[p.look].title + '</dd></div>' +
          '<div><dt>Item no.</dt><dd>' + p.sku + '</dd></div>' +
        '</dl>' +
        '<div class="actions">' +
          '<button class="btn" id="add" type="button">Add to bag</button>' +
          '<a class="btn ghost" href="index.html#look-' + (p.look + 1) + '">See it in the look</a>' +
          '<a class="btn ghost" href="home.html">Back to shop</a>' +
        '</div>' +
        '<p class="add-msg" id="addMsg" role="status"></p>' +
      '</div>' +
    '</div>' +
    '<section class="pair"><h2>Complete the look</h2>' + cardOf(mate) + '</section>';

  // если фото нет, показываем цвет вещи
  const img = document.querySelector('#photo img');
  img.onerror = () => { img.remove(); document.getElementById('photo').style.background = COLORS[p.color]; };

  // выбор размера
  const sizes = document.getElementById('sizes');
  sizes.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    sizes.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    document.getElementById('addMsg').textContent = '';
  });

  // добавить в корзину (нужен выбранный размер)
  const addMsg = document.getElementById('addMsg');
  document.getElementById('add').addEventListener('click', () => {
    const sel = sizes.querySelector('[aria-pressed="true"]');
    if (!sel) {
      addMsg.textContent = 'Please choose a size first.';
      sizes.querySelector('button').focus();
      return;
    }
    Bag.add(p.id, sel.textContent);
    addMsg.textContent = 'Added to your bag.';
    Bag.open();
  });
}

// меню на телефоне
const menu = document.getElementById('menu');
const burger = document.getElementById('burger');
burger.addEventListener('click', () => burger.setAttribute('aria-expanded', menu.classList.toggle('open')));
const stage = document.getElementById('stage');
const itemsBox = document.getElementById('items');
const numEl = document.getElementById('num');
let active = 0;
let viewerOpen = false;
let sheetOpen = false;

// кнопка 360° показывается только если для образа есть кадры
const rotBtn = document.getElementById('rot');
const rotCache = {};
function updateRot() {
  const i = active;
  const show = ok => { if (i === active) rotBtn.hidden = !ok; };
  if (i in rotCache) return show(rotCache[i]);
  rotBtn.hidden = true;
  const t = new Image();
  t.onload = () => { rotCache[i] = true; show(true); };
  t.onerror = () => { rotCache[i] = false; show(false); };
  t.src = 'images/360/look' + (i + 1) + '/01.png';
}

// временная фигурка, пока нет настоящего фото
function figure(l) {
  return `<svg viewBox="0 0 100 250" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="22" r="14" fill="#e8b99a"/>
    <rect x="44" y="34" width="12" height="10" fill="#e8b99a"/>
    <rect x="24" y="44" width="52" height="75" rx="8" fill="${l.top}" stroke="#0002"/>
    <rect x="12" y="46" width="14" height="70" rx="7" fill="${l.top}" stroke="#0002"/>
    <rect x="74" y="46" width="14" height="70" rx="7" fill="${l.top}" stroke="#0002"/>
    <rect x="28" y="116" width="20" height="100" rx="4" fill="${l.bottom}"/>
    <rect x="52" y="116" width="20" height="100" rx="4" fill="${l.bottom}"/>
    <rect x="26" y="216" width="24" height="12" rx="5" fill="#222"/>
    <rect x="50" y="216" width="24" height="12" rx="5" fill="#222"/></svg>`;
}

looks.forEach((l, i) => {
  const d = document.createElement('div');
  d.className = 'look';
  d.tabIndex = 0;
  d.setAttribute('aria-label', 'Look ' + (i + 1));
  const img = new Image();
  img.alt = 'Look ' + (i + 1);
  img.onerror = () => { d.innerHTML = figure(l); };
  img.src = l.photo;
  d.appendChild(img);
  d.addEventListener('click', () => go(i));
  d.addEventListener('keydown', e => { if (e.key === 'Enter') go(i); });
  stage.appendChild(d);
});
const els = [...stage.children];

// показываем только активный образ, остальные уезжают вбок и исчезают
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
function layout() {
  const W = innerWidth, H = innerHeight;
  const mobile = W < 700;
  const bigH = H * (mobile ? .52 : .76);
  const bigW = bigH * .55;
  const x0 = W * .5;
  els.forEach((el, i) => {
    const off = i - active;
    const shift = Math.sign(off) * W * .16 * Math.min(Math.abs(off), 2);
    if (!reduceMotion) el.style.transition = 'transform .65s cubic-bezier(.22,.8,.28,1), opacity .45s ease, filter .45s ease';
    el.style.height = bigH + 'px';
    el.style.width = bigW + 'px';
    el.style.transform = `translateX(${x0 - bigW / 2 + shift}px) scale(${off === 0 ? 1 : .9})`;
    el.style.opacity = off === 0 ? 1 : 0;
    el.style.filter = off === 0 ? 'none' : 'blur(6px)';
    el.style.pointerEvents = off === 0 ? 'auto' : 'none';
    el.style.zIndex = 100 - Math.abs(off);
  });
}

function render() {
  numEl.innerHTML = '<small>Look 0' + (active + 1) + '</small><span class="ln">' + looks[active].title + '</span>';
  itemsBox.innerHTML = '';
  looks[active].items.forEach((it, k) => {
    const d = document.createElement('div');
    d.className = 'item';
    // клик по вещи открывает её страницу: product.html?id=...
    const pid = active * 2 + k;
    d.tabIndex = 0;
    d.setAttribute('role', 'link');
    d.setAttribute('aria-label', 'View ' + it.name);
    d.addEventListener('click', () => { location.href = 'product.html?id=' + pid; });
    d.addEventListener('keydown', e => { if (e.key === 'Enter') location.href = 'product.html?id=' + pid; });
    const pic = document.createElement('div');
    pic.className = 'pic';
    const img = new Image();
    img.alt = it.name;
    img.onerror = () => { pic.innerHTML = `<div class="sw" style="background:${it.color};border:1px solid #0002;border-radius:6px"></div>`; };
    img.src = it.img;
    pic.appendChild(img);
    const info = document.createElement('div');
    info.className = 'info';
    info.innerHTML = '<div class="nm">' + it.name + '</div>' +
      '<div class="pr">' + it.price + '</div>' +
      '<div class="sz">' + it.sizes.split(' ').map(s => '<em>' + s + '</em>').join('') + '</div>';
    d.append(pic, info);
    itemsBox.appendChild(d);
  });
  layout();
  updateRot();
}

function go(i) {
  if (viewerOpen || sheetOpen || window.bagOpen) return;
  if (i < 0 || i >= looks.length || i === active) return;
  active = i;
  render();
}

// прокрутка вбок: колесо, тачпад, стрелки, свайп
// ---- листание вбок: один жест = один шаг ----
document.documentElement.style.overscrollBehaviorX = 'none'; // чтобы браузер не откатывал страницу назад
let wLast = 0, wAbs = 0, wDir = 0, wAcc = 0, wUsed = false, wStepAt = 0;
addEventListener('wheel', e => {
  // горизонтальный жест на тачпаде (и обычное колесо мыши)
  let d = 0;
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) d = e.deltaX;
  else if (e.deltaX === 0 && Math.abs(e.deltaY) >= 100) d = e.deltaY;
  if (!d) return;

  const now = e.timeStamp, abs = Math.abs(d), dir = Math.sign(d);
  // новый жест: была пауза, сменилось направление или пальцем снова "толкнули" (инерция только затухает)
  const fresh = now - wLast > 120 || dir !== wDir || (abs > wAbs * 1.5 && abs > 20);
  wLast = now; wAbs = abs; wDir = dir;

  if (fresh && now - wStepAt > 450) { wUsed = false; wAcc = 0; }
  if (wUsed) return;

  wAcc += d;
  if (Math.abs(wAcc) >= 40) {
    go(active + (wAcc > 0 ? 1 : -1));
    wUsed = true;
    wStepAt = now;
  }
}, { passive: true });
addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') go(active + 1);
  if (e.key === 'ArrowLeft') go(active - 1);
});
let tx = null;
addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true });
addEventListener('touchend', e => {
  if (tx === null) return;
  const dx = e.changedTouches[0].clientX - tx;
  if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
  tx = null;
});
addEventListener('resize', layout);

render();

// ---------- Просмотр образа на 360° ----------
// Кадры: images/360/look1/01.png ... 24.png (по кругу, 24 кадра = каждые 15°)
const FRAMES = 24;
const viewer = document.getElementById('viewer');
const vstage = document.getElementById('vstage');
const vimg = document.getElementById('vimg');
const vhint = document.getElementById('vhint');
let frame = 0, vLook = 0, vOk = false, dragX = null, dragFrame = 0;

const framePath = (look, f) =>
  `images/360/look${look + 1}/${String(f + 1).padStart(2, '0')}.png`;

function showFrame(f) {
  frame = ((f % FRAMES) + FRAMES) % FRAMES;
  vimg.src = framePath(vLook, frame);
}

function openViewer() {
  viewerOpen = true;
  vLook = active;
  vOk = false;
  viewer.hidden = false;
  vhint.textContent = 'loading…';
  document.getElementById('vclose').focus();
  const test = new Image();
  test.onload = () => {
    vOk = true;
    vhint.textContent = 'drag sideways to rotate';
    showFrame(0);
    for (let i = 1; i < FRAMES; i++) new Image().src = framePath(vLook, i);
  };
  test.onerror = () => {
    vimg.src = looks[vLook].photo;
    vhint.textContent = 'no 360° frames for this look yet';
  };
  test.src = framePath(vLook, 0);
}

function closeViewer() {
  viewer.hidden = true;
  viewerOpen = false;
  document.getElementById('rot').focus();
}

document.getElementById('rot').addEventListener('click', openViewer);
document.getElementById('vclose').addEventListener('click', closeViewer);

vstage.addEventListener('pointerdown', e => {
  dragX = e.clientX; dragFrame = frame;
  vstage.setPointerCapture(e.pointerId);
});
vstage.addEventListener('pointermove', e => {
  if (dragX === null || !vOk) return;
  const step = Math.max(8, innerWidth / 2 / FRAMES);
  showFrame(dragFrame - Math.round((e.clientX - dragX) / step));
});
const endDrag = () => { dragX = null; };
vstage.addEventListener('pointerup', endDrag);
vstage.addEventListener('pointercancel', endDrag);

addEventListener('keydown', e => {
  if (!viewerOpen) return;
  if (e.key === 'Escape') closeViewer();
  if (vOk && e.key === 'ArrowLeft') showFrame(frame + 1);
  if (vOk && e.key === 'ArrowRight') showFrame(frame - 1);
});


// ---------- Меню ----------
const menu = document.getElementById('menu');
const burger = document.getElementById('burger');
const sheet = document.getElementById('sheet');
const sbody = document.getElementById('sbody');
const sclose = document.getElementById('sclose');
let lastFocus = null;

function openSheet(html, cls) {
  if (!sheetOpen) lastFocus = document.activeElement;
  sbody.innerHTML = html;
  sbody.className = 'sbody ' + cls;
  sheet.hidden = false;
  sheetOpen = true;
}

function closeSheet() {
  if (!sheetOpen) return;
  sheet.hidden = true;
  sheetOpen = false;
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

function showGrid(title, idxs) {
  openSheet('<h2>' + title + '</h2><div class="grid">' + idxs.map(i =>
    '<button class="card" data-i="' + i + '"><span class="ph"><img src="' + looks[i].photo + '" alt=""></span>' +
    '<span class="cn">Look 0' + (i + 1) + '</span><span class="ct">' + looks[i].title + '</span></button>').join('') + '</div>', 'grid-view');
  sbody.querySelectorAll('.card').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.i;
    closeSheet();
    go(i);
  }));
  sclose.focus();
}

function showAuth(mode) {
  const reg = mode === 'register';
  const label = reg ? 'Create account' : 'Log in';
  openSheet(
    '<h2>' + label + '</h2><form id="authForm" novalidate>' +
    (reg ? '<label>Name<input name="name" type="text" autocomplete="name" required></label>' : '') +
    '<label>Email<input name="email" type="email" autocomplete="email" required></label>' +
    '<label>Password<input name="password" type="password" minlength="6" autocomplete="' + (reg ? 'new-password' : 'current-password') + '" required></label>' +
    '<button class="submit" type="submit">' + label + '</button>' +
    '<p class="switch">' + (reg ? 'Already have an account? ' : 'New to REYK? ') +
    '<button type="button" id="switchAuth">' + (reg ? 'Log in' : 'Register') + '</button></p>' +
    '<p class="msg" id="authMsg" role="status"></p></form>', 'auth-view');
  const form = document.getElementById('authForm');
  form.addEventListener('submit', e => {
    e.preventDefault();
    document.getElementById('authMsg').textContent = form.checkValidity()
      ? 'Thank you! Accounts are not connected yet, this is a preview.'
      : 'Please fill in all fields (password: at least 6 characters).';
  });
  document.getElementById('switchAuth').addEventListener('click', () => showAuth(reg ? 'login' : 'register'));
  form.querySelector('input').focus();
}

const actions = {
  home() { location.href = 'home.html'; },
  about() { location.href = 'about.html'; },
  collection() { showGrid('Collection', looks.map((_, i) => i)); },
  popular() { showGrid('Popular', [5, 2, 0]); },
  login() { showAuth('login'); },
  register() { showAuth('register'); }
};

menu.addEventListener('click', e => {
  const b = e.target.closest('[data-action]');
  if (!b) return;
  menu.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
  actions[b.dataset.action]();
});

burger.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
});

sclose.addEventListener('click', closeSheet);
addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });

// ---------- Переходы с других страниц: index.html#look-3, #collection, #popular, #login ----------
(function () {
  const h = location.hash.slice(1);
  if (!h) return;
  const lm = h.match(/^look-(\d+)$/);
  if (lm) {
    go(+lm[1] - 1);
  } else if (h !== 'home' && actions[h]) {
    actions[h]();
  }
})();
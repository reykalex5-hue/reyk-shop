// Общие данные: образы и вещи (используются на index.html и home.html)
const looks = [
  { title:'Warm Espresso', photo:'images/look1.png', top:'#3b2418', bottom:'#d9cdb5',
    items:[{name:'Sweater “Espresso”', price:'4 990 kr', sizes:'S M L XL', img:'images/look1-top.png', color:'#3b2418'},
           {name:'Trousers “Dune”', price:'3 490 kr', sizes:'28 30 32 34', img:'images/look1-bottom.png', color:'#d9cdb5'}] },
  { title:'Coastal Morning', photo:'images/look2.png', top:'#8fb2e6', bottom:'#e6dfd0',
    items:[{name:'Shirt “Breeze”', price:'2 990 kr', sizes:'S M L XL', img:'images/look2-top.png', color:'#8fb2e6'},
           {name:'Trousers “Sahara”', price:'3 290 kr', sizes:'28 30 32 34', img:'images/look2-bottom.png', color:'#e6dfd0'}] },
  { title:'Coffee in Milan', photo:'images/look3.png', top:'#2e1a12', bottom:'#e0d6c0',
    items:[{name:'Polo “Mocha”', price:'2 490 kr', sizes:'S M L XL', img:'images/look3-top.png', color:'#2e1a12'},
           {name:'Trousers “Vanilla”', price:'3 290 kr', sizes:'28 30 32 34', img:'images/look3-bottom.png', color:'#e0d6c0'}] },
  { title:'Midnight in Monaco', photo:'images/look4.png', top:'#1c2a52', bottom:'#ece8df',
    items:[{name:'Shirt “Midnight”', price:'2 790 kr', sizes:'S M L XL', img:'images/look4-top.png', color:'#1c2a52'},
           {name:'Trousers “Moonlight”', price:'3 190 kr', sizes:'28 30 32 34', img:'images/look4-bottom.png', color:'#ece8df'}] },
  { title:'Autumn Campus', photo:'images/look5.png', top:'#b5b5b5', bottom:'#1c2440',
    items:[{name:'Sweatshirt “Fog”', price:'2 590 kr', sizes:'S M L XL', img:'images/look5-top.png', color:'#b5b5b5'},
           {name:'Jeans “Indigo”', price:'3 690 kr', sizes:'28 30 32 34', img:'images/look5-bottom.png', color:'#1c2440'}] },
  { title:'Evening Loft', photo:'images/look6.png', top:'#7a7a76', bottom:'#151515',
    items:[{name:'Sweater “Graphite”', price:'4 590 kr', sizes:'S M L XL', img:'images/look6-top.png', color:'#7a7a76'},
           {name:'Jeans “Obsidian”', price:'3 490 kr', sizes:'28 30 32 34', img:'images/look6-bottom.png', color:'#151515'}] }
];

// ---------- Товары (общие для home.html и product.html) ----------
const CAT_OF = { Sweater: 'Sweaters', Shirt: 'Shirts', Polo: 'Polos', Sweatshirt: 'Sweatshirts', Trousers: 'Trousers', Jeans: 'Jeans' };
const COLORS = { Black: '#151515', Brown: '#3b2418', Navy: '#1c2a52', Blue: '#8fb2e6', Grey: '#9a9fa6', Cream: '#D5C3A2' };
const COLOR_OF = [['Brown', 'Cream'], ['Blue', 'Cream'], ['Brown', 'Cream'], ['Navy', 'Cream'], ['Grey', 'Navy'], ['Grey', 'Black']];

// описание, материал, посадка, уход — по порядку вещей (образ 1: верх, низ; образ 2: верх, низ ...)
const DETAILS = [
  ['A soft, heavy-knit crew neck in deep espresso brown. Dropped shoulders and ribbed cuffs give it a relaxed, oversized shape.', '80% wool, 20% polyamide', 'Oversized', 'Hand wash cold, dry flat'],
  ['Wide barrel-leg trousers in sand-washed cotton twill, with a high waist and gently curved seams.', '100% cotton twill', 'Wide, high waist', 'Machine wash 30°C'],
  ['A light striped shirt in crisp cotton poplin, with a chest pocket and a relaxed length.', '100% cotton poplin', 'Relaxed', 'Machine wash 30°C, iron medium'],
  ['Pleated wide-leg trousers in a warm cream shade, cut to sit comfortably at the waist and fall straight to the shoe.', '100% cotton', 'Wide, pleated', 'Machine wash 30°C'],
  ['A fine-knit short-sleeve polo in rich mocha brown, with a two-button placket and ribbed hem.', '100% cotton knit', 'Regular', 'Machine wash 30°C, dry flat'],
  ['Soft vanilla chinos with double pleats and a clean, tailored line.', '98% cotton, 2% elastane', 'Wide, pleated', 'Machine wash 30°C'],
  ['A classic button-up in deep midnight navy with a soft brushed cotton finish.', '100% brushed cotton', 'Regular', 'Machine wash 30°C, iron medium'],
  ['Pale, pleated trousers with a crisp crease and a high rise, light enough for warm evenings.', 'Cotton and linen blend', 'Straight, pleated', 'Machine wash 30°C'],
  ['A heathered grey crew-neck sweatshirt with a soft, textured finish and a clean chest.', '80% cotton, 20% polyester', 'Regular', 'Machine wash 30°C'],
  ['Deep indigo baggy jeans in rigid denim with a barrel shape that fades beautifully over time.', '100% cotton denim', 'Baggy', 'Wash inside out at 30°C'],
  ['A chunky melange knit in graphite grey, with a textured surface and ribbed trim.', '70% wool, 30% acrylic', 'Relaxed', 'Hand wash cold, dry flat'],
  ['Wide-leg jeans in true black denim with a high waist and a clean, dark finish.', '100% cotton denim', 'Wide, high waist', 'Machine wash 30°C, inside out']
];

const products = [];
looks.forEach((l, li) => l.items.forEach((it, k) => {
  const id = li * 2 + k;
  products.push({
    id,
    name: it.name,
    cat: CAT_OF[it.name.split(' ')[0]],
    price: parseInt(it.price.replace(/\D/g, ''), 10),
    priceText: it.price,
    sizes: it.sizes.split(' '),
    color: COLOR_OF[li][k],
    img: it.img,
    look: li,
    order: id,
    mate: id ^ 1,
    sku: 'REYK-' + String(id + 1).padStart(3, '0'),
    desc: DETAILS[id][0], material: DETAILS[id][1], fit: DETAILS[id][2], care: DETAILS[id][3]
  });
}));
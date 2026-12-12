import { PRODUCTS, HOMEPAGE_CONFIG, initSharedChrome, buildProductCardHTML, attachReactiveTilt, loadStoreData } from './store-data.js';

const { addToBag } = initSharedChrome();

const DROPS = {
  festive: {
    theme: 'festive',
    tag: 'Diwali Special',
    headline: 'Diwali <em>Special</em> — lights, ladoos &amp; warmth.',
    subcopy: 'Explore our festive range of saffron Ladoo candles, floral tealights, and thoughtful Diwali hampers crafted for your loved ones.',
    cta: 'Explore All Products',
    ctaHref: './catalog.html',
    mainImg: './assets/originals/ladoo-candle.jpg',
    floatImg: './assets/originals/dreamy-daisy.jpg',
    kicker: 'BESTSELLER',
    title: 'Ladoo Candle',
    price: 119,
    prodId: 'ladoo-candle'
  },
  spidey: {
    theme: 'spidey',
    tag: 'Spider-Man Hamper',
    headline: 'Spidey <em>Special</em> — curated for Marvel fans.',
    subcopy: 'Includes Daily Wishes birthday paper, Spider-Man calendar, crochet tulips, Bella Vita perfume, jar candle & Marvel keychain.',
    cta: 'Shop Spidey Hampers',
    ctaHref: './catalog.html?cat=hampers',
    mainImg: './assets/originals/spidey-story.jpg',
    floatImg: './assets/originals/spidey-hamper-large.jpg',
    kicker: 'COLLECTOR EDITION',
    title: 'Spidey Special Hamper',
    price: 999,
    prodId: 'spidey-small'
  },
  lucia: {
    theme: 'lucia',
    tag: 'Lucia Candles',
    headline: 'Lucia <em>Candles</em> — hand-poured in small batches.',
    subcopy: 'Aromatic dessert jars and botanical wax blooms inspired by masala chai, iced lattes, strawberries, and fresh daisies.',
    cta: 'Explore Lucia Candles',
    ctaHref: './catalog.html?cat=candles',
    mainImg: './assets/originals/bloom-veil.jpg',
    floatImg: './assets/originals/iced-latte.jpg',
    kicker: 'SMALL-BATCH POUR',
    title: 'Bloom Veil',
    price: 449,
    prodId: 'bloom-veil'
  }
};

// Keep Orbit 3D CTA pointing to dedicated Product Page
window.addEventListener('tohfa:orbit-active', (e) => {
  const btn = document.getElementById('orbitInspectBtn');
  if (btn && e.detail?.id) {
    btn.href = `./product.html?id=${encodeURIComponent(e.detail.id)}`;
  }
});

// 1. Hero 3-Slide Switcher + 3D Parallax
const heroStage = document.getElementById('heroStage');
const heroMainImg = document.getElementById('heroMainImg');
const heroFloatImg = document.getElementById('heroFloatImg');
let activeDropKey = 'festive';

function applyDropSlide(dropKey, animateSwap = true) {
  const drop = DROPS[dropKey];
  if (!drop) return;
  activeDropKey = dropKey;
  heroStage.dataset.theme = drop.theme || dropKey;
  document.getElementById('heroSlideTag').textContent = drop.tag;
  document.getElementById('heroHeadline').innerHTML = drop.headline;
  document.getElementById('heroSubcopy').textContent = drop.subcopy;
  const cta = document.getElementById('heroPrimaryCta');
  cta.querySelector('span').textContent = drop.cta;
  cta.href = drop.ctaHref;

  document.getElementById('chipKicker').textContent = drop.kicker;
  document.getElementById('chipTitle').textContent = drop.title;
  document.getElementById('chipPrice').textContent = `₹${drop.price}`;
  document.getElementById('heroQuickChip').href = `./product.html?id=${encodeURIComponent(drop.prodId)}`;

  if (animateSwap) {
    heroMainImg.style.opacity = '0.3';
    heroFloatImg.style.opacity = '0.3';
    setTimeout(() => {
      heroMainImg.src = drop.mainImg;
      heroFloatImg.src = drop.floatImg;
      heroMainImg.style.opacity = '1';
      heroFloatImg.style.opacity = '1';
    }, 150);
  } else {
    heroMainImg.src = drop.mainImg;
    heroFloatImg.src = drop.floatImg;
  }

  window.dispatchEvent(new CustomEvent('tohfa:theme-change', { detail: { theme: drop.theme || dropKey } }));
}

document.querySelectorAll('.drop-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.drop-tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    applyDropSlide(btn.dataset.drop, true);
  });
});

function hydrateHomepageVisuals() {
  if (HOMEPAGE_CONFIG.heroSlides) {
    for (const [k, v] of Object.entries(HOMEPAGE_CONFIG.heroSlides)) {
      if (DROPS[k]) Object.assign(DROPS[k], v);
    }
    document.querySelectorAll('.drop-tab').forEach((btn) => {
      const d = DROPS[btn.dataset.drop];
      if (d?.tag) btn.textContent = d.tag;
    });
    applyDropSlide(activeDropKey, false);
  }
  if (Array.isArray(HOMEPAGE_CONFIG.twoUpCards) && HOMEPAGE_CONFIG.twoUpCards.length >= 2) {
    const [c0, c1] = HOMEPAGE_CONFIG.twoUpCards;
    if (c0) {
      document.getElementById('twoUpLeftImg').src = c0.img;
      document.getElementById('twoUpLeftTag').textContent = c0.tag;
      document.getElementById('twoUpLeftTitle').textContent = c0.title;
      document.getElementById('twoUpLeftDesc').textContent = c0.desc;
      document.getElementById('twoUpLeftCta').textContent = `${c0.cta} →`;
      document.getElementById('twoUpLeftLink').href = c0.href;
    }
    if (c1) {
      document.getElementById('twoUpRightImg').src = c1.img;
      document.getElementById('twoUpRightTag').textContent = c1.tag;
      document.getElementById('twoUpRightTitle').textContent = c1.title;
      document.getElementById('twoUpRightDesc').textContent = c1.desc;
      document.getElementById('twoUpRightCta').textContent = `${c1.cta} →`;
      document.getElementById('twoUpRightLink').href = c1.href;
    }
  }
  if (HOMEPAGE_CONFIG.spideyFeatureImg) {
    const spImg = document.getElementById('spideyFeatureImg');
    if (spImg) spImg.src = HOMEPAGE_CONFIG.spideyFeatureImg;
  }
}

window.addEventListener('tohfa:store-hydrated', hydrateHomepageVisuals);
if (HOMEPAGE_CONFIG.heroSlides) hydrateHomepageVisuals();

const parallaxBox = document.getElementById('heroParallaxBox');
const heroFrameMain = document.getElementById('heroFrameMain');
const heroFrameFloat = document.getElementById('heroFrameFloat');
parallaxBox?.addEventListener('pointermove', (e) => {
  const rect = parallaxBox.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width - 0.5;
  const y = (e.clientY - rect.top) / rect.height - 0.5;
  heroFrameMain.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 15}deg)`;
  heroFrameFloat.style.transform = `translate3d(${x * 22}px, ${y * 18}px, 85px) rotate(${5 - x * 6}deg)`;
});
parallaxBox?.addEventListener('pointerleave', () => {
  heroFrameMain.style.transform = 'rotateY(0deg) rotateX(0deg)';
  heroFrameFloat.style.transform = 'translateZ(65px) rotate(5deg)';
});

document.querySelectorAll('.tilt-3d').forEach((card) => attachReactiveTilt(card, 10));
document.querySelectorAll('.tilt-3d-subtle').forEach((el) => attachReactiveTilt(el, 7));

// 2. New Arrivals (3 Original Bestsellers — clicking card opens product.html?id=...)
const arrivalsGrid = document.getElementById('arrivalsGrid');
function renderArrivals() {
  if (!arrivalsGrid) return;
  arrivalsGrid.innerHTML = PRODUCTS.slice(0, 3).map((p, i) => buildProductCardHTML(p, i)).join('');
  arrivalsGrid.querySelectorAll('.sku-card').forEach((card) => attachReactiveTilt(card, 9));
  arrivalsGrid.querySelectorAll('[data-quick-add]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const prod = PRODUCTS.find((x) => x.id === btn.dataset.quickAdd);
      if (prod) addToBag(prod);
    });
  });
}
renderArrivals();
loadStoreData().then(renderArrivals);

// 3. The Gifting Guide -> Links directly to product.html
const OCCASIONS = {
  diwali: {
    id: 'ladoo-candle',
    kicker: 'FESTIVE PICK',
    title: 'Ladoo Candle Box',
    text: 'Silver-leaf saffron motichoor ladoo candles—a crowd-favourite Diwali return gift and puja table centerpiece.',
    price: '₹119',
    img: './assets/originals/ladoo-candle.jpg'
  },
  birthday: {
    id: 'spidey-small',
    kicker: 'FAN FAVOURITE',
    title: 'Spidey Special Hamper',
    text: 'Complete birthday unboxing with Daily Wishes paper, calendar, crochet tulips, fragrance & collectibles.',
    price: '₹999',
    img: './assets/originals/spidey-story.jpg'
  },
  sibling: {
    id: 'custom-magazine',
    kicker: 'HEARTFELT PRINT',
    title: 'Vogue Personalised Magazine',
    text: 'Bound 16-page glossy keepsake magazine filled with childhood memories, roasts & scannable QR.',
    price: '₹449',
    img: './assets/originals/personalized-magazine.jpg'
  },
  cozy: {
    id: 'masala-chai',
    kicker: 'AROMATIC WARMTH',
    title: 'Masala Chai & Iced Latte',
    text: 'Hand-poured soy coffee & spiced chai candles that turn any reading nook into a warm cafe.',
    price: '₹199',
    img: './assets/originals/masala-chai.jpg'
  }
};

document.querySelectorAll('#occasionPills .hairline-row').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#occasionPills .hairline-row').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const data = OCCASIONS[btn.dataset.occ];
    if (!data) return;
    document.getElementById('guideImg').src = data.img;
    document.getElementById('guideKicker').textContent = data.kicker;
    document.getElementById('guideTitle').textContent = data.title;
    document.getElementById('guideText').textContent = data.text;
    document.getElementById('guidePrice').textContent = data.price;
    document.getElementById('guideLinkBtn').href = `./product.html?id=${encodeURIComponent(data.id)}`;
  });
});

// 4. Look Book / Custom Magazine Builder
const glossyMag = document.getElementById('glossyMag3D');
const EDITIONS = {
  vogue: { id: 'custom-magazine', issue: 'RAKSHA BANDHAN EDITION', masthead: 'VOGUE', sub: 'Custom Photos & Letters • Personalised Cover', img: './assets/originals/personalized-magazine.jpg' },
  spidey: { id: 'spidey-magazine', issue: 'SPIDEY BIRTHDAY SPECIAL', masthead: 'DAILY WISHES', sub: 'Customised Spider-Man Themed Magazine • 16 Pages', img: './assets/originals/spidey-magazine.jpg' },
  card: { id: 'spidey-card', issue: 'CUSTOMISED CARD EDITION', masthead: 'SPIDEY CARD', sub: 'Custom Photo & Birthday Message Card', img: './assets/originals/spidey-card.jpg' }
};
let selectedMag = { ed: 'vogue', price: 449, name: 'THE BEST SIBLING DUO' };

document.querySelectorAll('.edition-pill').forEach((pill) => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.edition-pill').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    const edKey = pill.dataset.ed;
    const ed = EDITIONS[edKey];
    selectedMag.ed = edKey;
    selectedMag.price = Number(pill.dataset.price);
    glossyMag.dataset.edition = edKey;
    document.getElementById('magIssueText').textContent = ed.issue;
    document.getElementById('magMasthead').textContent = ed.masthead;
    document.getElementById('magHeadlineSub').textContent = ed.sub;
    document.getElementById('magPreviewImg').src = ed.img;
    document.getElementById('magPriceTag').textContent = `₹${selectedMag.price}`;
    document.getElementById('magViewPageBtn').href = `./product.html?id=${encodeURIComponent(ed.id)}`;
  });
});

document.getElementById('magNameInput')?.addEventListener('input', (e) => {
  const val = e.target.value.trim().toUpperCase() || 'FOR SOMEONE SPECIAL';
  selectedMag.name = val;
  document.getElementById('magCustomName').textContent = val;
});

glossyMag?.addEventListener('pointermove', (e) => {
  const r = glossyMag.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  glossyMag.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 20}deg) scale(1.03)`;
});
glossyMag?.addEventListener('pointerleave', () => {
  glossyMag.style.transform = 'rotateY(0deg) rotateX(0deg) scale(1)';
});

document.getElementById('addMagToBagBtn')?.addEventListener('click', () => {
  addToBag({
    id: `mag-${selectedMag.ed}-${Date.now()}`,
    name: `Custom ${EDITIONS[selectedMag.ed].masthead} ("${selectedMag.name}")`,
    price: selectedMag.price
  });
});

// 5. Bulk Estimator, Who's Flexin' Scroll & Floating Drop Dismiss
document.getElementById('dismissQuickDrop')?.addEventListener('click', () => {
  document.getElementById('floatingQuickDrop')?.classList.add('dismissed');
});

document.getElementById('bulkRange')?.addEventListener('input', (e) => {
  const qty = Number(e.target.value);
  const disc = qty >= 300 ? 25 : qty >= 150 ? 20 : qty >= 75 ? 15 : qty >= 35 ? 12 : 8;
  const unit = Math.round(499 * (1 - disc / 100));
  document.getElementById('bulkQtyDisplay').textContent = `${qty} Units`;
  document.getElementById('bulkSavingsDisplay').textContent = `${disc}% OFF`;
  document.getElementById('bulkUnitDisplay').textContent = `₹${unit}`;
});

const flexinRail = document.getElementById('flexinRail');
document.getElementById('flexNextBtn')?.addEventListener('click', () => flexinRail?.scrollBy({ left: 320, behavior: 'smooth' }));
document.getElementById('flexPrevBtn')?.addEventListener('click', () => flexinRail?.scrollBy({ left: -320, behavior: 'smooth' }));

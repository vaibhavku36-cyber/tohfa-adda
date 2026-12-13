// =========================================================================
// TOHFA ADDA — Shared Catalog Data, Persistent Bag (localStorage) & Helpers
// =========================================================================

export const PRODUCTS = [
  {
    id: 'ladoo-candle',
    name: 'Ladoo Candle',
    category: 'candles',
    bestseller: true,
    price: 119,
    mrp: 199,
    tag: 'Bestseller',
    desc: 'Hand-sculpted saffron motichoor ladoo candles finished with edible-style silver varq foil and packaged in mithai gift boxes.',
    highlights: ['Warm saffron & cardamom festive scent', 'Hand-poured soy wax blend', 'Ready-to-gift mithai box packaging'],
    img: './assets/originals/ladoo-candle.jpg'
  },
  {
    id: 'dreamy-daisy',
    name: 'Dreamy Daisy',
    category: 'candles',
    bestseller: true,
    price: 60,
    mrp: 99,
    tag: 'Bestseller',
    desc: 'Delicate hand-poured daisy flower candle—ideal as festive return favours, hamper fillers, or bedside table accents.',
    highlights: ['Soft vanilla bloom fragrance', 'Compact sculpted floral silhouette', 'Bulk-friendly for wedding & event favours'],
    img: './assets/originals/dreamy-daisy.jpg'
  },
  {
    id: 'bloom-veil',
    name: 'Bloom Veil',
    category: 'candles',
    bestseller: true,
    price: 449,
    mrp: 549,
    tag: 'Bestseller',
    desc: 'Signature Lucia botanical jar candle with layered rose petals, soft white musk notes, and a long clean soy burn.',
    highlights: ['Damask rose & white musk aroma', 'Reusable frosted glass vessel', '35+ hours clean burn time'],
    img: './assets/originals/bloom-veil.jpg'
  },
  {
    id: 'iced-latte',
    name: 'Iced Latte Candle',
    category: 'candles',
    bestseller: true,
    price: 449,
    mrp: 549,
    tag: 'Bestseller',
    desc: 'Glass iced-coffee candle layered with whipped cream swirl wax and freshly roasted espresso aroma.',
    highlights: ['Roasted coffee & sweet cream scent', 'Served in ribbed iced-latte glass', 'Aesthetic desk & cafe decor piece'],
    img: './assets/originals/iced-latte.jpg'
  },
  {
    id: 'masala-chai',
    name: 'Masala Chai Candle',
    category: 'candles',
    bestseller: true,
    price: 199,
    mrp: 249,
    tag: 'Bestseller',
    desc: 'Warm spiced cardamom, crushed ginger, and milky Assam chai fragrance poured in an artisanal cup.',
    highlights: ['Authentic elaichi & adrak chai notes', 'Cozy monsoon & winter evening scent', 'Hand-poured in Varanasi'],
    img: './assets/originals/masala-chai.jpg'
  },
  {
    id: 'strawberry-jam',
    name: 'Strawberry Jam Candle',
    category: 'candles',
    bestseller: true,
    price: 349,
    mrp: 449,
    tag: 'Bestseller',
    desc: 'Playful dessert-jar candle topped with berry wax swirls and sweet sun-ripened strawberry scent.',
    highlights: ['Sweet strawberry & vanilla cream notes', 'Dessert-jar collectible glass', 'Great birthday & return gift'],
    img: './assets/originals/strawberry-jam-candle.jpg'
  },
  {
    id: 'teddy-bear',
    name: 'Teddy Bear Candle',
    category: 'candles',
    bestseller: true,
    price: 150,
    mrp: 199,
    tag: 'Bestseller',
    desc: 'Cute sculpted teddy bear candle—a favourite for birthdays, baby showers, and personalised gift boxes.',
    highlights: ['Soft baby-powder & vanilla scent', 'Intricate sculpted bear detailing', 'Gift-wrapped safely for transit'],
    img: './assets/originals/teddy-bear-candle.jpg'
  },
  {
    id: 'spidey-small',
    name: 'Spider-Man Special Hamper (Small)',
    category: 'hampers',
    bestseller: false,
    price: 999,
    mrp: 1499,
    tag: 'Collector',
    desc: 'Curated Spider-Man themed hamper featuring a scented candle, custom calendar, Marvel keychain, chocolates & keepsake card.',
    highlights: ['Custom Spider-Man desk calendar & card', 'Marbled jar candle + Marvel keychain', 'Packed in signature kraft gift box'],
    img: './assets/originals/spidey-hamper-small.jpg'
  },
  {
    id: 'spidey-large',
    name: 'Spider-Man Special Hamper (Large)',
    category: 'hampers',
    bestseller: false,
    price: 1499,
    mrp: 1999,
    tag: 'Deluxe Box',
    desc: 'Our ultimate Spider-Man collector box with Daily Wishes birthday paper, crochet tulip bouquet, Bella Vita fragrance, marbled candle & KitKat Pops.',
    highlights: ['Includes Daily Wishes custom birthday issue', 'Handmade Spider-Man crochet tulip bouquet', 'Bella Vita fragrance + KitKat Pops + calendar'],
    img: './assets/originals/spidey-hamper-large.jpg'
  },
  {
    id: 'sunflower-hamper',
    name: 'Sunflower Themed Hamper (Large)',
    category: 'hampers',
    bestseller: false,
    price: 999,
    mrp: 1199,
    tag: 'Curated',
    desc: 'Bright sunflower gifting box packed with floral candles, keepsake greeting card, gourmet treats & satin ribbon.',
    highlights: ['Sunflower-inspired artisanal candle set', 'Customisable greeting note card', 'Satin-ribboned keepsake box'],
    img: './assets/originals/sunflower-hamper-large.jpg'
  },
  {
    id: 'custom-magazine',
    name: 'Personalised Magazine',
    category: 'magazines',
    bestseller: false,
    price: 449,
    mrp: 599,
    tag: 'Signature',
    desc: 'Custom Vogue-style keepsake magazine printed on thick glossy stock with your photos, personal notes & scannable QR code.',
    highlights: ['16 glossy editorial pages customised for you', 'Digital proof shared on WhatsApp before print', 'Add Spotify / video QR code on cover'],
    img: './assets/originals/personalized-magazine.jpg'
  },
  {
    id: 'spidey-magazine',
    name: 'Customised Spider-Man Magazine',
    category: 'magazines',
    bestseller: false,
    price: 599,
    mrp: 749,
    tag: 'Fan Edition',
    desc: 'Daily Wishes Spider-Man birthday magazine personalized with your friend’s photos, comic headlines & custom wishes.',
    highlights: ['Front-page Daily Wishes custom layout', 'Ideal for birthdays & Spider-Man fans', 'WhatsApp proof approval before dispatch'],
    img: './assets/originals/spidey-magazine.jpg'
  },
  {
    id: 'spidey-card',
    name: 'Customised Spider-Man Card',
    category: 'magazines',
    bestseller: false,
    price: 149,
    mrp: 199,
    tag: 'Custom Card',
    desc: 'Heavy-cardstock Spider-Man themed birthday/celebration greeting card customized with your photo and personal message.',
    highlights: ['Matte 350 GSM cardstock print', 'Includes matching envelope', 'Custom photo + message inside'],
    img: './assets/originals/spidey-card.jpg'
  },
  {
    id: 'sunflower-crochet',
    name: 'Sunflower Crochet Bouquet',
    category: 'crochet',
    bestseller: false,
    price: 399,
    mrp: 549,
    tag: 'Forever Bloom',
    desc: 'Hand-knitted sunflower crochet bouquet wrapped in vintage newsprint paper and finished with a satin ribbon.',
    highlights: ['100% hand-crocheted soft yarn', 'Never wilts—forever keepsake bloom', 'Wrapped in aesthetic vintage kraft paper'],
    img: './assets/originals/sunflower-crochet.jpg'
  },
  {
    id: 'spidey-crochet',
    name: 'Spider-Man Crochet Tulip Bouquet',
    category: 'crochet',
    bestseller: false,
    price: 399,
    mrp: 449,
    tag: 'Fan Fav',
    desc: 'Handcrafted Spider-Man & white crochet tulip bouquet that pairs perfectly with our Spidey hampers or stands alone.',
    highlights: ['Custom Spidey-eyes + white tulip crochet', 'Wrapped in aesthetic newsprint & ribbon', 'Lightweight pan-India shipping'],
    img: './assets/originals/spidey-tulip-crochet.jpg'
  }
];

const CART_KEY = 'tohfa_adda_bag_v1';

export const STORE_CONFIG = {
  freeShippingAbove: 599,
  shippingFee: 49,
  whatsappNumber: '919214090729',
  announcementText: 'Free delivery on all orders above ₹599 • 1,000+ Handcrafted Orders Delivered • Spider-Man Hamper Is Now Live! • Handmade in Varanasi',
  razorpayEnabled: false,
  razorpayKeyId: '',
  createOrderEndpoint: '/api/orders'
};

export const COUPONS = {
  TOHFA10: { type: 'percent', value: 10, minSubtotal: 0, label: '10% OFF (TOHFA10)' },
  FESTIVE50: { type: 'flat', value: 50, minSubtotal: 499, label: '₹50 OFF on ₹499+ (FESTIVE50)' }
};

export const HOMEPAGE_CONFIG = {};
export const SITE_CONFIG = {};

export function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let _bootstrapPromise = null;
export function syncAnnouncementBar() {
  const track = document.querySelector('.top-strip-track');
  if (!track || !STORE_CONFIG.announcementText) return;
  const parts = STORE_CONFIG.announcementText
    .split(/\s*[•|]\s*/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!parts.length) return;
  const chunk = parts.map((p) => `<span>${escHtml(p)}</span>`).join('<span class="sep">/</span>');
  track.innerHTML = `${chunk}<span class="sep">/</span>${chunk}`;
}

export function syncSiteChrome() {
  const s = SITE_CONFIG;
  if (!s || !Object.keys(s).length) return;
  if (s.brandName) {
    document.querySelectorAll('.brand-wording strong').forEach((el) => (el.textContent = s.brandName));
    document.querySelectorAll('.footer-about h3').forEach((el) => (el.textContent = s.brandName));
  }
  if (s.brandTagline) {
    document.querySelectorAll('.site-header .brand-wording small').forEach((el) => {
      if (el.textContent !== 'Studio Admin' && el.textContent !== 'Store Policies') el.textContent = s.brandTagline;
    });
  }
  if (s.footerWordmark) {
    document.querySelectorAll('.footer-wordmark').forEach((el) => (el.textContent = s.footerWordmark));
  }
  const footerMeta = document.querySelectorAll('.footer-meta span');
  if (footerMeta.length >= 2) {
    if (s.footerCredit) footerMeta[0].textContent = s.footerCredit;
    if (s.footerPayments) footerMeta[1].textContent = s.footerPayments;
  }
  if (s.addressLine) {
    const p1 = document.querySelector('.footer-about p');
    if (p1 && p1.querySelector('a') === null) p1.textContent = s.addressLine;
  }
  if (s.phoneDisplay) {
    document.querySelectorAll('.footer-about a[href^="tel:"]').forEach((a) => {
      a.textContent = s.phoneDisplay;
      a.href = `tel:${s.phoneDisplay.replace(/[^\d+]/g, '')}`;
    });
  }
  if (s.instagramUrl) {
    document.querySelectorAll('.footer-links a[href*="instagram.com"]').forEach((a) => (a.href = s.instagramUrl));
  }
}

export function loadStoreData(force = false) {
  if (_bootstrapPromise && !force) return _bootstrapPromise;
  _bootstrapPromise = fetch(`./api/bootstrap?t=${Date.now()}`, { cache: 'no-store' })
    .then((res) => {
      if (!res.ok) throw new Error('Bootstrap API unavailable');
      return res.json();
    })
    .then((data) => {
      if (Array.isArray(data.products) && data.products.length > 0) {
        PRODUCTS.splice(0, PRODUCTS.length, ...data.products);
      }
      if (data.coupons && typeof data.coupons === 'object') {
        Object.keys(COUPONS).forEach((k) => delete COUPONS[k]);
        Object.assign(COUPONS, data.coupons);
      }
      if (data.settings && typeof data.settings === 'object') {
        Object.assign(STORE_CONFIG, data.settings);
        syncAnnouncementBar();
      }
      if (data.homepage && typeof data.homepage === 'object') {
        Object.keys(HOMEPAGE_CONFIG).forEach((k) => delete HOMEPAGE_CONFIG[k]);
        Object.assign(HOMEPAGE_CONFIG, data.homepage);
      }
      if (data.site && typeof data.site === 'object') {
        Object.keys(SITE_CONFIG).forEach((k) => delete SITE_CONFIG[k]);
        Object.assign(SITE_CONFIG, data.site);
        syncSiteChrome();
      }
      window.dispatchEvent(new CustomEvent('tohfa:store-hydrated'));
      return { PRODUCTS, STORE_CONFIG, COUPONS, HOMEPAGE_CONFIG, SITE_CONFIG };
    })
    .catch(() => ({ PRODUCTS, STORE_CONFIG, COUPONS, HOMEPAGE_CONFIG, SITE_CONFIG }));
  return _bootstrapPromise;
}

export function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

export function clearCart() {
  localStorage.removeItem(CART_KEY);
}

export function attachReactiveTilt(el, strength = 9) {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * strength}deg) rotateX(${-y * strength}deg) translateY(-5px)`;
    el.style.setProperty('--mx', `${(x + 0.5) * 100}%`);
    el.style.setProperty('--my', `${(y + 0.5) * 100}%`);
  });
  el.addEventListener('pointerleave', () => {
    el.style.transform = '';
  });
}

export function buildProductCardHTML(p, idx = 0) {
  const href = `./product.html?id=${encodeURIComponent(p.id)}`;
  const showTag = p.tag === 'Bestseller' || p.tag === 'Collector' || p.tag === 'Signature';
  return `
    <article class="sku-card" style="animation-delay: ${Math.min(idx * 45, 320)}ms">
      <div class="sku-media">
        <a href="${href}" class="sku-img-link" aria-label="View ${p.name}" style="display:block;width:100%;height:100%;">
          <img src="${p.img}" alt="${p.name}" />
          <div class="sku-glare"></div>
        </a>
        ${showTag ? `<span class="sku-tag" style="pointer-events:none;">${p.tag}</span>` : ''}
        <button class="sku-plus-btn" data-quick-add="${p.id}" type="button" aria-label="Quick add ${p.name}">+</button>
        <span class="sku-hover-line" aria-hidden="true"></span>
      </div>
      <div class="sku-info">
        <span class="sku-cat">${p.category}</span>
        <h3 class="sku-title"><a href="${href}" style="color:inherit;text-decoration:none;display:block;position:relative;z-index:2;">${p.name}</a></h3>
        <div class="sku-price-row">
          <span class="sku-price">₹${p.price}</span>
          <span class="sku-mrp">₹${p.mrp}</span>
        </div>
      </div>
    </article>
  `;
}

export function initSharedChrome() {
  const backdrop = document.getElementById('overlayBackdrop');
  const bagDrawer = document.getElementById('bagDrawer');
  const pinModal = document.getElementById('pincodeModal');

  function closeOverlays() {
    backdrop?.classList.remove('open');
    bagDrawer?.classList.remove('open');
    pinModal?.classList.remove('open');
    document.body.classList.remove('overlay-open');
  }

  function openBag() {
    closeOverlays();
    backdrop?.classList.add('open');
    bagDrawer?.classList.add('open');
    document.body.classList.add('overlay-open');
  }

  function renderBag() {
    const cart = getCart();
    const count = cart.reduce((s, c) => s + c.qty, 0);
    const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
    const countEl = document.getElementById('cartCount');
    const totalEl = document.getElementById('bagTotal');
    if (countEl) countEl.textContent = String(count);
    if (totalEl) totalEl.textContent = `₹${total}`;

    const meter = document.getElementById('shipMeter');
    const freeAbove = Number(STORE_CONFIG.freeShippingAbove || 599);
    if (meter) {
      if (total >= freeAbove) {
        meter.textContent = 'Unlocked free pan-India delivery!';
        meter.style.background = '#dcfce7';
        meter.style.color = '#14532d';
      } else {
        meter.textContent = `Add ₹${freeAbove - total} more for free pan-India delivery`;
        meter.style.background = 'var(--sand)';
        meter.style.color = 'var(--maroon)';
      }
    }

    const list = document.getElementById('bagItems');
    if (!list) return;
    if (cart.length === 0) {
      list.innerHTML = `<p style="color: var(--muted); font-size: 0.9rem;">Your gift bag is empty. Add candles, hampers, or a custom magazine.</p>`;
      return;
    }

    list.innerHTML = cart
      .map(
        (c, i) => `
      <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; padding:12px; border-radius:12px; background:#fff; border:1px solid var(--hairline);">
        <div>
          <strong style="font-size:0.88rem; display:block;">${escHtml(c.name)}</strong>
          <span style="font-size:0.78rem; color:var(--muted);">₹${c.price} &times; ${c.qty}</span>
        </div>
        <button class="close-btn" data-dec="${i}" type="button" aria-label="Decrease quantity">&minus;</button>
      </div>
    `
      )
      .join('');

    list.querySelectorAll('[data-dec]').forEach((b) => {
      b.addEventListener('click', () => {
        const updated = getCart();
        const idx = Number(b.dataset.dec);
        if (updated[idx].qty > 1) updated[idx].qty -= 1;
        else updated.splice(idx, 1);
        saveCart(updated);
        renderBag();
  loadStoreData().then(renderBag);
      });
    });
  }

  function addToBag(item, qty = 1) {
    if (!item) return;
    const cart = getCart();
    const existing = cart.find((c) => c.id === item.id);
    const matched = PRODUCTS.find((p) => p.id === item.id);
    const img = item.img || matched?.img || './assets/originals/ladoo-candle.jpg';
    if (existing) existing.qty += qty;
    else cart.push({ id: item.id, name: item.name, price: item.price, img, qty });
    saveCart(cart);
    renderBag();
  loadStoreData().then(renderBag);
    openBag();
  }

  renderBag();
  loadStoreData().then(renderBag);

  document.getElementById('openCartBtn')?.addEventListener('click', openBag);
  document.getElementById('closeBagBtn')?.addEventListener('click', closeOverlays);
  document.getElementById('closePinBtn')?.addEventListener('click', closeOverlays);
  backdrop?.addEventListener('click', closeOverlays);

  document.getElementById('openPincodeBtn')?.addEventListener('click', () => {
    closeOverlays();
    backdrop?.classList.add('open');
    pinModal?.classList.add('open');
    document.body.classList.add('overlay-open');
  });

  document.getElementById('pinSubmitBtn')?.addEventListener('click', () => {
    const pin = document.getElementById('pinInput')?.value.trim() || '';
    const fb = document.getElementById('pinFeedback');
    if (!fb) return;
    if (!/^\d{6}$/.test(pin)) {
      fb.style.color = '#b91c1c';
      fb.textContent = 'Enter a valid 6-digit Indian PIN code.';
      return;
    }
    fb.style.color = '#15803d';
    fb.textContent = pin.startsWith('221')
      ? `Deliverable to ${pin} in 1–2 days (Local Varanasi Express).`
      : `Deliverable to ${pin} in 3–5 business days across India.`;
    const lbl = document.getElementById('pincodeLabel');
    if (lbl) lbl.textContent = pin;
  });

  document.getElementById('checkoutWaBtn')?.addEventListener('click', () => {
    const cart = getCart();
    if (cart.length === 0) return;
    const lines = cart.map((c) => `• ${c.name} x${c.qty} (₹${c.price * c.qty})`).join('\n');
    const total = cart.reduce((s, c) => s + c.price * c.qty, 0);
    const text = encodeURIComponent(`Hi Tohfa Adda! Order details:\n${lines}\nTotal: ₹${total}`);
    window.open(`https://api.whatsapp.com/send?phone=${STORE_CONFIG.whatsappNumber}&text=${text}`, '_blank', 'noopener');
  });

  // Scroll Progress, Floating Header Morph & Reveal
  const progEl = document.getElementById('scrollProgress');
  const headerEl = document.getElementById('siteHeader');
  window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progEl && max > 0) progEl.style.width = `${(window.scrollY / max) * 100}%`;
    if (headerEl) headerEl.classList.toggle('is-floating', window.scrollY > 44);
  });

  const obs = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add('visible')),
    { threshold: 0.08 }
  );
  document.querySelectorAll('.reveal').forEach((el) => obs.observe(el));

  return { addToBag, openBag, renderBag, closeOverlays };
}

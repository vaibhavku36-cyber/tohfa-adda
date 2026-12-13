import { escHtml } from './store-data.js';

let overview = {
  metrics: { totalOrders: 0, pendingOrders: 0, totalRevenue: 0, activeProducts: 0, totalProducts: 0 },
  products: [],
  orders: [],
  coupons: [],
  settings: {}
};
let adminEmail = '';

const loginView = document.getElementById('adminLoginView');
const dashView = document.getElementById('adminDashboardView');
const logoutBtn = document.getElementById('adminLogoutBtn');
const toastEl = document.getElementById('adminToast');

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  setTimeout(() => toastEl.classList.remove('show'), 2600);
}

async function api(url, opts = {}) {
  const res = await fetch(url, {
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    ...opts
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !url.endsWith('/login')) {
    showLogin();
    throw new Error('Session expired');
  }
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function showLogin() {
  loginView.style.display = 'grid';
  dashView.style.display = 'none';
  logoutBtn.style.display = 'none';
}

function showDashboard() {
  loginView.style.display = 'none';
  dashView.style.display = 'block';
  logoutBtn.style.display = 'inline-flex';
}

async function loadOverview() {
  overview = await api('./api/admin/overview');
  renderMetrics();
  renderOrders();
  renderProducts();
  renderHomepageEditor();
  renderSiteEditor();
  renderCoupons();
  renderSettings();
}

function renderMetrics() {
  const m = overview.metrics;
  document.getElementById('kpiOrders').textContent = String(m.totalOrders || 0);
  document.getElementById('kpiPending').textContent = String(m.pendingOrders || 0);
  document.getElementById('kpiRevenue').textContent = `₹${Number(m.totalRevenue || 0).toLocaleString('en-IN')}`;
  document.getElementById('kpiProducts').textContent = `${m.activeProducts || 0} / ${m.totalProducts || 0}`;
}

function renderOrders() {
  const q = document.getElementById('orderSearchInput').value.trim().toLowerCase();
  const st = document.getElementById('orderStatusFilter').value;
  const list = (overview.orders || []).filter((o) => {
    const matchSt = st === 'all' || o.orderStatus === st;
    const matchQ =
      !q ||
      o.orderCode.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.phone.includes(q);
    return matchSt && matchQ;
  });

  const tbody = document.getElementById('ordersTableBody');
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="color:var(--muted); text-align:center; padding:32px;">No orders match this filter yet.</td></tr>`;
    return;
  }

  const statuses = ['Pending', 'Packed', 'Dispatched', 'Delivered', 'Cancelled'];
  const payStatuses = ['Pending COD', 'Awaiting UPI Confirmation', 'Awaiting Gateway', 'Paid', 'Refunded'];

  tbody.innerHTML = list
    .map((o) => {
      const dateStr = new Date(o.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
      const itemsHtml = (o.items || [])
        .map((it) => `<div>${escHtml(it.name)} &times; ${it.qty} <span style="color:var(--muted);">(₹${it.price * it.qty})</span></div>`)
        .join('');
      const waMsg = encodeURIComponent(
        `Hi ${o.customerName}! Update for your Tohfa Adda order #${o.orderCode}: Current status is ${o.orderStatus}.`
      );
      return `
        <tr>
          <td>
            <strong style="color:var(--maroon); font-family:var(--serif);">#${escHtml(o.orderCode)}</strong>
            <div style="font-size:0.74rem; color:var(--muted); margin-top:4px;">${escHtml(dateStr)}</div>
          </td>
          <td>
            <strong>${escHtml(o.customerName)}</strong> &middot; <a href="tel:${escHtml(o.phone)}" style="color:var(--maroon);">${escHtml(o.phone)}</a>
            <div style="font-size:0.78rem; color:var(--muted); margin-top:4px; max-width:240px;">
              ${escHtml(o.address)}, ${escHtml(o.city)}, ${escHtml(o.state)} - ${escHtml(o.pin)}
            </div>
          </td>
          <td>
            <div style="font-size:0.82rem; display:grid; gap:3px;">${itemsHtml}</div>
            <div style="margin-top:6px; font-size:0.74rem; color:var(--muted);">
              Wrap: <strong>${escHtml(o.wrapSeal)}</strong>
              ${o.giftNote ? `<br/>Note: "${escHtml(o.giftNote)}"` : ''}
            </div>
          </td>
          <td>
            <strong>₹${o.total}</strong>
            ${o.couponCode ? `<div style="font-size:0.72rem; color:#15803d;">Coupon ${escHtml(o.couponCode)} (-₹${o.discount})</div>` : ''}
            <div style="margin-top:6px;">
              <select class="admin-select" data-order-pay="${escHtml(o.orderCode)}" style="padding:5px 8px; font-size:0.75rem;">
                ${payStatuses.map((ps) => `<option value="${ps}" ${o.paymentStatus === ps ? 'selected' : ''}>${ps}</option>`).join('')}
              </select>
            </div>
          </td>
          <td>
            <select class="admin-select" data-order-status="${escHtml(o.orderCode)}" style="padding:6px 10px; font-size:0.8rem; font-weight:600;">
              ${statuses.map((s) => `<option value="${s}" ${o.orderStatus === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </td>
          <td>
            <a class="admin-btn-sm" href="https://api.whatsapp.com/send?phone=91${encodeURIComponent(o.phone)}&text=${waMsg}" target="_blank" rel="noopener">WhatsApp</a>
          </td>
        </tr>
      `;
    })
    .join('');

  tbody.querySelectorAll('[data-order-status]').forEach((sel) => {
    sel.addEventListener('change', async () => {
      try {
        await api(`./api/admin/orders/${encodeURIComponent(sel.dataset.orderStatus)}`, {
          method: 'PATCH',
          body: JSON.stringify({ orderStatus: sel.value })
        });
        showToast(`Order #${sel.dataset.orderStatus} marked ${sel.value}`);
        await loadOverview();
      } catch (e) {
        showToast(e.message);
      }
    });
  });

  tbody.querySelectorAll('[data-order-pay]').forEach((sel) => {
    sel.addEventListener('change', async () => {
      try {
        await api(`./api/admin/orders/${encodeURIComponent(sel.dataset.orderPay)}`, {
          method: 'PATCH',
          body: JSON.stringify({ paymentStatus: sel.value })
        });
        showToast(`Payment updated for #${sel.dataset.orderPay}`);
        await loadOverview();
      } catch (e) {
        showToast(e.message);
      }
    });
  });
}

function renderProducts() {
  const q = document.getElementById('prodSearchInput').value.trim().toLowerCase();
  const cat = document.getElementById('prodCatFilter').value;
  const list = (overview.products || []).filter((p) => {
    const matchCat = cat === 'all' || p.category === cat;
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const tbody = document.getElementById('productsTableBody');
  tbody.innerHTML = list
    .map(
      (p) => `
    <tr>
      <td>
        <div style="display:flex; gap:12px; align-items:center;">
          <img class="prod-thumb" src="${escHtml(p.img)}" alt="${escHtml(p.name)}" />
          <div>
            <strong>${escHtml(p.name)}</strong>
            <div style="font-size:0.74rem; color:var(--muted);">${escHtml(p.id)} &middot; ${escHtml(p.tag || 'Standard')}</div>
          </div>
        </div>
      </td>
      <td style="text-transform:capitalize;">${escHtml(p.category)}</td>
      <td>
        <strong>₹${p.price}</strong>
        <span style="font-size:0.76rem; color:var(--muted); text-decoration:line-through; margin-left:6px;">₹${p.mrp}</span>
      </td>
      <td>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button class="admin-btn-sm" data-toggle-stock="${escHtml(p.id)}" type="button">
            <span class="status-pill ${p.inStock ? 'ok' : 'muted'}">${p.inStock ? 'In Stock' : 'Hidden'}</span>
          </button>
          <button class="admin-btn-sm" data-toggle-best="${escHtml(p.id)}" type="button">
            ${p.bestseller ? 'Bestseller' : 'Regular'}
          </button>
        </div>
      </td>
      <td>
        <div style="display:flex; gap:8px;">
          <button class="admin-btn-sm" data-edit-prod="${escHtml(p.id)}" type="button">Edit</button>
          <button class="admin-btn-sm danger" data-del-prod="${escHtml(p.id)}" type="button">Delete</button>
        </div>
      </td>
    </tr>
  `
    )
    .join('');

  tbody.querySelectorAll('[data-toggle-stock]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const p = overview.products.find((x) => x.id === btn.dataset.toggleStock);
      if (!p) return;
      await api(`./api/admin/products/${encodeURIComponent(p.id)}`, {
        method: 'PUT',
        body: JSON.stringify({ inStock: !p.inStock })
      });
      showToast(`${p.name} ${!p.inStock ? 'published' : 'hidden'}`);
      await loadOverview();
    });
  });

  tbody.querySelectorAll('[data-toggle-best]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const p = overview.products.find((x) => x.id === btn.dataset.toggleBest);
      if (!p) return;
      await api(`./api/admin/products/${encodeURIComponent(p.id)}`, {
        method: 'PUT',
        body: JSON.stringify({ bestseller: !p.bestseller })
      });
      showToast(`Updated ${p.name}`);
      await loadOverview();
    });
  });

  tbody.querySelectorAll('[data-edit-prod]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = overview.products.find((x) => x.id === btn.dataset.editProd);
      if (p) openProductModal(p);
    });
  });

  tbody.querySelectorAll('[data-del-prod]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const pid = btn.dataset.delProd;
      if (btn.dataset.armed !== '1') {
        btn.dataset.armed = '1';
        btn.textContent = 'Confirm?';
        btn.style.background = '#fef2f2';
        setTimeout(() => {
          if (btn.isConnected) {
            btn.dataset.armed = '0';
            btn.textContent = 'Delete';
            btn.style.background = '';
          }
        }, 3500);
        return;
      }
      await api(`./api/admin/products/${encodeURIComponent(pid)}`, { method: 'DELETE' });
      showToast(`Deleted ${pid}`);
      await loadOverview();
    });
  });
}

function renderCoupons() {
  const tbody = document.getElementById('couponsTableBody');
  const list = overview.coupons || [];
  tbody.innerHTML = list
    .map(
      (c) => `
    <tr>
      <td><strong>${escHtml(c.code)}</strong></td>
      <td>${c.type === 'percent' ? `${c.value}% OFF` : `₹${c.value} OFF`} ${c.minSubtotal ? `(Min ₹${c.minSubtotal})` : ''}</td>
      <td>
        <button class="admin-btn-sm" data-toggle-coupon="${escHtml(c.code)}" type="button">
          <span class="status-pill ${c.active ? 'ok' : 'muted'}">${c.active ? 'Active' : 'Paused'}</span>
        </button>
      </td>
      <td><button class="admin-btn-sm danger" data-del-coupon="${escHtml(c.code)}" type="button">Delete</button></td>
    </tr>
  `
    )
    .join('');

  tbody.querySelectorAll('[data-toggle-coupon]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.dataset.toggleCoupon;
      const cur = list.find((c) => c.code === code);
      await api(`./api/admin/coupons/${encodeURIComponent(code)}`, {
        method: 'PATCH',
        body: JSON.stringify({ active: !cur.active })
      });
      showToast(`Coupon ${code} ${!cur.active ? 'activated' : 'paused'}`);
      await loadOverview();
    });
  });

  tbody.querySelectorAll('[data-del-coupon]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const code = btn.dataset.delCoupon;
      await api(`./api/admin/coupons/${encodeURIComponent(code)}`, { method: 'DELETE' });
      showToast(`Removed coupon ${code}`);
      await loadOverview();
    });
  });
}

function renderSettings() {
  const s = overview.settings || {};
  document.getElementById('setFreeShip').value = s.freeShippingAbove ?? 599;
  document.getElementById('setShipFee').value = s.shippingFee ?? 49;
  document.getElementById('setWhatsapp').value = s.whatsappNumber ?? '919214090729';
  document.getElementById('setMarquee').value = s.announcementText ?? '';
  document.getElementById('adminEmailDisplay').textContent = adminEmail;
}

// Homepage & 360° Orbit Editor
let hpDraft = null;

async function uploadImageToServer(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const up = await api('./api/admin/upload', {
          method: 'POST',
          body: JSON.stringify({ filename: file.name, dataUrl: reader.result })
        });
        resolve(up.url);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

function bindImageControl(urlInputEl, previewEl, fileInputEl, onUpdate) {
  urlInputEl.oninput = () => {
    const val = urlInputEl.value.trim();
    if (val) previewEl.src = val;
    onUpdate(val);
  };
  fileInputEl.onchange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadImageToServer(file);
      urlInputEl.value = url;
      previewEl.src = url;
      onUpdate(url);
      showToast('Photo uploaded');
    } catch (err) {
      showToast(err.message);
    }
  };
}

function syncHeroFieldsFromSlide() {
  if (!hpDraft?.heroSlides) return;
  const key = document.getElementById('hpSlideKey').value;
  const s = hpDraft.heroSlides[key];
  if (!s) return;
  document.getElementById('hpSlideTag').value = s.tag || '';
  document.getElementById('hpSlideHeadline').value = s.headline || '';
  document.getElementById('hpSlideSubcopy').value = s.subcopy || '';
  document.getElementById('hpSlideCta').value = s.cta || '';
  document.getElementById('hpSlideCtaHref').value = s.ctaHref || './catalog.html';
  document.getElementById('hpMainImg').value = s.mainImg || '';
  document.getElementById('hpMainPreview').src = s.mainImg || './assets/originals/ladoo-candle.jpg';
  document.getElementById('hpFloatImg').value = s.floatImg || '';
  document.getElementById('hpFloatPreview').src = s.floatImg || './assets/originals/dreamy-daisy.jpg';
  document.getElementById('hpSlideProd').value = s.prodId || 'ladoo-candle';
}

function renderHomepageEditor() {
  if (!overview.homepage) return;
  hpDraft = JSON.parse(JSON.stringify(overview.homepage));
  const prods = overview.products || [];

  // 1. Hero Slides & Quick Drop
  document.getElementById('hpHeroRating').value = hpDraft.heroRating || '';
  document.getElementById('hpHeroRating').oninput = (e) => (hpDraft.heroRating = e.target.value);

  const slideProdSel = document.getElementById('hpSlideProd');
  slideProdSel.innerHTML = prods
    .map((p) => `<option value="${escHtml(p.id)}">${escHtml(p.name)} (₹${p.price})</option>`)
    .join('');

  syncHeroFieldsFromSlide();
  document.getElementById('hpSlideKey').onchange = syncHeroFieldsFromSlide;

  const updateCurrentSlide = (fn) => {
    const k = document.getElementById('hpSlideKey').value;
    if (hpDraft.heroSlides?.[k]) fn(hpDraft.heroSlides[k]);
  };
  document.getElementById('hpSlideTag').oninput = (e) => updateCurrentSlide((s) => (s.tag = e.target.value));
  document.getElementById('hpSlideHeadline').oninput = (e) => updateCurrentSlide((s) => (s.headline = e.target.value));
  document.getElementById('hpSlideSubcopy').oninput = (e) => updateCurrentSlide((s) => (s.subcopy = e.target.value));
  document.getElementById('hpSlideCta').oninput = (e) => updateCurrentSlide((s) => (s.cta = e.target.value));
  document.getElementById('hpSlideCtaHref').oninput = (e) => updateCurrentSlide((s) => (s.ctaHref = e.target.value));
  slideProdSel.onchange = (e) => {
    const p = prods.find((x) => x.id === e.target.value);
    updateCurrentSlide((s) => {
      s.prodId = e.target.value;
      if (p) {
        s.title = p.name;
        s.price = p.price;
      }
    });
  };
  bindImageControl(document.getElementById('hpMainImg'), document.getElementById('hpMainPreview'), document.getElementById('hpMainFile'), (v) => updateCurrentSlide((s) => (s.mainImg = v)));
  bindImageControl(document.getElementById('hpFloatImg'), document.getElementById('hpFloatPreview'), document.getElementById('hpFloatFile'), (v) => updateCurrentSlide((s) => (s.floatImg = v)));

  const fd = hpDraft.floatingDrop || (hpDraft.floatingDrop = {});
  document.getElementById('hpDropLabel').value = fd.label || 'Featured Drop';
  document.getElementById('hpDropTitle').value = fd.title || '';
  document.getElementById('hpDropImg').value = fd.img || './assets/originals/ladoo-candle.jpg';
  document.getElementById('hpDropPreview').src = fd.img || './assets/originals/ladoo-candle.jpg';
  document.getElementById('hpDropHref').value = fd.href || './product.html?id=ladoo-candle';
  document.getElementById('hpDropLabel').oninput = (e) => (fd.label = e.target.value);
  document.getElementById('hpDropTitle').oninput = (e) => (fd.title = e.target.value);
  document.getElementById('hpDropHref').oninput = (e) => (fd.href = e.target.value);
  bindImageControl(document.getElementById('hpDropImg'), document.getElementById('hpDropPreview'), document.getElementById('hpDropFile'), (v) => (fd.img = v));

  // 2. Sections & Featured
  const pf = hpDraft.perfectIntro || (hpDraft.perfectIntro = {});
  document.getElementById('hpPerfKicker').value = pf.kicker || '';
  document.getElementById('hpPerfHeading').value = pf.heading || '';
  document.getElementById('hpPerfLead').value = pf.lead || '';
  document.getElementById('hpPerfCta').value = pf.ctaText || '';
  document.getElementById('hpPerfHref').value = pf.ctaHref || './catalog.html';
  document.getElementById('hpPerfKicker').oninput = (e) => (pf.kicker = e.target.value);
  document.getElementById('hpPerfHeading').oninput = (e) => (pf.heading = e.target.value);
  document.getElementById('hpPerfLead').oninput = (e) => (pf.lead = e.target.value);
  document.getElementById('hpPerfCta').oninput = (e) => (pf.ctaText = e.target.value);
  document.getElementById('hpPerfHref').oninput = (e) => (pf.ctaHref = e.target.value);

  const c0 = hpDraft.twoUpCards?.[0] || {};
  const c1 = hpDraft.twoUpCards?.[1] || {};
  document.getElementById('hpTwo0Title').value = c0.title || '';
  document.getElementById('hpTwo0Tag').value = c0.tag || '';
  document.getElementById('hpTwo0Desc').value = c0.desc || '';
  document.getElementById('hpTwo0Cta').value = c0.cta || '';
  document.getElementById('hpTwo0Href').value = c0.href || '';
  document.getElementById('hpTwo0Img').value = c0.img || '';
  document.getElementById('hpTwo0Preview').src = c0.img || './assets/originals/bloom-veil.jpg';
  document.getElementById('hpTwo0Title').oninput = (e) => (c0.title = e.target.value);
  document.getElementById('hpTwo0Tag').oninput = (e) => (c0.tag = e.target.value);
  document.getElementById('hpTwo0Desc').oninput = (e) => (c0.desc = e.target.value);
  document.getElementById('hpTwo0Cta').oninput = (e) => (c0.cta = e.target.value);
  document.getElementById('hpTwo0Href').oninput = (e) => (c0.href = e.target.value);
  bindImageControl(document.getElementById('hpTwo0Img'), document.getElementById('hpTwo0Preview'), document.getElementById('hpTwo0File'), (v) => (c0.img = v));

  document.getElementById('hpTwo1Title').value = c1.title || '';
  document.getElementById('hpTwo1Tag').value = c1.tag || '';
  document.getElementById('hpTwo1Desc').value = c1.desc || '';
  document.getElementById('hpTwo1Cta').value = c1.cta || '';
  document.getElementById('hpTwo1Href').value = c1.href || '';
  document.getElementById('hpTwo1Img').value = c1.img || '';
  document.getElementById('hpTwo1Preview').src = c1.img || './assets/originals/sunflower-hamper-large.jpg';
  document.getElementById('hpTwo1Title').oninput = (e) => (c1.title = e.target.value);
  document.getElementById('hpTwo1Tag').oninput = (e) => (c1.tag = e.target.value);
  document.getElementById('hpTwo1Desc').oninput = (e) => (c1.desc = e.target.value);
  document.getElementById('hpTwo1Cta').oninput = (e) => (c1.cta = e.target.value);
  document.getElementById('hpTwo1Href').oninput = (e) => (c1.href = e.target.value);
  bindImageControl(document.getElementById('hpTwo1Img'), document.getElementById('hpTwo1Preview'), document.getElementById('hpTwo1File'), (v) => (c1.img = v));

  const sf = hpDraft.spideyFeature || (hpDraft.spideyFeature = {});
  document.getElementById('hpSpideyKicker').value = sf.kicker || '';
  document.getElementById('hpSpideyHeading').value = sf.heading || '';
  document.getElementById('hpSpideyLead').value = sf.lead || '';
  document.getElementById('hpSpideyFloatTag').value = sf.floatTag || '';
  document.getElementById('hpSpideyBullets').value = (sf.bullets || []).join('\n');
  document.getElementById('hpSpideyBtn1Text').value = sf.btn1Text || '';
  document.getElementById('hpSpideyBtn1Href').value = sf.btn1Href || '';
  document.getElementById('hpSpideyBtn2Text').value = sf.btn2Text || '';
  document.getElementById('hpSpideyBtn2Href').value = sf.btn2Href || '';
  document.getElementById('hpSpideyImg').value = sf.img || hpDraft.spideyFeatureImg || './assets/originals/spidey-story.jpg';
  document.getElementById('hpSpideyPreview').src = sf.img || hpDraft.spideyFeatureImg || './assets/originals/spidey-story.jpg';
  document.getElementById('hpSpideyKicker').oninput = (e) => (sf.kicker = e.target.value);
  document.getElementById('hpSpideyHeading').oninput = (e) => (sf.heading = e.target.value);
  document.getElementById('hpSpideyLead').oninput = (e) => (sf.lead = e.target.value);
  document.getElementById('hpSpideyFloatTag').oninput = (e) => (sf.floatTag = e.target.value);
  document.getElementById('hpSpideyBullets').oninput = (e) => (sf.bullets = e.target.value.split('\n').map((l) => l.trim()).filter(Boolean));
  document.getElementById('hpSpideyBtn1Text').oninput = (e) => (sf.btn1Text = e.target.value);
  document.getElementById('hpSpideyBtn1Href').oninput = (e) => (sf.btn1Href = e.target.value);
  document.getElementById('hpSpideyBtn2Text').oninput = (e) => (sf.btn2Text = e.target.value);
  document.getElementById('hpSpideyBtn2Href').oninput = (e) => (sf.btn2Href = e.target.value);
  bindImageControl(document.getElementById('hpSpideyImg'), document.getElementById('hpSpideyPreview'), document.getElementById('hpSpideyFile'), (v) => {
    sf.img = v;
    hpDraft.spideyFeatureImg = v;
  });

  const ah = hpDraft.arrivalsHeader || (hpDraft.arrivalsHeader = {});
  document.getElementById('hpArrKicker').value = ah.kicker || '';
  document.getElementById('hpArrHeading').value = ah.heading || '';
  document.getElementById('hpArrKicker').oninput = (e) => (ah.kicker = e.target.value);
  document.getElementById('hpArrHeading').oninput = (e) => (ah.heading = e.target.value);

  const gh = hpDraft.guideHeader || (hpDraft.guideHeader = {});
  document.getElementById('hpGuideKicker').value = gh.kicker || '';
  document.getElementById('hpGuideHeading').value = gh.heading || '';
  document.getElementById('hpGuideDesc').value = gh.desc || '';
  document.getElementById('hpGuideKicker').oninput = (e) => (gh.kicker = e.target.value);
  document.getElementById('hpGuideHeading').oninput = (e) => (gh.heading = e.target.value);
  document.getElementById('hpGuideDesc').oninput = (e) => (gh.desc = e.target.value);

  const lb = hpDraft.lookbookHeader || (hpDraft.lookbookHeader = {});
  document.getElementById('hpLbKicker').value = lb.kicker || '';
  document.getElementById('hpLbHeading').value = lb.heading || '';
  document.getElementById('hpLbDesc').value = lb.desc || '';
  document.getElementById('hpLbKicker').oninput = (e) => (lb.kicker = e.target.value);
  document.getElementById('hpLbHeading').oninput = (e) => (lb.heading = e.target.value);
  document.getElementById('hpLbDesc').oninput = (e) => (lb.desc = e.target.value);

  const corp = hpDraft.corporate || (hpDraft.corporate = {});
  document.getElementById('hpCorpKicker').value = corp.kicker || '';
  document.getElementById('hpCorpHeading').value = corp.heading || '';
  document.getElementById('hpCorpDesc').value = corp.desc || '';
  document.getElementById('hpCorpCta').value = corp.ctaText || '';
  document.getElementById('hpCorpKicker').oninput = (e) => (corp.kicker = e.target.value);
  document.getElementById('hpCorpHeading').oninput = (e) => (corp.heading = e.target.value);
  document.getElementById('hpCorpDesc').oninput = (e) => (corp.desc = e.target.value);
  document.getElementById('hpCorpCta').oninput = (e) => (corp.ctaText = e.target.value);

  // 3. 360° Orbit Controls
  const oh = hpDraft.orbitHeader || (hpDraft.orbitHeader = {});
  document.getElementById('hpOrbitKicker').value = oh.kicker || '';
  document.getElementById('hpOrbitHeading').value = oh.heading || '';
  document.getElementById('hpOrbitSub').value = oh.sub || '';
  document.getElementById('hpOrbitKicker').oninput = (e) => (oh.kicker = e.target.value);
  document.getElementById('hpOrbitHeading').oninput = (e) => (oh.heading = e.target.value);
  document.getElementById('hpOrbitSub').oninput = (e) => (oh.sub = e.target.value);

  const autoSpinEl = document.getElementById('hpOrbitAutoSpin');
  const spinSpeedEl = document.getElementById('hpOrbitSpeed');
  autoSpinEl.checked = hpDraft.orbitAutoSpin !== false;
  spinSpeedEl.value = String(hpDraft.orbitSpinSpeed ?? 0.0012);
  autoSpinEl.onchange = () => (hpDraft.orbitAutoSpin = autoSpinEl.checked);
  spinSpeedEl.onchange = () => (hpDraft.orbitSpinSpeed = Number(spinSpeedEl.value));

  const grid = document.getElementById('orbitCardsEditorGrid');
  const items = hpDraft.orbitItems || [];
  grid.innerHTML = items
    .map(
      (item, idx) => `
    <div style="padding:14px; border:1px solid var(--hairline); border-radius:12px; display:grid; gap:10px; background:#fdfaf3; min-width:0;">
      <div style="display:flex; gap:12px; align-items:center; min-width:0;">
        <img id="orbPrev${idx}" class="prod-thumb" src="${escHtml(item.img)}" alt="Orbit ${idx + 1}" />
        <div style="flex:1; min-width:0;">
          <strong style="font-size:0.84rem; color:var(--maroon);">360&deg; Card ${idx + 1}</strong>
          <select id="orbProd${idx}" class="admin-select" style="margin-top:4px; padding:6px 8px; font-size:0.8rem;">
            ${prods.map((p) => `<option value="${escHtml(p.id)}" ${p.id === item.id ? 'selected' : ''}>Link: ${escHtml(p.name)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-grid-2">
        <input id="orbPill${idx}" class="admin-input" type="text" value="${escHtml(item.pillLabel || item.title)}" placeholder="Button label" />
        <input id="orbTag${idx}" class="admin-input" type="text" value="${escHtml(item.tag || '')}" placeholder="Badge e.g. Bestseller • ₹119" />
      </div>
      <input id="orbTitle${idx}" class="admin-input" type="text" value="${escHtml(item.title || '')}" placeholder="Headline in 360 HUD" />
      <div class="upload-row">
        <span style="font-size:0.74rem; color:var(--muted); font-weight:700;">Photo</span>
        <input id="orbImg${idx}" class="admin-input" type="text" value="${escHtml(item.img)}" />
        <label class="upload-pill">Upload<input id="orbFile${idx}" type="file" hidden accept="image/png,image/jpeg,image/webp" /></label>
      </div>
    </div>
  `
    )
    .join('');

  items.forEach((item, idx) => {
    document.getElementById(`orbProd${idx}`).onchange = (e) => {
      item.id = e.target.value;
      const p = prods.find((x) => x.id === item.id);
      if (p) {
        item.title = p.name;
        item.pillLabel = p.name;
        item.tag = `${p.tag || 'Handcrafted'} • ₹${p.price}`;
        document.getElementById(`orbTitle${idx}`).value = item.title;
        document.getElementById(`orbPill${idx}`).value = item.pillLabel;
        document.getElementById(`orbTag${idx}`).value = item.tag;
      }
    };
    document.getElementById(`orbPill${idx}`).oninput = (e) => (item.pillLabel = e.target.value);
    document.getElementById(`orbTitle${idx}`).oninput = (e) => (item.title = e.target.value);
    document.getElementById(`orbTag${idx}`).oninput = (e) => (item.tag = e.target.value);
    bindImageControl(document.getElementById(`orbImg${idx}`), document.getElementById(`orbPrev${idx}`), document.getElementById(`orbFile${idx}`), (v) => (item.img = v));
  });

  // 4. Gallery & Reviews
  const fl = hpDraft.flexin || (hpDraft.flexin = { cards: [] });
  document.getElementById('hpFlexKicker').value = fl.kicker || '';
  document.getElementById('hpFlexHeading').value = fl.heading || '';
  document.getElementById('hpFlexKicker').oninput = (e) => (fl.kicker = e.target.value);
  document.getElementById('hpFlexHeading').oninput = (e) => (fl.heading = e.target.value);
  const flexCards = fl.cards || [];
  document.getElementById('flexinEditorGrid').innerHTML = flexCards
    .map(
      (fc, idx) => `
    <div style="padding:12px; border:1px solid var(--hairline); border-radius:10px; display:grid; gap:8px; background:#fdfaf3; min-width:0;">
      <strong style="font-size:0.82rem; color:var(--maroon);">Tile ${idx + 1}</strong>
      <div class="form-grid-2">
        <input id="flCap${idx}" class="admin-input" type="text" value="${escHtml(fc.caption)}" placeholder="Caption" />
        <input id="flHref${idx}" class="admin-input" type="text" value="${escHtml(fc.href)}" placeholder="Link" />
      </div>
      <div class="upload-row">
        <img id="flPrev${idx}" class="prod-thumb" src="${escHtml(fc.img)}" alt="Tile ${idx + 1}" />
        <input id="flImg${idx}" class="admin-input" type="text" value="${escHtml(fc.img)}" />
        <label class="upload-pill">Upload<input id="flFile${idx}" type="file" hidden accept="image/png,image/jpeg,image/webp" /></label>
      </div>
    </div>
  `
    )
    .join('');
  flexCards.forEach((fc, idx) => {
    document.getElementById(`flCap${idx}`).oninput = (e) => (fc.caption = e.target.value);
    document.getElementById(`flHref${idx}`).oninput = (e) => (fc.href = e.target.value);
    bindImageControl(document.getElementById(`flImg${idx}`), document.getElementById(`flPrev${idx}`), document.getElementById(`flFile${idx}`), (v) => (fc.img = v));
  });

  const rv = hpDraft.reviewsSection || (hpDraft.reviewsSection = { items: [] });
  document.getElementById('hpRevKicker').value = rv.kicker || '';
  document.getElementById('hpRevHeading').value = rv.heading || '';
  document.getElementById('hpRevScore').value = rv.score || '5.0';
  document.getElementById('hpRevKicker').oninput = (e) => (rv.kicker = e.target.value);
  document.getElementById('hpRevHeading').oninput = (e) => (rv.heading = e.target.value);
  document.getElementById('hpRevScore').oninput = (e) => (rv.score = e.target.value);
  const revItems = rv.items || [];
  document.getElementById('reviewsEditorGrid').innerHTML = revItems
    .map(
      (r, idx) => `
    <div style="padding:12px; border:1px solid var(--hairline); border-radius:10px; display:grid; gap:8px; background:#fdfaf3; min-width:0;">
      <strong style="font-size:0.82rem; color:var(--maroon);">Review ${idx + 1}</strong>
      <textarea id="rvQuote${idx}" class="admin-textarea" rows="2">${escHtml(r.quote)}</textarea>
      <div class="form-grid-2">
        <input id="rvAuth${idx}" class="admin-input" type="text" value="${escHtml(r.author)}" placeholder="Reviewer Name" />
        <input id="rvMeta${idx}" class="admin-input" type="text" value="${escHtml(r.meta)}" placeholder="Date • Google" />
      </div>
    </div>
  `
    )
    .join('');
  revItems.forEach((r, idx) => {
    document.getElementById(`rvQuote${idx}`).oninput = (e) => (r.quote = e.target.value);
    document.getElementById(`rvAuth${idx}`).oninput = (e) => (r.author = e.target.value);
    document.getElementById(`rvMeta${idx}`).oninput = (e) => (r.meta = e.target.value);
  });

  // 5. Tickers & Section Visibility
  const tk = hpDraft.tickers || (hpDraft.tickers = ['', '', '', '']);
  [0, 1, 2, 3].forEach((i) => {
    const el = document.getElementById(`hpTicker${i}`);
    el.value = tk[i] || '';
    el.oninput = (e) => (tk[i] = e.target.value);
  });

  const vis = hpDraft.visibility || (hpDraft.visibility = {});
  const visLabels = [
    ['perfectGifting', 'Perfect Gifting & 2-Up Showcase'],
    ['orbitGallery', '360° 3D Spinning Collection'],
    ['newArrivals', 'New Arrivals Product Grid'],
    ['giftingGuide', 'The Gifting Guide (Occasion Picker)'],
    ['spideySpecial', 'Featured Spotlight (Spidey Special)'],
    ['lookbook', 'Look Book (3D Glossy Magazine Customizer)'],
    ['corporate', 'Corporate & Wedding Bulk Orders'],
    ['whosFlexin', "Who's Flexin' Gallery Rail"],
    ['reviews', 'Our Google Reviews'],
    ['floatingDrop', 'Bottom-Left Floating Drop Widget']
  ];
  document.getElementById('visibilityTogglesList').innerHTML = visLabels
    .map(
      ([k, label]) => `
    <label class="vis-row">
      <span>${escHtml(label)}</span>
      <input type="checkbox" data-vis-key="${k}" ${vis[k] !== false ? 'checked' : ''} style="width:18px; height:18px; accent-color:var(--maroon); cursor:pointer;" />
    </label>
  `
    )
    .join('');
  document.querySelectorAll('[data-vis-key]').forEach((cb) => {
    cb.onchange = () => (vis[cb.dataset.visKey] = cb.checked);
  });
}

// Homepage Subtabs
const hpSubMap = {
  hero: document.getElementById('hpSubHero'),
  orbit: document.getElementById('hpSubOrbit'),
  sections: document.getElementById('hpSubSections'),
  gallery: document.getElementById('hpSubGallery'),
  tickers: document.getElementById('hpSubTickers')
};
document.querySelectorAll('.hp-subtab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.hp-subtab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    Object.entries(hpSubMap).forEach(([k, el]) => {
      if (el) el.style.display = k === btn.dataset.hpsub ? (k === 'hero' || k === 'tickers' ? 'grid' : 'block') : 'none';
    });
  });
});

document.getElementById('saveHomepageBtn').addEventListener('click', async () => {
  if (!hpDraft) return;
  try {
    await api('./api/admin/homepage', {
      method: 'PUT',
      body: JSON.stringify(hpDraft)
    });
    showToast('All homepage changes saved live');
    await loadOverview();
  } catch (err) {
    showToast(err.message);
  }
});

document.getElementById('resetHomepageBtn').addEventListener('click', async () => {
  const btn = document.getElementById('resetHomepageBtn');
  if (btn.dataset.armed !== '1') {
    btn.dataset.armed = '1';
    btn.textContent = 'Confirm Reset?';
    setTimeout(() => {
      if (btn.isConnected) {
        btn.dataset.armed = '0';
        btn.textContent = 'Reset Defaults';
      }
    }, 3500);
    return;
  }
  btn.dataset.armed = '0';
  btn.textContent = 'Reset Defaults';
  await api('./api/admin/homepage', { method: 'PUT', body: JSON.stringify({ reset: true }) });
  showToast('Homepage reset to default studio layout');
  await loadOverview();
});

// Product Modal Logic
const modal = document.getElementById('productModal');
function openProductModal(prod = null) {
  document.getElementById('prodModalTitle').textContent = prod ? `Edit ${prod.name}` : 'Add New Product';
  document.getElementById('pmEditId').value = prod ? prod.id : '';
  document.getElementById('pmName').value = prod ? prod.name : '';
  document.getElementById('pmCategory').value = prod ? prod.category : 'candles';
  document.getElementById('pmPrice').value = prod ? prod.price : '';
  document.getElementById('pmMrp').value = prod ? prod.mrp : '';
  document.getElementById('pmTag').value = prod ? prod.tag : 'Studio Drop';
  document.getElementById('pmImgUrl').value = prod ? prod.img : './assets/originals/ladoo-candle.jpg';
  document.getElementById('pmImgPreview').src = prod ? prod.img : './assets/originals/ladoo-candle.jpg';
  document.getElementById('pmDesc').value = prod ? prod.desc : '';
  document.getElementById('pmHighlights').value = prod ? (prod.highlights || []).join('\n') : '';
  document.getElementById('pmInStock').checked = prod ? !!prod.inStock : true;
  document.getElementById('pmBestseller').checked = prod ? !!prod.bestseller : false;
  document.getElementById('pmImgFile').value = '';
  modal.classList.add('open');
}

document.getElementById('openAddProductBtn').addEventListener('click', () => openProductModal(null));
document.getElementById('closeProductModal').addEventListener('click', () => modal.classList.remove('open'));
document.getElementById('cancelProductModal').addEventListener('click', () => modal.classList.remove('open'));

document.getElementById('pmImgUrl').addEventListener('input', (e) => {
  document.getElementById('pmImgPreview').src = e.target.value.trim() || './assets/originals/ladoo-candle.jpg';
});

document.getElementById('pmImgFile').addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const up = await api('./api/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ filename: file.name, dataUrl: reader.result })
      });
      document.getElementById('pmImgUrl').value = up.url;
      document.getElementById('pmImgPreview').src = up.url;
      showToast('Image uploaded to server');
    } catch (err) {
      showToast(err.message);
    }
  };
  reader.readAsDataURL(file);
});

document.getElementById('productModalForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const editId = document.getElementById('pmEditId').value;
  const payload = {
    name: document.getElementById('pmName').value.trim(),
    category: document.getElementById('pmCategory').value,
    price: Number(document.getElementById('pmPrice').value),
    mrp: Number(document.getElementById('pmMrp').value),
    tag: document.getElementById('pmTag').value.trim(),
    img: document.getElementById('pmImgUrl').value.trim(),
    desc: document.getElementById('pmDesc').value.trim(),
    highlights: document.getElementById('pmHighlights').value,
    inStock: document.getElementById('pmInStock').checked,
    bestseller: document.getElementById('pmBestseller').checked
  };
  try {
    if (editId) {
      await api(`./api/admin/products/${encodeURIComponent(editId)}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      showToast(`Saved ${payload.name}`);
    } else {
      await api('./api/admin/products', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      showToast(`Added ${payload.name}`);
    }
    modal.classList.remove('open');
    await loadOverview();
  } catch (err) {
    showToast(err.message);
  }
});

// Coupons & Settings Forms
document.getElementById('createCouponForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    const code = document.getElementById('cpCode').value.trim().toUpperCase();
    await api('./api/admin/coupons', {
      method: 'POST',
      body: JSON.stringify({
        code,
        type: document.getElementById('cpType').value,
        value: Number(document.getElementById('cpValue').value),
        minSubtotal: Number(document.getElementById('cpMin').value || 0),
        label: document.getElementById('cpLabel').value.trim()
      })
    });
    e.target.reset();
    showToast(`Coupon ${code} published`);
    await loadOverview();
  } catch (err) {
    showToast(err.message);
  }
});

document.getElementById('settingsForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await api('./api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({
        freeShippingAbove: Number(document.getElementById('setFreeShip').value),
        shippingFee: Number(document.getElementById('setShipFee').value),
        whatsappNumber: document.getElementById('setWhatsapp').value.trim(),
        announcementText: document.getElementById('setMarquee').value.trim()
      })
    });
    showToast('Store settings saved live');
    await loadOverview();
  } catch (err) {
    showToast(err.message);
  }
});

document.getElementById('passwordForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  try {
    await api('./api/admin/password', {
      method: 'POST',
      body: JSON.stringify({
        currentPassword: document.getElementById('pwCurrent').value,
        newPassword: document.getElementById('pwNew').value
      })
    });
    e.target.reset();
    showToast('Admin password updated');
  } catch (err) {
    showToast(err.message);
  }
});

function renderSiteEditor() {
  const st = overview.site || {};
  const pol = st.policies || {};
  document.getElementById('stBrandName').value = st.brandName || '';
  document.getElementById('stTagline').value = st.brandTagline || '';
  document.getElementById('stAddress').value = st.addressLine || '';
  document.getElementById('stPhone').value = st.phoneDisplay || '';
  document.getElementById('stInstagram').value = st.instagramUrl || '';
  document.getElementById('stWordmark').value = st.footerWordmark || '';
  document.getElementById('stCredit').value = st.footerCredit || '';
  document.getElementById('stPayments').value = st.footerPayments || '';
  document.getElementById('stCodEnabled').checked = st.codEnabled !== false;
  document.getElementById('stWrapOptions').value = (st.wrapOptions || []).join(', ');
  document.getElementById('stTermsBody').value = pol.termsBody || '';
  document.getElementById('stReturnsBody').value = pol.returnsBody || '';
  document.getElementById('stPrivacyBody').value = pol.privacyBody || '';
}

document.getElementById('saveSiteBtn').addEventListener('click', async () => {
  try {
    const wraps = document.getElementById('stWrapOptions').value.split(',').map((s) => s.trim()).filter(Boolean);
    await api('./api/admin/site', {
      method: 'PUT',
      body: JSON.stringify({
        brandName: document.getElementById('stBrandName').value.trim(),
        brandTagline: document.getElementById('stTagline').value.trim(),
        addressLine: document.getElementById('stAddress').value.trim(),
        phoneDisplay: document.getElementById('stPhone').value.trim(),
        instagramUrl: document.getElementById('stInstagram').value.trim(),
        footerWordmark: document.getElementById('stWordmark').value.trim(),
        footerCredit: document.getElementById('stCredit').value.trim(),
        footerPayments: document.getElementById('stPayments').value.trim(),
        codEnabled: document.getElementById('stCodEnabled').checked,
        wrapOptions: wraps.length ? wraps : ['Maroon Wax Seal', 'Gold Foil Tag', 'Satin Ribbon Wrap'],
        policies: {
          termsTitle: overview.site?.policies?.termsTitle || 'Payment & Shipping Terms',
          termsBody: document.getElementById('stTermsBody').value.trim(),
          returnsTitle: overview.site?.policies?.returnsTitle || 'Return & Damage Policy',
          returnsBody: document.getElementById('stReturnsBody').value.trim(),
          privacyTitle: overview.site?.policies?.privacyTitle || 'Privacy Policy',
          privacyBody: document.getElementById('stPrivacyBody').value.trim()
        }
      })
    });
    showToast('Site identity & policies saved live');
    await loadOverview();
  } catch (err) {
    showToast(err.message);
  }
});

// Tabs & Filters
const tabSections = {
  orders: document.getElementById('tabOrders'),
  products: document.getElementById('tabProducts'),
  homepage: document.getElementById('tabHomepage'),
  site: document.getElementById('tabSite'),
  coupons: document.getElementById('tabCoupons'),
  settings: document.getElementById('tabSettings')
};
document.querySelectorAll('.admin-tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.admin-tab').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    Object.entries(tabSections).forEach(([k, el]) => {
      el.style.display = k === btn.dataset.tab ? 'block' : 'none';
    });
  });
});

document.getElementById('orderSearchInput').addEventListener('input', renderOrders);
document.getElementById('orderStatusFilter').addEventListener('change', renderOrders);
document.getElementById('prodSearchInput').addEventListener('input', renderProducts);
document.getElementById('prodCatFilter').addEventListener('change', renderProducts);
document.getElementById('refreshAdminBtn').addEventListener('click', loadOverview);

// Auth Flow
document.getElementById('adminLoginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const errEl = document.getElementById('loginError');
  errEl.style.display = 'none';
  try {
    const res = await api('./api/admin/login', {
      method: 'POST',
      body: JSON.stringify({
        email: document.getElementById('loginEmail').value.trim(),
        password: document.getElementById('loginPassword').value
      })
    });
    adminEmail = res.email;
    showDashboard();
    await loadOverview();
  } catch (err) {
    errEl.textContent = err.message;
    errEl.style.display = 'block';
  }
});

logoutBtn.addEventListener('click', async () => {
  await api('./api/admin/logout', { method: 'POST' });
  showLogin();
});

// Boot Session Check
(async () => {
  try {
    const me = await fetch('./api/admin/me', { credentials: 'same-origin', cache: 'no-store' });
    if (!me.ok) {
      showLogin();
      return;
    }
    const data = await me.json();
    if (!data.authenticated) {
      showLogin();
      return;
    }
    adminEmail = data.email;
    showDashboard();
    await loadOverview();
  } catch {
    showLogin();
  }
})();

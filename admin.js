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
  document.getElementById('hpSlideSubcopy').value = s.subcopy || '';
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
  document.getElementById('hpSlideSubcopy').oninput = (e) => updateCurrentSlide((s) => (s.subcopy = e.target.value));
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
  bindImageControl(
    document.getElementById('hpMainImg'),
    document.getElementById('hpMainPreview'),
    document.getElementById('hpMainFile'),
    (val) => updateCurrentSlide((s) => (s.mainImg = val))
  );
  bindImageControl(
    document.getElementById('hpFloatImg'),
    document.getElementById('hpFloatPreview'),
    document.getElementById('hpFloatFile'),
    (val) => updateCurrentSlide((s) => (s.floatImg = val))
  );

  // 2-Up Cards & Spidey Photo
  const c0 = hpDraft.twoUpCards?.[0] || {};
  const c1 = hpDraft.twoUpCards?.[1] || {};
  document.getElementById('hpTwo0Title').value = c0.title || '';
  document.getElementById('hpTwo0Tag').value = c0.tag || '';
  document.getElementById('hpTwo0Img').value = c0.img || '';
  document.getElementById('hpTwo0Preview').src = c0.img || './assets/originals/bloom-veil.jpg';
  document.getElementById('hpTwo0Title').oninput = (e) => (c0.title = e.target.value);
  document.getElementById('hpTwo0Tag').oninput = (e) => (c0.tag = e.target.value);
  bindImageControl(document.getElementById('hpTwo0Img'), document.getElementById('hpTwo0Preview'), document.getElementById('hpTwo0File'), (v) => (c0.img = v));

  document.getElementById('hpTwo1Title').value = c1.title || '';
  document.getElementById('hpTwo1Tag').value = c1.tag || '';
  document.getElementById('hpTwo1Img').value = c1.img || '';
  document.getElementById('hpTwo1Preview').src = c1.img || './assets/originals/sunflower-hamper-large.jpg';
  document.getElementById('hpTwo1Title').oninput = (e) => (c1.title = e.target.value);
  document.getElementById('hpTwo1Tag').oninput = (e) => (c1.tag = e.target.value);
  bindImageControl(document.getElementById('hpTwo1Img'), document.getElementById('hpTwo1Preview'), document.getElementById('hpTwo1File'), (v) => (c1.img = v));

  document.getElementById('hpSpideyImg').value = hpDraft.spideyFeatureImg || './assets/originals/spidey-story.jpg';
  document.getElementById('hpSpideyPreview').src = hpDraft.spideyFeatureImg || './assets/originals/spidey-story.jpg';
  bindImageControl(document.getElementById('hpSpideyImg'), document.getElementById('hpSpideyPreview'), document.getElementById('hpSpideyFile'), (v) => (hpDraft.spideyFeatureImg = v));

  // 360° Orbit Controls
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
    <div style="padding:14px; border:1px solid var(--hairline); border-radius:12px; display:grid; gap:10px; background:#fdfaf3;">
      <div style="display:flex; gap:12px; align-items:center;">
        <img id="orbPrev${idx}" class="prod-thumb" src="${escHtml(item.img)}" alt="Orbit ${idx + 1}" />
        <div style="flex:1;">
          <strong style="font-size:0.84rem; color:var(--maroon);">360&deg; Card ${idx + 1}</strong>
          <select id="orbProd${idx}" class="admin-select" style="width:100%; margin-top:4px; padding:6px 8px; font-size:0.8rem;">
            ${prods.map((p) => `<option value="${escHtml(p.id)}" ${p.id === item.id ? 'selected' : ''}>Link: ${escHtml(p.name)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-grid-2">
        <input id="orbPill${idx}" class="admin-input" type="text" value="${escHtml(item.pillLabel || item.title)}" placeholder="Button label" />
        <input id="orbTag${idx}" class="admin-input" type="text" value="${escHtml(item.tag || '')}" placeholder="Badge e.g. Bestseller • ₹119" />
      </div>
      <input id="orbTitle${idx}" class="admin-input" type="text" value="${escHtml(item.title || '')}" placeholder="Headline in 360 HUD" />
      <div style="display:flex; gap:8px; align-items:center;">
        <input id="orbImg${idx}" class="admin-input" type="text" value="${escHtml(item.img)}" style="flex:1;" />
        <input id="orbFile${idx}" type="file" accept="image/png,image/jpeg,image/webp" style="font-size:0.74rem; max-width:170px;" />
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
    bindImageControl(
      document.getElementById(`orbImg${idx}`),
      document.getElementById(`orbPrev${idx}`),
      document.getElementById(`orbFile${idx}`),
      (v) => (item.img = v)
    );
  });
}

document.getElementById('saveHomepageBtn').addEventListener('click', async () => {
  if (!hpDraft) return;
  try {
    await api('./api/admin/homepage', {
      method: 'PUT',
      body: JSON.stringify(hpDraft)
    });
    showToast('Homepage & 360° Showcase saved live');
    await loadOverview();
  } catch (err) {
    showToast(err.message);
  }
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

// Tabs & Filters
const tabSections = {
  orders: document.getElementById('tabOrders'),
  products: document.getElementById('tabProducts'),
  homepage: document.getElementById('tabHomepage'),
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

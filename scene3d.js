import * as THREE from 'three';
import { HOMEPAGE_CONFIG } from './store-data.js';

/**
 * 1. HERO AMBIENT WEBGL STAGE
 * Flowing translucent golden/theme-reactive 3D silk wave + floating cursor-reactive motes
 */
function initHeroAmbient3D() {
  const canvas = document.getElementById('ambient-3d-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 60);
  camera.position.set(0, 0.6, 8.2);

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  // Flowing 3D Silk Wave Mesh
  const waveGeo = new THREE.PlaneGeometry(18, 9, 48, 24);
  const waveMat = new THREE.MeshBasicMaterial({
    color: 0xf2991d,
    wireframe: true,
    transparent: true,
    opacity: 0.11
  });
  const wave = new THREE.Mesh(waveGeo, waveMat);
  wave.rotation.x = -0.95;
  wave.position.set(0, -1.2, -2.5);
  scene.add(wave);

  const baseZ = new Float32Array(waveGeo.attributes.position.count);
  for (let i = 0; i < baseZ.length; i++) {
    baseZ[i] = waveGeo.attributes.position.getZ(i);
  }

  // Soft Glowing Particle Motes
  const sprite = document.createElement('canvas');
  sprite.width = 64;
  sprite.height = 64;
  const ctx = sprite.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.45)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const spriteTex = new THREE.CanvasTexture(sprite);

  const count = 110;
  const positions = new Float32Array(count * 3);
  const drift = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
    drift[i * 2] = 0.002 + Math.random() * 0.004;
    drift[i * 2 + 1] = Math.random() * Math.PI * 2;
  }
  const partGeo = new THREE.BufferGeometry();
  partGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const partMat = new THREE.PointsMaterial({
    size: 0.24,
    map: spriteTex,
    color: 0xf2991d,
    transparent: true,
    opacity: 0.65,
    depthWrite: false
  });
  const motes = new THREE.Points(partGeo, partMat);
  scene.add(motes);

  let px = 0;
  let py = 0;
  let scrollFactor = 0;
  window.addEventListener('pointermove', (e) => {
    px = (e.clientX / window.innerWidth) * 2 - 1;
    py = (e.clientY / window.innerHeight) * 2 - 1;
  });
  window.addEventListener('scroll', () => {
    scrollFactor = Math.min(1.5, window.scrollY / 600);
  });

  const themeColors = {
    festive: 0xf2991d,
    spidey: 0xcf2424,
    lucia: 0xc95778,
    magazine: 0x5c0a15
  };

  window.addEventListener('tohfa:theme-change', (e) => {
    const hex = themeColors[e.detail?.theme];
    if (hex !== undefined) {
      partMat.color.setHex(hex);
      waveMat.color.setHex(hex);
    }
  });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    const wPos = waveGeo.attributes.position;
    for (let i = 0; i < wPos.count; i++) {
      const vx = wPos.getX(i);
      const vy = wPos.getY(i);
      const z = Math.sin(vx * 0.55 + t * 1.15) * 0.35 + Math.cos(vy * 0.6 + t * 0.9) * 0.25;
      wPos.setZ(i, baseZ[i] + z);
    }
    wPos.needsUpdate = true;

    const pAttr = partGeo.getAttribute('position');
    for (let i = 0; i < count; i++) {
      let y = pAttr.getY(i) + drift[i * 2];
      let x = pAttr.getX(i) + Math.sin(t * 0.8 + drift[i * 2 + 1]) * 0.003;
      if (y > 4.5) y = -4.5;
      pAttr.setXY(i, x, y);
    }
    pAttr.needsUpdate = true;

    motes.rotation.y += (px * 0.12 + scrollFactor * 0.35 - motes.rotation.y) * 0.05;
    motes.rotation.x += (-py * 0.08 - motes.rotation.x) * 0.05;
    wave.rotation.z += (px * 0.08 + scrollFactor * 0.15 - wave.rotation.z) * 0.04;
    wave.position.y = -1.2 - scrollFactor * 0.65;

    renderer.render(scene, camera);
  }
  animate();
}

/**
 * 2. REAL PRODUCT 3D ORBITING CAROUSEL (#orbit-3d-canvas)
 * Maps 6 original tohfaadda.in photos onto framed 3D cards orbiting smoothly in WebGL.
 */
function initProductOrbit3D() {
  const canvas = document.getElementById('orbit-3d-canvas');
  if (!canvas) return;

  const ORBIT_ITEMS = [
    { id: 'ladoo-candle', title: 'Ladoo Candle', tag: 'Bestseller • ₹119', img: './assets/originals/ladoo-candle.jpg' },
    { id: 'spidey-small', title: 'Spidey Special Hamper', tag: 'Collector • ₹999', img: './assets/originals/spidey-story.jpg' },
    { id: 'dreamy-daisy', title: 'Dreamy Daisy Candle', tag: 'Bestseller • ₹60', img: './assets/originals/dreamy-daisy.jpg' },
    { id: 'iced-latte', title: 'Iced Latte Candle', tag: 'Trending • ₹449', img: './assets/originals/iced-latte.jpg' },
    { id: 'custom-magazine', title: 'Vogue Personalised Magazine', tag: 'Custom Print • ₹449', img: './assets/originals/personalized-magazine.jpg' },
    { id: 'sunflower-crochet', title: 'Sunflower Crochet Bouquet', tag: 'Forever Bloom • ₹399', img: './assets/originals/sunflower-crochet.jpg' }
  ];

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
  camera.position.set(0, 0.35, 6.2);

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  scene.add(new THREE.AmbientLight(0xfff6e5, 1.35));
  const key = new THREE.DirectionalLight(0xffffff, 0.8);
  key.position.set(3, 5, 5);
  scene.add(key);

  const ringGroup = new THREE.Group();
  scene.add(ringGroup);

  // Subtle golden halo ring under the orbiting product cards
  const ringHalo = new THREE.Mesh(
    new THREE.TorusGeometry(2.65, 0.015, 12, 96),
    new THREE.MeshBasicMaterial({ color: 0xe5c171, transparent: true, opacity: 0.38 })
  );
  ringHalo.rotation.x = Math.PI / 2;
  ringHalo.position.y = -1.25;
  scene.add(ringHalo);

  const loader = new THREE.TextureLoader();
  const radius = 2.65;
  const cardGroups = [];
  const cardPhotoMats = [];
  let autoSpinEnabled = true;
  let spinSpeed = 0.0012;

  ORBIT_ITEMS.forEach((item, i) => {
    const angle = (i / ORBIT_ITEMS.length) * Math.PI * 2;
    const cardGroup = new THREE.Group();

    // Ivory/Gold Backplate Frame
    const frameGeo = new THREE.BoxGeometry(1.68, 1.88, 0.06);
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0xfbf6ec,
      roughness: 0.3,
      metalness: 0.12
    });
    const frameMesh = new THREE.Mesh(frameGeo, frameMat);
    cardGroup.add(frameMesh);

    // Original Product Texture Plane
    const tex = loader.load(item.img);
    tex.colorSpace = THREE.SRGBColorSpace;
    const photoGeo = new THREE.PlaneGeometry(1.52, 1.66);
    const photoMat = new THREE.MeshBasicMaterial({ map: tex });
    const photoMesh = new THREE.Mesh(photoGeo, photoMat);
    photoMesh.position.z = 0.036;
    photoMesh.position.y = 0.03;
    cardGroup.add(photoMesh);

    // Backside mirror plane so cards look finished from 360 degrees
    const backPhoto = new THREE.Mesh(photoGeo, photoMat);
    backPhoto.position.z = -0.036;
    backPhoto.position.y = 0.03;
    backPhoto.rotation.y = Math.PI;
    cardGroup.add(backPhoto);

    cardGroup.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
    cardGroup.rotation.y = angle;
    cardGroup.userData = { index: i, baseAngle: angle };

    ringGroup.add(cardGroup);
    cardGroups.push(cardGroup);
    cardPhotoMats.push(photoMat);
  });

  let activeIdx = 0;
  let targetRotY = 0;
  let currentRotY = 0;
  let dragging = false;
  let prevX = 0;
  let pointerY = 0;

  function setActiveIndex(idx) {
    activeIdx = ((idx % ORBIT_ITEMS.length) + ORBIT_ITEMS.length) % ORBIT_ITEMS.length;
    const item = ORBIT_ITEMS[activeIdx];
    const tagEl = document.getElementById('orbitTag');
    const titleEl = document.getElementById('orbitTitle');
    if (tagEl) tagEl.textContent = item.tag;
    if (titleEl) titleEl.textContent = item.title;

    document.querySelectorAll('.orbit-pill').forEach((p) => {
      p.classList.toggle('active', Number(p.dataset.orbitIdx) === activeIdx);
    });

    window.dispatchEvent(new CustomEvent('tohfa:orbit-active', { detail: { id: item.id } }));
  }

  function focusIndex(idx) {
    const step = (Math.PI * 2) / ORBIT_ITEMS.length;
    targetRotY = -idx * step;
    setActiveIndex(idx);
  }

  document.querySelectorAll('.orbit-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      focusIndex(Number(btn.dataset.orbitIdx));
    });
  });

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    prevX = e.clientX;
  });
  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    // Snap cleanly to nearest card index
    const step = (Math.PI * 2) / ORBIT_ITEMS.length;
    const rawIdx = Math.round(-targetRotY / step);
    const normIdx = ((rawIdx % ORBIT_ITEMS.length) + ORBIT_ITEMS.length) % ORBIT_ITEMS.length;
    setActiveIndex(normIdx);
  });
  window.addEventListener('pointermove', (e) => {
    pointerY = (e.clientY / window.innerHeight) * 2 - 1;
    if (!dragging) return;
    const dx = e.clientX - prevX;
    targetRotY += dx * 0.009;
    prevX = e.clientX;
  });

  setActiveIndex(0);

  function syncOrbitFromConfig() {
    if (typeof HOMEPAGE_CONFIG.orbitAutoSpin === 'boolean') {
      autoSpinEnabled = HOMEPAGE_CONFIG.orbitAutoSpin;
    }
    if (typeof HOMEPAGE_CONFIG.orbitSpinSpeed === 'number') {
      spinSpeed = HOMEPAGE_CONFIG.orbitSpinSpeed;
    }
    if (!Array.isArray(HOMEPAGE_CONFIG.orbitItems) || !HOMEPAGE_CONFIG.orbitItems.length) return;
    const pills = document.querySelectorAll('.orbit-pill');
    HOMEPAGE_CONFIG.orbitItems.slice(0, ORBIT_ITEMS.length).forEach((cfg, i) => {
      const prevImg = ORBIT_ITEMS[i].img;
      ORBIT_ITEMS[i] = { ...ORBIT_ITEMS[i], ...cfg };
      if (pills[i]) {
        pills[i].textContent = cfg.pillLabel || cfg.title || pills[i].textContent;
      }
      if (cfg.img && cfg.img !== prevImg && cardPhotoMats[i]) {
        const nextTex = loader.load(cfg.img, () => {
          nextTex.colorSpace = THREE.SRGBColorSpace;
          cardPhotoMats[i].map = nextTex;
          cardPhotoMats[i].needsUpdate = true;
        });
      }
    });
    setActiveIndex(activeIdx);
  }

  window.addEventListener('tohfa:store-hydrated', syncOrbitFromConfig);
  if (Array.isArray(HOMEPAGE_CONFIG.orbitItems)) syncOrbitFromConfig();

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (!dragging && autoSpinEnabled) {
      // Very gentle ambient drift when idle
      targetRotY -= spinSpeed;
      const step = (Math.PI * 2) / ORBIT_ITEMS.length;
      const rawIdx = Math.round(-targetRotY / step);
      const normIdx = ((rawIdx % ORBIT_ITEMS.length) + ORBIT_ITEMS.length) % ORBIT_ITEMS.length;
      if (normIdx !== activeIdx) setActiveIndex(normIdx);
    }

    currentRotY += (targetRotY - currentRotY) * 0.08;
    ringGroup.rotation.y = currentRotY;
    ringGroup.rotation.x += (-pointerY * 0.08 - ringGroup.rotation.x) * 0.06;

    // Gentle levitation per card
    cardGroups.forEach((cg, idx) => {
      cg.position.y = Math.sin(t * 1.4 + idx * 1.05) * 0.1;
    });

    renderer.render(scene, camera);
  }
  animate();
}

initHeroAmbient3D();
initProductOrbit3D();

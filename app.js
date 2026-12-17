/* ============ DIRECT ENQUIRY MAIL DISPATCHER (plyindica@gmail.com) ============ */
// Paste your deployed Google Apps Script Web App URL (https://script.google.com/macros/s/.../exec) below:
const INDICA_APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzHSELzbDLEc2uvPqfmx2S9tIBQQE0IYylCPau0GTJqSrILsJ8pfrtPotIdaTzWRIW2vw/exec";
const INDICA_FALLBACK_ENDPOINT = "https://formsubmit.co/ajax/plyindica@gmail.com";

window.sendIndicaEnquiryMail = async function (payload, refCode, sourceLabel) {
  const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const targetUrl = INDICA_APPS_SCRIPT_URL.trim();
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const tid = ctrl ? setTimeout(() => ctrl.abort(), 8000) : null;

  try {
    if (targetUrl) {
      const gasPayload = {
        refCode,
        source: sourceLabel || 'Website Enquiry Form',
        name: payload.name || '',
        email: payload.email || '',
        phone: payload.phone || '',
        company: payload.company || 'Not Specified',
        subject: payload.subject || 'General Enquiry',
        location: payload.location || '',
        message: payload.message || '',
        timestamp
      };
      // text/plain keeps it a CORS simple request so Apps Script Web App needs no OPTIONS preflight
      const resp = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(gasPayload),
        redirect: "follow",
        keepalive: true,
        signal: ctrl ? ctrl.signal : undefined
      });
      if (tid) clearTimeout(tid);
      const resJson = await resp.json().catch(() => null);
      if (!resp.ok || (resJson && resJson.ok === false)) {
        console.warn("Mail dispatch notice:", resJson && resJson.error ? resJson.error : resp.status);
      }
      return;
    }

    const fallbackData = {
      "Company (Receiver)": "Indica Plywood",
      "Reference ID": refCode,
      "Customer Name": payload.name,
      "Customer Email": payload.email,
      "Phone Number": payload.phone,
      "Company": payload.company || "Not Specified",
      "Enquiry Category": payload.subject,
      "Location": payload.location,
      "Message": payload.message,
      "Timestamp": timestamp,
      "_replyto": payload.email,
      "_subject": `Website Enquiry: ${payload.subject} from ${payload.name} [Ref: ${refCode}]`,
      "_template": "table",
      "_honey": "",
      "_captcha": "false"
    };
    const resp = await fetch(INDICA_FALLBACK_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(fallbackData),
      keepalive: true,
      signal: ctrl ? ctrl.signal : undefined
    });
    if (tid) clearTimeout(tid);
    const resJson = await resp.json().catch(() => null);
    if (!resp.ok || (resJson && resJson.success === "false")) {
      console.warn("Mail dispatch notice:", resJson && resJson.message ? resJson.message : resp.status);
    }
  } catch (err) {
    if (tid) clearTimeout(tid);
    console.warn("Mail dispatch notice:", err);
  }
};

/* ============ LOADER ============ */
(function () {
  const loader = document.getElementById('loader');
  if (!loader) return;
  const hideLoader = () => loader.classList.add('gone');
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(hideLoader, 180), { once: true });
  } else {
    requestAnimationFrame(() => setTimeout(hideLoader, 180));
  }
  window.addEventListener('load', hideLoader, { once: true });
})();
document.getElementById('yr').textContent = new Date().getFullYear();

/* ============ NAV ============ */
const nav = document.getElementById('nav');
const navToggle = document.getElementById('navToggle');
const navLinks = document.querySelector('.nav-links');
if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    nav.classList.toggle('nav-open');
    const expanded = nav.classList.contains('nav-open');
    navToggle.setAttribute('aria-expanded', expanded);
  });
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      nav.classList.remove('nav-open');
      if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
  // active link
  const sections = document.querySelectorAll('section[id], header[id]');
  let cur = '';
  sections.forEach(s => { if (window.scrollY + 120 >= s.offsetTop) cur = s.id; });
  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + cur);
  });
});

/* ============ REVEAL ============ */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      // count up
      if (e.target.classList.contains('stat')) {
        const b = e.target.querySelector('b[data-count]');
        if (b && !b.dataset.done) {
          b.dataset.done = '1';
          const raw = b.dataset.count;
          const target = +raw;
          const isDecimal = raw.includes('.');
          let v = 0;
          const step = isDecimal ? target / 25 : Math.max(1, Math.ceil(target / 40));
          const t = setInterval(() => {
            v += step;
            if (v >= target) { v = target; clearInterval(t); }
            b.textContent = isDecimal ? v.toFixed(1) : Math.round(v);
          }, 32);
        }
      }
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.18 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ============ HERO 3D — PLYWOOD SHEETS ============ */
(function () {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x143f21, 8, 28);

  const camera = new THREE.PerspectiveCamera(38, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 0.6, 9);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;

  // Lights
  const amb = new THREE.AmbientLight(0xf8f5ef, 1.2); scene.add(amb);
  const key = new THREE.DirectionalLight(0xe8c6a5, 3.2);
  key.position.set(4, 6, 4); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.near = 0.5; key.shadow.camera.far = 30;
  key.shadow.camera.left = -8; key.shadow.camera.right = 8;
  key.shadow.camera.top = 8; key.shadow.camera.bottom = -8;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x4caf50, 1.5);
  rim.position.set(-5, 3, -4); scene.add(rim);
  const fill = new THREE.PointLight(0xc99a72, 1.1, 18); fill.position.set(2, -2, 5); scene.add(fill);

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4);

  // Load existing website logo for physical stencil print on plywood face
  let brandLogoImg = null;
  const logoLoader = new Image();
  logoLoader.onload = () => {
    brandLogoImg = logoLoader;
    refreshAllBrandedSheets();
  };
  logoLoader.src = 'assets/logo.jpg';

  // Deterministic pseudo-random helper so redraws preserve exact wood grain
  function makeRng(seed) {
    let s = (seed + 1) * 9301 + 49297;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  // Draw natural wood face + realistic printed INDICA PLYWOOD sheet branding
  function paintBrandedWoodCanvas(c, seed) {
    const W = 2048;
    const H = 1390;
    const ctx = c.getContext('2d');
    ctx.save();
    ctx.setTransform(c.width / W, 0, 0, c.height / H, 0, 0);
    const rnd = makeRng(seed);

    // 1. Base Natural Wood (#C99A72) and Wooden Beige (#E8C6A5) veneer tones
    const g = ctx.createLinearGradient(0, 0, W, 0);
    g.addColorStop(0, '#c99a72');
    g.addColorStop(0.5, '#e8c6a5');
    g.addColorStop(1, '#b5855c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Subtle longitudinal veneer shading variation
    for (let i = 0; i < 420; i++) {
      ctx.strokeStyle = `rgba(${115 + rnd() * 35},${75 + rnd() * 25},${45 + rnd() * 20},${0.07 + rnd() * 0.14})`;
      ctx.lineWidth = 0.7 + rnd() * 2.2;
      ctx.beginPath();
      const y = rnd() * H;
      ctx.moveTo(0, y);
      const cp1 = y + (rnd() - 0.5) * 65;
      const cp2 = y + (rnd() - 0.5) * 65;
      ctx.bezierCurveTo(W * 0.33, cp1, W * 0.66, cp2, W, y + (rnd() - 0.5) * 28);
      ctx.stroke();
    }

    // Natural wood knots
    for (let i = 0; i < 6; i++) {
      const x = rnd() * W, y = rnd() * H;
      const r = 45 + rnd() * 55;
      const rad = ctx.createRadialGradient(x, y, 0, x, y, r);
      rad.addColorStop(0, 'rgba(80,50,30,0.34)');
      rad.addColorStop(1, 'rgba(80,50,30,0)');
      ctx.fillStyle = rad;
      ctx.beginPath();
      ctx.arc(x, y, r * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Printed Branding Ink Layer (Dark Forest Green & Deep Wood-Bronze)
    ctx.save();
    const inkGreen = 'rgba(13, 52, 22, 0.94)';
    const inkMidGreen = 'rgba(20, 74, 32, 0.88)';
    const inkBronze = 'rgba(68, 36, 14, 0.86)';
    const inkFaint = 'rgba(14, 52, 22, 0.42)';

    // Outer architectural double border inset cleanly away from veneer edges
    const mx = 100, my = 84;
    ctx.strokeStyle = inkFaint;
    ctx.lineWidth = 4.5;
    ctx.strokeRect(mx, my, W - mx * 2, H - my * 2);

    ctx.strokeStyle = inkBronze;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(mx + 14, my + 14, W - (mx + 14) * 2, H - (my + 14) * 2);

    // Corner registration L-marks
    const cm = 40;
    ctx.strokeStyle = inkGreen;
    ctx.lineWidth = 6;
    [
      [mx, my, 1, 1],
      [W - mx, my, -1, 1],
      [mx, H - my, 1, -1],
      [W - mx, H - my, -1, -1],
    ].forEach(([cx, cy, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * cm);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * cm, cy);
      ctx.stroke();
    });

    // Top-Left: Existing Website Logo + Origin Stamp
    const logoSize = 156;
    const lx = mx + 52;
    const ly = my + 44;
    ctx.save();
    ctx.fillStyle = 'rgba(248, 245, 239, 0.85)';
    ctx.beginPath();
    ctx.arc(lx + logoSize / 2, ly + logoSize / 2, logoSize / 2 + 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = inkGreen;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(lx + logoSize / 2, ly + logoSize / 2, logoSize / 2, 0, Math.PI * 2);
    ctx.clip();
    if (brandLogoImg) {
      ctx.globalAlpha = 0.96;
      ctx.drawImage(brandLogoImg, lx, ly, logoSize, logoSize);
    } else {
      ctx.fillStyle = '#144b20';
      ctx.font = 'bold 80px Fraunces, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('I', lx + logoSize / 2, ly + logoSize / 2 + 4);
    }
    ctx.restore();

    ctx.fillStyle = inkGreen;
    ctx.font = '700 29px Inter, Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('EST. 2002', lx + logoSize + 28, ly + 56);
    ctx.fillStyle = inkBronze;
    ctx.font = '700 25px Inter, Arial, sans-serif';
    ctx.fillText('TAMBAUR · SITAPUR', lx + logoSize + 28, ly + 96);
    ctx.fillText('UTTAR PRADESH, INDIA', lx + logoSize + 28, ly + 130);

    // Top-Right: Verified ISI & Indian Standards Stamp Block
    const sx = W - mx - 440;
    const sy = my + 48;
    const sw = 392, sh = 156;
    ctx.strokeStyle = inkGreen;
    ctx.lineWidth = 4;
    ctx.strokeRect(sx, sy, sw, sh);
    ctx.fillStyle = 'rgba(18, 62, 28, 0.14)';
    ctx.fillRect(sx, sy, sw, 48);
    ctx.fillStyle = inkGreen;
    ctx.font = '700 28px Inter, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ISI CERTIFIED', sx + sw / 2, sy + 33);
    ctx.font = '700 26px Inter, Arial, sans-serif';
    ctx.fillText('IS 303  ·  IS 710', sx + sw / 2, sy + 86);
    ctx.fillText('IS 1659  ·  IS 2202', sx + sw / 2, sy + 118);
    ctx.fillStyle = inkBronze;
    ctx.font = '700 21px Inter, Arial, sans-serif';
    ctx.fillText('E1 LOW EMISSION STANDARD', sx + sw / 2, sy + 145);

    // Center Main Brand Print: INDICA PLYWOOD
    const cy = H * 0.50;
    ctx.strokeStyle = inkFaint;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(mx + 56, cy - 154);
    ctx.lineTo(W - mx - 56, cy - 154);
    ctx.moveTo(mx + 56, cy + 126);
    ctx.lineTo(W - mx - 56, cy + 126);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = inkBronze;
    ctx.font = '700 28px Inter, Arial, sans-serif';
    ctx.fillText('PREMIUM ARCHITECTURAL PLYWOOD & FLUSH DOORS', W / 2, cy - 106);

    ctx.fillStyle = inkGreen;
    ctx.font = '700 148px Fraunces, Georgia, serif';
    ctx.fillText('INDICA PLYWOOD', W / 2, cy + 28);

    ctx.fillStyle = inkMidGreen;
    ctx.font = '700 34px Inter, Arial, sans-serif';
    ctx.fillText('BUILT WITH PRECISION  ·  TRUSTED FOR YEARS', W / 2, cy + 92);

    // Bottom Verified Series & Manufacturing Pillar Strip
    const by = H - my - 152;
    ctx.fillStyle = inkGreen;
    ctx.font = '700 33px Fraunces, Georgia, serif';
    ctx.fillText('MARINA   ·   IRONWOOD   ·   SKIRYDE   ·   GALAXY', W / 2, by + 26);

    ctx.fillStyle = inkBronze;
    ctx.font = '700 24px Inter, Arial, sans-serif';
    ctx.fillText('ENGINEERED LAYUP   |   IN-HOUSE RESIN PLANT   |   CALIBRATED HOT PRESS', W / 2, by + 74);

    // 3. Subtle Wood-Fiber Grain Overlay so print appears physically absorbed into timber
    ctx.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 160; i++) {
      ctx.strokeStyle = `rgba(110, 70, 38, ${0.035 + rnd() * 0.045})`;
      ctx.lineWidth = 0.8 + rnd() * 1.4;
      ctx.beginPath();
      const gy = rnd() * H;
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(W * 0.35, gy + (rnd() - 0.5) * 30, W * 0.7, gy + (rnd() - 0.5) * 30, W, gy + (rnd() - 0.5) * 14);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  const brandedSheetRecords = [];
  function makeWoodTexture(seed = 0) {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 700;
    paintBrandedWoodCanvas(c, seed);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = maxAniso;
    tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    brandedSheetRecords.push({ canvas: c, tex, seed });
    return tex;
  }

  let refreshQueued = false;
  function refreshAllBrandedSheets() {
    if (refreshQueued) return;
    refreshQueued = true;
    requestAnimationFrame(() => {
      refreshQueued = false;
      brandedSheetRecords.forEach(rec => {
        paintBrandedWoodCanvas(rec.canvas, rec.seed);
        rec.tex.needsUpdate = true;
      });
    });
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(refreshAllBrandedSheets);
  }

  // Edge (laminated layers) texture for sides
  function makeEdgeTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 32;
    const ctx = c.getContext('2d');
    const colors = ['#a07149', '#e8c6a5', '#c99a72', '#e8c6a5', '#8c5e37', '#e8c6a5', '#c99a72'];
    const slice = 32 / colors.length;
    colors.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, i * slice, 256, slice + 0.5);
    });
    // slight noise
    for (let i = 0; i < 600; i++) {
      ctx.fillStyle = `rgba(0,0,0,${Math.random() * .2})`;
      ctx.fillRect(Math.random() * 256, Math.random() * 32, 1, 1);
    }
    return new THREE.CanvasTexture(c);
  }
  const edgeTex = makeEdgeTexture();

  // Build stacked plywood sheets
  const sheets = [];
  const group = new THREE.Group();
  scene.add(group);

  const SHEET_W = 2.8, SHEET_D = 1.9, SHEET_H = 0.13;
  const N = 6;
  const sharedWoodTextures = [makeWoodTexture(-8), makeWoodTexture(4)];
  for (let i = 0; i < N; i++) {
    const woodTex = sharedWoodTextures[i % sharedWoodTextures.length];
    const topMat = new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.58,
      metalness: 0.06,
      emissive: new THREE.Color(0x1e150d),
      emissiveIntensity: 0.22,
    });
    const sideMat = new THREE.MeshStandardMaterial({
      map: edgeTex,
      roughness: 0.7,
      metalness: 0.05,
      emissive: new THREE.Color(0x1e150d),
      emissiveIntensity: 0.25,
    });
    // Order in BoxGeometry mat array: +x, -x, +y, -y, +z, -z
    const mats = [sideMat, sideMat, topMat, topMat.clone(), sideMat, sideMat];
    const geo = new THREE.BoxGeometry(SHEET_W, SHEET_H, SHEET_D);
    const mesh = new THREE.Mesh(geo, mats);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.baseY = (i - (N - 1) / 2) * (SHEET_H + 0.045);
    mesh.userData.idx = i;
    mesh.position.y = mesh.userData.baseY;
    mesh.position.x = (Math.random() - 0.5) * 0.06;
    mesh.position.z = (Math.random() - 0.5) * 0.06;
    group.add(mesh);
    sheets.push(mesh);
  }

  // Floating particles (sawdust)
  const dustGeo = new THREE.BufferGeometry();
  const DC = 180;
  const pos = new Float32Array(DC * 3);
  for (let i = 0; i < DC; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 18;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xE8C6A5, size: 0.035, transparent: true, opacity: 0.65,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  // Subtle ground catcher (invisible to bg but takes shadow)
  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.32 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), shadowMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -2.2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Group tilt — stack visible on the right
  group.rotation.x = -0.45;
  group.rotation.y = 0.55;
  group.rotation.z = -0.05;
  group.position.x = 3.0;
  group.position.y = -0.3;
  group.position.z = 0;

  // Mouse
  let mx = 0, my = 0, tx = 0, ty = 0;
  window.addEventListener('mousemove', (e) => {
    mx = (e.clientX / window.innerWidth - 0.5);
    my = (e.clientY / window.innerHeight - 0.5);
  });

  // Scroll factor for explode
  let scrollY = 0;
  window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

  // Resize
  function onResize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    // adjust group placement on mobile
    if (w < 900) {
      group.position.x = 0;
      group.position.y = -1.4;
      group.scale.setScalar(0.65);
      camera.position.set(0, 0, 9);
      camera.lookAt(0, -1.4, 0);
    } else {
      group.position.x = 3.0;
      group.position.y = -0.3;
      group.scale.setScalar(0.95);
      camera.position.set(0, 0, 9);
      camera.lookAt(0, 0, 0);
    }
  }
  window.addEventListener('resize', onResize);
  onResize();

  // Animate (pause when hero scrolls offscreen to keep page scrolling smooth)
  const clock = new THREE.Clock();
  let entry = 0;
  let lastT = 0;
  let heroVisible = true;
  let rafId = 0;
  function animate() {
    if (!heroVisible || document.hidden) {
      rafId = 0;
      return;
    }
    const t = clock.getElapsedTime();
    const dt = Math.min(0.05, t - lastT);
    lastT = t;
    entry = Math.min(1, entry + dt * 0.6);
    const ease = 1 - Math.pow(1 - entry, 3);

    // smooth cursor follow
    tx += (mx - tx) * 0.05;
    ty += (my - ty) * 0.05;

    const scrollFactor = Math.min(1, scrollY / (window.innerHeight * 0.9));

    sheets.forEach((s, i) => {
      const intro = 8 - i * 0.18;
      s.position.y = s.userData.baseY * ease + (1 - ease) * intro;
      // explode on scroll
      const explode = scrollFactor * (i - (N - 1) / 2) * 0.55;
      s.position.y += explode;
      // gentle float
      s.rotation.z = Math.sin(t * 0.5 + i) * 0.01;
      s.rotation.x = -0.02 + Math.cos(t * 0.4 + i * 0.7) * 0.008;
    });

    group.rotation.y = 0.55 + tx * 0.4 + Math.sin(t * 0.25) * 0.06;
    group.rotation.x = -0.45 + ty * 0.2 + Math.cos(t * 0.3) * 0.03;
    // fade scroll
    group.position.y = -0.3 - scrollFactor * 1.6;

    // dust
    dust.rotation.y = t * 0.04;
    const arr = dustGeo.attributes.position.array;
    for (let i = 0; i < DC; i++) {
      arr[i * 3 + 1] += Math.sin(t * 0.5 + i) * 0.002;
    }
    dustGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
    rafId = requestAnimationFrame(animate);
  }
  const heroSection = document.getElementById('home');
  if (heroSection && 'IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      heroVisible = entries[0].isIntersecting;
      if (heroVisible && !rafId) {
        lastT = clock.getElapsedTime();
        rafId = requestAnimationFrame(animate);
      }
    }, { threshold: 0.02 }).observe(heroSection);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && heroVisible && !rafId) {
        lastT = clock.getElapsedTime();
        rafId = requestAnimationFrame(animate);
      }
    });
  }
  animate();
})();

/* ============ PRODUCT CARD CURSOR SHIMMER ============ */
(function(){
  const cards = document.querySelectorAll('.product');
  cards.forEach(card => {
    // randomise grain direction per card
    const angles = ['85deg','90deg','95deg','100deg','75deg'];
    card.style.setProperty('--grain-angle', angles[Math.floor(Math.random()*angles.length)]);
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      card.style.setProperty('--mx', x + '%');
      card.style.setProperty('--my', y + '%');
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '50%');
    });
  });
})();

/* ============ PROCESS CAROUSEL (autoplay + dots + arrows + swipe + keyboard) ============ */
(function(){
  const wrap = document.getElementById('scrolly');
  if(!wrap) return;
  const numEl   = wrap.querySelector('.sc-num');
  const titleEl = wrap.querySelector('.sc-title');
  const bodyEl  = wrap.querySelector('.sc-body');
  const progEl  = wrap.querySelector('.sc-prog i');
  const sgs     = wrap.querySelectorAll('.stage-svg .sg');
  const dots    = wrap.querySelectorAll('.sc-dot');
  const pills   = wrap.querySelectorAll('.stage-pill');
  const prevBtn = wrap.querySelector('.sc-prev');
  const nextBtn = wrap.querySelector('.sc-next');
  const playBtn = wrap.querySelector('.sc-play');
  const tmpl    = document.getElementById('scStepData');
  const steps   = Array.from(tmpl.content.querySelectorAll('[data-step]'));
  const total   = steps.length;
  const INTERVAL = 1800;

  let current = -1;
  let timer = null;
  let playing = true;
  let inView = false;
  let hovered = false;

  function setStep(n, dir){
    n = (n + total) % total;
    if(n === current) return;
    const forward = (dir !== undefined) ? dir > 0 : (current === -1 || (n > current && !(current === total-1 && n === 0)));
    current = n;
    sgs.forEach((g, i) => g.classList.toggle('active', i === n));
    dots.forEach((d, i) => d.classList.toggle('active', i === n));
    pills.forEach((p, i) => {
      p.classList.toggle('active', i === n);
      p.setAttribute('aria-selected', i === n ? 'true' : 'false');
    });
    const sp = steps[n];
    numEl.textContent = String(n+1).padStart(2,'0') + ' / 07';
    const slideOut = forward ? 'translateX(-18px)' : 'translateX(18px)';
    const slideIn  = forward ? 'translateX(18px)'  : 'translateX(-18px)';
    titleEl.style.opacity = '0';
    bodyEl.style.opacity = '0';
    titleEl.style.transform = slideOut;
    bodyEl.style.transform = slideOut;
    setTimeout(() => {
      titleEl.textContent = sp.dataset.title || '';
      bodyEl.textContent  = sp.dataset.body || '';
      titleEl.style.transform = slideIn;
      bodyEl.style.transform  = slideIn;
      // force reflow then animate in
      void titleEl.offsetWidth;
      titleEl.style.opacity = '1';
      bodyEl.style.opacity = '1';
      titleEl.style.transform = 'translateX(0)';
      bodyEl.style.transform  = 'translateX(0)';
    }, 220);
    progEl.style.width = (((n+1)/total)*100) + '%';
  }

  function tick(){ setStep(current + 1, 1); }

  function startTimer(){
    stopTimer();
    if(playing && inView && !hovered) timer = setInterval(tick, INTERVAL);
  }
  function stopTimer(){ if(timer){ clearInterval(timer); timer = null; } }
  function resetTimer(){ if(playing && inView && !hovered) startTimer(); }

  // controls
  prevBtn.addEventListener('click', () => { setStep(current - 1, -1); resetTimer(); });
  nextBtn.addEventListener('click', () => { setStep(current + 1, 1); resetTimer(); });
  dots.forEach(d => d.addEventListener('click', () => {
    const i = parseInt(d.dataset.i,10);
    setStep(i, i > current ? 1 : -1);
    resetTimer();
  }));
  pills.forEach(p => p.addEventListener('click', () => {
    const i = parseInt(p.dataset.i,10);
    setStep(i, i > current ? 1 : -1);
    resetTimer();
  }));
  playBtn.addEventListener('click', () => {
    playing = !playing;
    playBtn.setAttribute('data-playing', playing);
    playBtn.setAttribute('aria-label', playing ? 'Pause autoplay' : 'Play autoplay');
    if(playing) startTimer(); else stopTimer();
  });

  // pause on hover (desktop)
  wrap.addEventListener('mouseenter', () => { hovered = true; stopTimer(); });
  wrap.addEventListener('mouseleave', () => { hovered = false; resetTimer(); });

  // swipe (touch)
  let sx = null, sy = null;
  wrap.addEventListener('touchstart', (e) => {
    const t = e.touches[0]; sx = t.clientX; sy = t.clientY;
  }, { passive: true });
  wrap.addEventListener('touchend', (e) => {
    if(sx === null) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - sx;
    const dy = t.clientY - sy;
    if(Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)){
      if(dx < 0) setStep(current + 1, 1); else setStep(current - 1, -1);
      resetTimer();
    }
    sx = sy = null;
  }, { passive: true });

  // keyboard
  wrap.setAttribute('tabindex', '-1');
  wrap.addEventListener('keydown', (e) => {
    if(e.key === 'ArrowRight'){ setStep(current+1,1); resetTimer(); }
    else if(e.key === 'ArrowLeft'){ setStep(current-1,-1); resetTimer(); }
  });

  // pause when not visible (saves CPU & avoids progress skipping when offscreen)
  const io2 = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      inView = e.isIntersecting;
      if(inView) resetTimer(); else stopTimer();
    });
  }, { threshold: 0, rootMargin: '0px 0px -20% 0px' });
  io2.observe(wrap);

  // respect reduced motion: stop autoplay
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    playing = false;
    playBtn.setAttribute('data-playing','false');
  }

  // init: show step 1, then kick autoplay after a short beat
  setStep(0, 1);
  setTimeout(() => { if(inView) tick(); resetTimer(); }, 1200);
})();


/* ============ ENQUIRE NOW POPUP (MODAL) ============ */
(function(){
  const modal = document.getElementById('enquireModal');
  if(!modal) return;
  const form = document.getElementById('enquireForm');
  const successView = document.getElementById('enquireSuccessView');
  const submitBtn = document.getElementById('modalSubmitBtn');
  const resetBtn = document.getElementById('modalResetBtn');
  const charCountEl = document.getElementById('modalCharCount');

  // Input elements
  const nameInput = document.getElementById('modalName');
  const emailInput = document.getElementById('modalEmail');
  const phoneInput = document.getElementById('modalPhone');
  const companyInput = document.getElementById('modalCompany');
  const subjectSelect = document.getElementById('modalSubject');
  const locationInput = document.getElementById('modalLocation');
  const messageInput = document.getElementById('modalMessage');

  let opened = false;
  let lastFocused = null;
  const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

  function open(interestValue){
    if(interestValue && subjectSelect){
      const valLower = interestValue.toLowerCase();
      for(let opt of subjectSelect.options){
        if(opt.value.toLowerCase().includes(valLower) || opt.textContent.toLowerCase().includes(valLower)){
          subjectSelect.value = opt.value;
          break;
        }
      }
    }
    if(opened) return;
    opened = true;
    lastFocused = document.activeElement;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    document.body.classList.add('modal-open');
    setTimeout(()=>{
      if(nameInput) nameInput.focus();
    }, 280);
  }

  function close(){
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    document.body.classList.remove('modal-open');
    opened = false;
    try {
      sessionStorage.setItem(POPUP_STORAGE_KEY, 'true');
    } catch (_) {}
    if(lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  // Close modal on clicking backdrop or any close button
  modal.addEventListener('click', e => {
    if (e.target.closest('[data-close]') || e.target.closest('.enquire-close')) {
      e.preventDefault();
      close();
    }
  });

  // Explicit event binding on all close buttons
  const closeElements = modal.querySelectorAll('.enquire-close, [data-close]');
  closeElements.forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      close();
    });
  });

  document.addEventListener('keydown', e=>{
    if(!modal.classList.contains('open')) return;
    if(e.key === 'Escape'){ close(); return; }
    if(e.key === 'Tab'){
      const nodes = Array.from(modal.querySelectorAll(FOCUSABLE)).filter(n => n.offsetParent !== null);
      if(!nodes.length) return;
      const first = nodes[0], last = nodes[nodes.length-1];
      if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
    }
  });

  // Live character counter
  if(messageInput && charCountEl){
    messageInput.addEventListener('input', ()=>{
      const len = messageInput.value.length;
      charCountEl.textContent = `${len} char${len === 1 ? '' : 's'}`;
    });
  }

  // Field validation definitions
  const fields = [
    { el: nameInput, groupId: 'modalGroup-name', validator: val => val && val.trim().length >= 2 },
    { el: emailInput, groupId: 'modalGroup-email', validator: val => /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/.test((val||'').trim()) },
    { el: phoneInput, groupId: 'modalGroup-phone', validator: val => { const d = (val||'').replace(/[\s\-\(\)\+\.]/g, ''); return d.length >= 10 && /^\d+$/.test(d); } },
    { el: subjectSelect, groupId: 'modalGroup-subject', validator: val => val && val.trim() !== '' },
    { el: locationInput, groupId: 'modalGroup-location', validator: val => val && val.trim().length >= 2 },
    { el: messageInput, groupId: 'modalGroup-message', validator: val => val && val.trim().length >= 10 }
  ];

  function validateField(f){
    const group = document.getElementById(f.groupId);
    if(!group || !f.el) return true;
    const valid = f.validator(f.el.value);
    group.classList.toggle('has-error', !valid);
    return valid;
  }

  fields.forEach(f => {
    if(!f.el) return;
    f.el.addEventListener('blur', ()=>{
      if(f.el.value.trim() !== '') validateField(f);
    });
    f.el.addEventListener('input', ()=>{
      const group = document.getElementById(f.groupId);
      if(group && group.classList.contains('has-error')) validateField(f);
    });
    if(f.el.tagName === 'SELECT'){
      f.el.addEventListener('change', ()=> validateField(f));
    }
  });

  // Security helpers: strip control chars, clamp input length, crypto ref ID
  function cleanInput(v, maxLen) {
    return String(v || '').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim().slice(0, maxLen);
  }
  function makeSecureRef() {
    if (window.crypto && window.crypto.getRandomValues) {
      const buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      return '#IND-2026-' + String(10000 + (buf[0] % 90000));
    }
    return '#IND-2026-' + Math.floor(10000 + Math.random() * 90000);
  }

  let lastModalSubmitAt = 0;
  // Form submission handler
  if(form){
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (Date.now() - lastModalSubmitAt < 3000) return;
      let isValid = true;
      let firstInvalid = null;

      fields.forEach(f => {
        const ok = validateField(f);
        if(!ok){
          isValid = false;
          if(!firstInvalid) firstInvalid = f.el;
        }
      });

      if(!isValid){
        if(firstInvalid) firstInvalid.focus();
        return;
      }
      lastModalSubmitAt = Date.now();

      // Submit loading state
      if(submitBtn){
        submitBtn.classList.add('is-loading');
        submitBtn.disabled = true;
        const btnText = submitBtn.querySelector('.enq-btn-text');
        if(btnText) btnText.textContent = 'Submitting...';
      }

      const payload = {
        name: cleanInput(nameInput.value, 100),
        email: cleanInput(emailInput.value, 150),
        phone: cleanInput(phoneInput.value, 24),
        company: companyInput ? cleanInput(companyInput.value, 120) : '',
        subject: cleanInput(subjectSelect.value, 120),
        location: cleanInput(locationInput.value, 120),
        message: cleanInput(messageInput.value, 1500)
      };

      // Reference code
      const refCode = makeSecureRef();

      // Dispatch Email directly to Indica Plywood (plyindica@gmail.com)
      await window.sendIndicaEnquiryMail(payload, refCode, 'Popup Enquiry Modal');

      // Reset form so it is fresh & new ("form new hojae")
      form.reset();
      if(charCountEl) charCountEl.textContent = '0 chars';
      fields.forEach(f => {
        const group = document.getElementById(f.groupId);
        if(group) group.classList.remove('has-error');
      });

      // Populate success card
      const refEl = document.getElementById('modalRefCode');
      const nameEl = document.getElementById('modalSuccessName');
      const sumSub = document.getElementById('modalSumSubject');
      const sumLoc = document.getElementById('modalSumLocation');
      const sumCon = document.getElementById('modalSumContact');
      const waBtn = document.getElementById('modalWhatsappBtn');

      if(refEl) refEl.textContent = `Ref: ${refCode}`;
      if(nameEl) nameEl.textContent = payload.name;
      if(sumSub) sumSub.textContent = payload.subject;
      if(sumLoc) sumLoc.textContent = payload.location;
      if(sumCon) sumCon.textContent = `${payload.email} · ${payload.phone}`;

      if(waBtn){
        const text = encodeURIComponent(`Hi Indica Plywood, I just submitted an enquiry.\nRef: ${refCode}\nName: ${payload.name}\nInterest: ${payload.subject}\nLocation: ${payload.location}`);
        waBtn.href = `https://wa.me/918810886168?text=${text}`;
      }

      // Transition to success view
      form.hidden = true;
      if(successView) successView.hidden = false;

      if(submitBtn){
        submitBtn.classList.remove('is-loading');
        submitBtn.disabled = false;
        const btnText = submitBtn.querySelector('.enq-btn-text');
        if(btnText) btnText.textContent = 'Submit Enquiry';
      }
    });
  }

  // Reset form handler
  if(resetBtn){
    resetBtn.addEventListener('click', ()=>{
      if(form) form.reset();
      if(charCountEl) charCountEl.textContent = '0 chars';
      fields.forEach(f => {
        const group = document.getElementById(f.groupId);
        if(group) group.classList.remove('has-error');
      });
      if(form) form.hidden = false;
      if(successView) successView.hidden = true;
      if(nameInput) nameInput.focus();
    });
  }

  // ==========================================================
  // AUTOMATIC ENQUIRY POPUP (CenturyPly Style)
  // Shows after 1 second on first visit in current session
  // ==========================================================
  const POPUP_STORAGE_KEY = 'indica_enquiry_popup_seen';

  function triggerAutoPopup(){
    try {
      if(sessionStorage.getItem(POPUP_STORAGE_KEY)){
        return; // Already shown or dismissed in this browser session
      }
    } catch(e) {}

    setTimeout(() => {
      try {
        if(!sessionStorage.getItem(POPUP_STORAGE_KEY)){
          open();
          sessionStorage.setItem(POPUP_STORAGE_KEY, 'true');
        }
      } catch(e) {
        open();
      }
    }, 1000);
  }

  // Trigger auto popup after 1 second
  if(document.readyState === 'complete' || document.readyState === 'interactive'){
    triggerAutoPopup();
  } else {
    document.addEventListener('DOMContentLoaded', triggerAutoPopup);
  }

  // Header button & in-page enquiry links also trigger the popup when clicked
  const headerBtn = document.getElementById('headerEnquireBtn');
  if(headerBtn){
    headerBtn.addEventListener('click', e => {
      e.preventDefault();
      open();
    });
  }

  document.querySelectorAll('.open-enquire-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      open();
    });
  });

  const fcbBtn = document.getElementById('fcbEnquiryBtn');
  if(fcbBtn){
    fcbBtn.addEventListener('click', e => {
      e.preventDefault();
      open();
    });
  }

  window.openEnquireModal = open;
  window.closeEnquireModal = close;
})();

/* ============ IN-PAGE ENQUIRY FORM CONTROLLER ============ */
(function initInpageEnquiryForm(){
  const form = document.getElementById('contactForm');
  if(!form) return;

  const successCard = document.getElementById('contactSuccessCard');
  const submitBtn = document.getElementById('inpageSubmitBtn');
  const resetBtn = document.getElementById('inpageResetBtn');
  const charCountEl = document.getElementById('inpageCharCount');

  const nameInput = document.getElementById('inpageName');
  const emailInput = document.getElementById('inpageEmail');
  const phoneInput = document.getElementById('inpagePhone');
  const companyInput = document.getElementById('inpageCompany');
  const subjectSelect = document.getElementById('inpageSubject');
  const locationInput = document.getElementById('inpageLocation');
  const messageInput = document.getElementById('inpageMessage');

  // Character counter
  if(messageInput && charCountEl){
    messageInput.addEventListener('input', () => {
      const len = messageInput.value.length;
      charCountEl.textContent = `${len} char${len === 1 ? '' : 's'}`;
    });
  }

  // Field validation rules
  const fields = [
    { el: nameInput, groupId: 'inpageGroup-name', validator: val => val && val.trim().length >= 2 },
    { el: emailInput, groupId: 'inpageGroup-email', validator: val => /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/.test((val||'').trim()) },
    { el: phoneInput, groupId: 'inpageGroup-phone', validator: val => { const d = (val||'').replace(/[\s\-\(\)\+\.]/g, ''); return d.length >= 10 && /^\d+$/.test(d); } },
    { el: subjectSelect, groupId: 'inpageGroup-subject', validator: val => val && val.trim() !== '' },
    { el: locationInput, groupId: 'inpageGroup-location', validator: val => val && val.trim().length >= 2 },
    { el: messageInput, groupId: 'inpageGroup-message', validator: val => val && val.trim().length >= 10 }
  ];

  function validateField(f){
    const group = document.getElementById(f.groupId);
    if(!group || !f.el) return true;
    const ok = f.validator(f.el.value);
    group.classList.toggle('has-error', !ok);
    return ok;
  }

  fields.forEach(f => {
    if(!f.el) return;
    f.el.addEventListener('blur', () => {
      if(f.el.value.trim() !== '') validateField(f);
    });
    f.el.addEventListener('input', () => {
      const group = document.getElementById(f.groupId);
      if(group && group.classList.contains('has-error')) validateField(f);
    });
    if(f.el.tagName === 'SELECT'){
      f.el.addEventListener('change', () => validateField(f));
    }
  });

  let lastInpageSubmitAt = 0;
  function cleanInpageVal(v, maxLen) {
    return String(v || '').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim().slice(0, maxLen);
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (Date.now() - lastInpageSubmitAt < 3000) return;
    let isValid = true;
    let firstInvalid = null;

    fields.forEach(f => {
      const ok = validateField(f);
      if(!ok){
        isValid = false;
        if(!firstInvalid) firstInvalid = f.el;
      }
    });

    if(!isValid){
      if(firstInvalid) firstInvalid.focus();
      return;
    }
    lastInpageSubmitAt = Date.now();

    // Submit loading state
    if(submitBtn){
      submitBtn.classList.add('is-loading');
      submitBtn.disabled = true;
      const btnText = submitBtn.querySelector('.btn-text');
      if(btnText) btnText.textContent = 'Submitting Enquiry...';
    }

    const payload = {
      name: cleanInpageVal(nameInput.value, 100),
      email: cleanInpageVal(emailInput.value, 150),
      phone: cleanInpageVal(phoneInput.value, 24),
      company: companyInput ? cleanInpageVal(companyInput.value, 120) : '',
      subject: cleanInpageVal(subjectSelect.value, 120),
      location: cleanInpageVal(locationInput.value, 120),
      message: cleanInpageVal(messageInput.value, 1500)
    };

    let randPart = Math.floor(10000 + Math.random() * 90000);
    if (window.crypto && window.crypto.getRandomValues) {
      const b = new Uint32Array(1);
      window.crypto.getRandomValues(b);
      randPart = 10000 + (b[0] % 90000);
    }
    const refCode = '#IND-2026-' + randPart;

    // Dispatch Email directly to Indica Plywood (plyindica@gmail.com)
    await window.sendIndicaEnquiryMail(payload, refCode, 'Become a Dealer / Contact Form');

    // Reset form so it is fresh & new ("form new hojae")
    form.reset();
    if(charCountEl) charCountEl.textContent = '0 chars';
    fields.forEach(f => {
      const group = document.getElementById(f.groupId);
      if(group) group.classList.remove('has-error');
    });

    // Populate success card
    const refEl = document.getElementById('inpageRefCode');
    const nameEl = document.getElementById('inpageSuccessName');
    const sumSub = document.getElementById('inpageSumSubject');
    const sumLoc = document.getElementById('inpageSumLocation');
    const sumCon = document.getElementById('inpageSumContact');
    const waBtn = document.getElementById('inpageWhatsappBtn');

    if(refEl) refEl.textContent = `Ref: ${refCode}`;
    if(nameEl) nameEl.textContent = payload.name;
    if(sumSub) sumSub.textContent = payload.subject;
    if(sumLoc) sumLoc.textContent = payload.location;
    if(sumCon) sumCon.textContent = `${payload.email} · ${payload.phone}`;

    if(waBtn){
      const text = encodeURIComponent(`Hi Indica Plywood, I have submitted an enquiry on your website.\nRef: ${refCode}\nName: ${payload.name}\nInterest: ${payload.subject}\nLocation: ${payload.location}`);
      waBtn.href = `https://wa.me/918810886168?text=${text}`;
    }

    // Hide form, show success card
    form.hidden = true;
    if(successCard) {
      successCard.hidden = false;
      successCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    if(submitBtn){
      submitBtn.classList.remove('is-loading');
      submitBtn.disabled = false;
      const btnText = submitBtn.querySelector('.btn-text');
      if(btnText) btnText.textContent = 'Submit Enquiry';
    }
  });

  // Reset in-page form
  if(resetBtn){
    resetBtn.addEventListener('click', () => {
      form.reset();
      if(charCountEl) charCountEl.textContent = '0 chars';
      fields.forEach(f => {
        const group = document.getElementById(f.groupId);
        if(group) group.classList.remove('has-error');
      });
      form.hidden = false;
      if(successCard) successCard.hidden = true;
      if(nameInput) nameInput.focus();
    });
  }

  // Smooth scroll & focus helper for in-page enquiry
  function scrollToInpageEnquiry(interestValue){
    const target = document.getElementById('contact');
    if(target){
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if(interestValue && subjectSelect){
        const valLower = interestValue.toLowerCase();
        for(let opt of subjectSelect.options){
          if(opt.value.toLowerCase().includes(valLower) || opt.textContent.toLowerCase().includes(valLower)){
            subjectSelect.value = opt.value;
            break;
          }
        }
      }
      setTimeout(() => {
        if(nameInput) nameInput.focus();
      }, 550);
    }
  }

  // In-page contact tags
  const ctEnq = document.getElementById('ctEnquire');
  const ctDeal = document.getElementById('ctDealer');
  if(ctEnq) ctEnq.addEventListener('click', e => { e.preventDefault(); scrollToInpageEnquiry(); });
  if(ctDeal) ctDeal.addEventListener('click', e => { e.preventDefault(); scrollToInpageEnquiry('Dealership Enquiry'); });

  // 'Become a Dealer' buttons
  document.querySelectorAll('a.btn, a.dealer-cta').forEach(a=>{
    if(a.textContent.trim().toLowerCase().includes('become a dealer')){
      a.addEventListener('click', e=>{ e.preventDefault(); scrollToInpageEnquiry('Dealership Enquiry'); });
    }
  });

  // Product cards Enquire links
  document.querySelectorAll('a.link-arrow[href="#contact"]').forEach(a=>{
    a.addEventListener('click', e=>{ e.preventDefault(); scrollToInpageEnquiry(); });
  });

  window.scrollToInpageEnquiry = scrollToInpageEnquiry;
})();

  // ============ PRESENCE MAP INTERACTIVE TOOLTIP & HIGHLIGHTS ============
  (function initPresenceMap(){
    const mapWrap = document.querySelector('.india-map-wrap');
    const tooltip = document.getElementById('mapTooltip');
    const tooltipState = document.getElementById('tooltipState');
    const tooltipDesc = document.getElementById('tooltipDesc');
    if(!mapWrap || !tooltip) return;

    const pinGroups = mapWrap.querySelectorAll('.destination-node, .pin-group, .central-indica-hub');
    const statePaths = mapWrap.querySelectorAll('.map-state');

    function showTooltip(stateName, desc, clientX, clientY){
      if(!stateName) return;
      tooltipState.textContent = stateName;
      tooltipDesc.textContent = desc || 'Active Distribution Center';
      
      const wrapRect = mapWrap.getBoundingClientRect();
      let left = clientX - wrapRect.left;
      let top = clientY - wrapRect.top;
      
      // Clamp horizontally within container
      const pad = 90;
      if(left < pad) left = pad;
      if(left > wrapRect.width - pad) left = wrapRect.width - pad;
      if(top < 50) top = 50;

      tooltip.style.left = left + 'px';
      tooltip.style.top = top + 'px';
      tooltip.classList.add('is-visible');
    }

    function hideTooltip(){
      tooltip.classList.remove('is-visible');
      statePaths.forEach(p => p.classList.remove('is-active'));
      pinGroups.forEach(g => g.classList.remove('is-active'));
    }

    // Connect pins to states
    pinGroups.forEach(pin => {
      const stateName = pin.getAttribute('data-state');
      const desc = pin.getAttribute('data-desc');
      const slug = (stateName || '').toLowerCase().replace(/\s+/g, '-').replace(/&/g, 'and');
      const matchingState = mapWrap.querySelector('#state-' + slug);

      pin.addEventListener('mouseenter', e => {
        pin.classList.add('is-active');
        if(matchingState) matchingState.classList.add('is-active');
        const rect = pin.getBoundingClientRect();
        showTooltip(stateName, desc, rect.left + rect.width / 2, rect.top);
      });

      pin.addEventListener('mousemove', e => {
        showTooltip(stateName, desc, e.clientX, e.clientY);
      });

      pin.addEventListener('mouseleave', hideTooltip);

      // Keyboard navigation
      pin.addEventListener('focus', () => {
        pin.classList.add('is-active');
        if(matchingState) matchingState.classList.add('is-active');
        const rect = pin.getBoundingClientRect();
        showTooltip(stateName, desc, rect.left + rect.width / 2, rect.top);
      });
      pin.addEventListener('blur', hideTooltip);
    });

    // Connect states to pins
    statePaths.forEach(state => {
      if(!state.classList.contains('active-distribution-state')) return;
      const stateName = state.getAttribute('data-state');
      const desc = state.getAttribute('data-desc');
      const matchingPin = [...pinGroups].find(p => p.getAttribute('data-state') === stateName);

      state.addEventListener('mouseenter', e => {
        state.classList.add('is-active');
        if(matchingPin) matchingPin.classList.add('is-active');
        showTooltip(stateName, desc, e.clientX, e.clientY);
      });

      state.addEventListener('mousemove', e => {
        showTooltip(stateName, desc, e.clientX, e.clientY);
      });

      state.addEventListener('mouseleave', hideTooltip);
    });
  })();

  // ============ MANUFACTURING STORY CHAPTERS & LIGHTBOX ============
  (function initStoryShowcase(){
    const section = document.getElementById('story');
    if(!section) return;

    // 1. Chapter Filter Pills
    const filterPills = section.querySelectorAll('.story-filter-pill');
    const chapters = section.querySelectorAll('.story-chapter');
    filterPills.forEach(pill => {
      pill.addEventListener('click', () => {
        const filter = pill.getAttribute('data-filter');
        filterPills.forEach(p => {
          const isActive = p === pill;
          p.classList.toggle('active', isActive);
          p.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
        chapters.forEach(ch => {
          const match = filter === 'all' || ch.getAttribute('data-chapter') === filter;
          ch.classList.toggle('is-hidden', !match);
          if(match) ch.classList.add('in');
        });
      });
    });

    // 2. Watch Film button scrolls cleanly and starts playback
    const watchBtn = document.getElementById('storyWatchFilmBtn');
    const videoEl = section.querySelector('#storyFilm video');
    if(watchBtn && videoEl){
      watchBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const filmBlock = document.getElementById('storyFilm');
        if(filmBlock) filmBlock.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => {
          videoEl.play().catch(() => {});
        }, 450);
      });
    }

    // 3. Click-to-Enlarge Story Lightbox
    const cards = Array.from(section.querySelectorAll('.story-lightbox-trigger'));
    const lb = document.getElementById('storyLightbox');
    if(!lb || !cards.length) return;

    const lbImg = document.getElementById('slbImg');
    const lbTag = document.getElementById('slbTag');
    const lbTitle = document.getElementById('slbTitle');
    const lbDesc = document.getElementById('slbDesc');
    const prevBtn = document.getElementById('slbPrev');
    const nextBtn = document.getElementById('slbNext');
    const closeBtn = document.getElementById('slbClose');
    let curIdx = 0;

    function openAt(idx){
      curIdx = (idx + cards.length) % cards.length;
      const card = cards[curIdx];
      const img = card.querySelector('img');
      const tag = card.querySelector('.story-cap-tag');
      const title = card.querySelector('.story-cap b');
      const desc = card.querySelector('.story-cap small');

      if(img){
        lbImg.src = img.currentSrc || img.getAttribute('src');
        lbImg.alt = img.getAttribute('alt') || '';
      }
      lbTag.textContent = tag ? tag.textContent : '';
      lbTitle.textContent = title ? title.textContent : '';
      lbDesc.textContent = desc ? desc.textContent : '';

      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
    }

    function closeLb(){
      lb.classList.remove('open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
    }

    cards.forEach((card, i) => {
      card.setAttribute('tabindex', '0');
      card.addEventListener('click', () => openAt(i));
      card.addEventListener('keydown', (e) => {
        if(e.key === 'Enter' || e.key === ' '){
          e.preventDefault();
          openAt(i);
        }
      });
    });

    if(prevBtn) prevBtn.addEventListener('click', () => openAt(curIdx - 1));
    if(nextBtn) nextBtn.addEventListener('click', () => openAt(curIdx + 1));
    if(closeBtn) closeBtn.addEventListener('click', closeLb);
    lb.querySelectorAll('[data-slb-close]').forEach(el => el.addEventListener('click', closeLb));

    document.addEventListener('keydown', (e) => {
      if(!lb.classList.contains('open')) return;
      if(e.key === 'Escape') closeLb();
      if(e.key === 'ArrowLeft') openAt(curIdx - 1);
      if(e.key === 'ArrowRight') openAt(curIdx + 1);
    });
  })();

  // ============ CUSTOMER TESTIMONIAL VIDEO PLAYBACK CONTROL ============
  (function initVideoPlaybackGuard(){
    const videos = Array.from(document.querySelectorAll('video'));
    if (videos.length < 2) return;
    videos.forEach(v => {
      v.addEventListener('play', () => {
        videos.forEach(other => {
          if (other !== v && !other.paused) other.pause();
        });
      });
    });
  })();

  // ============ PRODUCT CATALOGUE & BIS REPORT TABS ============
  (function initProductCatalogueTabs(){
    const panel = document.getElementById('productCataloguePanel');
    if (!panel) return;
    const tabs = Array.from(panel.querySelectorAll('.cat-tab[data-cat-tab]'));
    const panes = Array.from(panel.querySelectorAll('.cat-pane[data-cat-pane]'));
    if (!tabs.length || !panes.length) return;

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        const key = tab.getAttribute('data-cat-tab');
        tabs.forEach(t => {
          const isActive = t === tab;
          t.classList.toggle('active', isActive);
          t.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
        panes.forEach(p => {
          const match = p.getAttribute('data-cat-pane') === key;
          p.classList.toggle('active', match);
          p.hidden = !match;
        });
      });
    });
  })();

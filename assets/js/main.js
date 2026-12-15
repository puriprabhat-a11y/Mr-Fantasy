/* ============================================================
   PRABHAT PURI — INTERACTIVE 3D & GROWTH ENGINE SCRIPTS
   ============================================================ */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = window.matchMedia('(hover: hover)').matches;
const VALID_PAGES = ['home', 'about', 'services', 'contact'];

const sceneState = {
  page: 'home',
  focus: 'all',
  scrollRatio: 0,
  pointerX: 0,
  pointerY: 0,
  pulse: 0,
  enabled: !prefersReducedMotion
};

// TOAST HELPER
function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2800);
}

// PAGE NAVIGATION WITH HISTORY PUSHSTATE + POPSTATE
function showPage(pageId, historyMode = 'push') {
  if (!VALID_PAGES.includes(pageId)) pageId = 'home';
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const targetPage = document.getElementById('page-' + pageId);
  if (!targetPage) return;
  targetPage.classList.add('active');

  document.querySelectorAll('nav.primary-nav a').forEach(a => a.classList.remove('active'));
  const navEl = document.getElementById('nav-' + pageId);
  if (navEl) navEl.classList.add('active');

  const nextHash = '#' + pageId;
  if (window.location.hash !== nextHash) {
    if (historyMode === 'push') {
      history.pushState({ page: pageId }, '', nextHash);
    } else if (historyMode === 'replace') {
      history.replaceState({ page: pageId }, '', nextHash);
    }
  }

  sceneState.page = pageId;
  sceneState.pulse = 1;
  const labels = {
    home: 'HOME // 3D STAGE',
    about: 'ABOUT // CASE STUDIES',
    services: 'SERVICES // GROWTH STACK',
    contact: 'CONTACT // FAQ'
  };
  const hudLabel = document.getElementById('hudPageLabel');
  if (hudLabel) hudLabel.textContent = labels[pageId] || 'HOME // 3D STAGE';

  targetPage.querySelectorAll('.reveal').forEach(el => {
    el.style.animationPlayState = 'running';
  });
  window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
}

(function initRoute() {
  if (!document.querySelector('.page')) return;
  const initialHash = window.location.hash.replace('#', '').toLowerCase();
  const initialPage = VALID_PAGES.includes(initialHash) ? initialHash : 'home';
  showPage(initialPage, 'replace');

  window.addEventListener('popstate', () => {
    const h = window.location.hash.replace('#', '').toLowerCase();
    showPage(VALID_PAGES.includes(h) ? h : 'home', 'none');
  });
})();

// THEME (DARK-FIRST DEFAULT WITH LOCALSTORAGE)
function toggleTheme() {
  const html = document.documentElement;
  html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', html.dataset.theme);
  if (window.__sync3DTheme) window.__sync3DTheme();
}
(function initTheme() {
  const saved = localStorage.getItem('theme');
  document.documentElement.dataset.theme = saved || 'dark';
})();

// 3D MODE TOGGLE
function toggle3DMode() {
  const isOn = document.body.getAttribute('data-3d') !== 'off';
  const next = isOn ? 'off' : 'on';
  document.body.setAttribute('data-3d', next);
  sceneState.enabled = next === 'on' && !prefersReducedMotion;
  document.querySelectorAll('[data-3d-label]').forEach(el => {
    el.textContent = next === 'on' ? '3D Space' : 'Flat View';
  });
}

// HERO 3D STAGE FILTER TABS
function setStageFocus(group, btn) {
  document.querySelectorAll('.stage-tab').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  sceneState.focus = group;
  sceneState.pulse = 1;
  document.querySelectorAll('#heroStage3D .metric-row').forEach(row => {
    if (group === 'all') {
      row.classList.remove('highlight');
      row.style.opacity = '1';
    } else if (row.dataset.group === group) {
      row.classList.add('highlight');
      row.style.opacity = '1';
    } else {
      row.classList.remove('highlight');
      row.style.opacity = '0.42';
    }
  });
}

// MOBILE NAV
function toggleMobileNav(forceClose = false) {
  const nav = document.getElementById('mobileNav');
  if (!nav) return;
  const open = forceClose ? false : !nav.classList.contains('open');
  nav.classList.toggle('open', open);
  document.body.classList.toggle('nav-open', open);
}

// ACCORDION
function toggleAccordion(btn) {
  const content = btn.nextElementSibling;
  const isOpen = btn.classList.contains('open');
  document.querySelectorAll('.accordion-btn.open').forEach(b => {
    b.classList.remove('open');
    b.nextElementSibling.classList.remove('open');
  });
  if (!isOpen) {
    btn.classList.add('open');
    content.classList.add('open');
  }
}

// BENTO 1: AI INQUIRY AGENT SIMULATOR
const AI_SCENARIOS = {
  travel: {
    input: '"Need a 5N/6D Kashmir honeymoon package from Delhi in May, budget ~₹65K."',
    intent: 'High-Intent Honeymoon Lead · May Departure · Ex-Delhi',
    action: 'Matched 3 Kashmir itineraries, captured dates & routed summary to WhatsApp CRM in 1.4s.',
    score: 94,
    route: 'WhatsApp Priority Queue'
  },
  ads: {
    input: '"Our Meta CPL jumped to ₹450 and Google Search clicks aren\'t converting."',
    intent: 'Paid Media & CRO Audit · High Urgency',
    action: 'Flagged broad-match waste, proposed 3-tier remarketing + dedicated LP CRO sprint.',
    score: 91,
    route: 'Discovery Call Slot'
  },
  seo: {
    input: '"Competitors show up in ChatGPT & Google AI Overviews, but our site doesn\'t."',
    intent: 'AIO / GEO + Technical Schema Overhaul',
    action: 'Audited entity gaps, queued JSON-LD @graph, llms.txt & pillar cluster roadmap.',
    score: 89,
    route: 'AIO/GEO Audit Pipeline'
  }
};

function selectAIScenario(key, btn) {
  const data = AI_SCENARIOS[key];
  if (!data) return;
  document.querySelectorAll('.ai-prompt-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  document.getElementById('ai-sim-input').textContent = data.input;
  document.getElementById('ai-sim-intent').textContent = data.intent;
  document.getElementById('ai-sim-action').textContent = data.action;
  document.getElementById('ai-sim-score').textContent = `${data.score}/100`;
  document.getElementById('ai-sim-meter').style.width = `${data.score}%`;
  document.getElementById('ai-sim-route').textContent = data.route;
}

// BENTO 2: AIO / GEO CITATION TOGGLE
function toggleAIOView(mode, btn) {
  document.querySelectorAll('.aio-switch button').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const items = mode === 'after'
    ? [
        ['Schema.org @graph (Person + Service + FAQ)', 'Verified', true],
        ['llms.txt & AI Crawler Permissions', 'Indexed', true],
        ['Entity-Rich Answer Blocks', 'Eligible', true]
      ]
    : [
        ['Schema.org @graph (Person + Service + FAQ)', 'Missing', false],
        ['llms.txt & AI Crawler Permissions', 'Blocked / None', false],
        ['Entity-Rich Answer Blocks', 'Thin Copy', false]
      ];
  const container = document.getElementById('aio-checklist');
  if (!container) return;
  container.innerHTML = items.map(([label, badge, ok]) => `
    <div class="aio-check-item">
      <span>${label}</span>
      <span class="aio-check-badge ${ok ? 'aio-pass' : 'aio-miss'}">${badge}</span>
    </div>
  `).join('');
}

// BENTO 3: PAID ADS BEFORE / AFTER TOGGLE
function toggleAdsView(mode, btn) {
  document.querySelectorAll('.ads-switch button').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const isAfter = mode === 'after';
  document.getElementById('ads-roas').textContent = isAfter ? '4.2×' : '1.8×';
  document.getElementById('ads-cpl').textContent = isAfter ? '₹244' : '₹420';
  document.getElementById('ads-cvr').textContent = isAfter ? '2.9%' : '2.1%';
  document.getElementById('ads-qual').textContent = isAfter ? '+55%' : 'Low';
}

// BENTO 4: INTERACTIVE ROI & GROWTH ESTIMATOR
function updateROICalc() {
  const spendInput = document.getElementById('roi-spend');
  const cplInput = document.getElementById('roi-cpl');
  if (!spendInput || !cplInput) return;

  const spend = Number(spendInput.value);
  const currentCpl = Number(cplInput.value);
  document.getElementById('roi-spend-val').textContent = '₹' + spend.toLocaleString('en-IN');
  document.getElementById('roi-cpl-val').textContent = '₹' + currentCpl;

  const currentLeads = Math.round(spend / currentCpl);
  const targetCpl = Math.round(currentCpl * 0.65); // Conservative 35% CPL drop benchmark (FWH was 42%)
  const projectedLeads = Math.round(spend / targetCpl);
  const extraLeads = Math.max(1, projectedLeads - currentLeads);

  document.getElementById('roi-current-leads').textContent = `${currentLeads} leads/mo`;
  document.getElementById('roi-projected-leads').textContent = `${projectedLeads} leads/mo`;
  document.getElementById('roi-target-cpl').textContent = `₹${targetCpl} (-35%)`;
  document.getElementById('roi-extra-leads').textContent = `+${extraLeads} qualified leads`;
}

function applyROIToContact() {
  const spend = Number(document.getElementById('roi-spend').value).toLocaleString('en-IN');
  const proj = document.getElementById('roi-projected-leads').textContent;
  showPage('contact');
  const serviceEl = document.getElementById('contact-service');
  const msgEl = document.getElementById('contact-msg');
  if (serviceEl) serviceEl.value = 'Full-Funnel Growth Project';
  if (msgEl) {
    msgEl.value = `Hi Prabhat, I ran your Growth Estimator with a monthly budget of ₹${spend} (projected ~${proj}). Let's discuss a growth roadmap for my business.`;
  }
}

function openPrefilledAuditContact(target) {
  showPage('contact');
  const serviceEl = document.getElementById('contact-service');
  const msgEl = document.getElementById('contact-msg');
  if (serviceEl) serviceEl.value = 'Full-Funnel Growth Project';
  if (msgEl && target) {
    msgEl.value = `Hi Prabhat, please send my free 3-point SEO, AIO/GEO & Paid Media audit for: ${target}`;
  }
}

// HERO INLINE AUDIT CAPTURE
function handleHeroAuditSubmit(event) {
  if (event) event.preventDefault();
  const input = document.getElementById('hero-audit-url');
  const status = document.getElementById('hero-audit-status');
  if (!input || !status) return;

  const target = input.value.trim();
  if (!target) {
    status.className = 'hero-audit-status show err';
    status.textContent = 'Enter your website URL or business niche to generate your free audit.';
    input.focus();
    return;
  }

  const serviceEl = document.getElementById('contact-service');
  const msgEl = document.getElementById('contact-msg');
  if (serviceEl) serviceEl.value = 'Full-Funnel Growth Project';
  if (msgEl) {
    msgEl.value = `Hi Prabhat, please send my free 3-point SEO, AIO/GEO & Paid Media audit for: ${target}`;
  }

  const waText = encodeURIComponent(`Hi Prabhat, I'd like my free 3-point Growth & AIO Audit for: ${target}`);
  window.open(`https://wa.me/919999503888?text=${waText}`, '_blank', 'noopener,noreferrer');

  status.className = 'hero-audit-status show';
  status.innerHTML = '';
  const msgSpan = document.createElement('span');
  msgSpan.textContent = `Audit request ready for "${target}". Prefer email?`;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Open Contact Form →';
  btn.onclick = () => openPrefilledAuditContact(target);
  status.append(msgSpan, btn);
  showToast('Free audit brief opened in WhatsApp');
}

// CONTACT FORM: VALIDATION + WHATSAPP + EMAIL + CLIPBOARD COPY
function getFormPayload() {
  const name = document.getElementById('contact-name').value.trim();
  const email = document.getElementById('contact-email').value.trim();
  const bizEl = document.getElementById('contact-business');
  const budgetEl = document.getElementById('contact-budget');
  const business = bizEl ? bizEl.value.trim() : '';
  const budget = budgetEl ? budgetEl.value : '';
  const service = document.getElementById('contact-service').value;
  const msg = document.getElementById('contact-msg').value.trim();
  return { name, email, business, budget, service, msg };
}

function showFormFeedback(text, type) {
  const box = document.getElementById('form-feedback');
  if (!box) return;
  box.textContent = text;
  box.className = 'form-feedback ' + type;
}

function validateForm(payload) {
  if (!payload.name || !payload.email) {
    showFormFeedback('Please enter your name and email address first.', 'error');
    return false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
    showFormFeedback('Please enter a valid email address.', 'error');
    return false;
  }
  return true;
}

function handleWhatsAppSubmit() {
  const p = getFormPayload();
  if (!validateForm(p)) return;
  const lines = [
    `Hi Prabhat, I'm ${p.name} (${p.email}).`,
    p.business ? `Business / Site: ${p.business}` : '',
    p.budget ? `Monthly Budget: ${p.budget}` : '',
    p.service ? `Service needed: ${p.service}` : '',
    p.msg ? `Project details: ${p.msg}` : 'I would like to discuss a growth project.'
  ].filter(Boolean).join('\n');
  showFormFeedback('Opening WhatsApp with your pre-filled inquiry...', 'success');
  window.open(`https://wa.me/919999503888?text=${encodeURIComponent(lines)}`, '_blank', 'noopener,noreferrer');
}

function handleEmailSubmit() {
  const p = getFormPayload();
  if (!validateForm(p)) return;
  const subject = encodeURIComponent('Growth Project Inquiry' + (p.service ? ' — ' + p.service : ''));
  const body = encodeURIComponent(
    `Name: ${p.name}\nEmail: ${p.email}\nBusiness / Site: ${p.business || 'Not specified'}\nMonthly Budget: ${p.budget || 'Not specified'}\nService: ${p.service || 'Not specified'}\n\nProject Details:\n${p.msg || 'Looking to discuss growth strategy.'}`
  );
  showFormFeedback('Opening your email client... (or use WhatsApp / Copy Brief if no mail app is configured).', 'success');
  window.location.href = `mailto:puriprabhat@gmail.com?subject=${subject}&body=${body}`;
}

async function handleCopyBrief() {
  const p = getFormPayload();
  const brief = [
    `To: puriprabhat@gmail.com`,
    `Name: ${p.name || 'Not provided'}`,
    `Email: ${p.email || 'Not provided'}`,
    `Business / Site: ${p.business || 'Not provided'}`,
    `Monthly Budget: ${p.budget || 'Not specified'}`,
    `Service: ${p.service || 'Not specified'}`,
    `Details: ${p.msg || 'N/A'}`
  ].join('\n');
  try {
    await navigator.clipboard.writeText(brief);
    showToast('Inquiry brief copied to clipboard');
    showFormFeedback('Brief copied! Paste it into Gmail or WhatsApp anytime.', 'success');
  } catch {
    showFormFeedback('Could not access clipboard automatically—please use WhatsApp or Email above.', 'error');
  }
}

function requestGrowthChecklist() {
  showPage('contact');
  const serviceEl = document.getElementById('contact-service');
  const msgEl = document.getElementById('contact-msg');
  if (serviceEl) serviceEl.value = 'SEO, AIO & GEO Strategy';
  if (msgEl) {
    msgEl.value = 'Hi Prabhat, please send me the free Travel & Lead-Gen SEO + Paid Ads Checklist.';
  }
  showToast('Checklist request pre-filled — send via WhatsApp or Email');
}

// SCROLL REVEAL & SPATIAL HUD TELEMETRY
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) e.target.style.animationPlayState = 'running';
  });
}, { threshold: 0.08 });

document.querySelectorAll('.reveal').forEach(el => {
  el.style.animationPlayState = 'paused';
  revealObserver.observe(el);
});

window.addEventListener('scroll', () => {
  const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  sceneState.scrollRatio = Math.min(1, Math.max(0, window.scrollY / docH));
  const hudCoords = document.getElementById('hudCoords');
  if (hudCoords) hudCoords.textContent = `Z: ${(sceneState.scrollRatio * 12).toFixed(2)}`;
}, { passive: true });

window.addEventListener('pointermove', (e) => {
  sceneState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
  sceneState.pointerY = (e.clientY / window.innerHeight) * 2 - 1;
}, { passive: true });

// INTERACTIVE 3D HERO STAGE
(function initHeroStage3D() {
  const sceneEl = document.getElementById('heroStage3D');
  const rig = document.getElementById('heroStageRig');
  if (!sceneEl || !rig || prefersReducedMotion) return;

  let dragging = false;
  let startX = 0, startY = 0;
  let rotX = 3, rotY = -7;
  let targetRotX = 3, targetRotY = -7;

  sceneEl.addEventListener('pointerdown', (e) => {
    if (document.body.getAttribute('data-3d') === 'off') return;
    dragging = true;
    startX = e.clientX;
    startY = e.clientY;
    sceneEl.setPointerCapture(e.pointerId);
  });

  sceneEl.addEventListener('pointermove', (e) => {
    if (document.body.getAttribute('data-3d') === 'off') return;
    const rect = sceneEl.getBoundingClientRect();
    if (dragging) {
      targetRotY = Math.max(-28, Math.min(28, -7 + (e.clientX - startX) * 0.16));
      targetRotX = Math.max(-22, Math.min(22, 3 - (e.clientY - startY) * 0.14));
    } else if (canHover) {
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetRotY = nx * 15;
      targetRotX = -ny * 11;
    }
  });

  const resetRig = () => { dragging = false; targetRotX = 3; targetRotY = -7; };
  sceneEl.addEventListener('pointerup', resetRig);
  sceneEl.addEventListener('pointercancel', resetRig);
  sceneEl.addEventListener('pointerleave', () => { if (!dragging) { targetRotX = 3; targetRotY = -7; } });

  function animateStage() {
    if (document.body.getAttribute('data-3d') === 'off') {
      rig.style.transform = '';
    } else {
      rotX += (targetRotX - rotX) * 0.1;
      rotY += (targetRotY - rotY) * 0.1;
      rig.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
    }
    requestAnimationFrame(animateStage);
  }
  requestAnimationFrame(animateStage);
})();

// GLOBAL 3D TILT CARDS + SPECULAR SPOTLIGHT
(function initTiltCards() {
  if (!canHover || prefersReducedMotion) return;
  document.querySelectorAll('.tilt-3d').forEach(card => {
    card.addEventListener('pointermove', (e) => {
      if (document.body.getAttribute('data-3d') === 'off') return;
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const rx = -((y / r.height) - 0.5) * 7;
      const ry = ((x / r.width) - 0.5) * 8;
      card.style.setProperty('--mx', `${((x / r.width) * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${((y / r.height) * 100).toFixed(1)}%`);
      card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });
})();

// CERTIFICATE LIGHTBOX MODAL
function openCertModal() {
  const modal = document.getElementById('certModal');
  if (!modal) return;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('nav-open');
}

function closeCertModal() {
  const modal = document.getElementById('certModal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('nav-open');
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeCertModal();
});

// INITIALIZE ROI CALC ON LOAD
document.addEventListener('DOMContentLoaded', () => {
  updateROICalc();
});

// 3D SPATIAL ENGINE: THREE.JS WEBGL WITH CANVAS FALLBACK
(async function init3DScene() {
  const canvas = document.getElementById('scene-3d');
  if (!canvas) return;

  function getThemePalette() {
    const isDark = document.documentElement.dataset.theme !== 'light';
    return {
      isDark,
      accent: isDark ? 0xD4964A : 0xC8893A,
      muted: isDark ? 0x5C5852 : 0xB8B0A4,
      accentCss: isDark ? '#D4964A' : '#C8893A',
      inkCss: isDark ? 'rgba(240,237,232,0.34)' : 'rgba(20,18,15,0.24)'
    };
  }

  function startCanvas3DFallback() {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
    ].map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return [x / len, y / len, z / len];
    });
    const edges = [];
    for (let i = 0; i < rawVerts.length; i++) {
      for (let j = i + 1; j < rawVerts.length; j++) {
        if (Math.hypot(rawVerts[i][0] - rawVerts[j][0], rawVerts[i][1] - rawVerts[j][1], rawVerts[i][2] - rawVerts[j][2]) < 1.15) {
          edges.push([i, j]);
        }
      }
    }
    const particles = Array.from({ length: 90 }, () => ({
      x: (Math.random() - 0.5) * 14, y: (Math.random() - 0.5) * 10,
      z: (Math.random() - 0.5) * 10 + 4, r: Math.random() * 1.7 + 0.6
    }));

    let angle = 0;
    function frame() {
      ctx.clearRect(0, 0, w, h);
      const pal = getThemePalette();
      angle += sceneState.enabled ? 0.0045 + sceneState.pulse * 0.02 : 0.0008;
      sceneState.pulse *= 0.94;
      const cx = w > 960 ? (sceneState.page === 'home' ? w * 0.72 : w * 0.82) : w * 0.5;
      const cy = h * 0.48 - sceneState.scrollRatio * 120;
      const scale = Math.min(w, h) * 0.22;
      const cosY = Math.cos(angle + sceneState.pointerX * 0.45);
      const sinY = Math.sin(angle + sceneState.pointerX * 0.45);
      const cosX = Math.cos(angle * 0.7 + sceneState.pointerY * 0.35);
      const sinX = Math.sin(angle * 0.7 + sceneState.pointerY * 0.35);

      particles.forEach((pt, idx) => {
        const px = pt.x * Math.cos(angle * 0.25) - pt.z * Math.sin(angle * 0.25);
        const pz = pt.x * Math.sin(angle * 0.25) + pt.z * Math.cos(angle * 0.25) + 6;
        if (pz > 0.5) {
          ctx.fillStyle = idx % 3 === 0 ? pal.accentCss : pal.inkCss;
          ctx.globalAlpha = Math.max(0.08, Math.min(0.5, 1.8 / pz));
          ctx.beginPath();
          ctx.arc(w * 0.5 + (px / pz) * w * 0.45 + sceneState.pointerX * 20, h * 0.5 + ((pt.y - sceneState.scrollRatio * 2) / pz) * h * 0.45 + sceneState.pointerY * 16, pt.r, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      const projVerts = rawVerts.map(([x, y, z]) => {
        const x1 = x * cosY - z * sinY, z1 = x * sinY + z * cosY;
        const y2 = y * cosX - z1 * sinX, z2 = y * sinX + z1 * cosX;
        const p = 3.2 / (3.2 + z2);
        return [cx + x1 * scale * p, cy + y2 * scale * p];
      });
      ctx.strokeStyle = pal.accentCss; ctx.lineWidth = 1.25;
      ctx.globalAlpha = pal.isDark ? 0.38 : 0.3;
      edges.forEach(([a, b]) => {
        ctx.beginPath(); ctx.moveTo(projVerts[a][0], projVerts[a][1]); ctx.lineTo(projVerts[b][0], projVerts[b][1]); ctx.stroke();
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  try {
    const THREE = await Promise.race([
      import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Three.js load timeout')), 4000))
    ]);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 9.5);
    const pal = getThemePalette();

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const keyLight = new THREE.PointLight(pal.accent, 32, 30);
    keyLight.position.set(4, 4, 5);
    scene.add(keyLight);

    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    const icoMat = new THREE.MeshStandardMaterial({
      color: pal.accent, roughness: 0.25, metalness: 0.65,
      transparent: true, opacity: pal.isDark ? 0.28 : 0.22, flatShading: true
    });
    const innerCore = new THREE.Mesh(new THREE.IcosahedronGeometry(1.38, 0), icoMat);
    coreGroup.add(innerCore);

    const wireMat = new THREE.LineBasicMaterial({ color: pal.accent, transparent: true, opacity: pal.isDark ? 0.42 : 0.32 });
    const outerWire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.88, 1)), wireMat);
    coreGroup.add(outerWire);

    const rings = [];
    [
      { radius: 2.55, tiltX: 1.05, tiltZ: 0.35, speed: 0.35 },
      { radius: 3.1, tiltX: -0.75, tiltZ: 0.85, speed: -0.25 },
      { radius: 3.65, tiltX: 0.45, tiltZ: -0.9, speed: 0.18 }
    ].forEach(cfg => {
      const ringMat = new THREE.MeshBasicMaterial({ color: pal.muted, transparent: true, opacity: pal.isDark ? 0.32 : 0.25 });
      const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(cfg.radius, 0.012, 8, 96), ringMat);
      ringMesh.rotation.x = cfg.tiltX; ringMesh.rotation.z = cfg.tiltZ;
      const nodeMat = new THREE.MeshBasicMaterial({ color: pal.accent });
      const satellite = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), nodeMat);
      satellite.position.set(cfg.radius, 0, 0);
      ringMesh.add(satellite);
      coreGroup.add(ringMesh);
      rings.push({ mesh: ringMesh, mat: ringMat, nodeMat, speed: cfg.speed });
    });

    const count = 180;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 18;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 1;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({ color: pal.accent, size: 0.055, transparent: true, opacity: pal.isDark ? 0.5 : 0.38 });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    window.__sync3DTheme = () => {
      const p = getThemePalette();
      icoMat.color.setHex(p.accent); icoMat.opacity = p.isDark ? 0.28 : 0.22;
      wireMat.color.setHex(p.accent); wireMat.opacity = p.isDark ? 0.42 : 0.32;
      keyLight.color.setHex(p.accent);
      pMat.color.setHex(p.accent); pMat.opacity = p.isDark ? 0.5 : 0.38;
      rings.forEach(r => { r.mat.color.setHex(p.muted); r.nodeMat.color.setHex(p.accent); });
    };

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const pageAnchors = {
      home: { x: 2.35, y: 0.15, z: 0 },
      about: { x: 3.1, y: 0.4, z: -1.4 },
      services: { x: -2.8, y: -0.2, z: -1.2 },
      contact: { x: 2.8, y: -0.35, z: -1.6 }
    };

    let lastTime = performance.now();
    function animate(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const anchor = window.innerWidth > 960 ? (pageAnchors[sceneState.page] || pageAnchors.home) : { x: 0, y: 0.6, z: -2.2 };
      const motionMul = sceneState.enabled ? (1 + sceneState.pulse * 2.5) : 0.12;
      sceneState.pulse *= 0.93;

      innerCore.rotation.y += dt * 0.38 * motionMul;
      innerCore.rotation.x += dt * 0.22 * motionMul;
      outerWire.rotation.y -= dt * 0.2 * motionMul;
      outerWire.rotation.z += dt * 0.12 * motionMul;
      rings.forEach(r => { r.mesh.rotation.z += dt * r.speed * motionMul; });

      particles.rotation.y += dt * 0.025 * motionMul;
      particles.position.y = sceneState.scrollRatio * 2.2;

      coreGroup.position.x += ((anchor.x + sceneState.pointerX * 0.45) - coreGroup.position.x) * 0.06;
      coreGroup.position.y += ((anchor.y - sceneState.pointerY * 0.35 + sceneState.scrollRatio * 1.1) - coreGroup.position.y) * 0.06;
      coreGroup.position.z += ((anchor.z - sceneState.scrollRatio * 1.4) - coreGroup.position.z) * 0.06;

      camera.position.x += (sceneState.pointerX * 0.3 - camera.position.x) * 0.05;
      camera.position.y += (-sceneState.pointerY * 0.2 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  } catch {
    startCanvas3DFallback();
  }
})();

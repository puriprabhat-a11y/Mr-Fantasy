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
  if (typeof toggleSEOView === 'function' && typeof dashboardState !== 'undefined') {
    toggleSEOView(dashboardState.seoMode);
  }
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

const SCRIPT_ORIGIN_URL = document.currentScript ? document.currentScript.src : window.location.href;

const FALLBACK_METRICS = {
  pipeline: {
    source: 'GSC + PageSpeed Insights + GA4 + CRM Pipeline',
    lastAuditSync: '2026-12-16T00:15:00+05:30',
    syncStatus: 'Live',
    llmsTxtStatus: 'Active',
    indexingEngineStatus: 'Operational',
    schemaGraphNodes: 6
  },
  hero: {
    locationBadge: 'Delhi · Global',
    metrics: [
      { key: 'seoEntities', group: 'seo', label: 'Technical SEO & Entities', value: 'Schema @graph' },
      { key: 'aiReadiness', group: 'seo', label: 'AI Search Readiness', value: 'llms.txt + FAQ' },
      { key: 'paidSearch', group: 'ads', label: 'Google Search & PMax', value: 'GTM Tracked' },
      { key: 'paidSocial', group: 'ads', label: 'Meta & Landing CRO', value: 'Lead Funnels' },
      { key: 'caseStudy', group: 'seo', label: 'Featured Case Study', value: 'FWH (.in) →' }
    ]
  },
  seo: {
    sourceNote: 'Google Search Console & GA4 Sprint Telemetry (FWH 8-Month Benchmark)',
    before: {
      label: 'Baseline (Month 0)',
      organicSessionsDelta: { value: 0, prefix: '', suffix: '%', display: 'Baseline' },
      pageOneKeywords: { value: 4, prefix: '', suffix: '' },
      indexedLandingHubs: { value: 12, prefix: '', suffix: '' },
      crawlErrorsResolved: { value: 140, prefix: '', suffix: ' issues' },
      chartLabel: 'Pre-Optimization Organic Trajectory',
      chartDelta: 'Flat Visibility',
      series: [14, 15, 13, 16, 15, 14, 16, 15],
      xLabels: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8']
    },
    after: {
      label: 'Post-Optimization (Month 8)',
      organicSessionsDelta: { value: 214, prefix: '+', suffix: '%' },
      pageOneKeywords: { value: 47, prefix: '', suffix: '' },
      indexedLandingHubs: { value: 38, prefix: '', suffix: '' },
      crawlErrorsResolved: { value: 0, prefix: '', suffix: ' leaks' },
      chartLabel: 'GSC & GA4 Organic Growth Curve',
      chartDelta: '+214% Sessions · 47 Page-1',
      series: [16, 22, 31, 43, 58, 72, 86, 98],
      xLabels: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8']
    }
  },
  pagespeed: {
    sourceNote: 'PageSpeed Insights (Lighthouse Mobile & Desktop Core Web Vitals)',
    before: {
      label: 'Unoptimized CMS Baseline',
      mobileScore: 54,
      desktopScore: 71,
      lcp: { value: 4.2, decimals: 1, suffix: 's', status: 'Poor' },
      inp: { value: 310, decimals: 0, suffix: 'ms', status: 'Needs Work' },
      cls: { value: 0.24, decimals: 2, suffix: '', status: 'Needs Work' },
      ttfb: { value: 920, decimals: 0, suffix: 'ms', status: 'Slow' }
    },
    after: {
      label: 'Post-Optimization (Target 95+)',
      mobileScore: 97,
      desktopScore: 99,
      lcp: { value: 1.3, decimals: 1, suffix: 's', status: 'Good' },
      inp: { value: 48, decimals: 0, suffix: 'ms', status: 'Good' },
      cls: { value: 0.01, decimals: 2, suffix: '', status: 'Good' },
      ttfb: { value: 180, decimals: 0, suffix: 'ms', status: 'Fast' }
    }
  },
  aio: {
    before: [
      { label: 'Schema.org @graph (Person + Service + FAQ)', badge: 'Missing', ok: false },
      { label: 'llms.txt & AI Crawler Permissions', badge: 'Blocked / None', ok: false },
      { label: 'Entity-Rich Answer Blocks', badge: 'Thin Copy', ok: false }
    ],
    after: [
      { label: 'Schema.org @graph (Person + Service + FAQ)', badge: 'Verified', ok: true },
      { label: 'llms.txt & AI Crawler Permissions', badge: 'Indexed', ok: true },
      { label: 'Entity-Rich Answer Blocks', badge: 'Eligible', ok: true }
    ]
  },
  paidAds: {
    before: {
      roas: { value: 1.8, decimals: 1, prefix: '', suffix: '×' },
      cpl: { value: 420, decimals: 0, prefix: '₹', suffix: '' },
      cvr: { value: 2.1, decimals: 1, prefix: '', suffix: '%' },
      qualifiedShare: { value: 0, display: 'Low' }
    },
    after: {
      roas: { value: 4.2, decimals: 1, prefix: '', suffix: '×' },
      cpl: { value: 244, decimals: 0, prefix: '₹', suffix: '' },
      cvr: { value: 2.9, decimals: 1, prefix: '', suffix: '%' },
      qualifiedShare: { value: 55, decimals: 0, prefix: '+', suffix: '%' }
    }
  },
  roiEstimator: {
    defaultSpend: 100000,
    defaultCpl: 420,
    cplReductionBenchmark: 0.35
  },
  caseStudyFwh: {
    organicSessions: { value: 214, prefix: '+', suffix: '%' },
    pageOneKeywords: { value: 47, prefix: '', suffix: '' },
    googleAdsRoas: { value: 4.2, decimals: 1, prefix: '', suffix: '×' },
    metaCplReduction: { value: 42, prefix: '↓', suffix: '%' },
    lpCvrLift: { value: 38, prefix: '↑', suffix: '%' }
  },
  aiScenarios: {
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
  }
};

let metricsStore = FALLBACK_METRICS;
const dashboardState = {
  seoMode: 'after',
  psiMode: 'after',
  aioMode: 'after',
  adsMode: 'after',
  aiScenario: 'travel'
};

function resolveRootAsset(relativePath) {
  try {
    return new URL('../../' + relativePath, SCRIPT_ORIGIN_URL).href;
  } catch {
    return relativePath;
  }
}

function formatMetricSpec(spec) {
  if (!spec) return '--';
  if (typeof spec.display === 'string') return spec.display;
  const decimals = Number.isFinite(spec.decimals) ? spec.decimals : 0;
  const numStr = decimals > 0 ? Number(spec.value).toFixed(decimals) : Math.round(Number(spec.value)).toLocaleString('en-IN');
  return `${spec.prefix || ''}${numStr}${spec.suffix || ''}`;
}

function isContainerInViewport(el) {
  if (!el) return true;
  if (el.dataset.telemetryVisible === 'true') return true;
  const r = el.getBoundingClientRect();
  return r.top < window.innerHeight * 0.96 && r.bottom > 0;
}

function setMetricValue(el, spec, animate = true) {
  if (!el || !spec) return;
  if (typeof spec.display === 'string') {
    el.textContent = spec.display;
    el.dataset.numValue = '';
    return;
  }
  const target = Number(spec.value);
  const decimals = Number.isFinite(spec.decimals) ? spec.decimals : 0;
  const prefix = spec.prefix || '';
  const suffix = spec.suffix || '';

  if (!animate || prefersReducedMotion || !Number.isFinite(target)) {
    el.textContent = formatMetricSpec(spec);
    el.dataset.numValue = String(target);
    return;
  }

  const startVal = Number.isFinite(Number(el.dataset.numValue)) && el.dataset.numValue !== '' ? Number(el.dataset.numValue) : 0;
  el.dataset.numValue = String(target);
  const duration = 680;
  const startTime = performance.now();

  if (el._rafId) cancelAnimationFrame(el._rafId);
  function step(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    const current = startVal + (target - startVal) * eased;
    const formatted = decimals > 0 ? current.toFixed(decimals) : Math.round(current).toLocaleString('en-IN');
    el.textContent = `${prefix}${formatted}${suffix}`;
    if (t < 1) {
      el._rafId = requestAnimationFrame(step);
    } else {
      el.textContent = formatMetricSpec(spec);
      el._rafId = null;
    }
  }
  el._rafId = requestAnimationFrame(step);
}

function drawSvgPath(pathEl) {
  if (!pathEl || typeof pathEl.getTotalLength !== 'function') return;
  if (pathEl.tagName.toLowerCase() === 'circle') return;
  const len = pathEl.getTotalLength();
  if (!len) return;
  if (prefersReducedMotion) {
    pathEl.style.strokeDasharray = 'none';
    pathEl.style.strokeDashoffset = '0';
    return;
  }
  pathEl.style.transition = 'none';
  pathEl.style.strokeDasharray = `${len}`;
  pathEl.style.strokeDashoffset = `${len}`;
  pathEl.getBoundingClientRect();
  pathEl.style.transition = 'stroke-dashoffset 1.05s cubic-bezier(0.22, 1, 0.36, 1)';
  pathEl.style.strokeDashoffset = '0';
}

function formatSyncTimestamp(isoString) {
  if (!isoString) return 'Live';
  const dt = new Date(isoString);
  if (Number.isNaN(dt.getTime())) return 'Live';
  return dt.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }) + ' IST';
}

function renderLiveStatusBadges() {
  const p = metricsStore.pipeline || FALLBACK_METRICS.pipeline;
  document.querySelectorAll('[data-live-sync]').forEach(el => { el.textContent = p.syncStatus || 'Live'; });
  document.querySelectorAll('[data-live-timestamp]').forEach(el => { el.textContent = formatSyncTimestamp(p.lastAuditSync); });
  document.querySelectorAll('[data-live-llms]').forEach(el => { el.textContent = p.llmsTxtStatus || 'Active'; });
  document.querySelectorAll('[data-live-indexing]').forEach(el => { el.textContent = p.indexingEngineStatus || 'Operational'; });
}

function renderHeroTelemetry() {
  const hero = metricsStore.hero || FALLBACK_METRICS.hero;
  const locEl = document.querySelector('[data-hero-location]');
  if (locEl && hero.locationBadge) locEl.textContent = hero.locationBadge;
  (hero.metrics || []).forEach(item => {
    const labelEl = document.querySelector(`[data-hero-label="${item.key}"]`);
    const valEl = document.querySelector(`[data-hero-val="${item.key}"]`);
    if (labelEl) labelEl.textContent = item.label;
    if (valEl) valEl.textContent = item.value;
  });
}

function buildSmoothSvgPath(points) {
  if (!points.length) return { line: '', area: '' };
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  const last = points[points.length - 1];
  const first = points[0];
  const area = `${d} L ${last.x.toFixed(1)} 92 L ${first.x.toFixed(1)} 92 Z`;
  return { line: d, area };
}

function renderSEOChart(data, mode, animate) {
  const svg = document.getElementById('seo-svg-chart');
  const lineEl = document.getElementById('seo-chart-line');
  const areaEl = document.getElementById('seo-chart-area');
  const dotsEl = document.getElementById('seo-chart-dots');
  const labelsEl = document.getElementById('seo-chart-labels');
  if (!svg || !lineEl || !areaEl) return;

  const series = data.series || [15, 25, 40, 60, 75, 90];
  const xLabels = data.xLabels || series.map((_, i) => `M${i + 1}`);
  const minX = 24, maxX = 396, minY = 16, maxY = 86;
  const maxVal = 100;
  const points = series.map((val, idx) => {
    const x = minX + (idx / Math.max(1, series.length - 1)) * (maxX - minX);
    const y = maxY - (Math.max(0, Math.min(maxVal, val)) / maxVal) * (maxY - minY);
    return { x, y, val };
  });

  const { line, area } = buildSmoothSvgPath(points);
  const isLight = document.documentElement.dataset.theme === 'light';
  const strokeColor = mode === 'after' ? (isLight ? '#0891B2' : '#00F0FF') : '#E06B6B';
  const gradStops = svg.querySelectorAll('#seoAreaGrad stop');
  if (gradStops.length >= 2) {
    gradStops[0].setAttribute('stop-color', strokeColor);
    gradStops[1].setAttribute('stop-color', strokeColor);
  }

  lineEl.setAttribute('stroke', strokeColor);
  lineEl.setAttribute('d', line);
  areaEl.setAttribute('d', area);

  if (dotsEl) {
    dotsEl.innerHTML = points.map((pt, idx) => {
      const r = idx === points.length - 1 ? 4 : 2.6;
      return `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${r}" fill="${strokeColor}" />`;
    }).join('');
  }
  if (labelsEl) {
    labelsEl.innerHTML = points.map((pt, idx) => (
      `<text x="${pt.x.toFixed(1)}" y="106" text-anchor="middle">${xLabels[idx] || ''}</text>`
    )).join('');
  }

  if (animate) {
    areaEl.classList.remove('drawn');
    drawSvgPath(lineEl);
    requestAnimationFrame(() => areaEl.classList.add('drawn'));
  } else {
    areaEl.classList.add('drawn');
  }
}

function toggleSEOView(mode, btn) {
  dashboardState.seoMode = mode === 'before' ? 'before' : 'after';
  document.querySelectorAll('.seo-switch button').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const seoData = (metricsStore.seo || FALLBACK_METRICS.seo)[dashboardState.seoMode];
  const card = document.getElementById('seo-module-card');
  const animate = isContainerInViewport(card);

  const labelEl = document.querySelector('[data-seo-state-label]');
  if (labelEl) labelEl.textContent = seoData.label || dashboardState.seoMode;
  const sourceEl = document.querySelector('[data-seo-source]');
  if (sourceEl && metricsStore.seo?.sourceNote) sourceEl.textContent = metricsStore.seo.sourceNote;
  const titleEl = document.getElementById('seo-chart-title');
  if (titleEl) titleEl.textContent = seoData.chartLabel || '';
  const deltaEl = document.getElementById('seo-chart-delta');
  if (deltaEl) {
    deltaEl.textContent = seoData.chartDelta || '';
    deltaEl.style.color = dashboardState.seoMode === 'after' ? 'var(--cyber-cyan)' : '#E06B6B';
  }

  setMetricValue(document.getElementById('seo-sessions-val'), seoData.organicSessionsDelta, animate);
  setMetricValue(document.getElementById('seo-keywords-val'), seoData.pageOneKeywords, animate);
  setMetricValue(document.getElementById('seo-hubs-val'), seoData.indexedLandingHubs, animate);
  setMetricValue(document.getElementById('seo-crawl-val'), seoData.crawlErrorsResolved, animate);
  renderSEOChart(seoData, dashboardState.seoMode, animate);
}

function setPSIGauge(arcId, scoreEl, score, animate) {
  const arc = document.getElementById(arcId);
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  if (arc) {
    const r = Number(arc.getAttribute('r')) || 36;
    const circumference = 2 * Math.PI * r;
    const targetOffset = circumference * (1 - clamped / 100);
    arc.classList.remove('is-warn', 'is-poor');
    if (clamped < 70) arc.classList.add('is-poor');
    else if (clamped < 90) arc.classList.add('is-warn');

    arc.style.strokeDasharray = `${circumference.toFixed(2)}`;
    if (animate && !prefersReducedMotion) {
      arc.style.strokeDashoffset = `${circumference.toFixed(2)}`;
      arc.getBoundingClientRect();
      requestAnimationFrame(() => {
        arc.style.strokeDashoffset = `${targetOffset.toFixed(2)}`;
      });
    } else {
      arc.style.strokeDashoffset = `${targetOffset.toFixed(2)}`;
    }
  }
  setMetricValue(scoreEl, { value: clamped, decimals: 0 }, animate);
}

function setPSIVital(idPrefix, spec, animate) {
  const valEl = document.getElementById(`psi-${idPrefix}-val`);
  const tagEl = document.getElementById(`psi-${idPrefix}-status`);
  if (spec) {
    setMetricValue(valEl, spec, animate);
    if (tagEl) {
      tagEl.textContent = spec.status || '';
      tagEl.classList.remove('is-good', 'is-warn', 'is-poor');
      const s = (spec.status || '').toLowerCase();
      if (s === 'good' || s === 'fast') tagEl.classList.add('is-good');
      else if (s === 'poor' || s === 'slow') tagEl.classList.add('is-poor');
      else tagEl.classList.add('is-warn');
    }
  }
}

function togglePSIView(mode, btn) {
  dashboardState.psiMode = mode === 'before' ? 'before' : 'after';
  document.querySelectorAll('.psi-switch button').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const psiData = (metricsStore.pagespeed || FALLBACK_METRICS.pagespeed)[dashboardState.psiMode];
  const card = document.getElementById('psi-module-card');
  const animate = isContainerInViewport(card);

  const labelEl = document.querySelector('[data-psi-state-label]');
  if (labelEl) labelEl.textContent = psiData.label || '';
  const sourceEl = document.querySelector('[data-psi-source]');
  if (sourceEl && metricsStore.pagespeed?.sourceNote) sourceEl.textContent = metricsStore.pagespeed.sourceNote;

  setPSIGauge('psi-mobile-arc', document.getElementById('psi-mobile-score'), psiData.mobileScore, animate);
  setPSIGauge('psi-desktop-arc', document.getElementById('psi-desktop-score'), psiData.desktopScore, animate);
  setPSIVital('lcp', psiData.lcp, animate);
  setPSIVital('inp', psiData.inp, animate);
  setPSIVital('cls', psiData.cls, animate);
  setPSIVital('ttfb', psiData.ttfb, animate);
}

function renderFwhCaseStudyMetrics(animate) {
  const fwh = metricsStore.caseStudyFwh || FALLBACK_METRICS.caseStudyFwh;
  document.querySelectorAll('[data-fwh-metric]').forEach(el => {
    const key = el.getAttribute('data-fwh-metric');
    if (fwh[key]) setMetricValue(el, fwh[key], animate);
  });
}

// BENTO 1: AI INQUIRY AGENT SIMULATOR
function selectAIScenario(key, btn) {
  dashboardState.aiScenario = key;
  const scenarios = metricsStore.aiScenarios || FALLBACK_METRICS.aiScenarios;
  const data = scenarios[key];
  if (!data) return;
  document.querySelectorAll('.ai-prompt-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  const inputEl = document.getElementById('ai-sim-input');
  const intentEl = document.getElementById('ai-sim-intent');
  const actionEl = document.getElementById('ai-sim-action');
  const scoreEl = document.getElementById('ai-sim-score');
  const meterEl = document.getElementById('ai-sim-meter');
  const routeEl = document.getElementById('ai-sim-route');
  if (inputEl) inputEl.textContent = data.input;
  if (intentEl) intentEl.textContent = data.intent;
  if (actionEl) actionEl.textContent = data.action;
  if (scoreEl) scoreEl.textContent = `${data.score}/100`;
  if (meterEl) meterEl.style.width = `${data.score}%`;
  if (routeEl) routeEl.textContent = data.route;
}

// BENTO 2: AIO / GEO CITATION TOGGLE
function toggleAIOView(mode, btn) {
  dashboardState.aioMode = mode === 'before' ? 'before' : 'after';
  document.querySelectorAll('.aio-mode-switch button').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const aioData = metricsStore.aio || FALLBACK_METRICS.aio;
  const items = aioData[dashboardState.aioMode] || [];
  const container = document.getElementById('aio-checklist');
  if (!container) return;
  container.innerHTML = items.map(item => `
    <div class="aio-check-item">
      <span>${item.label}</span>
      <span class="aio-check-badge ${item.ok ? 'aio-pass' : 'aio-miss'}">${item.badge}</span>
    </div>
  `).join('');
}

// BENTO 3: PAID ADS BEFORE / AFTER TOGGLE
function toggleAdsView(mode, btn) {
  dashboardState.adsMode = mode === 'before' ? 'before' : 'after';
  document.querySelectorAll('.ads-switch button').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const adsData = (metricsStore.paidAds || FALLBACK_METRICS.paidAds)[dashboardState.adsMode];
  const roasEl = document.getElementById('ads-roas');
  const animate = roasEl ? isContainerInViewport(roasEl.closest('.bento-card')) : false;
  setMetricValue(roasEl, adsData.roas, animate);
  setMetricValue(document.getElementById('ads-cpl'), adsData.cpl, animate);
  setMetricValue(document.getElementById('ads-cvr'), adsData.cvr, animate);
  setMetricValue(document.getElementById('ads-qual'), adsData.qualifiedShare, animate);
}

// BENTO 4: INTERACTIVE ROI & GROWTH ESTIMATOR
function updateROICalc() {
  const spendInput = document.getElementById('roi-spend');
  const cplInput = document.getElementById('roi-cpl');
  if (!spendInput || !cplInput) return;

  const benchmark = Number(metricsStore.roiEstimator?.cplReductionBenchmark ?? 0.35);
  const spend = Number(spendInput.value);
  const currentCpl = Number(cplInput.value);
  document.getElementById('roi-spend-val').textContent = '₹' + spend.toLocaleString('en-IN');
  document.getElementById('roi-cpl-val').textContent = '₹' + currentCpl;

  const currentLeads = Math.round(spend / currentCpl);
  const targetCpl = Math.round(currentCpl * (1 - benchmark));
  const projectedLeads = Math.round(spend / targetCpl);
  const extraLeads = Math.max(1, projectedLeads - currentLeads);
  const pct = Math.round(benchmark * 100);

  document.getElementById('roi-current-leads').textContent = `${currentLeads} leads/mo`;
  document.getElementById('roi-projected-leads').textContent = `${projectedLeads} leads/mo`;
  document.getElementById('roi-target-cpl').textContent = `₹${targetCpl} (-${pct}%)`;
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
  if (e.key === 'Escape') {
    closeCertModal();
    closeSchemaInspector();
  }
});

// INTERACTIVE LLMS.TXT & JSON-LD SCHEMA INSPECTOR
const inspectorState = {
  tab: 'llms',
  nodeFilter: 'all',
  llmsText: '',
  jsonLdDoc: null,
  rawText: ''
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlightJson(obj) {
  const json = JSON.stringify(obj, null, 2);
  return escapeHtml(json).replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    (match) => {
      let cls = 'tok-num';
      if (/^"/.test(match)) {
        cls = /:$/.test(match) ? 'tok-key' : 'tok-str';
      } else if (/true|false|null/.test(match)) {
        cls = 'tok-bool';
      }
      return `<span class="${cls}">${match}</span>`;
    }
  );
}

function highlightLlmsMarkdown(text) {
  return escapeHtml(text)
    .replace(/^(#{1,3}\s.+)$/gm, '<span class="tok-heading">$1</span>')
    .replace(/(https?:\/\/[^\s)]+)/g, '<span class="tok-url">$1</span>');
}

function readLiveJsonLdFromDom() {
  const scripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
  for (const s of scripts) {
    try {
      const parsed = JSON.parse(s.textContent);
      if (parsed) return parsed;
    } catch {
      // Ignore malformed JSON-LD script blocks
    }
  }
  return null;
}

async function fetchLiveLlmsTxt() {
  if (inspectorState.llmsText) return inspectorState.llmsText;
  const llmsUrl = resolveRootAsset('llms.txt');
  try {
    const res = await fetch(llmsUrl, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const text = await res.text();
    inspectorState.llmsText = text.trim();
  } catch {
    inspectorState.llmsText = [
      '# Prabhat Puri — Full Stack Digital Marketer, Growth Architect & Autonomous System Orchestrator',
      '',
      '> Live fetch of /llms.txt requires HTTP(S) origin; showing fallback snapshot.',
      '- Canonical: https://puriprabhat-a11y.github.io/Mr-Fantasy/llms.txt',
      '- AI Crawlers Allowed: OAI-SearchBot, GPTBot, ChatGPT-User, PerplexityBot, ClaudeBot, Google-Extended',
      '- Core Entities: Person (#person), ProfessionalService (#service), TravelAgency (#fwh), FAQPage (#faq)'
    ].join('\n');
  }
  return inspectorState.llmsText;
}

function renderInspectorContent() {
  const outputEl = document.getElementById('inspectorCodeOutput');
  const pathEl = document.getElementById('inspectorFilePath');
  const statsEl = document.getElementById('inspectorStats');
  const filtersEl = document.getElementById('inspectorNodeFilters');
  const rawLink = document.getElementById('inspectorRawLink');
  if (!outputEl) return;

  if (inspectorState.tab === 'llms') {
    if (filtersEl) filtersEl.hidden = true;
    const text = inspectorState.llmsText || 'Loading llms.txt...';
    inspectorState.rawText = text;
    if (pathEl) pathEl.textContent = 'GET /llms.txt · AI Crawler Knowledge Map';
    if (statsEl) statsEl.textContent = `${text.split('\n').length} lines · ${text.length.toLocaleString('en-IN')} chars`;
    if (rawLink) {
      rawLink.href = resolveRootAsset('llms.txt');
      rawLink.style.display = '';
    }
    outputEl.innerHTML = highlightLlmsMarkdown(text);
    return;
  }

  const doc = inspectorState.jsonLdDoc || readLiveJsonLdFromDom();
  inspectorState.jsonLdDoc = doc;
  const graph = Array.isArray(doc?.['@graph']) ? doc['@graph'] : [];

  if (filtersEl) {
    filtersEl.hidden = graph.length === 0;
    const types = ['all', ...graph.map(node => node['@type']).filter(Boolean)];
    filtersEl.innerHTML = types.map(type => {
      const label = type === 'all' ? `Full @graph (${graph.length})` : type;
      const active = inspectorState.nodeFilter === type ? 'active' : '';
      return `<button type="button" class="inspector-filter-pill ${active}" onclick="setInspectorNodeFilter('${type}')">${label}</button>`;
    }).join('');
  }

  let payload = doc || { note: 'No JSON-LD script detected on this page.' };
  if (inspectorState.nodeFilter !== 'all' && graph.length) {
    const matched = graph.find(n => n['@type'] === inspectorState.nodeFilter);
    if (matched) payload = { '@context': doc['@context'] || 'https://schema.org', ...matched };
  }

  const formatted = JSON.stringify(payload, null, 2);
  inspectorState.rawText = formatted;
  if (pathEl) pathEl.textContent = `DOM <script type="application/ld+json"> · ${inspectorState.nodeFilter === 'all' ? 'Full @graph' : inspectorState.nodeFilter}`;
  if (statsEl) statsEl.textContent = `${formatted.split('\n').length} lines · ${graph.length} @graph entities`;
  if (rawLink) rawLink.style.display = 'none';
  outputEl.innerHTML = highlightJson(payload);
}

function setInspectorNodeFilter(type) {
  inspectorState.nodeFilter = type;
  renderInspectorContent();
}

async function switchInspectorTab(tab) {
  inspectorState.tab = tab === 'jsonld' ? 'jsonld' : 'llms';
  document.querySelectorAll('.inspector-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.inspectorTab === inspectorState.tab);
  });
  if (inspectorState.tab === 'llms' && !inspectorState.llmsText) {
    await fetchLiveLlmsTxt();
  }
  renderInspectorContent();
}

async function openSchemaInspector(defaultTab = 'llms') {
  const modal = document.getElementById('schemaInspectorModal');
  if (!modal) return;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('nav-open');
  inspectorState.nodeFilter = 'all';
  await switchInspectorTab(defaultTab);
}

function closeSchemaInspector() {
  const modal = document.getElementById('schemaInspectorModal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('nav-open');
}

async function copyInspectorSnippet() {
  if (!inspectorState.rawText) return;
  try {
    await navigator.clipboard.writeText(inspectorState.rawText);
    showToast('Structured data snippet copied to clipboard');
  } catch {
    showToast('Unable to copy automatically — select text to copy');
  }
}

function hydrateAllDashboards(animateVisible = false) {
  renderLiveStatusBadges();
  renderHeroTelemetry();
  selectAIScenario(dashboardState.aiScenario);
  toggleAIOView(dashboardState.aioMode);

  const seoData = (metricsStore.seo || FALLBACK_METRICS.seo)[dashboardState.seoMode];
  const seoCard = document.getElementById('seo-module-card');
  const animateSeo = animateVisible && isContainerInViewport(seoCard);
  const seoLabel = document.querySelector('[data-seo-state-label]');
  if (seoLabel) seoLabel.textContent = seoData.label || '';
  const seoSrc = document.querySelector('[data-seo-source]');
  if (seoSrc && metricsStore.seo?.sourceNote) seoSrc.textContent = metricsStore.seo.sourceNote;
  const seoTitle = document.getElementById('seo-chart-title');
  if (seoTitle) seoTitle.textContent = seoData.chartLabel || '';
  const seoDelta = document.getElementById('seo-chart-delta');
  if (seoDelta) {
    seoDelta.textContent = seoData.chartDelta || '';
    seoDelta.style.color = dashboardState.seoMode === 'after' ? 'var(--cyber-cyan)' : '#E06B6B';
  }
  setMetricValue(document.getElementById('seo-sessions-val'), seoData.organicSessionsDelta, animateSeo);
  setMetricValue(document.getElementById('seo-keywords-val'), seoData.pageOneKeywords, animateSeo);
  setMetricValue(document.getElementById('seo-hubs-val'), seoData.indexedLandingHubs, animateSeo);
  setMetricValue(document.getElementById('seo-crawl-val'), seoData.crawlErrorsResolved, animateSeo);
  renderSEOChart(seoData, dashboardState.seoMode, animateSeo);

  const psiData = (metricsStore.pagespeed || FALLBACK_METRICS.pagespeed)[dashboardState.psiMode];
  const psiCard = document.getElementById('psi-module-card');
  const animatePsi = animateVisible && isContainerInViewport(psiCard);
  const psiLabel = document.querySelector('[data-psi-state-label]');
  if (psiLabel) psiLabel.textContent = psiData.label || '';
  const psiSrc = document.querySelector('[data-psi-source]');
  if (psiSrc && metricsStore.pagespeed?.sourceNote) psiSrc.textContent = metricsStore.pagespeed.sourceNote;
  setPSIGauge('psi-mobile-arc', document.getElementById('psi-mobile-score'), psiData.mobileScore, animatePsi);
  setPSIGauge('psi-desktop-arc', document.getElementById('psi-desktop-score'), psiData.desktopScore, animatePsi);
  setPSIVital('lcp', psiData.lcp, animatePsi);
  setPSIVital('inp', psiData.inp, animatePsi);
  setPSIVital('cls', psiData.cls, animatePsi);
  setPSIVital('ttfb', psiData.ttfb, animatePsi);

  const adsData = (metricsStore.paidAds || FALLBACK_METRICS.paidAds)[dashboardState.adsMode];
  const roasEl = document.getElementById('ads-roas');
  const animateAds = animateVisible && roasEl && isContainerInViewport(roasEl.closest('.bento-card'));
  setMetricValue(roasEl, adsData.roas, animateAds);
  setMetricValue(document.getElementById('ads-cpl'), adsData.cpl, animateAds);
  setMetricValue(document.getElementById('ads-cvr'), adsData.cvr, animateAds);
  setMetricValue(document.getElementById('ads-qual'), adsData.qualifiedShare, animateAds);

  renderFwhCaseStudyMetrics(animateVisible);
  updateROICalc();
}

function initViewportTelemetry() {
  const triggerTelemetryForContainer = (container) => {
    if (!container || container.dataset.telemetryVisible === 'true') return;
    container.dataset.telemetryVisible = 'true';

    if (container.id === 'seo-module-card') {
      toggleSEOView(dashboardState.seoMode);
    } else if (container.id === 'psi-module-card') {
      togglePSIView(dashboardState.psiMode);
    } else if (container.querySelector('#ads-roas')) {
      toggleAdsView(dashboardState.adsMode);
    }

    if (container.querySelector('[data-fwh-metric]')) {
      const fwh = metricsStore.caseStudyFwh || FALLBACK_METRICS.caseStudyFwh;
      container.querySelectorAll('[data-fwh-metric]').forEach(el => {
        const key = el.getAttribute('data-fwh-metric');
        if (fwh[key]) setMetricValue(el, fwh[key], true);
      });
    }

    container.querySelectorAll('[data-svg-draw]').forEach(pathEl => {
      if (pathEl.id !== 'seo-chart-line') drawSvgPath(pathEl);
    });
    container.querySelectorAll('.svg-area-reveal, .svg-bar-reveal').forEach(el => {
      el.classList.add('drawn');
    });
  };

  const targets = document.querySelectorAll('#heroStage3D, .bento-card, .case-card, .case-full');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        triggerTelemetryForContainer(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16 });

  targets.forEach(el => observer.observe(el));
}

async function loadMetricsFeed() {
  const metricsUrl = resolveRootAsset('metrics.json');
  try {
    const res = await fetch(metricsUrl, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = await res.json();
    if (json && typeof json === 'object') {
      metricsStore = { ...FALLBACK_METRICS, ...json };
      hydrateAllDashboards(true);
    }
  } catch {
    // Graceful fallback already hydrated from FALLBACK_METRICS
  }
}

// INITIALIZE TELEMETRY & ROI CALC ON LOAD
document.addEventListener('DOMContentLoaded', () => {
  hydrateAllDashboards(false);
  initViewportTelemetry();
  loadMetricsFeed();
});

// 3D SPATIAL ENGINE: THREE.JS WEBGL WITH CANVAS FALLBACK (DEFERRED FOR 95+ PSI)
function launch3DScene() {
(async function init3DScene() {
  const canvas = document.getElementById('scene-3d');
  if (!canvas) return;

  function getThemePalette() {
    const isDark = document.documentElement.dataset.theme !== 'light';
    return {
      isDark,
      accent: isDark ? 0xF59E0B : 0xD97706,
      cyan: isDark ? 0x00F0FF : 0x0891B2,
      muted: isDark ? 0x334155 : 0x94A3B8,
      accentCss: isDark ? '#F59E0B' : '#D97706',
      inkCss: isDark ? 'rgba(0, 240, 255, 0.34)' : 'rgba(15, 23, 42, 0.24)'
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
      if (dashboardState) toggleSEOView(dashboardState.seoMode);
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
}

if ('requestIdleCallback' in window) {
  window.addEventListener('load', () => requestIdleCallback(launch3DScene, { timeout: 1200 }), { once: true });
} else {
  window.addEventListener('load', () => setTimeout(launch3DScene, 180), { once: true });
}

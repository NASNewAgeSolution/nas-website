/* ==========================================================================
   NEW AGE SOLUTIONS (NAS) — AUTOMATIC GEO-LOCALIZATION (ZA / US / GLOBAL)
   - Detects visitor country via GeoJS (HTTPS, no key) + Timezone fallback
   - SEO-safe: skips auto-switch for search engine crawlers
   - Instant, reversible switching between ZA (ZAR), US (USD), and Global (USD)
   - Tailors pricing ($39/$59/$89), compliance (NIST/HIPAA/SOC 2), and 100% remote services
   - Appends visitor region automatically to FormSubmit lead enquiries
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'nas_user_region';
  const GEO_CACHE_KEY = 'nas_detected_country';
  const originalTextMap = new Map();
  let currentRegion = 'ZA';

  const IS_BOT = /bot|crawl|spider|slurp|googlebot|bingbot|duckduckbot|yandex/i.test(navigator.userAgent || '');
  const IS_POPIA_LEGAL_PAGE = /popia\.html$/i.test(window.location.pathname);

  const REGION_RULES = {
    US: {
      badge: 'United States • 100% Remote Cloud, Security & IT Delivery',
      bannerHtml:
        '<i class="fa-solid fa-globe"></i> <strong>Serving US Clients Remotely:</strong> Automated Cloud &amp; Microsoft 365 Backup, Anti-Ransomware EDR, Cloud Disaster Recovery &amp; 24/7 Remote Managed IT — billed in USD.',
      replacements: [
        [/\bR\s?699\b/g, '$39'],
        [/\bR\s?999\b/g, '$59'],
        [/\bR\s?1,499\b/g, '$89'],
        [/excl\.?\s*VAT/gi, 'USD • billed monthly'],
        [/All prices exclude VAT\.?/gi, 'All prices are in USD, billed monthly.'],
        [/South African businesses/g, 'US businesses'],
        [/South African Businesses/g, 'US Businesses'],
        [/South African SMEs/g, 'US SMEs'],
        [/South African Business Leaders/g, 'US Business Leaders'],
        [/South African business leaders/g, 'US business leaders'],
        [/South African Directors/g, 'US Business Directors'],
        [/South African directors/g, 'US business directors'],
        [/South African organisation/g, 'US organisation'],
        [/South African companies/g, 'US companies'],
        [/across South Africa/gi, 'across the United States'],
        [/Gauteng & South Africa/gi, 'United States (Remote Delivery)'],
        [/South Africa\b/g, 'United States (Remote Delivery)'],
        [/remote and onsite IT support/gi, '24/7 remote IT support & RMM'],
        [/remote & onsite IT support/gi, '24/7 remote IT support & RMM'],
        [/remote and onsite support/gi, '24/7 remote IT support'],
        [/onsite IT support/gi, 'remote IT support'],
        [/POPIA-aligned/gi, 'NIST & SOC 2-aligned'],
        [/align with POPIA/gi, 'align with NIST, HIPAA & SOC 2'],
        [/POPIA & Data Recovery/gi, 'Compliance & Data Recovery'],
        [/POPIA & Client Confidentiality/gi, 'HIPAA, SOC 2 & Client Confidentiality'],
        [/for POPIA/gi, 'for NIST & HIPAA'],
        [/\bPOPIA\b/g, 'NIST / SOC 2']
      ]
    },
    GLOBAL: {
      badge: 'International • 100% Remote Cloud, Security & IT Delivery',
      bannerHtml:
        '<i class="fa-solid fa-globe"></i> <strong>Serving International Clients Remotely:</strong> Cloud &amp; Microsoft 365 Backup, Anti-Ransomware EDR, Disaster Recovery &amp; 24/7 Remote Managed IT — billed in USD.',
      replacements: [
        [/\bR\s?699\b/g, '$39'],
        [/\bR\s?999\b/g, '$59'],
        [/\bR\s?1,499\b/g, '$89'],
        [/excl\.?\s*VAT/gi, 'USD • billed monthly'],
        [/All prices exclude VAT\.?/gi, 'All prices are in USD, billed monthly.'],
        [/South African businesses/g, 'growing businesses worldwide'],
        [/South African Businesses/g, 'Businesses Worldwide'],
        [/South African SMEs/g, 'growing SMEs'],
        [/South African Business Leaders/g, 'Business Leaders'],
        [/South African business leaders/g, 'business leaders'],
        [/South African Directors/g, 'Business Directors'],
        [/South African directors/g, 'business directors'],
        [/South African organisation/g, 'modern organisation'],
        [/across South Africa/gi, 'worldwide'],
        [/South Africa\b/g, 'Global (100% Remote Delivery)'],
        [/remote and onsite IT support/gi, '24/7 remote IT support & RMM'],
        [/remote & onsite IT support/gi, '24/7 remote IT support & RMM'],
        [/remote and onsite support/gi, '24/7 remote IT support'],
        [/onsite IT support/gi, 'remote IT support'],
        [/POPIA-aligned/gi, 'ISO 27001 & GDPR-aligned'],
        [/align with POPIA/gi, 'align with ISO 27001 & GDPR'],
        [/POPIA & Data Recovery/gi, 'Compliance & Data Recovery'],
        [/POPIA & Client Confidentiality/gi, 'GDPR, ISO 27001 & Client Confidentiality'],
        [/for POPIA/gi, 'for ISO 27001 & GDPR'],
        [/\bPOPIA\b/g, 'ISO 27001 / GDPR']
      ]
    }
  };

  function countryToRegion(cc) {
    const code = (cc || '').toUpperCase();
    if (code === 'ZA') return 'ZA';
    if (code === 'US' || code === 'CA') return 'US';
    if (code) return 'GLOBAL';
    return 'ZA';
  }

  function guessRegionFromTimezone() {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz.startsWith('Africa/Johannesburg') || tz.startsWith('Africa/Maseru') || tz.startsWith('Africa/Mbabane')) {
        return 'ZA';
      }
      if (tz.startsWith('America/')) return 'US';
      if (tz && !tz.startsWith('Africa/')) return 'GLOBAL';
    } catch (e) {}
    return 'ZA';
  }

  function injectStyles() {
    if (document.getElementById('nas-geo-styles')) return;
    const style = document.createElement('style');
    style.id = 'nas-geo-styles';
    style.textContent = `
      .nas-region-select {
        background: rgba(30, 41, 59, 0.92);
        color: #f8fafc;
        border: 1px solid rgba(148, 163, 184, 0.35);
        border-radius: 6px;
        padding: 7px 10px;
        font-size: 0.8rem;
        font-weight: 700;
        font-family: inherit;
        cursor: pointer;
        outline: none;
        height: 36px;
      }
      .nas-region-select:hover, .nas-region-select:focus {
        border-color: #38bdf8;
      }
      .nas-region-select option {
        background: #0f172a;
        color: #f8fafc;
      }
      .nas-remote-notice {
        background: #0c4a6e;
        color: #f0f9ff;
        font-size: 0.84rem;
        padding: 10px 20px;
        text-align: center;
        border-bottom: 1px solid rgba(56, 189, 248, 0.35);
        line-height: 1.45;
      }
      .nas-remote-notice i {
        color: #38bdf8;
        margin-right: 6px;
      }
      @media (max-width: 980px) {
        .eb-nav-actions .nas-region-select,
        .nav-actions .nas-region-select {
          display: inline-block !important;
          padding: 5px 8px;
          font-size: 0.75rem;
          height: 34px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function injectSwitcherUI() {
    const actions = document.querySelector('.eb-nav-actions, .nav-actions');
    if (!actions || document.getElementById('nas-region-switcher')) return;

    const sel = document.createElement('select');
    sel.id = 'nas-region-switcher';
    sel.className = 'nas-region-select';
    sel.setAttribute('aria-label', 'Select Region and Currency');
    sel.innerHTML = `
      <option value="ZA">ZA (ZAR)</option>
      <option value="US">US (USD)</option>
      <option value="GLOBAL">Global (USD)</option>
    `;
    sel.value = currentRegion;
    sel.addEventListener('change', (e) => {
      const val = e.target.value;
      try { localStorage.setItem(STORAGE_KEY, val); } catch (_) {}
      applyRegion(val);
    });
    actions.insertBefore(sel, actions.firstChild);
  }

  function updateRemoteBanner(region) {
    let banner = document.getElementById('nas-remote-notice');
    if (region === 'ZA') {
      if (banner) banner.remove();
      return;
    }
    const rule = REGION_RULES[region];
    if (!rule) return;
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'nas-remote-notice';
      banner.className = 'nas-remote-notice';
      const header = document.querySelector('header.eb-nav, nav.navbar');
      if (header && header.parentNode) {
        header.parentNode.insertBefore(banner, header.nextSibling);
      } else {
        document.body.insertBefore(banner, document.body.firstChild);
      }
    }
    banner.innerHTML = rule.bannerHtml;
  }

  function updateFormsRegion(region) {
    const label = region === 'US' ? 'United States (USD)' : region === 'GLOBAL' ? 'International (USD)' : 'South Africa (ZAR)';
    document.querySelectorAll('form[data-validate]').forEach((form) => {
      let input = form.querySelector('input[name="visitor_region"]');
      if (!input) {
        input = document.createElement('input');
        input.type = 'hidden';
        input.name = 'visitor_region';
        form.appendChild(input);
      }
      input.value = label;
    });
  }

  function collectTextNodes(root) {
    const nodes = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'OPTION' || tag === 'SELECT') {
          return NodeFilter.FILTER_REJECT;
        }
        if (parent.closest('#nas-remote-notice')) return NodeFilter.FILTER_REJECT;
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let n;
    while ((n = walker.nextNode())) nodes.push(n);
    return nodes;
  }

  function applyRegion(region) {
    currentRegion = ['ZA', 'US', 'GLOBAL'].includes(region) ? region : 'ZA';
    window.NAS_REGION = currentRegion;

    const sel = document.getElementById('nas-region-switcher');
    if (sel) sel.value = currentRegion;

    updateRemoteBanner(currentRegion);
    updateFormsRegion(currentRegion);

    const nodes = collectTextNodes(document.body);
    const rule = REGION_RULES[currentRegion];

    nodes.forEach((node) => {
      if (!originalTextMap.has(node)) {
        originalTextMap.set(node, node.nodeValue);
      }
      const orig = originalTextMap.get(node);

      if (currentRegion === 'ZA' || !rule) {
        if (node.nodeValue !== orig) node.nodeValue = orig;
        return;
      }

      let updated = orig;
      for (const [pattern, replacement] of rule.replacements) {
        if (IS_POPIA_LEGAL_PAGE && /POPIA/i.test(String(pattern))) continue;
        updated = updated.replace(pattern, replacement);
      }
      if (node.nodeValue !== updated) node.nodeValue = updated;
    });
  }

  function initGeoLocalization() {
    injectStyles();
    injectSwitcherUI();

    // 1. Check explicit ?region=us / ?region=za / ?region=global query param
    const params = new URLSearchParams(window.location.search);
    const paramRegion = (params.get('region') || '').toUpperCase();
    if (['ZA', 'US', 'GLOBAL'].includes(paramRegion)) {
      try { localStorage.setItem(STORAGE_KEY, paramRegion); } catch (_) {}
      applyRegion(paramRegion);
      return;
    }

    // 2. Keep canonical South Africa view for search engine crawlers
    if (IS_BOT) {
      applyRegion('ZA');
      return;
    }

    // 3. Saved manual preference
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && ['ZA', 'US', 'GLOBAL'].includes(saved)) {
        applyRegion(saved);
        return;
      }
    } catch (_) {}

    // 4. Cached Geo-IP result from this session
    try {
      const cachedCountry = sessionStorage.getItem(GEO_CACHE_KEY);
      if (cachedCountry) {
        applyRegion(countryToRegion(cachedCountry));
        return;
      }
    } catch (_) {}

    // 5. Instant timezone guess first (zero flicker), then verify with GeoJS IP lookup
    const tzGuess = guessRegionFromTimezone();
    applyRegion(tzGuess);

    fetch('https://get.geojs.io/v1/ip/country.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || !data.country) return;
        try { sessionStorage.setItem(GEO_CACHE_KEY, data.country); } catch (_) {}
        // Only apply if user hasn't manually overridden in the meantime
        let manual = null;
        try { manual = localStorage.getItem(STORAGE_KEY); } catch (_) {}
        if (!manual) {
          applyRegion(countryToRegion(data.country));
        }
      })
      .catch(() => {});
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGeoLocalization);
  } else {
    initGeoLocalization();
  }
})();

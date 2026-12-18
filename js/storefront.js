/* ==========================================================================
   NEW AGE SOLUTIONS (NAS) — PRODUCTIZED E-COMMERCE CONFIGURATOR & CHECKOUT
   ==========================================================================
   HOW TO ENABLE LIVE INSTANT CARD / EFT BILLING (PayFast or Yoco):
   1. Register your SA business merchant account at payfast.io or yoco.com
   2. Paste your live merchant_id & merchant_key (or Yoco payment link) below
   3. Set mode: 'payfast_live' (or 'payfast_sandbox' for testing)
   Until then, 'instant_order' works out-of-the-box: it logs the order via
   FormSubmit (info@newagesolution.co.za) AND opens a pre-filled WhatsApp
   order confirmation to 076 862 4693 with a unique Order Reference ID.
   ========================================================================== */

(function () {
  const NAS_PAYMENT_CONFIG = {
    mode: 'instant_order', // Options: 'instant_order' | 'payfast_sandbox' | 'payfast_live'
    payfastMerchantId: '',  // e.g. '10000100' (sandbox) or your live PayFast Merchant ID
    payfastMerchantKey: '', // e.g. '46f0cd694581a' (sandbox) or your live PayFast Merchant Key
    whatsappNumber: '27768624693',
    whatsappDisplay: '076 862 4693',
    email: 'info@newagesolution.co.za',
    returnUrl: 'https://www.newagesolution.co.za/packages.html?order=success',
    cancelUrl: 'https://www.newagesolution.co.za/packages.html?order=cancelled'
  };

  const TIERS = {
    essential: {
      id: 'essential',
      name: 'NAS Essential',
      subtitle: 'Workstation + M365 Cloud Backup',
      price: 699
    },
    secure: {
      id: 'secure',
      name: 'NAS Business Secure',
      subtitle: 'Backup + Anti-Ransomware EDR + 24/7 RMM + Awareness',
      price: 999
    },
    complete: {
      id: 'complete',
      name: 'NAS Complete',
      subtitle: 'Maximum Resilience + Endpoint DLP + Full M365 & POPIA',
      price: 1499
    }
  };

  const ADDON_PRICES = {
    serverBackup: 850,   // per server / mo
    cloudDR: 1500,       // per server / mo
    mdrPerUser: 250,     // per user / mo
    gworkspace: 120,     // per seat / mo
    starterPack: 1999    // once-off M365 & POPIA Quick-Lockdown
  };

  const state = {
    tier: 'secure',
    billing: 'monthly', // 'monthly' | 'annual'
    users: 10,
    servers: 0,
    drServers: 0,
    mdr: false,
    gwsSeats: 0,
    starterPack: false
  };

  const formatZAR = (num) => 'R' + Math.round(num).toLocaleString('en-ZA');

  function parseQueryParams() {
    const params = new URLSearchParams(window.location.search);
    const t = params.get('tier');
    if (t && TIERS[t]) state.tier = t;
    const u = parseInt(params.get('users'), 10);
    if (!isNaN(u) && u >= 1 && u <= 250) state.users = u;
    if (params.get('starter') === '1') state.starterPack = true;
    if (params.get('billing') === 'annual') state.billing = 'annual';
  }

  function calculateTotals() {
    const tierObj = TIERS[state.tier];
    const baseMonthly = tierObj.price * state.users;
    const serverMonthly = state.servers * ADDON_PRICES.serverBackup;
    const drMonthly = state.drServers * ADDON_PRICES.cloudDR;
    const mdrMonthly = state.mdr ? state.users * ADDON_PRICES.mdrPerUser : 0;
    const gwsMonthly = state.gwsSeats * ADDON_PRICES.gworkspace;

    const grossMonthly = baseMonthly + serverMonthly + drMonthly + mdrMonthly + gwsMonthly;
    const annualDiscount = state.billing === 'annual' ? grossMonthly * 0.10 : 0;
    const netMonthlyExcl = grossMonthly - annualDiscount;
    const monthlyVat = netMonthlyExcl * 0.15;
    const monthlyIncl = netMonthlyExcl + monthlyVat;

    const onceOffExcl = state.starterPack ? ADDON_PRICES.starterPack : 0;
    const onceOffIncl = onceOffExcl * 1.15;

    return {
      tierObj,
      baseMonthly,
      serverMonthly,
      drMonthly,
      mdrMonthly,
      gwsMonthly,
      grossMonthly,
      annualDiscount,
      netMonthlyExcl,
      monthlyVat,
      monthlyIncl,
      onceOffExcl,
      onceOffIncl
    };
  }

  function buildOrderSummaryText(orderRef) {
    const calc = calculateTotals();
    const company = (document.getElementById('cart-company')?.value || '').trim();
    const name = (document.getElementById('cart-name')?.value || '').trim();
    const email = (document.getElementById('cart-email')?.value || '').trim();
    const phone = (document.getElementById('cart-phone')?.value || '').trim();

    const lines = [
      `Hi NAS Team, I'd like to activate / confirm this Cyber Resilience Plan:`,
      orderRef ? `Ref: ${orderRef}` : '',
      company ? `Company: ${company}` : '',
      name ? `Contact: ${name}` : '',
      email ? `Email: ${email}` : '',
      phone ? `Phone: ${phone}` : '',
      ``,
      `• Package: ${calc.tierObj.name} (${state.users} users × ${formatZAR(calc.tierObj.price)}/mo)`,
      `• Billing: ${state.billing === 'annual' ? 'Annual (10% Savings Applied)' : 'Monthly Flexible'}`
    ];

    if (state.servers > 0) lines.push(`• Server / VM Backup: ${state.servers} server(s) (${formatZAR(calc.serverMonthly)}/mo)`);
    if (state.drServers > 0) lines.push(`• Cloud Disaster Recovery Failover: ${state.drServers} server(s) (${formatZAR(calc.drMonthly)}/mo)`);
    if (state.mdr) lines.push(`• 24/7 MDR SOC Add-On: ${state.users} users (${formatZAR(calc.mdrMonthly)}/mo)`);
    if (state.gwsSeats > 0) lines.push(`• Google Workspace Backup: ${state.gwsSeats} seats (${formatZAR(calc.gwsMonthly)}/mo)`);
    if (state.starterPack) lines.push(`• Once-Off Starter Pack: M365 Security & POPIA Quick-Lockdown (${formatZAR(calc.onceOffExcl)} excl. VAT)`);

    lines.push(``);
    lines.push(`Estimated Monthly Total: ${formatZAR(calc.netMonthlyExcl)}/mo excl. VAT (${formatZAR(calc.monthlyIncl)} incl. VAT)`);
    if (calc.onceOffExcl > 0) {
      lines.push(`Once-Off Starter Pack: ${formatZAR(calc.onceOffExcl)} excl. VAT (${formatZAR(calc.onceOffIncl)} incl. VAT)`);
    }
    return lines.filter((l, i, arr) => l !== '' || (i > 0 && arr[i - 1] !== '')).join('\n');
  }

  function trackEvent(eventName, params) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', eventName, params);
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(Object.assign({ event: eventName }, params));
    } catch (_) {}
  }

  function renderUI() {
    const calc = calculateTotals();

    // Update tier buttons
    document.querySelectorAll('.nas-tier-opt').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tier === state.tier);
    });

    // Update billing buttons
    document.querySelectorAll('.nas-billing-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.billing === state.billing);
    });

    // Sync user inputs & presets
    const slider = document.getElementById('cfg-users-slider');
    const numInput = document.getElementById('cfg-users-input');
    if (slider) slider.value = Math.min(100, state.users);
    if (numInput) numInput.value = state.users;
    document.querySelectorAll('.nas-preset-chip').forEach((c) => {
      c.classList.toggle('active', parseInt(c.dataset.users, 10) === state.users);
    });

    // Sync addon counters & toggles
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
    setVal('cfg-servers', state.servers);
    setVal('cfg-dr', state.drServers);
    setVal('cfg-gws', state.gwsSeats);
    const mdrEl = document.getElementById('cfg-mdr');
    if (mdrEl) mdrEl.checked = state.mdr;
    const starterEl = document.getElementById('cfg-starter');
    if (starterEl) starterEl.checked = state.starterPack;

    // Highlight selected addon rows
    const toggleRow = (id, on) => { const el = document.getElementById(id); if (el) el.classList.toggle('selected', on); };
    toggleRow('row-servers', state.servers > 0);
    toggleRow('row-dr', state.drServers > 0);
    toggleRow('row-mdr', state.mdr);
    toggleRow('row-gws', state.gwsSeats > 0);
    toggleRow('row-starter', state.starterPack);

    // Build Cart Line Items
    const linesEl = document.getElementById('cart-lines');
    if (linesEl) {
      let html = `
        <div class="nas-cart-line">
          <span>${calc.tierObj.name} (${state.users} user${state.users > 1 ? 's' : ''})</span>
          <strong>${formatZAR(calc.baseMonthly)}/mo</strong>
        </div>`;
      if (state.servers > 0) {
        html += `<div class="nas-cart-line"><span>Server / VM Backup (${state.servers})</span><strong>${formatZAR(calc.serverMonthly)}/mo</strong></div>`;
      }
      if (state.drServers > 0) {
        html += `<div class="nas-cart-line"><span>Cloud DR Failover (${state.drServers})</span><strong>${formatZAR(calc.drMonthly)}/mo</strong></div>`;
      }
      if (state.mdr) {
        html += `<div class="nas-cart-line"><span>24/7 MDR SOC (${state.users} users)</span><strong>${formatZAR(calc.mdrMonthly)}/mo</strong></div>`;
      }
      if (state.gwsSeats > 0) {
        html += `<div class="nas-cart-line"><span>Google Workspace Backup (${state.gwsSeats})</span><strong>${formatZAR(calc.gwsMonthly)}/mo</strong></div>`;
      }
      if (calc.annualDiscount > 0) {
        html += `<div class="nas-cart-line discount"><span>Annual Billing Discount (10%)</span><strong>-${formatZAR(calc.annualDiscount)}/mo</strong></div>`;
      }
      linesEl.innerHTML = html;
    }

    // Update totals
    const exclEl = document.getElementById('cart-total-excl');
    const inclEl = document.getElementById('cart-total-incl');
    const vatEl = document.getElementById('cart-total-vat');
    const onceEl = document.getElementById('cart-onceoff-row');
    const onceAmtEl = document.getElementById('cart-onceoff-amt');

    if (exclEl) exclEl.textContent = formatZAR(calc.netMonthlyExcl);
    if (vatEl) vatEl.textContent = `VAT (15%): ${formatZAR(calc.monthlyVat)}`;
    if (inclEl) inclEl.textContent = `Incl. VAT: ${formatZAR(calc.monthlyIncl)}/mo`;

    if (onceEl && onceAmtEl) {
      onceEl.style.display = calc.onceOffExcl > 0 ? 'flex' : 'none';
      onceAmtEl.textContent = `${formatZAR(calc.onceOffExcl)} excl. VAT`;
    }

    // Update live WhatsApp href
    const waBtn = document.getElementById('btn-cart-whatsapp');
    if (waBtn) {
      waBtn.href = `https://wa.me/${NAS_PAYMENT_CONFIG.whatsappNumber}?text=${encodeURIComponent(buildOrderSummaryText(''))}`;
    }
  }

  function submitToPayFast(orderRef, calc, buyer) {
    const endpoint = NAS_PAYMENT_CONFIG.mode === 'payfast_live'
      ? 'https://www.payfast.co.za/eng/process'
      : 'https://sandbox.payfast.co.za/eng/process';

    const form = document.createElement('form');
    form.method = 'POST';
    form.action = endpoint;

    const firstPayment = (calc.monthlyIncl + calc.onceOffIncl).toFixed(2);
    const recurringAmount = calc.monthlyIncl.toFixed(2);
    const fields = {
      merchant_id: NAS_PAYMENT_CONFIG.payfastMerchantId,
      merchant_key: NAS_PAYMENT_CONFIG.payfastMerchantKey,
      return_url: NAS_PAYMENT_CONFIG.returnUrl,
      cancel_url: NAS_PAYMENT_CONFIG.cancelUrl,
      name_first: buyer.name || 'NAS Client',
      email_address: buyer.email,
      m_payment_id: orderRef,
      amount: firstPayment,
      item_name: `${calc.tierObj.name} (${state.users} users) - ${buyer.company || 'Business'}`,
      subscription_type: '1',
      recurring_amount: recurringAmount,
      frequency: state.billing === 'annual' ? '6' : '3',
      cycles: '0'
    };

    Object.entries(fields).forEach(([k, v]) => {
      const inp = document.createElement('input');
      inp.type = 'hidden';
      inp.name = k;
      inp.value = v;
      form.appendChild(inp);
    });
    document.body.appendChild(form);
    form.submit();
  }

  function openCheckoutModal() {
    const calc = calculateTotals();
    const company = (document.getElementById('cart-company')?.value || '').trim();
    const name = (document.getElementById('cart-name')?.value || '').trim();
    const email = (document.getElementById('cart-email')?.value || '').trim();
    const phone = (document.getElementById('cart-phone')?.value || '').trim();

    if (!name || !email || !phone) {
      const warn = document.getElementById('cart-form-msg');
      if (warn) {
        warn.textContent = 'Please enter your Name, Work Email, and WhatsApp/Phone number above to activate.';
        warn.style.display = 'block';
      }
      document.getElementById('cart-name')?.focus();
      return;
    }

    const warn = document.getElementById('cart-form-msg');
    if (warn) warn.style.display = 'none';

    const orderRef = 'NAS-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
    trackEvent('begin_checkout', {
      currency: 'ZAR',
      value: Math.round(calc.netMonthlyExcl + calc.onceOffExcl),
      item_name: calc.tierObj.name,
      users: state.users
    });

    // Live PayFast redirect if merchant credentials are configured
    if ((NAS_PAYMENT_CONFIG.mode === 'payfast_live' || NAS_PAYMENT_CONFIG.mode === 'payfast_sandbox')
        && NAS_PAYMENT_CONFIG.payfastMerchantId && NAS_PAYMENT_CONFIG.payfastMerchantKey) {
      submitToPayFast(orderRef, calc, { company, name, email, phone });
      return;
    }

    // Instant Activation Order Modal + Async Email Notification + WhatsApp Fast-Track
    const summaryText = buildOrderSummaryText(orderRef);
    const modal = document.getElementById('nas-checkout-modal');
    const refEl = document.getElementById('modal-order-ref');
    const bodyEl = document.getElementById('modal-order-summary');
    const waLink = document.getElementById('modal-wa-link');

    if (refEl) refEl.textContent = orderRef;
    if (bodyEl) {
      bodyEl.innerHTML = `
        <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:16px; margin:14px 0; font-size:0.88rem; line-height:1.6;">
          <div><strong>Plan:</strong> ${calc.tierObj.name} (${state.users} users • ${state.billing === 'annual' ? 'Annual -10%' : 'Monthly'})</div>
          <div><strong>Monthly Total:</strong> ${formatZAR(calc.netMonthlyExcl)}/mo excl. VAT (${formatZAR(calc.monthlyIncl)} incl. VAT)</div>
          ${calc.onceOffExcl > 0 ? `<div><strong>Once-Off Starter Pack:</strong> ${formatZAR(calc.onceOffExcl)} excl. VAT</div>` : ''}
          <div><strong>Client:</strong> ${name}${company ? ' — ' + company : ''} (${phone})</div>
        </div>`;
    }
    if (waLink) {
      waLink.href = `https://wa.me/${NAS_PAYMENT_CONFIG.whatsappNumber}?text=${encodeURIComponent(summaryText)}`;
    }
    if (modal) modal.classList.add('open');

    // Silently dispatch order notification to info@newagesolution.co.za via FormSubmit
    fetch(`https://formsubmit.co/ajax/${NAS_PAYMENT_CONFIG.email}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: `New NAS Storefront Plan Order [${orderRef}] - ${company || name}`,
        order_ref: orderRef,
        name,
        company,
        email,
        phone,
        plan_summary: summaryText
      })
    }).catch(() => {});
  }

  function init() {
    if (!document.getElementById('nas-configurator')) return;
    parseQueryParams();

    // Tier selection
    document.querySelectorAll('.nas-tier-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tier = btn.dataset.tier;
        renderUI();
      });
    });

    // Package comparison card "Configure This Plan" buttons
    document.querySelectorAll('[data-select-tier]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        state.tier = btn.dataset.selectTier;
        renderUI();
        document.getElementById('nas-configurator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    // Starter pack tripwire button
    document.getElementById('btn-add-starter-pack')?.addEventListener('click', () => {
      state.starterPack = true;
      renderUI();
      document.getElementById('nas-configurator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Billing cycle
    document.querySelectorAll('.nas-billing-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.billing = btn.dataset.billing;
        renderUI();
      });
    });

    // User slider & steppers
    const slider = document.getElementById('cfg-users-slider');
    const numInput = document.getElementById('cfg-users-input');
    slider?.addEventListener('input', () => { state.users = Math.max(1, parseInt(slider.value, 10) || 1); renderUI(); });
    numInput?.addEventListener('input', () => { state.users = Math.max(1, Math.min(250, parseInt(numInput.value, 10) || 1)); renderUI(); });
    document.getElementById('cfg-users-minus')?.addEventListener('click', () => { state.users = Math.max(1, state.users - 1); renderUI(); });
    document.getElementById('cfg-users-plus')?.addEventListener('click', () => { state.users = Math.min(250, state.users + 1); renderUI(); });
    document.querySelectorAll('.nas-preset-chip').forEach((chip) => {
      chip.addEventListener('click', () => { state.users = parseInt(chip.dataset.users, 10); renderUI(); });
    });

    // Addon steppers
    const bindStepper = (minusId, plusId, inputId, key, max) => {
      document.getElementById(minusId)?.addEventListener('click', () => { state[key] = Math.max(0, state[key] - 1); renderUI(); });
      document.getElementById(plusId)?.addEventListener('click', () => { state[key] = Math.min(max, state[key] + 1); renderUI(); });
      document.getElementById(inputId)?.addEventListener('input', (e) => {
        state[key] = Math.max(0, Math.min(max, parseInt(e.target.value, 10) || 0));
        renderUI();
      });
    };
    bindStepper('srv-minus', 'srv-plus', 'cfg-servers', 'servers', 25);
    bindStepper('dr-minus', 'dr-plus', 'cfg-dr', 'drServers', 15);
    bindStepper('gws-minus', 'gws-plus', 'cfg-gws', 'gwsSeats', 100);

    document.getElementById('cfg-mdr')?.addEventListener('change', (e) => { state.mdr = e.target.checked; renderUI(); });
    document.getElementById('cfg-starter')?.addEventListener('change', (e) => { state.starterPack = e.target.checked; renderUI(); });

    // Re-sync WhatsApp message when user types details
    ['cart-company', 'cart-name', 'cart-email', 'cart-phone'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', renderUI);
    });

    document.getElementById('btn-cart-activate')?.addEventListener('click', openCheckoutModal);
    document.getElementById('btn-cart-print')?.addEventListener('click', () => window.print());
    document.getElementById('btn-cart-whatsapp')?.addEventListener('click', () => {
      const calc = calculateTotals();
      trackEvent('whatsapp_quote_click', { value: Math.round(calc.netMonthlyExcl), tier: state.tier, users: state.users });
    });

    // Close modal
    document.getElementById('modal-close-btn')?.addEventListener('click', () => {
      document.getElementById('nas-checkout-modal')?.classList.remove('open');
    });
    document.getElementById('nas-checkout-modal')?.addEventListener('click', (e) => {
      if (e.target.id === 'nas-checkout-modal') e.currentTarget.classList.remove('open');
    });

    renderUI();
  }

  document.addEventListener('DOMContentLoaded', init);
})();

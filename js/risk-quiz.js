/* ==========================================================================
   NEW AGE SOLUTIONS (NAS) — 60-SECOND CYBER RISK SCORE QUIZ ENGINE
   Built for Meta / LinkedIn / Google Ads High-Converting Lead Capture
   ========================================================================== */

(function () {
  const WHATSAPP_NUM = '27768624693';
  const EMAIL_DEST = 'info@newagesolution.co.za';

  const INDUSTRY_STATS = {
    legal: {
      name: 'Legal & Accounting',
      stat: 'R70M+ SA Financial & Professional Breach Avg',
      note: 'Law firms & accountants face South Africa\'s highest breach costs, conveyancing/EFT email hijacking, and strict POPIA & LPC/SAICA confidentiality liability.',
      recommendedTier: 'complete'
    },
    engineering: {
      name: 'Engineering & Construction',
      stat: 'R95M+ Industrial Breach Avg (ZAR equiv.)',
      note: 'Engineering & construction firms are top targets for fake supplier banking-detail fraud (BEC) and ransomware locking CAD/tender servers.',
      recommendedTier: 'secure'
    },
    healthcare: {
      name: 'Healthcare & Medical',
      stat: 'R130M+ Avg Breach Cost (#1 Globally)',
      note: 'Patient health records carry the strictest Special Personal Information obligations under POPIA, and practice downtime halts bookings & medical aid billing.',
      recommendedTier: 'complete'
    },
    logistics: {
      name: 'Logistics & Manufacturing',
      stat: 'R95M+ Supply-Chain Breach Avg (ZAR equiv.)',
      note: 'Ransomware gangs target ERP, warehouse & dispatch servers knowing every hour of operational paralysis freezes fleets and production.',
      recommendedTier: 'secure'
    },
    finance: {
      name: 'Financial Services & Property',
      stat: 'R73M+ SA Financial Sector Breach Avg',
      note: 'Property agencies & financial advisors are prime targets for compromised M365 mailboxes diverting deposits and exposing client FICA records.',
      recommendedTier: 'complete'
    },
    sme: {
      name: 'South African SME',
      stat: '88% of SMB Breaches Involve Ransomware',
      note: 'South African organisations face 2,148 weekly cyberattacks (+26% YoY), and SMEs account for 96% of known-size ransomware victims (Verizon DBIR).',
      recommendedTier: 'secure'
    }
  };

  const QUESTIONS = [
    {
      id: 'size',
      title: 'How many employees / workstations does your business have?',
      hint: 'Used to calibrate your operational exposure and estimated monthly protection plan.',
      options: [
        { label: '1 – 10 staff', sub: 'Small team / boutique practice', value: '1-10', users: 8, pts: 0 },
        { label: '11 – 25 staff', sub: 'Growing South African SME', value: '11-25', users: 18, pts: 0 },
        { label: '26 – 50 staff', sub: 'Established multi-department company', value: '26-50', users: 35, pts: 0 },
        { label: '51+ staff', sub: 'Mid-market or multi-branch enterprise', value: '51+', users: 60, pts: 0 }
      ]
    },
    {
      id: 'industry',
      title: 'Which industry best describes your business?',
      hint: 'We tailor your risk benchmark using verified 2025–2026 South African & global threat telemetry.',
      options: [
        { label: 'Legal, Conveyancing or Accounting', sub: 'Trust accounts, SARS filings & privileged client data', value: 'legal', pts: 0 },
        { label: 'Engineering or Construction', sub: 'Subcontractor EFTs, CAD/BIM & tender servers', value: 'engineering', pts: 0 },
        { label: 'Healthcare, Clinic or Medical Practice', sub: 'Patient records, billing & Special Personal Info', value: 'healthcare', pts: 0 },
        { label: 'Logistics, Supply Chain or Manufacturing', sub: 'ERP, dispatch, fleet & warehouse continuity', value: 'logistics', pts: 0 },
        { label: 'Financial Services, Insurance or Property', sub: 'Client deposits, FICA packs & high-value EFTs', value: 'finance', pts: 0 },
        { label: 'General SME / Professional Services / Retail', sub: 'Growing South African business', value: 'sme', pts: 0 }
      ]
    },
    {
      id: 'm365',
      title: 'How are your Microsoft 365 (or Google Workspace) emails & files backed up?',
      hint: 'Under Microsoft\'s Shared Responsibility Model, Microsoft guarantees uptime — not independent backup.',
      options: [
        { label: 'Independent third-party cloud-to-cloud backup (monitored daily)', sub: 'Exchange, OneDrive, SharePoint & Teams protected separately', value: 'yes', pts: 18 },
        { label: 'We rely on standard Microsoft 365 / Google recycle bin only', sub: 'No separate independent cloud backup', value: 'native', pts: 4, gap: { sev: 'crit', title: 'Microsoft 365 Shared Responsibility Gap', desc: 'Deleted mailboxes, SharePoint folders, or synced ransomware files can vanish permanently after default retention windows.' } },
        { label: 'Not sure / Nobody actively monitors our cloud backups', sub: 'Unverified cloud recovery posture', value: 'unsure', pts: 0, gap: { sev: 'crit', title: 'Unverified Cloud Email & File Backup', desc: 'Zero visibility into whether years of company emails, quotes, and SharePoint files can actually be restored.' } }
      ]
    },
    {
      id: 'endpoint',
      title: 'What currently protects your company laptops, desktops, and servers?',
      hint: '1 in 4 breaches now involve malicious AI (+56% YoY), which routinely bypasses signature-only antivirus.',
      options: [
        { label: 'Managed EDR + Behavioral Anti-Ransomware with instant isolation', sub: 'Active 24/7 monitoring & response', value: 'edr', pts: 20 },
        { label: 'Standard commercial antivirus software', sub: 'Signature-based scanning only', value: 'av', pts: 7, gap: { sev: 'warn', title: 'Legacy Antivirus Exposure to AI & Fileless Threats', desc: 'Traditional antivirus only catches known virus signatures and struggles to stop modern zero-day ransomware.' } },
        { label: 'Basic Windows Defender or mixed/unmanaged protection', sub: 'No central alerting or anti-ransomware containment', value: 'none', pts: 0, gap: { sev: 'crit', title: 'Critical Endpoint & Ransomware Vulnerability', desc: 'One infected remote laptop can encrypt shared folders and servers before anyone notices.' } }
      ]
    },
    {
      id: 'restore',
      title: 'When did your business last test a real full-system or server restore?',
      hint: 'An untested backup is just a hope — many companies only discover backup failures after ransomware hits.',
      options: [
        { label: 'Verified & tested within the last 90 days', sub: 'Documented RPO / RTO recovery time', value: 'tested', pts: 18 },
        { label: 'Automated backups run, but we haven\'t tested a full restore', sub: 'Recovery speed is unknown', value: 'untested', pts: 8, gap: { sev: 'warn', title: 'Untested Disaster Recovery (Unknown RTO)', desc: 'Without scheduled restore testing, recovering servers after hardware failure or ransomware can take days.' } },
        { label: 'We use external USB drives or manual/no backups', sub: 'High risk of simultaneous encryption or theft', value: 'usb', pts: 0, gap: { sev: 'crit', title: 'Severe Data-Loss & Ransomware Backup Exposure', desc: 'External USB drives plug directly into infected machines and get encrypted right alongside your PC.' } }
      ]
    },
    {
      id: 'phishing',
      title: 'Do your employees receive ongoing anti-phishing & AI-scam training?',
      hint: 'Over 60% of data breaches involve human error, and 70–80% of ransomware begins with email or stolen credentials.',
      options: [
        { label: 'Yes — ongoing security awareness training + phishing simulations', sub: 'Measured staff readiness', value: 'yes', pts: 14 },
        { label: 'Occasional email warnings from management only', sub: 'No structured testing', value: 'informal', pts: 5, gap: { sev: 'warn', title: 'Human Firewall Gap Against AI Phishing', desc: 'AI-crafted fake supplier invoices and director impersonations easily fool untrained staff.' } },
        { label: 'No formal staff cybersecurity training', sub: 'Staff are untested against fake invoices & links', value: 'no', pts: 0, gap: { sev: 'crit', title: 'High Phishing & Business Email Compromise Risk', desc: 'One employee clicking one fake invoice link or banking-detail PDF can bypass your entire firewall.' } }
      ]
    },
    {
      id: 'popia',
      title: 'Do you enforce MFA and Endpoint DLP (blocking USB / personal cloud data leaks)?',
      hint: 'POPIA Section 19 requires reasonable technical safeguards to protect personal information against loss or leaks.',
      options: [
        { label: 'Yes — strict MFA + Endpoint DLP & encryption policies enforced', sub: 'Aligned to POPIA Section 19 safeguards', value: 'full', pts: 16 },
        { label: 'MFA is enabled, but staff can copy files to USBs or personal email', sub: 'No Endpoint Data Loss Prevention', value: 'partial', pts: 7, gap: { sev: 'warn', title: 'POPIA Section 19 & Insider Data-Leak Exposure', desc: 'Departing employees or careless sharing via USB drives and personal Gmail can expose client databases.' } },
        { label: 'MFA is inconsistent and we have no DLP controls', sub: 'High credential-theft & POPIA compliance exposure', value: 'none', pts: 0, gap: { sev: 'crit', title: 'Critical Account-Takeover & POPIA Compliance Gap', desc: 'Weak MFA and zero DLP expose company mailboxes to hijacking and directors to POPIA penalties (up to R10M).' } }
      ]
    },
    {
      id: 'itmgmt',
      title: 'How are software security patches and daily IT health currently managed?',
      hint: 'AI bots now weaponise newly disclosed Windows & app vulnerabilities within hours of discovery.',
      options: [
        { label: '24/7 Proactive RMM monitoring & automated OS/app patching', sub: 'Issues resolved before staff notice', value: 'rmm', pts: 14 },
        { label: 'Internal IT person or provider handles patching manually when able', sub: 'Co-managed security opportunity', value: 'manual', pts: 6, gap: { sev: 'warn', title: 'Patch-Window & Co-Managed Visibility Gap', desc: 'Stretched IT teams struggle to patch third-party apps consistently across office and remote laptops.' } },
        { label: 'Break-fix IT — we only call someone when something crashes', sub: 'Reactive, unpredictable downtime & costs', value: 'breakfix', pts: 0, gap: { sev: 'crit', title: 'Unpatched Exploit Surface & Reactive IT Risk', desc: 'Unpatched software is a top ransomware entry point — and break-fix IT only profits when your business is down.' } }
      ]
    }
  ];

  const TIER_INFO = {
    essential: { name: 'NAS Essential', price: 699, desc: 'Automated Workstation & Independent Microsoft 365 Cloud Backup monitored daily by NAS.' },
    secure: { name: 'NAS Business Secure', price: 999, desc: 'Full Cloud & M365 Backup + Behavioral Anti-Ransomware EDR + 24/7 RMM Patching + Staff Phishing Training.' },
    complete: { name: 'NAS Complete', price: 1499, desc: 'Maximum Resilience: Everything in Business Secure + Endpoint DLP (USB/Cloud leak block) + Full M365 & POPIA Safeguards.' }
  };

  let currentStep = 0;
  const answers = {};
  const formatZAR = (n) => 'R' + Math.round(n).toLocaleString('en-ZA');

  function track(ev, params) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', ev, params);
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(Object.assign({ event: ev }, params));
    } catch (_) {}
  }

  function renderQuestion() {
    const q = QUESTIONS[currentStep];
    const total = QUESTIONS.length;
    const pct = Math.round(((currentStep + 1) / total) * 100);

    document.getElementById('quiz-stage-questions').style.display = 'block';
    document.getElementById('quiz-stage-lead').style.display = 'none';
    document.getElementById('quiz-stage-result').style.display = 'none';

    document.getElementById('quiz-step-label').textContent = `Question ${currentStep + 1} of ${total}`;
    document.getElementById('quiz-pct-label').textContent = `${pct}% Complete`;
    document.getElementById('quiz-bar-fill').style.width = `${pct}%`;
    document.getElementById('quiz-q-title').textContent = q.title;
    document.getElementById('quiz-q-hint').textContent = q.hint;

    const optsEl = document.getElementById('quiz-options');
    optsEl.innerHTML = q.options.map((opt, idx) => {
      const sel = answers[q.id]?.value === opt.value ? 'selected' : '';
      return `
        <button type="button" class="nas-quiz-opt ${sel}" data-idx="${idx}">
          <div>
            <div>${opt.label}</div>
            <div style="font-size:0.8rem; color:#64748b; font-weight:500; margin-top:3px;">${opt.sub}</div>
          </div>
          <i class="fa-solid fa-chevron-right" style="color:#0284c7; flex-shrink:0;"></i>
        </button>`;
    }).join('');

    optsEl.querySelectorAll('.nas-quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = q.options[parseInt(btn.dataset.idx, 10)];
        answers[q.id] = chosen;
        if (currentStep === 0) track('quiz_start', { team_size: chosen.value });
        if (currentStep < total - 1) {
          currentStep++;
          renderQuestion();
        } else {
          showLeadGate();
        }
      });
    });

    const backBtn = document.getElementById('quiz-back-btn');
    backBtn.style.visibility = currentStep > 0 ? 'visible' : 'hidden';
  }

  function showLeadGate() {
    document.getElementById('quiz-stage-questions').style.display = 'none';
    document.getElementById('quiz-stage-lead').style.display = 'block';
    document.getElementById('quiz-stage-result').style.display = 'none';
  }

  function computeResults() {
    let score = 0;
    const gaps = [];
    QUESTIONS.forEach((q) => {
      const ans = answers[q.id];
      if (!ans) return;
      score += ans.pts || 0;
      if (ans.gap) gaps.push(ans.gap);
    });

    const industryKey = answers.industry?.value || 'sme';
    const ind = INDUSTRY_STATS[industryKey] || INDUSTRY_STATS.sme;
    const users = answers.size?.users || 10;

    let rating, color, summary;
    if (score < 50) {
      rating = 'CRITICAL CYBER EXPOSURE';
      color = '#ef4444';
      summary = 'Your business currently has high-severity security or recovery gaps that ransomware and AI phishing actively exploit. Immediate hardening is strongly recommended.';
    } else if (score < 76) {
      rating = 'MODERATE RISK — GAPS DETECTED';
      color = '#f59e0b';
      summary = 'You have foundational pieces in place, but key blind spots in backup verification, endpoint EDR, or POPIA DLP still leave operations vulnerable to disruption.';
    } else {
      rating = 'STRONG RESILIENCE POSTURE';
      color = '#10b981';
      summary = 'Your baseline is ahead of most South African SMEs. A quick independent NAS verification can confirm your restore times (RTO) and close any remaining M365 or POPIA gaps.';
    }

    // Recommend tier intelligently
    let recTier = ind.recommendedTier;
    if (answers.popia?.value !== 'full' || industryKey === 'legal' || industryKey === 'healthcare' || industryKey === 'finance') {
      recTier = 'complete';
    } else if (score < 75) {
      recTier = 'secure';
    } else {
      recTier = 'secure';
    }

    return { score, rating, color, summary, gaps, ind, users, recTier, tierObj: TIER_INFO[recTier] };
  }

  function showResults(lead) {
    const res = computeResults();
    document.getElementById('quiz-stage-questions').style.display = 'none';
    document.getElementById('quiz-stage-lead').style.display = 'none';
    document.getElementById('quiz-stage-result').style.display = 'block';

    track('quiz_complete', {
      score: res.score,
      rating: res.rating,
      industry: res.ind.name,
      users: res.users,
      recommended_tier: res.recTier
    });

    const ring = document.getElementById('res-score-ring');
    ring.style.setProperty('--score-pct', res.score);
    ring.style.setProperty('--ring-color', res.color);
    document.getElementById('res-score-val').textContent = res.score;

    const badge = document.getElementById('res-rating-badge');
    badge.textContent = res.rating;
    badge.style.background = res.color + '26';
    badge.style.borderColor = res.color;
    badge.style.color = '#ffffff';

    document.getElementById('res-headline').textContent = lead?.company
      ? `${lead.company}: Your Score Is ${res.score}/100`
      : `Your Cyber Resilience Score Is ${res.score}/100`;
    document.getElementById('res-summary').textContent = res.summary;

    document.getElementById('res-industry-stat').textContent = `${res.ind.name} Alert: ${res.ind.stat}`;
    document.getElementById('res-industry-note').textContent = res.ind.note;

    const gapsEl = document.getElementById('res-gaps-list');
    if (res.gaps.length === 0) {
      gapsEl.innerHTML = `<div class="nas-gap-item good"><strong>Strong Baseline Detected:</strong> No critical gaps flagged in your self-assessment. Book a complimentary NAS verification check to validate live recovery speed and M365 tenant posture.</div>`;
    } else {
      gapsEl.innerHTML = res.gaps.map((g) => `
        <div class="nas-gap-item ${g.sev === 'warn' ? 'warn' : ''}">
          <strong>${g.sev === 'crit' ? 'CRITICAL GAP' : 'EXPOSURE WARNING'} — ${g.title}:</strong> ${g.desc}
        </div>`).join('');
    }

    const estMonthly = res.users * res.tierObj.price;
    document.getElementById('res-rec-name').textContent = `${res.tierObj.name} (${res.users} Users)`;
    document.getElementById('res-rec-desc').textContent = res.tierObj.desc;
    document.getElementById('res-rec-price').textContent = `${formatZAR(estMonthly)} / month (excl. VAT)`;

    const cfgLink = document.getElementById('res-configure-link');
    cfgLink.href = `packages.html?tier=${res.recTier}&users=${res.users}#nas-configurator`;
    cfgLink.onclick = () => track('quiz_configure_plan_click', { tier: res.recTier, users: res.users });

    const waLines = [
      `Hi NAS Team, I just completed the 60-Second Cyber Risk Score Quiz:`,
      lead?.name ? `Name: ${lead.name}` : '',
      lead?.company ? `Company: ${lead.company}` : '',
      `Industry: ${res.ind.name} (${answers.size?.label || res.users + ' users'})`,
      `Cyber Risk Score: ${res.score}/100 (${res.rating})`,
      res.gaps.length ? `Top Gaps: ${res.gaps.slice(0, 3).map((g) => g.title).join('; ')}` : 'Top Gaps: Verification check requested',
      `Recommended Plan: ${res.tierObj.name} (~${formatZAR(estMonthly)}/mo)`,
      ``,
      `Please send my Free Executive Risk Scorecard & 90-Day Hardening Roadmap.`
    ].filter(Boolean).join('\n');

    const waBtn = document.getElementById('res-wa-link');
    waBtn.href = `https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent(waLines)}`;
    waBtn.onclick = () => track('quiz_whatsapp_click', { score: res.score, industry: res.ind.name });

    // Dispatch lead copy silently to info@newagesolution.co.za if user provided contact info
    if (lead && (lead.email || lead.phone)) {
      fetch(`https://formsubmit.co/ajax/${EMAIL_DEST}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: `New Cyber Risk Quiz Lead [${res.score}/100 - ${res.ind.name}] - ${lead.company || lead.name}`,
          name: lead.name || '',
          company: lead.company || '',
          email: lead.email || '',
          phone: lead.phone || '',
          score: `${res.score}/100 (${res.rating})`,
          industry: res.ind.name,
          team_size: answers.size?.label || '',
          gaps: res.gaps.map((g) => g.title).join(' | '),
          recommended_plan: `${res.tierObj.name} (${formatZAR(estMonthly)}/mo)`
        })
      }).catch(() => {});
    }

    document.getElementById('quiz-stage-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('quiz-stage-questions')) return;

    document.getElementById('quiz-back-btn')?.addEventListener('click', () => {
      if (currentStep > 0) {
        currentStep--;
        renderQuestion();
      }
    });

    document.getElementById('quiz-lead-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      showResults({
        name: document.getElementById('ql-name')?.value.trim(),
        company: document.getElementById('ql-company')?.value.trim(),
        email: document.getElementById('ql-email')?.value.trim(),
        phone: document.getElementById('ql-phone')?.value.trim()
      });
    });

    document.getElementById('quiz-skip-btn')?.addEventListener('click', () => showResults(null));
    document.getElementById('quiz-restart-btn')?.addEventListener('click', () => {
      currentStep = 0;
      Object.keys(answers).forEach((k) => delete answers[k]);
      renderQuestion();
    });

    renderQuestion();
  });
})();

(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const state = {
    rigs: [],
    activeRegion: "Gulf of Mexico",
    activeService: 0,
    lastFocused: null,
    modalLastFocused: null,
  };

  const regionData = {
    "Gulf of Mexico": {
      title: "Gulf of Mexico",
      copy: "Ultra-deepwater development, subsea completions, and managed-pressure campaigns supported from Houston.",
      headquarters: "1200 Energy Corridor Drive, Houston, TX 77079",
      contact: "Gulf Operations Desk — deepwater tenders and marine logistics",
      datasetRegion: "Gulf of Mexico",
    },
    "North Sea": {
      title: "North Sea",
      copy: "Harsh-environment semi-submersible and jack-up operations with winterization, barrier management, and year-round logistics.",
      headquarters: "42 Harbour Energy Park, Aberdeen AB12 3JG",
      contact: "North Sea Operations Desk — harsh-environment campaigns",
      datasetRegion: "North Sea",
    },
    "West Africa / Ghana": {
      title: "West Africa / Ghana",
      copy: "Deepwater exploration and development support across the Tano Basin and wider Gulf of Guinea, coordinated from Takoradi.",
      headquarters: "Port Industrial Zone, Takoradi, Ghana",
      contact: "West Africa Operations Desk — regional tenders and shorebase support",
      datasetRegion: "West Africa",
    },
    "Middle East": {
      title: "Middle East",
      copy: "High-specification jack-ups and AC land rigs for shallow-water development, deep gas, and fast pad-to-pad onshore programs.",
      headquarters: "Jebel Ali Free Zone, Dubai, UAE",
      contact: "Middle East Operations Desk — jack-up and land-rig campaigns",
      datasetRegion: "Middle East",
    },
    Brazil: {
      title: "Brazil",
      copy: "Pre-salt market development and deepwater campaign planning. No Brazil-based rig is included in the current eight-rig featured dataset.",
      headquarters: "Av. Atlântica Business Center, Rio de Janeiro, Brazil",
      contact: "Brazil Market Desk — pre-salt opportunities and local-content planning",
      datasetRegion: "Brazil",
    },
  };

  const services = [
    {
      title: "Offshore Deepwater & Ultra-Deepwater Drilling",
      short: "DP3 drillships and semi-submersibles for complex subsea wells.",
      copy: "Seventh-generation rigs, dual-activity capability, high-capacity BOP systems, and integrated subsea support for exploration, appraisal, and development drilling in water depths up to 12,000 ft.",
      points: ["12,000 ft water-depth capability", "15,000 psi BOP systems", "Dual-activity and managed-pressure options"],
    },
    {
      title: "Harsh Environment & Jack-Up Operations",
      short: "Winterized units and cantilever jack-ups for demanding shallow-water work.",
      copy: "Purpose-built harsh-environment rigs and high-specification jack-ups deliver predictable operations in the North Sea, Middle East, and other high-energy shallow-water basins.",
      points: ["Winterized drilling packages", "450 ft jack-up water-depth capability", "Platform, workover, and decommissioning support"],
    },
    {
      title: "Onshore Drilling & Workover Rigs",
      short: "AC walking rigs, automated pipe handling, and fast pad moves.",
      copy: "Modern land rigs combine AC power, automated tubular handling, hybrid energy support, and digital monitoring for unconventional, deep-gas, and development campaigns.",
      points: ["Walking and fast-moving configurations", "25,000 ft drilling-depth capability", "Integrated camp and logistics planning"],
    },
    {
      title: "Well Intervention & Decommissioning",
      short: "ROV-supported integrity, plug-and-abandonment, and late-life well work.",
      copy: "Intervention teams combine rig-based capability, ROV inspection, barrier verification, and decommissioning engineering to extend asset life or retire wells safely.",
      points: ["ROV and BOP support", "Plug-and-abandonment planning", "Well-integrity diagnostics"],
    },
    {
      title: "Managed Pressure Drilling & Digital Rig Monitoring",
      short: "Real-time pressure control, equipment health, and operational intelligence.",
      copy: "Managed-pressure systems and digital rig monitoring connect surface and downhole data, helping crews drill narrower pressure windows with fewer surprises and faster decisions.",
      points: ["MPD and early kick detection", "Equipment-health analytics", "Remote operations support"],
    },
  ];

  const news = [
    {
      category: "Contracts",
      date: "2026-12-18",
      title: "Apex Voyager secures deepwater development program",
      summary: "The DP3 drillship will support a multi-well Gulf of Mexico campaign with managed-pressure and subsea completion capability.",
      detail: "Draft release: Apex Voyager is shown as contracted through February 2028 in the featured fleet dataset. Operator identity, backlog value, and final commercial terms require approval before publication.",
    },
    {
      category: "Fleet Updates",
      date: "2026-12-10",
      title: "Apex Falcon available for Middle East jack-up campaign",
      summary: "The 400 ft cantilever jack-up is positioned at Ras Laffan and available for shallow-water development or workover work.",
      detail: "Draft fleet update: Apex Falcon is listed as available from 15 January 2027. Mobilization, inspection, and client acceptance requirements should be confirmed during tender evaluation.",
    },
    {
      category: "Financials",
      date: "2026-11-28",
      title: "Quarterly earnings summary prepared for investor review",
      summary: "The draft investor pack outlines fleet utilization, contract coverage, liquidity, and capital discipline themes.",
      detail: "Draft financial summary: revenue, EBITDA, backlog, and liquidity figures are placeholders in this private design draft and must be replaced with audited, approved disclosures before release.",
    },
    {
      category: "Contracts",
      date: "2026-11-14",
      title: "North Sea semi-submersible extends harsh-environment work",
      summary: "Apex Sentinel continues Norwegian Sea operations with winterized systems and high deck-load capability.",
      detail: "Draft release: Apex Sentinel is shown under contract through October 2027. Final operator attribution and contract value require client and legal approval.",
    },
    {
      category: "Fleet Updates",
      date: "2026-10-30",
      title: "Warm-stack preservation keeps reactivation timelines short",
      summary: "Apex Horizon and Apex Tempest remain in controlled warm-stack programs with preserved marine and drilling systems.",
      detail: "Draft fleet update: warm-stack scopes, reactivation durations, and class status should be verified against current technical records before any customer-facing use.",
    },
    {
      category: "Financials",
      date: "2026-10-16",
      title: "ESG disclosure framework aligned to safety and emissions priorities",
      summary: "The draft framework organizes reporting around workforce safety, emissions, spill prevention, ethics, and governance.",
      detail: "Draft ESG update: metrics and assurance language require verified data, governance review, and final approval before publication.",
    },
  ];

  const jobs = [
    {
      title: "Drilling Engineer",
      discipline: "Engineering",
      location: "Houston, TX",
      rotation: "Office-based with rig visits",
      summary: "Design deepwater well programs, torque-and-drag models, and managed-pressure operating envelopes.",
    },
    {
      title: "Offshore Installation Manager (OIM)",
      discipline: "Offshore Leadership",
      location: "North Sea",
      rotation: "3 weeks on / 3 weeks off",
      summary: "Lead safe rig operations, emergency response readiness, and client interface on a harsh-environment unit.",
    },
    {
      title: "Subsea Supervisor",
      discipline: "Subsea",
      location: "Gulf of Mexico",
      rotation: "28 days on / 28 days off",
      summary: "Own BOP testing, riser operations, ROV interfaces, and subsea maintenance planning.",
    },
    {
      title: "HSE Advisor",
      discipline: "HSE",
      location: "Takoradi, Ghana",
      rotation: "Regional rotation",
      summary: "Coach crews, audit barrier controls, investigate incidents, and strengthen stop-work culture.",
    },
  ];

  const legalContent = {
    privacy: {
      title: "Privacy Policy",
      body: "Private draft placeholder. Final privacy language must describe lawful bases, retention, cookies, analytics, data-subject rights, and regional transfer safeguards before publication. This draft site does not transmit form entries or load external trackers.",
    },
    "modern-slavery": {
      title: "Modern Slavery Statement",
      body: "Private draft placeholder. Final content should describe supply-chain risk assessment, recruitment controls, grievance channels, training, and annual board approval before publication.",
    },
    "anti-bribery": {
      title: "Anti-Bribery & Corruption Policy",
      body: "Private draft placeholder. Final policy content should cover gifts and hospitality, intermediaries, facilitation payments, conflicts of interest, due diligence, reporting, and disciplinary consequences.",
    },
    ethics: {
      title: "Whistleblower / Ethics Hotline",
      body: "Private draft placeholder. No hotline number or external reporting link has been connected. Add the approved independent reporting channel, confidentiality protections, and non-retaliation statement before publication.",
    },
  };

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function formatNumber(value) {
    return new Intl.NumberFormat("en-US").format(value);
  }

  function formatDate(value) {
    if (!value) return "To be confirmed";
    const date = new Date(`${value}T00:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
  }

  function statusClass(status) {
    if (status === "Available") return "status-available";
    if (status === "Warm-Stacked") return "status-warm";
    if (status === "Under Maintenance") return "status-maintenance";
    return "";
  }

  function shortRigType(type) {
    return {
      Drillships: "Drillship",
      "Semi-Submersibles": "Semi-Sub",
      "Jack-Ups": "Jack-Up",
      "Onshore Land Rigs": "Land Rig",
    }[type] || type;
  }

  function waterDepthLabel(rig) {
    return rig.quickSpecs.maxWaterDepthFt === 0
      ? "N/A (Onshore)"
      : `${formatNumber(rig.quickSpecs.maxWaterDepthFt)} ft`;
  }

  function toast(title, message = "") {
    const region = $("#toastRegion");
    const item = document.createElement("div");
    item.className = "toast";
    item.innerHTML = `<strong>${escapeHtml(title)}</strong>${message ? `<br>${escapeHtml(message)}` : ""}`;
    region.append(item);
    window.setTimeout(() => item.remove(), 5200);
  }

  async function loadRigs() {
    try {
      if (window.location.protocol === "file:") throw new Error("File preview uses the embedded dataset fallback");
      const response = await fetch("src/data/rigs.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`Dataset request failed: ${response.status}`);
      const data = await response.json();
      if (!Array.isArray(data) || data.length !== 8) throw new Error("Dataset must contain eight rigs");
      state.rigs = data;
      return "json";
    } catch (error) {
      const fallback = $("#rigsFallback");
      state.rigs = JSON.parse(fallback.textContent);
      console.warn("Using embedded rig fallback because src/data/rigs.json could not be fetched.", error);
      return "fallback";
    }
  }

  function populateRigSelect() {
    const select = $("#selectedRig");
    select.innerHTML = '<option value="">No specific rig selected</option>' +
      state.rigs.map((rig) => `<option value="${escapeHtml(rig.id)}">${escapeHtml(rig.name)} — ${escapeHtml(rig.type)} — ${escapeHtml(rig.status)}</option>`).join("");
  }

  function filteredRigs() {
    const type = $("#typeFilter").value;
    const status = $("#statusFilter").value;
    const region = $("#regionFilter").value;
    const query = $("#rigSearch").value.trim().toLowerCase();
    return state.rigs.filter((rig) => {
      const matchesType = type === "All" || rig.type === type;
      const matchesStatus = status === "All" || rig.status === status;
      const matchesRegion = region === "All" || rig.region === region;
      const haystack = [rig.name, rig.type, rig.status, rig.region, rig.location, rig.basin].join(" ").toLowerCase();
      return matchesType && matchesStatus && matchesRegion && (!query || haystack.includes(query));
    });
  }

  function renderRigs() {
    const rigs = filteredRigs();
    const grid = $("#rigGrid");
    $("#fleetResultCount").textContent = `Showing ${rigs.length} of ${state.rigs.length} featured rigs`;
    $("#fleetEmpty").hidden = rigs.length !== 0;
    grid.innerHTML = rigs.map((rig) => `
      <article class="rig-card">
        <div class="rig-media">
          <img src="${escapeHtml(rig.image)}" alt="${escapeHtml(rig.imageAlt)}" loading="lazy">
          <span class="type-badge">${escapeHtml(shortRigType(rig.type))}</span>
          <span class="status-pill ${statusClass(rig.status)}">${escapeHtml(rig.status)}</span>
          <span class="rig-location">${escapeHtml(rig.location)}</span>
        </div>
        <div class="rig-body">
          <h3>${escapeHtml(rig.name)}</h3>
          <p class="rig-summary">${escapeHtml(rig.summary)}</p>
          <dl class="quick-specs">
            <div><dt>Water depth</dt><dd>${escapeHtml(waterDepthLabel(rig))}</dd></div>
            <div><dt>Drilling depth</dt><dd>${formatNumber(rig.quickSpecs.maxDrillingDepthFt)} ft</dd></div>
            <div><dt>Year built</dt><dd>${rig.quickSpecs.yearBuilt}</dd></div>
          </dl>
          <div class="rig-actions">
            <button class="button button-primary" type="button" data-open-rig="${escapeHtml(rig.id)}">View Specs</button>
            <button class="button button-secondary" type="button" data-inquire-rig="${escapeHtml(rig.id)}">Inquire</button>
          </div>
        </div>
      </article>
    `).join("");
  }

  function resetFleetFilters() {
    $("#typeFilter").value = "All";
    $("#statusFilter").value = "All";
    $("#regionFilter").value = "All";
    $("#rigSearch").value = "";
    renderRigs();
  }

  function contractProgress(contract) {
    const start = new Date(`${contract.startDate}T00:00:00`).getTime();
    const end = new Date(`${contract.endDate}T00:00:00`).getTime();
    const now = Date.now();
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 0;
    return Math.max(0, Math.min(100, ((now - start) / (end - start)) * 100));
  }

  function openRigDrawer(rigId) {
    const rig = state.rigs.find((item) => item.id === rigId);
    if (!rig) return;
    state.lastFocused = document.activeElement;
    const tech = rig.technicalSpecs;
    const contract = rig.contract;
    const progress = contractProgress(contract);
    $("#drawerContent").innerHTML = `
      <div class="drawer-media">
        <img src="${escapeHtml(rig.image)}" alt="${escapeHtml(rig.imageAlt)}">
        <div class="drawer-title-block">
          <span class="status-pill ${statusClass(rig.status)}" style="position:static;display:inline-block;margin-bottom:12px">${escapeHtml(rig.status)}</span>
          <h2 id="drawerTitle">${escapeHtml(rig.name)}</h2>
          <p>${escapeHtml(rig.type)} · ${escapeHtml(rig.location)}</p>
        </div>
      </div>
      <div class="drawer-body">
        <p>${escapeHtml(rig.summary)}</p>
        <section class="drawer-section" aria-label="Quick specifications">
          <h3>Quick specifications</h3>
          <dl class="spec-table">
            <div><dt>Water depth</dt><dd>${escapeHtml(waterDepthLabel(rig))}</dd></div>
            <div><dt>Drilling depth</dt><dd>${formatNumber(rig.quickSpecs.maxDrillingDepthFt)} ft</dd></div>
            <div><dt>Year built</dt><dd>${rig.quickSpecs.yearBuilt}</dd></div>
            <div><dt>Basin</dt><dd>${escapeHtml(rig.basin)}</dd></div>
          </dl>
        </section>
        <section class="drawer-section" aria-label="Technical specifications">
          <h3>Technical specifications</h3>
          <dl class="spec-table">
            <div><dt>Design</dt><dd>${escapeHtml(tech.design)}</dd></div>
            <div><dt>Classification</dt><dd>${escapeHtml(tech.classification)}</dd></div>
            <div><dt>DP class</dt><dd>${escapeHtml(tech.dpClass)}</dd></div>
            <div><dt>Drawworks</dt><dd>${escapeHtml(tech.drawworks)}</dd></div>
            <div><dt>Derrick capacity</dt><dd>${escapeHtml(tech.derrickCapacity)}</dd></div>
            <div><dt>BOP rating</dt><dd>${escapeHtml(tech.bopRating)}</dd></div>
            <div><dt>Mud pumps</dt><dd>${escapeHtml(tech.mudPumps)}</dd></div>
            <div><dt>Accommodation</dt><dd>${escapeHtml(tech.accommodation)}</dd></div>
            <div><dt>Variable deck load</dt><dd>${escapeHtml(tech.variableDeckLoad)}</dd></div>
          </dl>
        </section>
        <section class="drawer-section contract-card" aria-label="Contract and availability">
          <h3 style="color:#fff">Contract / availability</h3>
          <p>${escapeHtml(contract.operator)}</p>
          <div class="timeline" aria-label="Contract timeline ${Math.round(progress)} percent elapsed"><span style="width:${progress}%"></span></div>
          <div class="timeline-labels"><span>${formatDate(contract.startDate)}</span><span>${formatDate(contract.endDate)}</span></div>
          <dl class="contract-stats">
            <div><dt>Estimated day rate</dt><dd>$${formatNumber(contract.dayRateEstimate)} / day</dd></div>
            <div><dt>Next availability</dt><dd>${formatDate(contract.availabilityNext)}</dd></div>
          </dl>
        </section>
        <div class="drawer-actions">
          <a class="button button-secondary" href="${escapeHtml(rig.specSheetUrl)}" download>Download PDF Spec Sheet</a>
          <button class="button button-primary" type="button" data-inquire-rig="${escapeHtml(rig.id)}">Inquire About This Rig</button>
        </div>
      </div>
    `;
    $("#drawerOverlay").hidden = false;
    const drawer = $("#specDrawer");
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    $("#drawerClose").focus();
  }

  function closeRigDrawer() {
    const drawer = $("#specDrawer");
    if (!drawer.classList.contains("is-open")) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    $("#drawerOverlay").hidden = true;
    document.body.classList.remove("no-scroll");
    state.lastFocused?.focus?.();
  }

  function renderRegion(regionName) {
    state.activeRegion = regionName;
    const region = regionData[regionName];
    const rigs = state.rigs.filter((rig) => rig.region === region.datasetRegion);
    $$(".map-pin").forEach((pin) => {
      const active = pin.dataset.region === regionName;
      pin.classList.toggle("is-active", active);
      pin.setAttribute("aria-pressed", String(active));
    });
    $("#regionPanel").innerHTML = `
      <p class="card-kicker">Operating region</p>
      <h3>${escapeHtml(region.title)}</h3>
      <p>${escapeHtml(region.copy)}</p>
      <dl class="region-facts">
        <div><dt>Featured rigs</dt><dd>${rigs.length ? `${rigs.length} in the eight-rig dataset` : "None in the featured dataset"}</dd>
          ${rigs.length ? `<div class="region-rigs">${rigs.map((rig) => `<button type="button" data-open-rig="${escapeHtml(rig.id)}">${escapeHtml(rig.name)}</button>`).join("")}</div>` : ""}
        </div>
        <div><dt>Regional headquarters</dt><dd>${escapeHtml(region.headquarters)}</dd></div>
        <div><dt>Local operations contact</dt><dd>${escapeHtml(region.contact)}</dd></div>
      </dl>
      <button class="button button-primary" type="button" data-region-inquiry="${escapeHtml(regionName)}">Discuss a Campaign</button>
    `;
  }

  function renderServices() {
    $("#serviceTabs").innerHTML = services.map((service, index) => `
      <button class="service-tab ${index === state.activeService ? "is-active" : ""}" type="button" role="tab"
        aria-selected="${index === state.activeService}" data-service-index="${index}">
        <strong>${escapeHtml(service.title)}</strong><span>${escapeHtml(service.short)}</span>
      </button>
    `).join("");
    const service = services[state.activeService];
    $("#servicePanel").innerHTML = `
      <p class="eyebrow eyebrow-light"><span></span> Service line ${state.activeService + 1} of ${services.length}</p>
      <h3>${escapeHtml(service.title)}</h3>
      <p>${escapeHtml(service.copy)}</p>
      <ul class="service-points">${service.points.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul>
      <button class="button button-primary" type="button" data-service-inquiry="${escapeHtml(service.title)}">Discuss This Service</button>
    `;
  }

  function renderNews(filter = "All") {
    const items = news.filter((item) => filter === "All" || item.category === filter);
    $("#newsGrid").innerHTML = items.map((item) => `
      <article class="news-card">
        <div class="news-meta"><span>${escapeHtml(item.category)}</span><time datetime="${item.date}">${formatDate(item.date)}</time></div>
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.summary)}</p>
        <button type="button" data-news-title="${escapeHtml(item.title)}">Read draft release →</button>
      </article>
    `).join("");
  }

  function renderJobs(filter = "All") {
    const items = jobs.filter((job) => filter === "All" || job.discipline === filter);
    $("#jobGrid").innerHTML = items.map((job) => `
      <article class="job-card">
        <p class="card-kicker">${escapeHtml(job.discipline)}</p>
        <h3>${escapeHtml(job.title)}</h3>
        <p>${escapeHtml(job.summary)}</p>
        <div class="job-meta"><span>📍 ${escapeHtml(job.location)}</span><span>◷ ${escapeHtml(job.rotation)}</span></div>
        <button class="button button-secondary" type="button" data-job-apply="${escapeHtml(job.title)}">Apply in Draft</button>
      </article>
    `).join("");
  }

  function setInquiryType(type, options = {}) {
    const select = $("#inquiryType");
    select.value = type;
    updateTenderFields();
    if (options.message && !$("#contactMessage").value.trim()) {
      $("#contactMessage").value = options.message;
    }
    if (options.scroll !== false) {
      $("#contact").scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => $("#contactName").focus({ preventScroll: true }), 650);
    }
  }

  function inquireAboutRig(rigId) {
    const rig = state.rigs.find((item) => item.id === rigId);
    if (!rig) return;
    closeRigDrawer();
    $("#selectedRig").value = rig.id;
    setInquiryType("Rig Charter / Tender", { scroll: false });
    $("#targetRegion").value = rig.region;
    $("#requiredRigType").value = rig.type;
    $("#waterDepth").value = rig.quickSpecs.maxWaterDepthFt;
    $("#contactMessage").value = `We are interested in ${rig.name} (${rig.type}, ${rig.status}) for a campaign in ${rig.region}. Please provide availability, mobilization, and commercial terms.`;
    $("#contact").scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => $("#contactName").focus({ preventScroll: true }), 650);
    toast("Rig inquiry pre-filled", `${rig.name} has been added to the RFQ form.`);
  }

  function updateTenderFields() {
    const isTender = $("#inquiryType").value === "Rig Charter / Tender";
    $("#tenderFields").hidden = !isTender;
    ["targetRegion", "projectStart", "requiredRigType"].forEach((id) => {
      document.getElementById(id).required = isTender;
    });
    updateWaterDepthRequirement();
  }

  function updateWaterDepthRequirement() {
    const isTender = $("#inquiryType").value === "Rig Charter / Tender";
    const rigType = $("#requiredRigType").value;
    $("#waterDepth").required = isTender && rigType !== "" && rigType !== "Onshore Land Rigs";
  }

  function setFieldError(id, message) {
    const field = document.getElementById(id);
    const error = $(`[data-error-for="${id}"]`);
    if (field) field.setAttribute("aria-invalid", message ? "true" : "false");
    if (error) error.textContent = message;
    return !message;
  }

  function validateRfq() {
    const errors = [];
    const checks = [
      ["inquiryType", $("#inquiryType").value ? "" : "Select an inquiry type."],
      ["contactName", $("#contactName").value.trim() ? "" : "Enter your full name."],
      ["contactCompany", $("#contactCompany").value.trim() ? "" : "Enter your company."],
      ["contactEmail", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($("#contactEmail").value.trim()) ? "" : "Enter a valid work email."],
      ["contactMessage", $("#contactMessage").value.trim().length >= 20 ? "" : "Add at least 20 characters about the inquiry."],
      ["contactConsent", $("#contactConsent").checked ? "" : "Confirm that you understand this draft does not transmit the inquiry."],
    ];

    if ($("#inquiryType").value === "Rig Charter / Tender") {
      const startValue = $("#projectStart").value;
      const startDate = startValue ? new Date(`${startValue}T00:00:00`) : null;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      checks.push(
        ["targetRegion", $("#targetRegion").value ? "" : "Select the target region."],
        ["projectStart", !startDate || Number.isNaN(startDate.getTime()) ? "Select an estimated start date." : startDate < today ? "Choose a future start date." : ""],
        ["requiredRigType", $("#requiredRigType").value ? "" : "Select the required rig type."],
      );
      const depthValue = $("#waterDepth").value;
      const depth = depthValue === "" ? null : Number(depthValue);
      let depthError = "";
      if (depth !== null && (!Number.isFinite(depth) || depth < 0)) depthError = "Water depth cannot be negative.";
      if ($("#waterDepth").required && depth === null) depthError = "Enter the expected water depth, or select an onshore rig type.";
      checks.push(["waterDepth", depthError]);
    } else {
      ["targetRegion", "projectStart", "requiredRigType", "waterDepth"].forEach((id) => setFieldError(id, ""));
    }

    checks.forEach(([id, message]) => {
      if (!setFieldError(id, message)) errors.push({ id, message });
    });

    const summary = $("#rfqErrorSummary");
    if (errors.length) {
      summary.hidden = false;
      summary.innerHTML = `<strong>Please correct ${errors.length} field${errors.length === 1 ? "" : "s"}:</strong><ul>${errors.map((error) => `<li>${escapeHtml(error.message)}</li>`).join("")}</ul>`;
      document.getElementById(errors[0].id)?.focus();
    } else {
      summary.hidden = true;
      summary.innerHTML = "";
    }
    return errors.length === 0;
  }

  function handleRfqSubmit(event) {
    event.preventDefault();
    if (!validateRfq()) {
      toast("RFQ needs attention", "Correct the highlighted fields and validate again.");
      return;
    }
    const rig = state.rigs.find((item) => item.id === $("#selectedRig").value);
    const reference = `APX-DRAFT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const details = [
      ["Reference", reference],
      ["Inquiry type", $("#inquiryType").value],
      ["Contact", `${$("#contactName").value.trim()} · ${$("#contactCompany").value.trim()}`],
      ["Email", $("#contactEmail").value.trim()],
      ["Selected rig", rig ? rig.name : "No specific rig"],
      ["Target region", $("#targetRegion").value || "Not applicable"],
      ["Estimated start", $("#projectStart").value ? formatDate($("#projectStart").value) : "Not applicable"],
      ["Required rig type", $("#requiredRigType").value || "Not applicable"],
    ];
    $("#rfqSuccessCopy").textContent = "The inquiry passed local validation. Nothing was emailed or sent externally; this state is ready for your approval before any CRM or inbox routing is connected.";
    $("#rfqSuccessDetails").innerHTML = details.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("");
    $("#rfqForm").hidden = true;
    $("#rfqSuccess").hidden = false;
    $("#rfqSuccess").focus();
    toast("Draft inquiry validated", `Reference ${reference}. No external request was made.`);
  }

  function openModal(html) {
    state.modalLastFocused = document.activeElement;
    $("#modalContent").innerHTML = html;
    $("#modalOverlay").hidden = false;
    document.body.classList.add("no-scroll");
    $("#modalClose").focus();
  }

  function closeModal() {
    if ($("#modalOverlay").hidden) return;
    $("#modalOverlay").hidden = true;
    if (!$("#specDrawer").classList.contains("is-open")) document.body.classList.remove("no-scroll");
    state.modalLastFocused?.focus?.();
  }

  function openCrewModal() {
    openModal(`
      <p class="card-kicker">Employee / Crew Portal</p>
      <h2 id="modalTitle">Crew access draft</h2>
      <p>This private draft demonstrates the portal entry state without connecting to an identity provider or sending credentials anywhere.</p>
      <form class="modal-form" id="crewForm" novalidate>
        <label class="field"><span>Crew ID</span><input id="crewId" type="text" autocomplete="username" placeholder="APX-0000"></label>
        <label class="field"><span>Work email</span><input id="crewEmail" type="email" autocomplete="email" placeholder="name@company.com"></label>
        <p class="modal-note">Do not enter a real password in this draft. Production access requires approved SSO integration.</p>
        <button class="button button-primary" type="submit">Validate Crew Access</button>
        <small class="field-error" id="crewMessage" aria-live="polite"></small>
      </form>
    `);
    $("#crewForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const validId = $("#crewId").value.trim().length >= 4;
      const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($("#crewEmail").value.trim());
      $("#crewMessage").textContent = validId && validEmail
        ? "Draft access validated locally. No sign-in request was sent."
        : "Enter a crew ID and a valid work email.";
      if (validId && validEmail) toast("Crew access validated", "Draft state only; no external sign-in occurred.");
    });
  }

  function openLegalModal(key) {
    const item = legalContent[key];
    if (!item) return;
    openModal(`
      <p class="card-kicker">Governance draft</p>
      <h2 id="modalTitle">${escapeHtml(item.title)}</h2>
      <p>${escapeHtml(item.body)}</p>
      <p class="modal-note">This content is intentionally marked as a draft blocker for final legal review.</p>
    `);
  }

  function openNewsModal(title) {
    const item = news.find((entry) => entry.title === title);
    if (!item) return;
    openModal(`
      <p class="card-kicker">${escapeHtml(item.category)} · ${formatDate(item.date)}</p>
      <h2 id="modalTitle">${escapeHtml(item.title)}</h2>
      <p>${escapeHtml(item.summary)}</p>
      <p>${escapeHtml(item.detail)}</p>
      <p class="modal-note">Draft release for design review. No external publication has occurred.</p>
    `);
  }

  function setupNavigation() {
    const header = $("#siteHeader");
    const nav = $("#primaryNav");
    const mobileButton = $("#mobileMenuButton");
    const updateHeader = () => header.classList.toggle("is-solid", window.scrollY > 24);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });

    mobileButton.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      mobileButton.setAttribute("aria-expanded", String(open));
    });

    $$(".nav-item").forEach((item) => {
      const button = $(".nav-link", item);
      button.addEventListener("click", () => {
        const willOpen = !item.classList.contains("is-open");
        $$(".nav-item").forEach((other) => {
          other.classList.remove("is-open");
          $(".nav-link", other).setAttribute("aria-expanded", "false");
        });
        item.classList.toggle("is-open", willOpen);
        button.setAttribute("aria-expanded", String(willOpen));
      });
      item.addEventListener("mouseenter", () => {
        if (window.innerWidth > 980) {
          item.classList.add("is-open");
          button.setAttribute("aria-expanded", "true");
        }
      });
      item.addEventListener("mouseleave", () => {
        if (window.innerWidth > 980) {
          item.classList.remove("is-open");
          button.setAttribute("aria-expanded", "false");
        }
      });
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest(".nav-item")) {
        $$(".nav-item").forEach((item) => {
          item.classList.remove("is-open");
          $(".nav-link", item).setAttribute("aria-expanded", "false");
        });
      }
      if (event.target.closest(".primary-nav a")) {
        nav.classList.remove("is-open");
        mobileButton.setAttribute("aria-expanded", "false");
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 980) {
        nav.classList.remove("is-open");
        mobileButton.setAttribute("aria-expanded", "false");
      }
    });
  }

  function setupRevealAndCounters() {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    $$(".reveal").forEach((element) => revealObserver.observe(element));

    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const element = entry.target;
        const target = Number(element.dataset.counter);
        const decimals = Number(element.dataset.decimals || 0);
        const duration = 1400;
        const start = performance.now();
        const tick = (now) => {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          const value = target * eased;
          element.textContent = decimals ? value.toFixed(decimals) : formatNumber(Math.round(value));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        counterObserver.unobserve(element);
      });
    }, { threshold: 0.55 });
    $$("[data-counter]").forEach((element) => counterObserver.observe(element));
  }

  function trapFocus(event, container) {
    if (event.key !== "Tab") return;
    const focusable = $$('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', container)
      .filter((element) => !element.hidden && element.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function setupEvents() {
    ["typeFilter", "statusFilter", "regionFilter"].forEach((id) => {
      document.getElementById(id).addEventListener("change", renderRigs);
    });
    $("#rigSearch").addEventListener("input", renderRigs);
    $("#resetFilters").addEventListener("click", resetFleetFilters);
    $("#emptyReset").addEventListener("click", resetFleetFilters);

    document.addEventListener("click", (event) => {
      const openRig = event.target.closest("[data-open-rig]");
      if (openRig) openRigDrawer(openRig.dataset.openRig);

      const inquireRig = event.target.closest("[data-inquire-rig]");
      if (inquireRig) inquireAboutRig(inquireRig.dataset.inquireRig);

      const fleetShortcut = event.target.closest("[data-fleet-shortcut]");
      if (fleetShortcut) {
        $("#typeFilter").value = fleetShortcut.dataset.fleetShortcut;
        renderRigs();
      }

      const inquiryShortcut = event.target.closest("[data-inquiry-shortcut]");
      if (inquiryShortcut) {
        event.preventDefault();
        setInquiryType(inquiryShortcut.dataset.inquiryShortcut);
      }

      const regionInquiry = event.target.closest("[data-region-inquiry]");
      if (regionInquiry) {
        const region = regionInquiry.dataset.regionInquiry;
        setInquiryType("Rig Charter / Tender", { scroll: false });
        $("#targetRegion").value = region === "West Africa / Ghana" ? "West Africa" : region;
        $("#contactMessage").value = `We would like to discuss a drilling campaign in ${region}. Please advise suitable rigs, availability, and regional support.`;
        $("#contact").scrollIntoView({ behavior: "smooth" });
      }

      const serviceInquiry = event.target.closest("[data-service-inquiry]");
      if (serviceInquiry) {
        setInquiryType("General Support", {
          message: `We would like to discuss ${serviceInquiry.dataset.serviceInquiry}. Please provide capability, availability, and next steps.`,
        });
      }

      const jobApply = event.target.closest("[data-job-apply]");
      if (jobApply) {
        setInquiryType("General Support", {
          message: `I would like to apply for the ${jobApply.dataset.jobApply} role. Please provide the approved application route and required credentials.`,
        });
        toast("Application draft pre-filled", "No application was transmitted.");
      }

      const newsButton = event.target.closest("[data-news-title]");
      if (newsButton) openNewsModal(newsButton.dataset.newsTitle);

      const legalButton = event.target.closest("[data-legal]");
      if (legalButton) openLegalModal(legalButton.dataset.legal);

      const crewButton = event.target.closest('[data-open-modal="crew"]');
      if (crewButton) openCrewModal();

      const download = event.target.closest("a[download]");
      if (download) toast("Download started", "The local draft document is being downloaded.");
    });

    $$(".map-pin").forEach((pin) => {
      pin.addEventListener("click", () => renderRegion(pin.dataset.region));
    });

    $("#serviceTabs").addEventListener("click", (event) => {
      const tab = event.target.closest("[data-service-index]");
      if (!tab) return;
      state.activeService = Number(tab.dataset.serviceIndex);
      renderServices();
    });

    $$("[data-news-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        $$("[data-news-filter]").forEach((other) => {
          other.classList.toggle("is-active", other === button);
          other.setAttribute("aria-pressed", String(other === button));
        });
        renderNews(button.dataset.newsFilter);
      });
    });

    $("#jobFilter").addEventListener("change", (event) => renderJobs(event.target.value));

    $$(".language-button").forEach((button) => {
      button.addEventListener("click", () => {
        $$(".language-button").forEach((other) => {
          other.classList.toggle("is-active", other === button);
          other.setAttribute("aria-pressed", String(other === button));
        });
        toast(`${button.dataset.language} selected`, button.dataset.language === "EN" ? "English draft is active." : "Localization copy is pending final approval; the draft remains in English.");
      });
    });

    $("#drawerClose").addEventListener("click", closeRigDrawer);
    $("#drawerOverlay").addEventListener("click", closeRigDrawer);
    $("#modalClose").addEventListener("click", closeModal);
    $("#modalOverlay").addEventListener("click", (event) => {
      if (event.target === $("#modalOverlay")) closeModal();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeModal();
        closeRigDrawer();
        $$(".nav-item").forEach((item) => item.classList.remove("is-open"));
        $("#primaryNav").classList.remove("is-open");
        $("#mobileMenuButton").setAttribute("aria-expanded", "false");
      }
      if ($("#specDrawer").classList.contains("is-open")) trapFocus(event, $("#specDrawer"));
      if (!$("#modalOverlay").hidden) trapFocus(event, $(".modal-card"));
    });

    $("#inquiryType").addEventListener("change", updateTenderFields);
    $("#requiredRigType").addEventListener("change", updateWaterDepthRequirement);
    $("#selectedRig").addEventListener("change", (event) => {
      const rig = state.rigs.find((item) => item.id === event.target.value);
      if (!rig) return;
      if (!$("#inquiryType").value) setInquiryType("Rig Charter / Tender", { scroll: false });
      $("#targetRegion").value = rig.region;
      $("#requiredRigType").value = rig.type;
      $("#waterDepth").value = rig.quickSpecs.maxWaterDepthFt;
      updateWaterDepthRequirement();
    });

    $$("#rfqForm input, #rfqForm select, #rfqForm textarea").forEach((field) => {
      field.addEventListener("input", () => {
        if (field.id) setFieldError(field.id, "");
      });
      field.addEventListener("change", () => {
        if (field.id) setFieldError(field.id, "");
      });
    });

    $("#rfqForm").addEventListener("submit", handleRfqSubmit);
    $("#editInquiry").addEventListener("click", () => {
      $("#rfqSuccess").hidden = true;
      $("#rfqForm").hidden = false;
      $("#contactName").focus();
    });
    $("#newInquiry").addEventListener("click", () => {
      $("#rfqForm").reset();
      updateTenderFields();
      $("#rfqSuccess").hidden = true;
      $("#rfqForm").hidden = false;
      $("#inquiryType").focus();
    });

    $("#newsletterForm").addEventListener("submit", (event) => {
      event.preventDefault();
      const email = $("#newsletterEmail").value.trim();
      const message = $("#newsletterMessage");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        message.textContent = "Enter a valid work email.";
        $("#newsletterEmail").focus();
        return;
      }
      message.textContent = "Draft subscription validated locally. No email service was contacted.";
      $("#newsletterEmail").value = "";
      toast("Newsletter draft validated", "No external subscription request was made.");
    });
  }

  async function init() {
    $("#currentYear").textContent = new Date().getFullYear();
    setupNavigation();
    setupRevealAndCounters();
    setupEvents();
    renderServices();
    renderNews();
    renderJobs();
    const source = await loadRigs();
    populateRigSelect();
    renderRigs();
    renderRegion(state.activeRegion);
    updateTenderFields();
    if (source === "fallback") {
      $(".data-note").innerHTML = "Dataset: <code>src/data/rigs.json</code> · embedded fallback active for file preview";
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();

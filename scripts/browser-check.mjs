import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const qaDir = path.join(root, "qa");
await mkdir(qaDir, { recursive: true });

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
};

const requests = [];
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://127.0.0.1");
    requests.push(url.pathname);
    const relative = url.pathname === "/" ? "index.html" : decodeURIComponent(url.pathname.slice(1));
    const filePath = path.resolve(root, relative);
    if (!filePath.startsWith(root)) throw new Error("Path outside root");
    const body = await readFile(filePath);
    res.writeHead(200, { "content-type": mime[path.extname(filePath)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("Not found");
  }
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const httpSiteUrl = `http://127.0.0.1:${port}/index.html`;
const siteUrl = pathToFileURL(path.join(root, "index.html")).href;

const webglPolicyPath = "/tmp/apex-offshore-webgl-domains.txt";
const webglPolicy = "hatch-webgl-allowed-domains-v1\nexample.com\n";
await writeFile(webglPolicyPath, webglPolicy);
const webglPolicyHash = createHash("sha256").update(webglPolicy).digest("hex");

const chrome = spawn("/opt/meta-chromium/chrome", [
  "--headless=new",
  "--disable-gpu",
  "--no-sandbox",
  "--hide-scrollbars",
  "--disable-features=LocalNetworkAccessChecks,LocalNetworkAccessChecksWebSockets,PrivateNetworkAccessRespectPreflightResults,BlockInsecurePrivateNetworkRequests",
  "--allow-insecure-localhost",
  `--hatch-webgl-allowed-domains-file=${webglPolicyPath}`,
  `--hatch-webgl-allowed-domains-sha256=${webglPolicyHash}`,
  "--remote-debugging-port=9333",
  "--user-data-dir=/tmp/apex-offshore-chrome-profile",
  siteUrl,
], {
  stdio: ["ignore", "pipe", "pipe"],
  env: { ...process.env, DBUS_SESSION_BUS_ADDRESS: "/dev/null" },
});

let chromeStderr = "";
chrome.stderr.on("data", (chunk) => { chromeStderr += chunk.toString(); });

async function waitForChrome() {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const response = await fetch("http://127.0.0.1:9333/json/list");
      if (response.ok) {
        const targets = await response.json();
        const page = targets.find((target) => target.type === "page");
        if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
      }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Chrome DevTools endpoint did not start. ${chromeStderr}`);
}

const ws = new WebSocket(await waitForChrome());
await new Promise((resolve, reject) => {
  ws.addEventListener("open", resolve, { once: true });
  ws.addEventListener("error", reject, { once: true });
});

let nextId = 1;
const pending = new Map();
const networkUrls = [];
const consoleErrors = [];
ws.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(JSON.stringify(message.error)));
    else resolve(message.result);
  }
  if (message.method === "Network.requestWillBeSent") networkUrls.push(message.params.request.url);
  if (message.method === "Runtime.exceptionThrown") consoleErrors.push(message.params.exceptionDetails?.text || "Runtime exception");
  if (message.method === "Log.entryAdded" && message.params.entry.level === "error") consoleErrors.push(message.params.entry.text);
});

function send(method, params = {}) {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

async function evaluate(expression) {
  const result = await send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text || "Evaluation failed");
  return result.result.value;
}

async function waitFor(expression, label) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (await evaluate(expression)) return;
    await new Promise((resolve) => setTimeout(resolve, 125));
  }
  let debug = "";
  try {
    debug = JSON.stringify(await evaluate(`({
      href: location.href,
      readyState: document.readyState,
      title: document.title,
      cards: document.querySelectorAll('.rig-card').length,
      body: document.body?.innerText?.slice(0, 500),
      scripts: [...document.scripts].map(script => script.src || script.id)
    })`));
  } catch (error) {
    debug = `debug evaluation failed: ${error.message}`;
  }
  throw new Error(`Timed out waiting for ${label}. ${debug} Console: ${consoleErrors.join(" | ")} Network: ${networkUrls.map((url) => url.slice(0, 160)).join(", ")}`);
}

async function loadAllImages() {
  await evaluate(`(async () => {
    document.querySelectorAll('img[loading="lazy"]').forEach((img) => { img.loading = 'eager'; });
    const height = document.documentElement.scrollHeight;
    for (let y = 0; y < height; y += Math.max(500, window.innerHeight * 0.8)) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 90));
    }
    window.scrollTo(0, 0);
    await new Promise((resolve) => setTimeout(resolve, 250));
  })()`);
  await waitFor("[...document.images].every(img => img.complete)", "images to finish loading");
}

async function captureSection(id, filename) {
  await evaluate(`document.getElementById('${id}').scrollIntoView({ block: 'start' })`);
  await new Promise((resolve) => setTimeout(resolve, 650));
  const shot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
  await writeFile(path.join(qaDir, filename), Buffer.from(shot.data, "base64"));
}

const checks = [];
function check(name, condition, detail = "") {
  checks.push({ name, pass: Boolean(condition), detail });
  if (!condition) throw new Error(`${name} failed ${detail}`);
}

try {
  const datasetResponse = await fetch(httpSiteUrl.replace("index.html", "src/data/rigs.json"));
  const dataset = await datasetResponse.json();
  check("HTTP dataset endpoint", datasetResponse.ok && Array.isArray(dataset) && dataset.length === 8);
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");
  await send("Log.enable");
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false,
  });
  await send("Page.navigate", { url: siteUrl });
  await waitFor("document.querySelectorAll('.rig-card').length === 8", "eight rig cards");
  await loadAllImages();

  const initial = await evaluate(`({
    title: document.title,
    cards: document.querySelectorAll('.rig-card').length,
    countText: document.querySelector('#fleetResultCount').textContent,
    brokenImages: [...document.images].filter(img => !img.naturalWidth).map(img => img.getAttribute('src')),
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    dataNote: document.querySelector('.data-note').textContent
  })`);
  check("Desktop title", initial.title.includes("Apex Offshore Drilling"), initial.title);
  check("Eight rig cards", initial.cards === 8);
  check("Fleet count", initial.countText.includes("8 of 8"), initial.countText);
  check("No broken images", initial.brokenImages.length === 0, initial.brokenImages.join(", "));
  check("No desktop horizontal overflow", initial.overflow <= 1, String(initial.overflow));
  check("File-preview fallback active", initial.dataNote.includes("fallback"), initial.dataNote);

  const desktopShot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
  await writeFile(path.join(qaDir, "desktop.png"), Buffer.from(desktopShot.data, "base64"));
  await captureSection("fleet", "fleet.png");
  await captureSection("operations", "operations.png");
  await captureSection("services", "services.png");
  await captureSection("hse", "hse.png");
  await captureSection("careers", "careers.png");
  await captureSection("contact", "contact.png");
  await evaluate("window.scrollTo(0, 0)");

  const filterResults = await evaluate(`(() => {
    const set = (id, value, event = 'change') => {
      const el = document.getElementById(id);
      el.value = value;
      el.dispatchEvent(new Event(event, { bubbles: true }));
      return document.querySelectorAll('.rig-card').length;
    };
    const drillships = set('typeFilter', 'Drillships');
    set('typeFilter', 'All');
    const available = set('statusFilter', 'Available');
    set('statusFilter', 'All');
    const search = set('rigSearch', 'Tano', 'input');
    document.getElementById('resetFilters').click();
    const reset = document.querySelectorAll('.rig-card').length;
    return { drillships, available, search, reset };
  })()`);
  check("Type filter", filterResults.drillships === 2, JSON.stringify(filterResults));
  check("Status filter", filterResults.available === 2, JSON.stringify(filterResults));
  check("Basin search", filterResults.search === 1, JSON.stringify(filterResults));
  check("Filter reset", filterResults.reset === 8, JSON.stringify(filterResults));

  await evaluate("document.querySelector('[data-open-rig=\"apex-voyager\"]').click()");
  await waitFor("document.querySelector('#specDrawer').classList.contains('is-open')", "spec drawer");
  const drawer = await evaluate(`({
    title: document.querySelector('#drawerTitle').textContent,
    hasBop: document.querySelector('#drawerContent').textContent.includes('15,000 psi'),
    download: document.querySelector('#drawerContent a[download]').getAttribute('href')
  })`);
  check("Spec drawer title", drawer.title === "Apex Voyager");
  check("Spec drawer technical data", drawer.hasBop);
  check("Spec sheet link", drawer.download === "assets/spec-sheets/apex-voyager.pdf", drawer.download);
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await waitFor("!document.querySelector('#specDrawer').classList.contains('is-open')", "drawer Escape close");
  check("Drawer Escape close", true);

  await evaluate("document.querySelector('[data-inquire-rig=\"apex-falcon\"]').click()");
  const prefill = await evaluate(`({
    type: document.querySelector('#inquiryType').value,
    rig: document.querySelector('#selectedRig').value,
    region: document.querySelector('#targetRegion').value,
    rigType: document.querySelector('#requiredRigType').value,
    tenderVisible: !document.querySelector('#tenderFields').hidden,
    message: document.querySelector('#contactMessage').value
  })`);
  check("RFQ rig prefill", prefill.type === "Rig Charter / Tender" && prefill.rig === "apex-falcon" && prefill.region === "Middle East" && prefill.rigType === "Jack-Ups" && prefill.tenderVisible && prefill.message.includes("Apex Falcon"), JSON.stringify(prefill));

  await evaluate("document.querySelector('#rfqForm').requestSubmit()");
  const invalid = await evaluate(`({
    summaryVisible: !document.querySelector('#rfqErrorSummary').hidden,
    successHidden: document.querySelector('#rfqSuccess').hidden
  })`);
  check("RFQ invalid state", invalid.summaryVisible && invalid.successHidden, JSON.stringify(invalid));

  await evaluate(`(() => {
    document.querySelector('#contactName').value = 'Edwin Reviewer';
    document.querySelector('#contactCompany').value = 'Example Energy';
    document.querySelector('#contactEmail').value = 'edwin@example.com';
    document.querySelector('#projectStart').value = '2027-06-01';
    document.querySelector('#waterDepth').value = '350';
    document.querySelector('#contactConsent').checked = true;
    document.querySelector('#rfqForm').requestSubmit();
  })()`);
  const success = await evaluate(`({
    visible: !document.querySelector('#rfqSuccess').hidden,
    text: document.querySelector('#rfqSuccess').textContent,
    formHidden: document.querySelector('#rfqForm').hidden
  })`);
  check("RFQ success state", success.visible && success.formHidden && success.text.includes("APX-DRAFT-") && success.text.includes("Nothing was emailed"), success.text.slice(0, 240));

  const interactions = await evaluate(`(() => {
    document.querySelector('[data-region="Brazil"]').click();
    const brazil = document.querySelector('#regionPanel').textContent;
    document.querySelectorAll('[data-service-index]')[4].click();
    const service = document.querySelector('#servicePanel').textContent;
    document.querySelector('[data-news-filter="Financials"]').click();
    const newsCount = document.querySelectorAll('.news-card').length;
    const jobFilter = document.querySelector('#jobFilter');
    jobFilter.value = 'HSE';
    jobFilter.dispatchEvent(new Event('change', { bubbles: true }));
    const jobCount = document.querySelectorAll('.job-card').length;
    document.querySelector('#newsletterEmail').value = 'not-an-email';
    document.querySelector('#newsletterForm').requestSubmit();
    const newsletterInvalid = document.querySelector('#newsletterMessage').textContent;
    document.querySelector('#newsletterEmail').value = 'edwin@example.com';
    document.querySelector('#newsletterForm').requestSubmit();
    const newsletterValid = document.querySelector('#newsletterMessage').textContent;
    return { brazil, service, newsCount, jobCount, newsletterInvalid, newsletterValid };
  })()`);
  check("Operations map Brazil state", interactions.brazil.includes("None in the featured dataset"));
  check("Services tab state", interactions.service.includes("Managed Pressure Drilling"));
  check("News filter", interactions.newsCount === 2);
  check("Jobs filter", interactions.jobCount === 1);
  check("Newsletter validation", interactions.newsletterInvalid.includes("valid") && interactions.newsletterValid.includes("No email service"));

  await evaluate("document.querySelector('[data-open-modal=\"crew\"]').click()");
  await waitFor("!document.querySelector('#modalOverlay').hidden", "crew modal");
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await waitFor("document.querySelector('#modalOverlay').hidden", "modal Escape close");
  check("Modal Escape close", true);

  await send("Emulation.setDeviceMetricsOverride", {
    width: 390, height: 844, deviceScaleFactor: 2, mobile: true,
  });
  await send("Page.navigate", { url: siteUrl });
  await waitFor("document.querySelectorAll('.rig-card').length === 8", "mobile rig cards");
  await loadAllImages();
  const mobileBefore = await evaluate(`({
    menuVisible: getComputedStyle(document.querySelector('#mobileMenuButton')).display !== 'none',
    overflow: document.documentElement.scrollWidth - window.innerWidth,
    brokenImages: [...document.images].filter(img => !img.naturalWidth).length
  })`);
  check("Mobile menu visible", mobileBefore.menuVisible);
  check("No mobile horizontal overflow", mobileBefore.overflow <= 1, String(mobileBefore.overflow));
  check("No mobile broken images", mobileBefore.brokenImages === 0);
  await evaluate("document.querySelector('#mobileMenuButton').click()");
  const mobileMenu = await evaluate("document.querySelector('#primaryNav').classList.contains('is-open')");
  check("Mobile menu opens", mobileMenu);
  const mobileShot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
  await writeFile(path.join(qaDir, "mobile.png"), Buffer.from(mobileShot.data, "base64"));

  const external = networkUrls.filter((url) => !url.startsWith(`http://127.0.0.1:${port}/`) && !url.startsWith("file://") && !url.startsWith("data:") && !url.startsWith("blob:"));
  check("No external network requests", external.length === 0, external.join(", "));
  check("No console errors", consoleErrors.length === 0, consoleErrors.join(" | "));

  console.log(JSON.stringify({
    status: "PASS",
    checks: checks.length,
    localRequests: requests.length,
    networkRequests: networkUrls.length,
    screenshots: ["qa/desktop.png", "qa/fleet.png", "qa/operations.png", "qa/services.png", "qa/hse.png", "qa/careers.png", "qa/contact.png", "qa/mobile.png"],
    results: checks,
  }, null, 2));
} finally {
  ws.close();
  chrome.kill("SIGTERM");
  await new Promise((resolve) => server.close(resolve));
}

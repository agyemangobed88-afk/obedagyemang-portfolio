import { LOGOS } from "./logos.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  sget(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
  sset(k, v) { try { sessionStorage.setItem(k, v); } catch {} },
};
const icon = (slug) => {
  const l = LOGOS[slug];
  return l ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${l.p}"/></svg>` : "";
};

/* theme */
const root = document.documentElement;
const setTheme = (t) => {
  root.dataset.theme = t;
  $("#themeToggle").setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
  $('meta[name="theme-color"]').content = t === "dark" ? "#07090d" : "#f4f6f9";
};
setTheme(store.get("theme") || "dark");
$("#themeToggle").addEventListener("click", () => {
  const t = root.dataset.theme === "dark" ? "light" : "dark";
  setTheme(t); store.set("theme", t);
});

/* boot sequence */
const boot = $("#boot");
if (reduce || store.sget("booted")) boot.remove();
else {
  const lines = ["> init portfolio --user obed", "> loading modules: data, cloud, network, security", "> hardening headers ... ok", "> ready"];
  let i = 0; const pre = $("#bootText");
  const end = () => { boot.classList.add("done"); store.sset("booted", 1); setTimeout(() => boot.remove(), 450); removeEventListener("keydown", end); boot.removeEventListener("click", end); };
  addEventListener("keydown", end); boot.addEventListener("click", end);
  const t = setInterval(() => { pre.textContent += lines[i++] + "\n"; if (i === lines.length) { clearInterval(t); setTimeout(end, 250); } }, 260);
}

/* ticker: real facts only */
const ticks = [
  ["python", "Python", "data and scraping"], ["", "MSc IT", "UWS · 2026"], ["linux", "Linux", "hardening"],
  ["", "Power BI", "dashboards"], ["googlecloud", "Cloud", "AWS · Azure · GCP"], ["wireshark", "Networking", "TCP/IP · DNS"],
  ["splunk", "Blue Team", "SIEM triage"], ["kalilinux", "Red Team", "AppSec"], ["", "Design", "5 yrs"], ["", "Teaching", "2 yrs"],
];
const tickHTML = ticks.map(([s, n, v]) => `<span class="tick">${icon(s)}<b>${n}</b><em>▲</em>${v}</span>`).join("");
$("#ticker").innerHTML = tickHTML + tickHTML.replace(/class="tick"/g, 'class="tick" aria-hidden="true"');

/* hero demo tabs */
const titles = { analyse: ["Data dashboard", "Live", "pill pill-ok"], build: ["Python scraper", "Running", "pill warn"], secure: ["Alert triage", "Monitoring", "pill pill-ok"] };
let termTimer, triageTimer;
const tabs = $$(".device-tabs [role=tab]");
function show(name) {
  tabs.forEach((b) => { const on = b.dataset.demo === name; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
  $$(".demo").forEach((d) => { const on = d.id === "demo-" + name; d.hidden = !on; d.classList.toggle("on", on); });
  const [t, b, c] = titles[name];
  $("#demoTitle").textContent = t; const badge = $("#demoBadge"); badge.className = c; badge.lastChild.textContent = b;
  clearInterval(termTimer); clearTimeout(triageTimer);
  if (name === "build") typeTerm();
  if (name === "secure") runTriage();
}
tabs.forEach((b, i) => {
  b.addEventListener("click", () => show(b.dataset.demo));
  b.addEventListener("keydown", (e) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); show(n.dataset.demo); }
  });
});
const code = [
  ['c', "# sample: collect and clean listings"], ['k', "import"], ' requests, pandas as pd\n',
  ['k', "rows"], ' = fetch_pages("https://example.org/jobs", pages=3)\n',
  ['k', "df"], ' = pd.DataFrame(rows).drop_duplicates()\n',
  ['k', "df"], '["salary"] = df["salary"].str.replace("£","").astype(float)\n',
  ['c', ">>> df.shape"], '\n', ['o', "(148, 6)  cleaned, ready for Power BI"],
];
function typeTerm() {
  const el = $("#term"); el.innerHTML = "";
  const parts = code.map((p) => (typeof p === "string" ? ["", p] : [p[0], p[1] + (p[0] === "c" || p[0] === "o" ? "\n" : "")]));
  if (reduce) { el.innerHTML = parts.map(([c, t]) => `<span class="${c}">${t.replace(/</g, "&lt;")}</span>`).join(""); return; }
  let pi = 0, ci = 0, span = null;
  termTimer = setInterval(() => {
    if (pi >= parts.length) return clearInterval(termTimer);
    if (!span) { span = document.createElement("span"); span.className = parts[pi][0]; el.append(span); }
    span.textContent += parts[pi][1][ci++] || "";
    if (ci >= parts[pi][1].length) { pi++; ci = 0; span = null; }
  }, 22);
}
function runTriage() {
  const st = $("#alertState"), items = $$("#triage li");
  const set = (cls, txt) => { st.className = "pill " + cls; st.lastChild.textContent = txt; };
  set("bad", "Detected"); items.forEach((l) => l.classList.remove("done"));
  const steps = [() => { set("warn", "Investigating"); items[0].classList.add("done"); }, () => items[1].classList.add("done"), () => { items[2].classList.add("done"); set("ok", "Resolved"); }];
  let i = 0; const next = () => { if (i < steps.length) { steps[i++](); triageTimer = setTimeout(next, 1100); } };
  triageTimer = setTimeout(next, 900);
}
show("analyse");

$("#copyBtn").addEventListener("click", async (e) => {
  try { await navigator.clipboard.writeText("agyemangobed88@gmail.com"); e.target.textContent = "Copied"; }
  catch { e.target.textContent = "Copy failed"; }
  setTimeout(() => (e.target.textContent = "Copy"), 1800);
});

/* skills hub */
const AREAS = [
  { id: "data", name: "Data and AI", tools: ["python", "pandas", "numpy", "scikitlearn", "jupyter", "Power BI", "Tableau"],
    use: "Data sourcing and web scraping, cleaning and presentation in Power BI and Tableau, supervised and unsupervised machine learning, agentic AI." },
  { id: "dev", name: "Development", tools: ["html5", "css", "javascript", "mysql", "postgresql", "mongodb", "git", "github"],
    use: "Web design and development, SQL and NoSQL databases. This site is hand-built in HTML, CSS and JavaScript." },
  { id: "cloud", name: "Cloud", tools: ["AWS", "Microsoft Azure", "googlecloud", "docker", "vercel"],
    use: "Cloud platforms and architecture across AWS, Microsoft Azure and Google Cloud." },
  { id: "net", name: "Networking", tools: ["linux", "ubuntu", "Windows", "cisco", "wireshark"],
    use: "Networking and OS fundamentals: TCP/IP, DNS, firewalls, ports and protocols, Windows; Linux administration and hardening." },
  { id: "sec", name: "Security", tools: ["kalilinux", "metasploit", "burpsuite", "owasp", "splunk", "elastic", "tryhackme", "hackthebox"],
    use: "Vulnerability and offensive testing (Red Team, AppSec); monitoring and detection (Blue Team) including alert triage, log analysis and SIEM platforms." },
  { id: "pm", name: "Project and Design", tools: ["coreldraw", "Photoshop"],
    use: "MSc in IT with Project Management; scheduling to fixed deadlines and reporting to senior staff; five years of client design work." },
];
const toolHTML = (s) => LOGOS[s]
  ? `<span class="tool" style="--c:${LOGOS[s].h}" title="${LOGOS[s].t}">${icon(s)}${LOGOS[s].t}</span>`
  : `<span class="tool" title="${s}">${s}</span>`;
const bar = $("#hubBar");
bar.innerHTML = AREAS.map((a, i) => `<button class="hub-chip" role="tab" id="chip-${a.id}" aria-controls="hubDetail" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-i="${i}">${a.name}</button>`).join("");
const lines = $("#hubLines");
lines.innerHTML = AREAS.map((_, i) => { const x = 80 + i * (840 / (AREAS.length - 1)); return `<path d="M${x},0 C${x},70 500,40 500,120"/>`; }).join("");
const chips = $$(".hub-chip");
function pick(i) {
  chips.forEach((c, j) => { c.setAttribute("aria-selected", i === j); c.tabIndex = i === j ? 0 : -1; });
  $$("path", lines).forEach((p, j) => p.classList.toggle("on", i === j));
  const a = AREAS[i];
  $("#hubDetail").setAttribute("aria-labelledby", "chip-" + a.id);
  $("#hubDetail").innerHTML = `<span class="mono-label">${String(i + 1).padStart(2, "0")} / ${String(AREAS.length).padStart(2, "0")}</span><h3>${a.name}</h3><div class="tools">${a.tools.map(toolHTML).join("")}</div><p class="evidence">${a.use}</p>`;
}
chips.forEach((c, i) => {
  c.addEventListener("click", () => pick(i));
  c.addEventListener("keydown", (e) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (d) { const n = (i + d + chips.length) % chips.length; chips[n].focus(); pick(n); }
  });
});
pick(0);

/* marquee */
const mqItems = Object.keys(LOGOS).map((s) => `<span class="mq" style="--c:${LOGOS[s].h}">${icon(s)}${LOGOS[s].t}</span>`)
  .concat(["Power BI", "Tableau", "AWS", "Microsoft Azure", "Windows"].map((n) => `<span class="mq badge">${n}</span>`)).join("");
$("#marquee").innerHTML = mqItems + mqItems.replace(/class="mq/g, 'aria-hidden="true" class="mq');

/* nav spotlight */
const nav = $(".nav"), beam = $(".nav-beam");
$$(".nav-links a").forEach((a) => a.addEventListener("pointerenter", () => {
  const r = a.getBoundingClientRect(), n = nav.getBoundingClientRect();
  Object.assign(beam.style, { left: r.left - n.left - 10 + "px", width: r.width + 20 + "px", opacity: 1 });
}));
nav.addEventListener("pointerleave", () => (beam.style.opacity = 0));

/* glass sheen + tilt */
let raf = 0;
document.addEventListener("pointermove", (e) => {
  if (raf) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    const g = e.target.closest?.(".glass"); if (!g) return;
    const r = g.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    g.style.setProperty("--mx", x * 100 + "%"); g.style.setProperty("--my", y * 100 + "%");
    if (!reduce && g.classList.contains("tilt")) { g.style.setProperty("--ry", (x - .5) * 8 + "deg"); g.style.setProperty("--rx", (.5 - y) * 8 + "deg"); }
  });
});
$$(".tilt").forEach((t) => t.addEventListener("pointerleave", () => { t.style.setProperty("--rx", "0deg"); t.style.setProperty("--ry", "0deg"); }));

/* reveals */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.style.transitionDelay = (e.target.dataset.d || 0) + "ms"; e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: .12 });
$$(".reveal").forEach((el) => {
  const sib = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
  el.dataset.d = sib.indexOf(el) * 60; io.observe(el);
});

/* scroll storytelling */
const fill = $("#flowFill"), flow = $(".flow"), tl = $(".timeline");
const navLinks = $$(".nav-links a");
const onScroll = () => {
  const vh = innerHeight;
  const f = flow.getBoundingClientRect(); fill.style.width = Math.min(100, Math.max(0, (vh - f.top) / (vh * .6) * 100)) + "%";
  const t = tl.getBoundingClientRect(); tl.style.setProperty("--tl", Math.min(100, Math.max(0, (vh * .5 - t.top) / t.height * 100)) + "%");
  let cur = ""; $$("main section[id]").forEach((s) => { if (s.getBoundingClientRect().top < vh * .4) cur = s.id; });
  navLinks.forEach((a) => a.classList.toggle("active", a.hash === "#" + cur));
};
addEventListener("scroll", onScroll, { passive: true }); onScroll();

/* particles */
if (!reduce) {
  const c = $("#particles"), ctx = c.getContext("2d"); let w, h, pts;
  const size = () => { w = c.width = innerWidth; h = c.height = innerHeight; pts = Array.from({ length: Math.min(60, Math.floor(w / 30)) }, () => ({ x: Math.random() * w, y: Math.random() * h, v: .15 + Math.random() * .35, r: Math.random() * 1.4 + .3 })); };
  size(); addEventListener("resize", size);
  const col = () => getComputedStyle(root).getPropertyValue("--accent").trim();
  let color = col(); new MutationObserver(() => (color = col())).observe(root, { attributes: true });
  const loop = () => {
    if (!document.hidden) {
      ctx.clearRect(0, 0, w, h); ctx.fillStyle = color;
      for (const p of pts) { p.y -= p.v; if (p.y < 0) { p.y = h; p.x = Math.random() * w; } ctx.globalAlpha = .35; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); }
    }
    requestAnimationFrame(loop);
  };
  loop();
}

/* contact (mailto, no back end) */
$("#contactForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target, s = $("#formStatus");
  if (!f.checkValidity()) { s.className = "form-status err"; s.textContent = "error: please fill in your name, a valid email and a message."; return; }
  const d = Object.fromEntries(new FormData(f));
  location.href = `mailto:agyemangobed88@gmail.com?subject=${encodeURIComponent("Portfolio enquiry from " + d.name)}&body=${encodeURIComponent(d.message + "\n\n" + d.name + " · " + d.email)}`;
  s.className = "form-status ok"; s.textContent = "ok: your email app should open with the message ready to send.";
});

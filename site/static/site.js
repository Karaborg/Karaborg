// Translations of what the script writes. Stage names and log lines stay in English, as in Jenkins.
const TEXT = { tr: {
  "stopped": "durdu", "failed": "başarısız", "one dropped": "biri elendi", "in parallel": "paralel", "skipped": "atlandı", "off here": "burada kapalı",
  "check only": "yalnızca kontrol", "dry run": "dry run", "own jobs": "kendi job'ları", "not built yet": "henüz yok",
  "Running…": "Çalışıyor…",
  "Stopped: there is nothing to deploy. Select a service.": "Durdu: deploy edilecek bir şey yok. Bir servis seçin.",
  "Stopped: one build failed, so nothing was deployed.": "Durdu: bir build başarısız oldu, hiçbir şey deploy edilmedi.",
  "Nothing was deployed: the only selected service failed to build.": "Hiçbir şey deploy edilmedi: seçilen tek servisin build'i başarısız oldu.",
  "Dry run finished. Nothing was deployed.": "Dry run bitti. Hiçbir şey deploy edilmedi.",
  "Options changed. Run it again to see the result.": "Seçenekler değişti. Sonucu görmek için yeniden çalıştırın.",
}, de: {
  "stopped": "gestoppt", "failed": "fehlgeschlagen", "one dropped": "einer entfällt", "in parallel": "parallel", "skipped": "übersprungen", "off here": "hier aus",
  "check only": "nur Prüfung", "dry run": "Dry Run", "own jobs": "eigene Jobs", "not built yet": "noch offen",
  "Running…": "Läuft…",
  "Stopped: there is nothing to deploy. Select a service.": "Gestoppt: Es gibt nichts zu deployen. Wählen Sie einen Service aus.",
  "Stopped: one build failed, so nothing was deployed.": "Gestoppt: Ein Build ist fehlgeschlagen, daher wurde nichts deployt.",
  "Nothing was deployed: the only selected service failed to build.": "Nichts deployt: Der Build des einzigen gewählten Service ist fehlgeschlagen.",
  "Dry run finished. Nothing was deployed.": "Dry Run beendet. Es wurde nichts deployt.",
  "Options changed. Run it again to see the result.": "Optionen geändert. Starten Sie die Pipeline erneut, um das Ergebnis zu sehen.",
} };
const language = document.documentElement.lang, t = text => TEXT[language]?.[text] ?? text;

// The orchestrator's rules, taken from vars/masterDeploy.groovy: same stages, same conditions. Times are for show.
const sim = document.getElementById("sim");
if (sim) {
  const STAGES = ["Validate", "Build", "Push image", "ECR promotion", "Deploy", "Tag check", "Health check"];
  const list = document.getElementById("stages"), log = document.getElementById("log"), result = document.getElementById("result");
  const button = sim.querySelector("button"), calm = matchMedia("(prefers-reduced-motion: reduce)");

  function plan({ env, services, fail, force, dry }) {
    const k8s = env === "staging", steps = [];
    const add = (state, note, ...lines) => steps.push({ state, note, lines });
    const each = text => good.map(s => `[${s}] ${text}`);
    if (!services.length) {
      add("bad", "stopped", "ERROR: select at least one service");
      return { steps, text: "Stopped: there is nothing to deploy. Select a service." };
    }
    add("ok", "", `Environment: ${env} (${k8s ? "kubernetes" : "on-prem"})`, `Services: ${services.join(", ")}`, ...(dry ? ["Execution mode: DRY RUN"] : []));
    const broken = fail && services.includes("example-worker");
    const good = broken ? services.filter(s => s !== "example-worker") : services;
    const builds = services.map(s => `[${s}] build ${good.includes(s) ? "SUCCESS" : "FAILURE"}`);
    if (broken && !force) {
      add("bad", "failed", ...builds, "ERROR: build failed: example-worker");
      return { steps, text: "Stopped: one build failed, so nothing was deployed." };
    }
    add("ok", broken ? "one dropped" : services.length > 1 ? "in parallel" : "", ...builds, ...(broken ? ["FORCE DEPLOY: left out of the next steps: example-worker"] : []));
    if (!good.length) {
      for (let i = 2; i < STAGES.length; i++) add("off", "skipped", "Skipped, no services left");
      return { steps, text: "Nothing was deployed: the only selected service failed to build." };
    }
    if (k8s) add("ok", "", ...each("image pushed")); else add("off", "off here", "Image push is off for this environment");
    add("off", "off here", "ECR promotion is off for this environment");
    if (dry) {
      add("ok", "check only", ...(k8s ? ["Helm repository, branch and chart files verified", "No values changed, no ArgoCD sync"] : ["Nothing to validate for on-prem targets", "No deploy job started"]));
      add("off", "dry run", "Tag check skipped");
      add("off", "dry run", "Health check skipped");
      return { steps, text: "Dry run finished. Nothing was deployed." };
    }
    if (k8s) {
      add("ok", "Helm, ArgoCD", ...each("Helm values updated, ArgoCD synced"));
      add("ok", "", ...each("image tag matches the requested tag"));
      add("ok", "", ...each("healthy"));
    } else {
      add("ok", "own jobs", ...each("deploy job SUCCESS"));
      add("off", "not built yet", "On-prem tag check isn't implemented yet");
      add("off", "not built yet", "On-prem health check isn't implemented yet");
    }
    if (language === "de") {
      const done = good.length === 3 ? "Alle 3 Services wurden" : good.length === 2 ? `${good.join(" und ")} wurden` : `${good[0]} wurde`;
      return { steps, text: `${done} auf ${env} deployt.${broken ? " Der fehlgeschlagene Worker wurde ausgelassen." : ""}` };
    }
    if (language === "tr") {
      const done = good.length === 3 ? "3 servisin tamamı" : good.join(" ve ");
      return { steps, text: `${done} ${env} ortamına deploy edildi.${broken ? " Build'i başarısız olan worker dışarıda bırakıldı." : ""}` };
    }
    const what = good.length === 3 ? "all 3 services" : good.join(" and ");
    return { steps, text: `Deployed ${what} to ${env}.${broken ? " The failed worker was left out." : ""}` };
  }

  const items = STAGES.map(name => {
    const li = document.createElement("li"), small = document.createElement("small");
    li.append(name, small); list.append(li);
    return { li, small };
  });
  let current = 0;
  function reset(text) {
    current++;
    items.forEach(({ li, small }) => { li.className = ""; small.textContent = ""; });
    log.textContent = ""; result.textContent = t(text); button.disabled = false;
  }
  function options() {
    const d = new FormData(sim);
    return { env: d.get("env"), services: d.getAll("svc"), fail: d.has("fail"), force: d.has("force"), dry: d.has("dry") };
  }
  async function run(quick) {
    reset("Running…");
    const id = current, { steps, text } = plan(options());
    const wait = ms => quick || calm.matches ? null : new Promise(r => setTimeout(r, ms));
    button.disabled = true;
    for (const [i, step] of steps.entries()) {
      const { li, small } = items[i];
      li.className = "now";
      await wait(step.state === "off" ? 160 : 620);
      if (id !== current) return;
      li.className = step.state; small.textContent = t(step.note);
      log.textContent += `${i ? "\n" : ""}${STAGES[i]}\n${step.lines.map(l => `  ${l}\n`).join("")}`;
      if (!quick) log.scrollTop = log.scrollHeight;
    }
    result.textContent = t(text); button.disabled = false;
  }
  sim.addEventListener("submit", e => { e.preventDefault(); run(); });
  sim.addEventListener("change", () => reset("Options changed. Run it again to see the result."));
  run(true);
}

const deck = document.getElementById("deck");
if (deck) {
  const img = deck.querySelector("img"), source = deck.querySelector("source"), phone = matchMedia(source.media), buttons = [...deck.querySelectorAll("button")];
  buttons.forEach(b => b.addEventListener("click", async () => {
    buttons.forEach(o => o.setAttribute("aria-pressed", o === b));
    const next = new Image();
    const file = `/img/edgedeck-${b.dataset.img}`;
    next.src = file + (phone.matches ? "-1600.webp" : ".webp");
    try { await next.decode(); } catch { return; }
    if (b.getAttribute("aria-pressed") === "true") { source.srcset = `${file}-1600.webp`; img.src = `${file}.webp`; img.alt = b.dataset.alt; }
  }));
}

const bar = document.querySelector(".top"), links = [...bar.querySelectorAll("nav a")], lang = document.getElementById("lang");
const solid = () => bar.classList.toggle("solid", scrollY > (document.body.classList.contains("home") ? innerHeight * .7 : 40));
addEventListener("scroll", solid, { passive: true });
solid();
const close = () => { lang.open = false; };
addEventListener("click", e => { if (!lang.contains(e.target)) close(); });
lang.addEventListener("focusout", e => { if (e.relatedTarget && !lang.contains(e.relatedTarget)) close(); });
lang.addEventListener("keydown", e => { if (e.key === "Escape" && lang.open) { close(); lang.querySelector("summary").focus(); } });
lang.querySelector("ul").addEventListener("click", e => {  // stay in the same section
  const a = e.target.closest("a");
  if (a) a.hash = bar.querySelector("nav [aria-current]")?.hash ?? "";
});
if (document.body.classList.contains("home")) {
  const marks = links.map(a => [a, document.querySelector(a.hash)]);
  const mark = () => {
    let here = null;
    for (const [a, el] of marks) if (el.getBoundingClientRect().top < innerHeight * .4) here = a;
    for (const a of links) a === here ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
  };
  let queued = false;
  addEventListener("scroll", () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; mark(); }); } }, { passive: true });
  mark();
}

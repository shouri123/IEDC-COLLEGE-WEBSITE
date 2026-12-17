(function () {
  const {
    siteConfig,
    escapeHtml,
    ICONS,
    renderHeader,
    renderFooter,
    renderBenchGrid,
  } = window.IEDC;

  renderHeader("developers");
  renderFooter();
  renderBenchGrid("dev-grid-backdrop");

  if (window.IEDCAuth) {
    window.IEDCAuth.subscribe(() => {
      renderHeader("developers");
    });
  }

  const developers = Array.isArray(siteConfig.webDevelopers)
    ? siteConfig.webDevelopers
    : [];
  const architectureLayers = Array.isArray(siteConfig.siteArchitecture)
    ? siteConfig.siteArchitecture
    : [];

  const elDevCount = document.getElementById("dev-count");
  const elPagesCount = document.getElementById("dev-pages-count");
  const elLayersCount = document.getElementById("dev-layers-count");
  const specimenMount = document.getElementById("dev-architecture-specimen");
  const layerStatusEl = document.getElementById("dev-layer-status");
  const layerResetBtn = document.getElementById("dev-layer-reset");
  const filterBar = document.getElementById("dev-filter-bar");
  const rosterGrid = document.getElementById("developers-roster-grid");
  const architectureGrid = document.getElementById("site-architecture-grid");

  if (elDevCount) elDevCount.textContent = String(developers.length).padStart(2, "0");
  if (elPagesCount) elPagesCount.textContent = "07";
  if (elLayersCount) {
    elLayersCount.textContent = String(architectureLayers.length).padStart(2, "0");
  }

  let activeSpecialty = "All";
  let selectedLayerId = "";
  const copyTimers = new WeakMap();

  function getInitials(name) {
    return String(name || "")
      .replace(/^(Dr\.|Prof\.)\s+/i, "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => (part[0] || "").toUpperCase())
      .join("");
  }

  function getDeveloperById(id) {
    return developers.find((dev) => dev.id === id) || null;
  }

  function renderSpecimenMatrix() {
    if (!specimenMount) return;

    specimenMount.innerHTML = architectureLayers
      .map((layer) => {
        const isSelected = selectedLayerId === layer.id;
        const ownerNames = (layer.developerIds || [])
          .map((id) => getDeveloperById(id))
          .filter(Boolean)
          .map((dev) => dev.name.split(" ")[0]);

        return `
          <button
            type="button"
            data-layer-id="${escapeHtml(layer.id)}"
            aria-pressed="${isSelected ? "true" : "false"}"
            class="js-layer-btn flex w-full cursor-pointer items-start justify-between gap-4 px-4 py-3 text-left transition-colors ${
              isSelected
                ? "bg-lab-soft/60"
                : "bg-card hover:bg-background/80"
            }"
          >
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="font-mono text-[0.6875rem] font-medium tabular-nums ${
                  isSelected ? "text-lab" : "text-copper"
                }">${escapeHtml(layer.code)}</span>
                <span class="font-heading text-sm font-semibold text-foreground">${escapeHtml(layer.title)}</span>
              </div>
              <p class="mt-0.5 truncate font-mono text-[0.6875rem] text-muted-foreground">
                ${escapeHtml(layer.pageLabel)} · ${escapeHtml(ownerNames.join(", ") || "IEDC Web Team")}
              </p>
            </div>
            <span class="shrink-0 rounded-xs border px-2 py-0.5 font-mono text-[0.6875rem] font-medium ${
              isSelected
                ? "border-lab/40 bg-card text-lab"
                : "border-border bg-background text-muted-foreground"
            }">
              ${isSelected ? "Focused" : "Inspect"}
            </span>
          </button>
        `;
      })
      .join("");

    if (layerStatusEl) {
      const selectedLayer = architectureLayers.find((l) => l.id === selectedLayerId);
      if (selectedLayer) {
        const count = (selectedLayer.developerIds || []).length;
        layerStatusEl.textContent = `${selectedLayer.code} · ${selectedLayer.title} (${count} contributor${count === 1 ? "" : "s"} highlighted)`;
        layerStatusEl.className = "font-mono text-[0.6875rem] font-medium text-lab";
      } else {
        layerStatusEl.textContent = "Showing all website engineering layers";
        layerStatusEl.className = "font-mono text-[0.6875rem] text-muted-foreground";
      }
    }

    if (layerResetBtn) {
      layerResetBtn.classList.toggle("hidden", !selectedLayerId);
    }

    specimenMount.querySelectorAll(".js-layer-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-layer-id") || "";
        selectedLayerId = selectedLayerId === id ? "" : id;
        if (selectedLayerId) {
          activeSpecialty = "All";
        }
        renderAll();
      });
    });
  }

  function renderFilterBar() {
    if (!filterBar) return;
    const specialties = [
      "All",
      ...Array.from(
        new Set(developers.map((dev) => dev.specialty).filter(Boolean))
      ),
    ];

    filterBar.innerHTML = specialties
      .map((spec) => {
        const active = activeSpecialty === spec;
        return `
          <button
            type="button"
            data-dev-filter="${escapeHtml(spec)}"
            aria-pressed="${active ? "true" : "false"}"
            class="js-dev-filter inline-flex h-8 cursor-pointer items-center rounded-md border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              active
                ? "border-lab/40 bg-lab-soft/60 text-lab"
                : "border-border bg-card text-muted-foreground hover:border-lab/40 hover:text-foreground"
            }"
          >
            ${escapeHtml(spec)}
          </button>
        `;
      })
      .join("");

    filterBar.querySelectorAll(".js-dev-filter").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSpecialty = btn.getAttribute("data-dev-filter") || "All";
        selectedLayerId = "";
        renderAll();
      });
    });
  }

  function renderAvatarHtml(dev) {
    const isCopper = dev.tone === "copper";
    if (dev.avatar) {
      return `
        <img
          src="${escapeHtml(dev.avatar)}"
          alt="${escapeHtml(dev.name)}"
          class="size-14 shrink-0 rounded-md border border-border object-cover bg-background"
          loading="lazy"
        />
      `;
    }
    return `
      <span class="inline-flex size-14 shrink-0 items-center justify-center rounded-md border font-mono text-sm font-semibold ${
        isCopper
          ? "border-copper/30 bg-copper-soft text-copper"
          : "border-lab/25 bg-lab-soft text-lab"
      }">
        ${escapeHtml(getInitials(dev.name))}
      </span>
    `;
  }

  function renderDevelopersGrid() {
    if (!rosterGrid) return;

    const selectedLayer = selectedLayerId
      ? architectureLayers.find((l) => l.id === selectedLayerId)
      : null;
    const highlightedIds = new Set(selectedLayer ? selectedLayer.developerIds || [] : []);

    const filtered =
      activeSpecialty === "All"
        ? developers
        : developers.filter((dev) => dev.specialty === activeSpecialty);

    if (filtered.length === 0) {
      rosterGrid.innerHTML = `
        <div class="col-span-full flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <p class="font-heading text-base font-semibold text-foreground">No developers match this specialty filter</p>
          <button type="button" id="dev-filter-reset" class="inline-flex h-8 cursor-pointer items-center rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground hover:border-lab/40 hover:text-lab">
            Show all developers
          </button>
        </div>
      `;
      const resetBtn = document.getElementById("dev-filter-reset");
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          activeSpecialty = "All";
          renderAll();
        });
      }
      return;
    }

    rosterGrid.innerHTML = filtered
      .map((dev) => {
        const isHighlighted = highlightedIds.has(dev.id);
        const isDimmed = Boolean(selectedLayer && !isHighlighted);
        const isCopper = dev.tone === "copper";

        const contributionsHtml = (dev.contributions || [])
          .map(
            (item) => `
              <li class="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                <span aria-hidden="true" class="mt-1.5 size-1.5 shrink-0 rounded-full ${
                  isCopper ? "bg-copper" : "bg-lab"
                }"></span>
                <span>${escapeHtml(item)}</span>
              </li>
            `
          )
          .join("");

        const modulesHtml = (dev.ownedModules || [])
          .map(
            (mod) => `
              <code class="rounded-xs border border-border bg-background px-1.5 py-0.5 font-mono text-[0.6875rem] text-foreground">
                ${escapeHtml(mod)}
              </code>
            `
          )
          .join("");

        const stackHtml = (dev.stack || [])
          .map(
            (tech) => `
              <span class="rounded-xs border border-border/80 bg-card px-2 py-0.5 font-mono text-[0.6875rem] text-muted-foreground">
                ${escapeHtml(tech)}
              </span>
            `
          )
          .join("");

        return `
          <article
            data-dev-id="${escapeHtml(dev.id)}"
            class="flex flex-col justify-between gap-5 rounded-xl border bg-card p-6 transition-all duration-200 ${
              isHighlighted
                ? "border-lab ring-1 ring-lab shadow-sm"
                : "border-border shadow-2xs"
            } ${isDimmed ? "opacity-75" : ""}"
          >
            <div class="flex flex-col gap-5">
              <div class="flex items-center justify-between gap-3 border-b border-border pb-3">
                <span class="font-mono text-xs font-medium tabular-nums ${
                  isCopper ? "text-copper" : "text-lab"
                }">${escapeHtml(dev.code)}</span>
                <span class="rounded-xs border px-2 py-0.5 font-mono text-[0.6875rem] ${
                  isCopper
                    ? "border-copper/30 bg-copper-soft text-copper"
                    : "border-lab/25 bg-lab-soft text-lab"
                }">${escapeHtml(dev.specialty)}</span>
              </div>

              <div class="flex items-start gap-4">
                ${renderAvatarHtml(dev)}
                <div class="min-w-0 flex-1">
                  <h3 class="font-heading text-lg leading-snug font-bold text-foreground">
                    ${escapeHtml(dev.name)}
                  </h3>
                  <p class="mt-0.5 text-xs font-medium text-lab">
                    ${escapeHtml(dev.role)}
                  </p>
                  <p class="mt-1 font-mono text-[0.6875rem] text-muted-foreground">
                    ${escapeHtml(dev.department)}${dev.batch ? ` · ${escapeHtml(dev.batch)}` : ""}
                  </p>
                </div>
              </div>

              <p class="text-sm leading-relaxed text-pretty text-muted-foreground">
                ${escapeHtml(dev.bio)}
              </p>

              ${
                contributionsHtml
                  ? `
                <div class="flex flex-col gap-2 border-t border-border/80 pt-4">
                  <span class="font-mono text-[0.6875rem] tracking-wider uppercase text-foreground">Key Contributions</span>
                  <ul class="flex flex-col gap-1.5">
                    ${contributionsHtml}
                  </ul>
                </div>
              `
                  : ""
              }

              ${
                modulesHtml
                  ? `
                <div class="flex flex-col gap-2">
                  <span class="font-mono text-[0.6875rem] tracking-wider uppercase text-muted-foreground">Primary Modules</span>
                  <div class="flex flex-wrap gap-1.5">
                    ${modulesHtml}
                  </div>
                </div>
              `
                  : ""
              }
            </div>

            <div class="flex flex-col gap-4 border-t border-border pt-4">
              ${
                stackHtml
                  ? `<div class="flex flex-wrap gap-1.5">${stackHtml}</div>`
                  : ""
              }

              <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div class="flex flex-wrap items-center gap-2">
                  ${
                    dev.githubUrl
                      ? `
                    <a
                      href="${escapeHtml(dev.githubUrl)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:border-lab/40 hover:text-lab focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      ${ICONS.github("size-3.5 shrink-0")}
                      <span>${escapeHtml(dev.handle || "GitHub")}</span>
                    </a>
                  `
                      : ""
                  }
                  ${
                    dev.linkedinUrl
                      ? `
                    <a
                      href="${escapeHtml(dev.linkedinUrl)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:border-lab/40 hover:text-lab"
                    >
                      <span>LinkedIn</span>
                      ${ICONS.externalLink("size-3 shrink-0")}
                    </a>
                  `
                      : ""
                  }
                  ${
                    dev.portfolioUrl
                      ? `
                    <a
                      href="${escapeHtml(dev.portfolioUrl)}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:border-lab/40 hover:text-lab"
                    >
                      <span>Portfolio</span>
                      ${ICONS.externalLink("size-3 shrink-0")}
                    </a>
                  `
                      : ""
                  }
                </div>

                ${
                  dev.email
                    ? `
                  <div class="flex items-center gap-1.5">
                    <a
                      href="mailto:${escapeHtml(dev.email)}"
                      aria-label="Email ${escapeHtml(dev.name)}"
                      class="inline-flex size-8 items-center justify-center rounded-md border border-border bg-background text-muted-foreground transition-colors hover:border-lab/40 hover:text-lab focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      ${ICONS.mail("size-3.5 shrink-0")}
                    </a>
                    <button
                      type="button"
                      data-copy-email="${escapeHtml(dev.email)}"
                      class="js-copy-dev-email inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 font-mono text-[0.6875rem] font-medium text-foreground transition-colors hover:border-lab/40 hover:text-lab focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      ${ICONS.copy("size-3 shrink-0")}
                      <span>Copy Email</span>
                    </button>
                  </div>
                `
                    : ""
                }
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    rosterGrid.querySelectorAll(".js-copy-dev-email").forEach((btn) => {
      btn.addEventListener("click", () => {
        const email = btn.getAttribute("data-copy-email") || "";
        if (!email) return;

        const finishCopy = () => {
          const prevTimer = copyTimers.get(btn);
          if (prevTimer) window.clearTimeout(prevTimer);
          btn.innerHTML = `${ICONS.check("size-3 shrink-0 text-lab")}<span class="text-lab">Copied</span>`;
          const timer = window.setTimeout(() => {
            btn.innerHTML = `${ICONS.copy("size-3 shrink-0")}<span>Copy Email</span>`;
          }, 1800);
          copyTimers.set(btn, timer);
        };

        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard.writeText(email).then(finishCopy).catch(finishCopy);
        } else {
          finishCopy();
        }
      });
    });
  }

  function renderArchitectureGrid() {
    if (!architectureGrid) return;

    architectureGrid.innerHTML = architectureLayers
      .map((layer) => {
        const owners = (layer.developerIds || [])
          .map((id) => getDeveloperById(id))
          .filter(Boolean);

        return `
          <div class="flex flex-col justify-between gap-4 rounded-xl border border-border bg-background/70 p-5 shadow-2xs">
            <div class="flex flex-col gap-3">
              <div class="flex items-center justify-between gap-2 border-b border-border/80 pb-2.5">
                <span class="font-mono text-xs font-medium text-copper">${escapeHtml(layer.code)}</span>
                <a
                  href="${escapeHtml(layer.href)}"
                  class="inline-flex items-center gap-1 font-mono text-[0.6875rem] font-medium text-lab hover:underline"
                >
                  <span>${escapeHtml(layer.pageLabel)}</span>
                  ${ICONS.arrowUpRight("size-3 shrink-0")}
                </a>
              </div>
              <h3 class="font-heading text-base font-semibold text-foreground">${escapeHtml(layer.title)}</h3>
              <p class="text-[0.8125rem] leading-relaxed text-muted-foreground">${escapeHtml(layer.summary)}</p>
            </div>

            <div class="flex flex-col gap-3 border-t border-border/80 pt-3">
              <div class="flex flex-wrap gap-1.5">
                ${(layer.stack || [])
                  .map(
                    (s) =>
                      `<span class="rounded-xs border border-border bg-card px-2 py-0.5 font-mono text-[0.6875rem] text-muted-foreground">${escapeHtml(s)}</span>`
                  )
                  .join("")}
              </div>
              <div class="flex flex-wrap items-center gap-1.5 font-mono text-[0.6875rem] text-foreground">
                <span class="text-muted-foreground">Built by:</span>
                <span>${escapeHtml(owners.map((d) => d.name).join(", ") || "IEDC Web Team")}</span>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderAll() {
    renderSpecimenMatrix();
    renderFilterBar();
    renderDevelopersGrid();
  }

  if (layerResetBtn) {
    layerResetBtn.addEventListener("click", () => {
      selectedLayerId = "";
      renderAll();
    });
  }

  renderAll();
  renderArchitectureGrid();
})();

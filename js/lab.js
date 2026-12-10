(function () {
  const {
    SUBMISSION_STEPS,
    siteConfig,
    escapeHtml,
    ICONS,
    renderHeader,
    renderFooter,
    renderBenchGrid,
    renderLabCapabilities,
    renderLabPipeline,
    initBenchBookingForm,
    initBuildSubmissionForm,
  } = window.IEDC;

  renderHeader("lab");
  renderFooter();
  renderBenchGrid("lab-grid-backdrop");

  const elLoc = document.getElementById("lab-location");
  if (elLoc) elLoc.textContent = siteConfig.location;

  const baysCountEl = document.getElementById("lab-bays-count");
  if (baysCountEl && Array.isArray(siteConfig.labCapabilities)) {
    baysCountEl.textContent = String(siteConfig.labCapabilities.length).padStart(
      2,
      "0"
    );
  }
  const instrumentCountEl = document.getElementById("lab-instrument-count");
  if (instrumentCountEl && Array.isArray(siteConfig.labCapabilities)) {
    const totalTools = siteConfig.labCapabilities.reduce(
      (sum, cap) => sum + ((cap.equipment && cap.equipment.length) || 0),
      0
    );
    instrumentCountEl.textContent = String(totalTools).padStart(2, "0");
  }

  // Hero Quick-Select Makerspace Bays Console
  const bayRosterEl = document.getElementById("lab-bay-roster");
  function selectBenchGroupAndScroll(groupTitle) {
    initBenchBookingForm("lab-booking-form-mount", {
      initialGroup: groupTitle,
      onSuccess: renderBookingAuthBanner,
    });
    const bookSection = document.getElementById("book");
    if (bookSection) {
      const reduced =
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      bookSection.scrollIntoView({
        behavior: reduced ? "auto" : "smooth",
        block: "start",
      });
    }
    const mountEl = document.getElementById("lab-booking-form-mount");
    if (mountEl && window.IEDCMotion) {
      window.IEDCMotion.animateSwap(mountEl, { y: 8, duration: 0.3 });
    }
  }

  if (bayRosterEl && Array.isArray(siteConfig.labCapabilities)) {
    const bayIcons = [
      ICONS.circuitBoard("size-4"),
      ICONS.activity("size-4"),
      ICONS.box("size-4"),
      ICONS.cpu("size-4"),
    ];
    bayRosterEl.innerHTML = siteConfig.labCapabilities
      .map((cap, idx) => {
        const previewTools = (cap.equipment || []).slice(0, 2).join(" · ");
        return `
          <button
            type="button"
            data-bay-group="${escapeHtml(cap.title)}"
            class="group flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-3.5 text-left transition-colors hover:bg-background/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          >
            <div class="flex min-w-0 items-center gap-3">
              <span aria-hidden="true" class="inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-border bg-background text-lab transition-colors group-hover:border-lab/40 group-hover:bg-lab group-hover:text-white">
                ${bayIcons[idx % bayIcons.length]}
              </span>
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <span class="font-mono text-[0.6875rem] tabular-nums text-muted-foreground">0${idx + 1}</span>
                  <span class="truncate font-heading text-sm font-semibold text-foreground transition-colors group-hover:text-lab">${escapeHtml(cap.title)}</span>
                </div>
                <p class="mt-0.5 truncate font-mono text-[0.6875rem] text-muted-foreground">${escapeHtml(previewTools)}</p>
              </div>
            </div>
            <div class="flex shrink-0 items-center gap-2">
              <span class="hidden rounded-xs border border-border bg-background px-2 py-0.5 font-mono text-[0.6875rem] tabular-nums text-muted-foreground sm:inline-flex">
                ${(cap.equipment || []).length} tools
              </span>
              <span class="text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-lab">
                ${ICONS.arrowRight("size-4")}
              </span>
            </div>
          </button>
        `;
      })
      .join("");

    bayRosterEl.querySelectorAll("[data-bay-group]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const group = btn.getAttribute("data-bay-group");
        if (group) selectBenchGroupAndScroll(group);
      });
    });
  }

  renderLabCapabilities("lab-capabilities-grid");

  // Make capability cards smoothly pre-select the bench station without page reload
  const capsGridEl = document.getElementById("lab-capabilities-grid");
  if (capsGridEl) {
    capsGridEl.querySelectorAll('a[href*="lab.html?tool="]').forEach((link) => {
      link.addEventListener("click", (e) => {
        try {
          const url = new URL(link.getAttribute("href"), window.location.href);
          const toolGroup = url.searchParams.get("tool");
          if (toolGroup) {
            e.preventDefault();
            selectBenchGroupAndScroll(toolGroup);
          }
        } catch {
          // Allow default link navigation as fallback
        }
      });
    });
  }

  renderLabPipeline(
    "lab-pipeline-steps",
    "How student prototypes move from KiCad schematics to verified portfolio builds."
  );

  // Booking Panel (#book)
  const params = new URLSearchParams(window.location.search);
  const requestedTool = params.get("tool") || undefined;
  const bookingStatusEl = document.getElementById("booking-auth-status");

  function renderBookingAuthBanner() {
    if (!bookingStatusEl) return;
    const auth = window.IEDCAuth;
    const isCloud = auth && auth.isCloudEnabled ? auth.isCloudEnabled() : false;
    const user = auth ? auth.getUser() : null;
    const bookings = auth ? auth.getBookings() : [];

    if (user) {
      const idStatus = user.idVerificationStatus || "Not Submitted";
      bookingStatusEl.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p class="font-medium text-foreground">Booking as ${escapeHtml(user.name)} (${escapeHtml(user.department)}) · <span class="font-mono text-xs text-lab">${escapeHtml(idStatus)}</span></p>
            <p class="mt-0.5 text-muted-foreground">${bookings.length} active reservation${bookings.length === 1 ? "" : "s"} ${isCloud ? "synced in Cloud Firestore" : "in your workbench"}.</p>
          </div>
          <a href="profile.html?tab=bookings" class="inline-flex h-7 items-center gap-1 rounded-sm border border-border bg-card px-2.5 text-xs font-medium hover:bg-muted">
            <span>Manage Bookings</span>
            ${ICONS.externalLink("size-3")}
          </a>
        </div>
      `;
    } else {
      bookingStatusEl.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <p class="text-muted-foreground">${isCloud ? "Sign in or create a lab account to save bench reservations to Cloud Firestore." : "Sign in or create an account to keep bench reservations synced across your workbench."}</p>
          <a href="login.html" class="inline-flex h-7 items-center rounded-sm border border-border bg-card px-2.5 text-xs font-medium hover:bg-muted">Sign In</a>
        </div>
      `;
    }
  }

  renderBookingAuthBanner();
  initBenchBookingForm("lab-booking-form-mount", {
    initialGroup: requestedTool,
    onSuccess: renderBookingAuthBanner,
  });

  if (window.IEDCAuth) {
    window.IEDCAuth.subscribe(() => {
      renderHeader("lab");
      renderBookingAuthBanner();
    });
  }

  // Coordinator Email & Copy Action
  const emailLink = document.getElementById("coordinator-email");
  if (emailLink) {
    emailLink.textContent = siteConfig.coordinatorEmail;
    emailLink.href = `mailto:${siteConfig.coordinatorEmail}`;
  }

  const copyCoordBtn = document.getElementById("copy-coordinator-email");
  if (copyCoordBtn) {
    copyCoordBtn.innerHTML = `${ICONS.copy("size-3")}<span>Copy Email</span>`;
    copyCoordBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(siteConfig.coordinatorEmail);
        copyCoordBtn.innerHTML = `${ICONS.check("size-3 text-lab")}<span>Copied</span>`;
        setTimeout(() => {
          copyCoordBtn.innerHTML = `${ICONS.copy("size-3")}<span>Copy Email</span>`;
        }, 1400);
      } catch {
        // Ignore clipboard errors
      }
    });
  }

  // Compact Step Checklist inside Left Sticky Column (#submit)
  const stepsRoot = document.getElementById("submission-steps");
  if (stepsRoot) {
    stepsRoot.innerHTML = SUBMISSION_STEPS.map(
      (step, index) => `
      <div class="flex items-start gap-3 rounded-lg border border-border bg-card p-3.5 shadow-2xs">
        <span class="inline-flex size-6 shrink-0 items-center justify-center rounded-sm bg-lab-soft font-mono text-[0.6875rem] font-semibold tabular-nums text-lab">0${index + 1}</span>
        <div class="min-w-0">
          <h3 class="font-heading text-sm font-semibold text-foreground">${escapeHtml(step.title)}</h3>
          <p class="mt-0.5 text-xs leading-relaxed text-muted-foreground">${escapeHtml(step.detail)}</p>
        </div>
      </div>
    `
    ).join("");
  }

  // Submission Toolkit Tabs (Submit Live / Verify CLI / Template)
  const toolkitRoot = document.getElementById("submission-toolkit");
  const VALIDATE_CMD = "npm run validate && npm run check:js";
  const PROJECT_TEMPLATE = `{
  slug: "your-build-slug",
  title: "Build Name — Short Hardware Subtitle",
  tagline: "One-line summary of the prototype and key platform.",
  domain: "Embedded",
  year: 2026,
  semester: "S6 ECE",
  status: "Prototype",
  primaryPlatform: "STM32F4 + Custom 2-Layer PCB",
  coverImage: "images/projects/your-build-slug.jpg",
  galleryImages: [
    { src: "images/projects/your-build-slug.jpg", caption: "Bench prototype view." }
  ],
  problemStatement: "…",
  architectureSummary: "…",
  lessonsLearned: "…",
  keySpecs: [{ label: "Supply Rail", value: "5V / 2A" }],
  bom: [{ partName: "STM32F411", partNumber: "STM32F411CEU6", category: "Compute", quantity: 1 }],
  team: [{ name: "Your Name", role: "Hardware & Firmware", department: "ECE", batchYear: 2026 }],
  links: { github: "https://github.com/iedc-college/your-build-slug" }
}`;

  if (toolkitRoot) {
    let activeToolkitTab = "live";
    let hasSwitchedToolkit = false;

    function renderToolkitTabs() {
      const tabDefs = [
        { id: "live", label: "Submit Live" },
        { id: "validate", label: "Verify CLI" },
        { id: "template", label: "data.js Template" },
      ];

      toolkitRoot.innerHTML = `
        <div class="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background/80 px-4 py-3 sm:px-5">
            <div class="inline-flex items-center gap-2 font-mono text-xs font-medium text-foreground">
              ${ICONS.terminal("size-3.5 text-lab")}
              <span>Submission Toolkit</span>
            </div>
            <div role="tablist" aria-label="Submission toolkit options" class="flex flex-wrap gap-1.5">
              ${tabDefs
                .map((t) => {
                  const sel = t.id === activeToolkitTab;
                  return `
                  <button
                    type="button"
                    role="tab"
                    aria-selected="${sel ? "true" : "false"}"
                    data-tk-tab="${t.id}"
                    class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-sm border px-3 font-mono text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      sel
                        ? "border-lab bg-lab text-white"
                        : "border-border bg-card text-muted-foreground hover:border-input hover:text-foreground"
                    }"
                  >${t.id === "live" ? ICONS.plusCircle("size-3.5") : ""}<span>${t.label}</span></button>
                `;
                })
                .join("")}
            </div>
          </div>

          <div id="tk-panel-live" class="${activeToolkitTab === "live" ? "p-5 sm:p-6" : "hidden"}">
            <div id="lab-live-submit-mount"></div>
          </div>

          <div id="tk-panel-validate" class="${activeToolkitTab === "validate" ? "p-5 sm:p-6" : "hidden"}">
            <div class="space-y-3">
              <p class="text-xs leading-relaxed text-muted-foreground">Run this command before opening a PR if you edited <code class="rounded bg-muted px-1 py-0.5 font-mono text-foreground">js/data.js</code> directly:</p>
              <div class="flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-3.5 py-3">
                <code class="overflow-x-auto font-mono text-xs text-foreground">${escapeHtml(VALIDATE_CMD)}</code>
                <button type="button" id="copy-cli-cmd" class="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border border-border bg-card px-2.5 text-xs font-medium hover:bg-muted">
                  ${ICONS.copy("size-3")}
                  <span>Copy</span>
                </button>
              </div>
            </div>
          </div>

          <div id="tk-panel-template" class="${activeToolkitTab === "template" ? "p-5 sm:p-6" : "hidden"}">
            <div class="flex flex-col gap-2.5">
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono text-[0.6875rem] text-muted-foreground">js/data.js → HARDWARE_PROJECTS</span>
                <button type="button" id="copy-template-btn" class="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-sm border border-border bg-card px-2.5 text-xs font-medium hover:bg-muted">
                  ${ICONS.copy("size-3")}
                  <span>Copy Template</span>
                </button>
              </div>
              <pre class="max-h-72 overflow-auto overscroll-contain rounded-lg border border-border bg-background p-3.5 font-mono text-[0.6875rem] leading-relaxed text-foreground"><code>${escapeHtml(PROJECT_TEMPLATE)}</code></pre>
            </div>
          </div>
        </div>
      `;

      initBuildSubmissionForm("lab-live-submit-mount");

      if (hasSwitchedToolkit && window.IEDCMotion) {
        const visiblePanel = toolkitRoot.querySelector(
          `#tk-panel-${activeToolkitTab}`
        );
        if (visiblePanel) {
          window.IEDCMotion.animateSwap(visiblePanel, { y: 8, duration: 0.28 });
        }
        window.IEDCMotion.bindTactile(toolkitRoot);
        window.IEDCMotion.refreshScroll();
      }
      hasSwitchedToolkit = true;

      toolkitRoot.querySelectorAll("[data-tk-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const nextTab = btn.getAttribute("data-tk-tab") || "live";
          if (nextTab !== activeToolkitTab) {
            activeToolkitTab = nextTab;
            renderToolkitTabs();
          }
        });
      });

      const cliBtn = document.getElementById("copy-cli-cmd");
      if (cliBtn) {
        cliBtn.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(VALIDATE_CMD);
            cliBtn.innerHTML = `${ICONS.check("size-3 text-lab")}<span>Copied</span>`;
            setTimeout(() => {
              cliBtn.innerHTML = `${ICONS.copy("size-3")}<span>Copy</span>`;
            }, 1400);
          } catch {
            // Ignore
          }
        });
      }

      const tplBtn = document.getElementById("copy-template-btn");
      if (tplBtn) {
        tplBtn.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(PROJECT_TEMPLATE);
            tplBtn.innerHTML = `${ICONS.check("size-3 text-lab")}<span>Copied</span>`;
            setTimeout(() => {
              tplBtn.innerHTML = `${ICONS.copy("size-3")}<span>Copy Template</span>`;
            }, 1400);
          } catch {
            // Ignore
          }
        });
      }
    }

    renderToolkitTabs();
  }
})();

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

  renderLabCapabilities("lab-capabilities-grid");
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
      const isFaculty = user.accountType === "faculty";
      const badgeLabel = isFaculty
        ? user.emailVerified
          ? "Faculty · Official Email Verified"
          : "Faculty · Email Verification Pending"
        : user.idVerificationStatus || "Not Submitted";
      bookingStatusEl.innerHTML = `
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p class="font-medium text-foreground">Booking as ${escapeHtml(user.name)} (${escapeHtml(user.department)}) · <span class="font-mono text-xs text-lab">${escapeHtml(badgeLabel)}</span></p>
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

  // Coordinator Email & Submission Steps
  const emailLink = document.getElementById("coordinator-email");
  if (emailLink) {
    emailLink.textContent = siteConfig.coordinatorEmail;
    emailLink.href = `mailto:${siteConfig.coordinatorEmail}`;
  }

  const stepsRoot = document.getElementById("submission-steps");
  if (stepsRoot) {
    stepsRoot.innerHTML = SUBMISSION_STEPS.map(
      (step, index) => `
      <div class="flex flex-row items-start gap-4 rounded-xl border border-border bg-card p-6 shadow-2xs">
        <span class="inline-flex size-7 shrink-0 items-center justify-center rounded-md bg-primary font-mono text-xs font-medium tabular-nums text-primary-foreground">${index + 1}</span>
        <div class="flex flex-col gap-1">
          <h3 class="font-heading text-base font-semibold">${escapeHtml(step.title)}</h3>
          <p class="text-sm leading-relaxed text-muted-foreground">${escapeHtml(step.detail)}</p>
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

    function renderToolkitTabs() {
      const tabDefs = [
        { id: "live", label: "Submit Live" },
        { id: "validate", label: "Verify CLI" },
        { id: "template", label: "data.js Template" },
      ];

      toolkitRoot.innerHTML = `
        <div class="overflow-hidden rounded-lg border border-border bg-card shadow-2xs">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-4 py-2.5">
            <div class="inline-flex items-center gap-2 font-mono text-xs text-foreground">
              ${ICONS.terminal("size-3.5 text-lab")}
              <span>Submission Toolkit</span>
            </div>
            <div role="tablist" aria-label="Submission toolkit options" class="flex flex-wrap gap-1">
              ${tabDefs
                .map((t) => {
                  const sel = t.id === activeToolkitTab;
                  return `
                  <button
                    type="button"
                    role="tab"
                    aria-selected="${sel ? "true" : "false"}"
                    data-tk-tab="${t.id}"
                    class="inline-flex h-7 cursor-pointer items-center gap-1 rounded-sm border px-2.5 font-mono text-xs ${
                      sel
                        ? "border-lab bg-lab text-white"
                        : "border-border bg-card text-muted-foreground hover:text-foreground"
                    }"
                  >${t.id === "live" ? ICONS.plusCircle("size-3") : ""}<span>${t.label}</span></button>
                `;
                })
                .join("")}
            </div>
          </div>

          <div id="tk-panel-live" class="${activeToolkitTab === "live" ? "p-4 sm:p-5" : "hidden"}">
            <div id="lab-live-submit-mount"></div>
          </div>

          <div id="tk-panel-validate" class="${activeToolkitTab === "validate" ? "p-4" : "hidden"}">
            <div class="flex items-center justify-between gap-3 rounded-md border border-border bg-background px-3.5 py-2.5">
              <code class="overflow-x-auto font-mono text-xs text-foreground">${escapeHtml(VALIDATE_CMD)}</code>
              <button type="button" id="copy-cli-cmd" class="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-sm border border-border bg-card px-2.5 text-xs font-medium hover:bg-muted">
                ${ICONS.copy("size-3")}
                <span>Copy</span>
              </button>
            </div>
          </div>

          <div id="tk-panel-template" class="${activeToolkitTab === "template" ? "p-4" : "hidden"}">
            <div class="flex flex-col gap-2">
              <div class="flex items-center justify-between gap-2">
                <span class="font-mono text-[0.6875rem] text-muted-foreground">js/data.js → HARDWARE_PROJECTS</span>
                <button type="button" id="copy-template-btn" class="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-sm border border-border bg-card px-2.5 text-xs font-medium hover:bg-muted">
                  ${ICONS.copy("size-3")}
                  <span>Copy Template</span>
                </button>
              </div>
              <pre class="max-h-56 overflow-auto overscroll-contain rounded-md border border-border bg-background p-3 font-mono text-[0.6875rem] leading-relaxed text-foreground"><code>${escapeHtml(PROJECT_TEMPLATE)}</code></pre>
            </div>
          </div>
        </div>
      `;

      initBuildSubmissionForm("lab-live-submit-mount");

      toolkitRoot.querySelectorAll("[data-tk-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeToolkitTab = btn.getAttribute("data-tk-tab") || "live";
          renderToolkitTabs();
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

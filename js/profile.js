(function () {
  const {
    escapeHtml,
    ICONS,
    renderHeader,
    renderFooter,
    initBenchBookingForm,
    initBuildSubmissionForm,
  } = window.IEDC;
  const auth = window.IEDCAuth;

  renderHeader(null);
  renderFooter();

  const root = document.getElementById("profile-root");
  if (!root || !auth) return;

  const VALID_TABS = [
    "overview",
    "saved",
    "submissions",
    "bookings",
    "settings",
  ];
  const params = new URLSearchParams(window.location.search);
  const reqTab = params.get("tab");
  let activeTab = VALID_TABS.includes(reqTab) ? reqTab : "overview";
  let settingsMsg = "";
  let showIdPreview = false;
  let idFormError = "";
  let idFormSuccess = "";
  let idSubmitting = false;
  let pendingIdUpload = {
    dataUrl: "",
    fileName: "",
    byteSize: 0,
  };

  function getIdStatusMeta(status) {
    if (status === "Verified") {
      return {
        label: "ID Verified",
        cls: "bg-lab-soft text-lab",
        note: "Your campus enrollment has been verified by lab coordinators.",
      };
    }
    if (status === "Pending Review") {
      return {
        label: "ID Pending Review",
        cls: "bg-copper-soft text-copper",
        note: "Your uploaded college ID card is queued for coordinator review.",
      };
    }
    if (status === "Rejected") {
      return {
        label: "ID Resubmission Needed",
        cls: "border border-destructive/40 bg-destructive/5 text-destructive",
        note: "Your previous ID upload could not be verified. Upload a clearer photo below.",
      };
    }
    return {
      label: "ID Not Submitted",
      cls: "border border-border bg-secondary text-muted-foreground",
      note: "Upload your college ID card to complete student verification.",
    };
  }

  function getInitials(name) {
    return String(name || "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => (p[0] || "").toUpperCase())
      .join("");
  }

  function renderSignedOut() {
    const savedSlugs = auth.getSavedSlugs();
    const demoAccounts = auth.getDemoAccounts();
    const isCloud = auth.isCloudEnabled ? auth.isCloudEnabled() : false;

    root.innerHTML = `
      <div class="rounded-2xl border border-border/90 bg-card p-6 sm:p-10">
        <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-lab">IEDC Hardware Lab · Workbench Portal</p>
        <h1 class="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Sign in to access your Lab Profile</h1>
        <p class="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Manage bookmarked reference prototypes, reserve oscilloscopes or reflow benches, and publish new student build dossiers directly to the archive.
        </p>

        ${
          savedSlugs.length > 0
            ? `
          <div role="status" class="mt-6 flex items-start gap-2.5 rounded-lg border border-lab/30 bg-lab-soft/40 p-3.5 text-xs">
            ${ICONS.bookmark("mt-0.5 size-4 shrink-0 text-lab", true)}
            <div>
              <p class="font-semibold text-foreground">${savedSlugs.length} guest bookmark${savedSlugs.length === 1 ? "" : "s"} queued</p>
              <p class="mt-0.5 text-muted-foreground">Create an account or sign in to preserve your bookmarked prototypes inside your member workbench.</p>
            </div>
          </div>
        `
            : ""
        }

        <div class="mt-7 flex flex-wrap items-center gap-3">
          <a href="login.html" class="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-lab">
            ${ICONS.logIn("size-4")}
            <span>Sign In</span>
          </a>
          <a href="signup.html" class="inline-flex h-11 items-center gap-2 rounded-md border border-border bg-background px-5 text-sm font-medium hover:bg-muted">
            <span>Create Lab Account</span>
          </a>
        </div>

        ${
          !isCloud
            ? `
        <div class="mt-8 border-t border-border/80 pt-7">
          <p class="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-lab">
            ${ICONS.shieldCheck("size-4")}
            <span>Quick Demo Builder Logins</span>
          </p>
          <div class="mt-3 grid gap-3 sm:grid-cols-2">
            ${demoAccounts
              .map(
                (demo) => `
              <button type="button" data-demo-email="${escapeHtml(demo.email)}" class="group flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3 text-left transition-colors hover:border-lab/50 hover:bg-lab-soft/25">
                <div>
                  <p class="font-heading text-sm font-semibold text-foreground">${escapeHtml(demo.name)}</p>
                  <p class="font-mono text-[11px] text-muted-foreground">${escapeHtml(demo.department)} ’${escapeHtml(String(demo.batchYear).slice(-2))} · ${escapeHtml(demo.clearanceLevel)}</p>
                </div>
                <span class="inline-flex items-center gap-1 font-mono text-xs font-medium text-lab">
                  <span>Enter</span>
                  ${ICONS.arrowRight("size-3.5")}
                </span>
              </button>
            `
              )
              .join("")}
          </div>
        </div>
        `
            : `
        <div class="mt-8 border-t border-border/80 pt-6 text-xs text-muted-foreground">
          Synced with <strong class="font-medium text-foreground">Firebase Auth &amp; Cloud Firestore</strong>. Sign in above to restore your saved builds and bench bookings.
        </div>
        `
        }
      </div>
    `;

    root.querySelectorAll("[data-demo-email]").forEach((btn) => {
      btn.addEventListener("click", () => {
        auth.signInDemo(btn.getAttribute("data-demo-email") || "");
        renderHeader(null);
        render();
      });
    });
  }

  function renderSignedIn(user) {
    const allProjects = auth.getAllProjects();
    const savedSlugs = auth.getSavedSlugs();
    const savedProjects = allProjects.filter((p) => savedSlugs.includes(p.slug));
    const submittedBuilds = auth.getSubmittedBuilds();
    const bookings = auth.getBookings();

    const tabDefs = [
      { id: "overview", label: "Overview" },
      { id: "saved", label: `Saved Builds (${savedProjects.length})` },
      { id: "submissions", label: `My Submissions (${submittedBuilds.length})` },
      { id: "bookings", label: `Bench Bookings (${bookings.length})` },
      { id: "settings", label: "Profile Settings" },
    ];

    let panelHtml = "";

    if (activeTab === "overview") {
      const idStatus = user.idVerificationStatus || "Not Submitted";
      const idMeta = getIdStatusMeta(idStatus);
      const canSubmitId =
        idStatus === "Not Submitted" || idStatus === "Rejected";

      panelHtml = `
        <div class="grid gap-6 lg:grid-cols-12">
          <section class="id-profile-panel rounded-2xl border border-border/90 bg-card p-6">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <h2 class="flex items-center gap-2 font-heading text-base font-semibold">
                    ${ICONS.shieldCheck("size-4 text-lab")}
                    <span>College ID Verification</span>
                  </h2>
                  <span class="rounded px-2 py-0.5 font-mono text-[11px] font-medium ${idMeta.cls}">${escapeHtml(idMeta.label)}</span>
                </div>
                <p class="mt-1 text-xs text-muted-foreground">${escapeHtml(idMeta.note)}</p>
                ${
                  user.collegeIdNumber
                    ? `<p class="mt-1.5 font-mono text-xs text-foreground">ID / Roll No: <strong>${escapeHtml(user.collegeIdNumber)}</strong></p>`
                    : ""
                }
              </div>
              ${
                user.idCardImage
                  ? `<button type="button" id="toggle-id-preview-btn" class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium hover:bg-muted">${showIdPreview ? ICONS.eyeOff("size-3.5") : ICONS.eye("size-3.5")}<span>${showIdPreview ? "Hide ID Card" : "View Uploaded ID"}</span></button>`
                  : ""
              }
            </div>

            ${
              idFormSuccess
                ? `<div role="status" class="mt-4 flex items-center gap-2 rounded-lg border border-lab/35 bg-lab-soft/45 p-3 text-xs font-medium text-foreground">${ICONS.checkCircle("size-4 text-lab")}<span>${escapeHtml(idFormSuccess)}</span></div>`
                : ""
            }
            ${
              idFormError
                ? `<div role="alert" class="mt-4 flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-xs font-medium text-destructive">${ICONS.alertCircle("size-4 shrink-0")}<span>${escapeHtml(idFormError)}</span></div>`
                : ""
            }

            ${
              user.idCardImage && showIdPreview
                ? `
              <div class="mt-4 overflow-hidden rounded-lg border border-border bg-muted p-3">
                <img src="${escapeHtml(user.idCardImage)}" alt="Submitted college ID card" class="id-card-preview-img rounded-sm border border-border bg-white" />
              </div>
            `
                : ""
            }

            ${
              canSubmitId
                ? `
              <form id="profile-id-form" class="id-resubmit-grid mt-4 border-t border-border/70 pt-3">
                <div class="space-y-1">
                  <label for="profile-id-number" class="block text-xs font-medium text-foreground">College ID / Roll Number</label>
                  <input id="profile-id-number" name="collegeIdNumber" type="text" required maxlength="40" value="${escapeHtml(user.collegeIdNumber || "")}" placeholder="e.g. CED23EC042" class="id-number-input h-10 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" />
                </div>
                <div class="space-y-1">
                  <label for="profile-id-file" class="block text-xs font-medium text-foreground">College ID Card Photo (JPG/PNG/WebP)</label>
                  <input id="profile-id-file" type="file" accept="image/jpeg,image/png,image/webp" class="h-10 w-full cursor-pointer rounded-lg border border-input bg-background px-2.5 py-2 text-xs text-muted-foreground" />
                </div>
                <div>
                  <button type="submit" ${idSubmitting ? "disabled" : ""} class="inline-flex h-10 w-full cursor-pointer items-center justify-center rounded-md bg-lab px-3.5 text-xs font-medium text-white hover:bg-lab/90">
                    ${idSubmitting ? "Uploading…" : "Submit for Review"}
                  </button>
                </div>
                ${
                  pendingIdUpload.dataUrl
                    ? `<p class="id-resubmit-note font-mono text-[11px] text-lab">Optimized ${escapeHtml(pendingIdUpload.fileName)} (${Math.max(1, Math.round(pendingIdUpload.byteSize / 1024))} KB) — click Submit for Review.</p>`
                    : ""
                }
              </form>
            `
                : ""
            }
          </section>

          <section class="rounded-2xl border border-border/90 bg-card p-6 lg:col-span-6">
            <div class="mb-4 flex items-center justify-between gap-3">
              <h2 class="flex items-center gap-2 font-heading text-base font-semibold">
                ${ICONS.bookmark("size-4 text-lab", true)}
                <span>Bookmarked Reference Builds</span>
              </h2>
              <button type="button" data-goto-tab="saved" class="cursor-pointer font-mono text-xs font-medium text-lab hover:underline">View all →</button>
            </div>
            ${
              savedProjects.length === 0
                ? `<p class="text-sm text-muted-foreground">No saved prototypes yet. Bookmark any build from the <a href="index.html#works" class="font-medium text-lab underline">Works Archive</a>.</p>`
                : `<ul class="space-y-2.5">
                  ${savedProjects
                    .slice(0, 4)
                    .map(
                      (p) => `
                    <li class="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-background px-3.5 py-2.5">
                      <div class="min-w-0">
                        <a href="project.html?slug=${encodeURIComponent(p.slug)}" class="block truncate font-heading text-sm font-semibold hover:text-lab">${escapeHtml(p.title)}</a>
                        <p class="font-mono text-[11px] text-muted-foreground">${escapeHtml(p.domain)} · ${escapeHtml(p.primaryPlatform)}</p>
                      </div>
                      <a href="project.html?slug=${encodeURIComponent(p.slug)}" aria-label="Open ${escapeHtml(p.title)}" class="inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:border-lab/50 hover:text-lab">${ICONS.externalLink("size-3.5")}</a>
                    </li>
                  `
                    )
                    .join("")}
                </ul>`
            }
          </section>

          <section class="rounded-2xl border border-border/90 bg-card p-6 lg:col-span-6">
            <div class="mb-4 flex items-center justify-between gap-3">
              <h2 class="flex items-center gap-2 font-heading text-base font-semibold">
                ${ICONS.calendarCheck("size-4 text-copper")}
                <span>Upcoming Bench Reservations</span>
              </h2>
              <button type="button" data-goto-tab="bookings" class="cursor-pointer font-mono text-xs font-medium text-lab hover:underline">Reserve slot →</button>
            </div>
            ${
              bookings.length === 0
                ? `<p class="text-sm text-muted-foreground">No bench equipment reserved. Schedule a 2-hour oscilloscope, reflow, or 3D printer window.</p>`
                : `<ul class="space-y-2.5">
                  ${bookings
                    .slice(0, 4)
                    .map(
                      (bk) => `
                    <li class="flex items-start justify-between gap-3 rounded-xl border border-border/80 bg-background px-3.5 py-2.5">
                      <div class="min-w-0">
                        <p class="truncate font-heading text-sm font-semibold">${escapeHtml(bk.toolName)}</p>
                        <p class="font-mono text-[11px] text-muted-foreground">${escapeHtml(bk.date)} · ${escapeHtml(bk.slot)}</p>
                        <p class="mt-0.5 truncate text-xs text-muted-foreground">${escapeHtml(bk.projectNote)}</p>
                      </div>
                      <span class="shrink-0 rounded bg-lab-soft px-2 py-0.5 font-mono text-[10px] font-medium text-lab">${escapeHtml(bk.status)}</span>
                    </li>
                  `
                    )
                    .join("")}
                </ul>`
            }
          </section>
        </div>
      `;
    } else if (activeTab === "saved") {
      panelHtml = `
        <section class="rounded-2xl border border-border/90 bg-card p-6">
          <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="font-heading text-lg font-semibold">Saved Reference Prototypes</h2>
              <p class="text-xs text-muted-foreground">Builds pinned for schematic, BOM, and architecture reference.</p>
            </div>
            <a href="index.html#works" class="inline-flex h-8 items-center rounded-md border border-border bg-card px-3 text-xs font-medium hover:bg-muted">Explore Works Archive</a>
          </div>
          ${
            savedProjects.length === 0
              ? `<p class="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">No saved builds yet. Use the Save button on any hardware card or case study.</p>`
              : `<div class="grid gap-4 md:grid-cols-2">
                ${savedProjects
                  .map(
                    (p) => `
                  <div class="flex flex-col justify-between gap-3 rounded-xl border border-border bg-background p-4">
                    <div>
                      <div class="flex items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground">
                        <span>${escapeHtml(p.domain)}</span>
                        <span>${escapeHtml(p.year)}</span>
                      </div>
                      <a href="project.html?slug=${encodeURIComponent(p.slug)}" class="mt-1 block font-heading text-base font-semibold hover:text-lab">${escapeHtml(p.title)}</a>
                      <p class="mt-1 line-clamp-2 text-xs text-muted-foreground">${escapeHtml(p.tagline)}</p>
                    </div>
                    <div class="flex items-center justify-between border-t border-border/70 pt-3">
                      <span class="font-mono text-[11px] text-muted-foreground">${escapeHtml(p.primaryPlatform)}</span>
                      <div class="flex items-center gap-2">
                        <button type="button" data-unsave-slug="${escapeHtml(p.slug)}" class="inline-flex h-7 cursor-pointer items-center rounded-sm border border-border px-2 text-xs text-muted-foreground hover:text-destructive">Remove</button>
                        <a href="project.html?slug=${encodeURIComponent(p.slug)}" class="inline-flex h-7 items-center rounded-sm bg-lab px-2.5 text-xs font-medium text-white hover:bg-lab/90">Inspect</a>
                      </div>
                    </div>
                  </div>
                `
                  )
                  .join("")}
              </div>`
          }
        </section>
      `;
    } else if (activeTab === "submissions") {
      panelHtml = `
        <div class="grid gap-6 lg:grid-cols-12 lg:items-start">
          <section class="rounded-2xl border border-border/90 bg-card p-6 lg:col-span-7">
            <h2 class="mb-4 font-heading text-lg font-semibold">Publish a New Prototype Dossier</h2>
            <div id="profile-submit-mount"></div>
          </section>
          <section class="rounded-2xl border border-border/90 bg-card p-6 lg:col-span-5">
            <h2 class="mb-4 font-heading text-lg font-semibold">Your Published Submissions (${submittedBuilds.length})</h2>
            ${
              submittedBuilds.length === 0
                ? `<p class="text-sm text-muted-foreground">No custom builds submitted from this browser yet. Use the form on the left to publish one live.</p>`
                : `<ul class="space-y-3">
                  ${submittedBuilds
                    .map(
                      (b) => `
                    <li class="rounded-xl border border-border bg-background p-3.5">
                      <div class="flex items-start justify-between gap-2">
                        <div class="min-w-0">
                          <a href="project.html?slug=${encodeURIComponent(b.slug)}" class="block truncate font-heading text-sm font-semibold hover:text-lab">${escapeHtml(b.title)}</a>
                          <p class="font-mono text-[11px] text-muted-foreground">${escapeHtml(b.domain)} · ${escapeHtml(b.primaryPlatform)}</p>
                        </div>
                        <button type="button" data-delete-build="${escapeHtml(b.slug)}" aria-label="Delete ${escapeHtml(b.title)}" class="inline-flex size-7 cursor-pointer items-center justify-center rounded-sm text-muted-foreground hover:bg-muted hover:text-destructive">${ICONS.trash2("size-3.5")}</button>
                      </div>
                    </li>
                  `
                    )
                    .join("")}
                </ul>`
            }
          </section>
        </div>
      `;
    } else if (activeTab === "bookings") {
      panelHtml = `
        <div class="grid gap-6 lg:grid-cols-12 lg:items-start">
          <section class="rounded-2xl border border-border/90 bg-card p-6 lg:col-span-6">
            <h2 class="mb-4 font-heading text-lg font-semibold">Reserve Bench Equipment</h2>
            <div id="profile-booking-mount"></div>
          </section>
          <section class="rounded-2xl border border-border/90 bg-card p-6 lg:col-span-6">
            <h2 class="mb-4 font-heading text-lg font-semibold">Active Bench Reservations (${bookings.length})</h2>
            ${
              bookings.length === 0
                ? `<p class="text-sm text-muted-foreground">No bench equipment reserved yet.</p>`
                : `<ul class="space-y-3">
                  ${bookings
                    .map(
                      (bk) => `
                    <li class="flex items-start justify-between gap-3 rounded-xl border border-border bg-background p-3.5">
                      <div class="min-w-0">
                        <p class="font-heading text-sm font-semibold">${escapeHtml(bk.toolName)}</p>
                        <p class="font-mono text-[11px] text-muted-foreground">${escapeHtml(bk.date)} · ${escapeHtml(bk.slot)} · ${escapeHtml(bk.equipmentGroup)}</p>
                        <p class="mt-1 text-xs text-muted-foreground">${escapeHtml(bk.projectNote)}</p>
                      </div>
                      <button type="button" data-cancel-booking="${escapeHtml(bk.id)}" class="inline-flex h-7 shrink-0 cursor-pointer items-center rounded-sm border border-border px-2 text-xs text-muted-foreground hover:text-destructive">Cancel</button>
                    </li>
                  `
                    )
                    .join("")}
                </ul>`
            }
          </section>
        </div>
      `;
    } else if (activeTab === "settings") {
      panelHtml = `
        <section class="max-w-2xl rounded-2xl border border-border/90 bg-card p-6 sm:p-8">
          <h2 class="mb-5 flex items-center gap-2 font-heading text-lg font-semibold">
            ${ICONS.settings("size-4 text-lab")}
            <span>Lab Builder Profile Settings</span>
          </h2>
          ${
            settingsMsg
              ? `<div role="status" class="mb-4 flex items-center gap-2 rounded-lg border border-lab/35 bg-lab-soft/45 p-3 text-xs font-medium text-foreground">${ICONS.checkCircle("size-4 text-lab")}<span>${escapeHtml(settingsMsg)}</span></div>`
              : ""
          }
          <form id="profile-settings-form" class="space-y-4">
            <div class="grid gap-4 sm:grid-cols-2">
              <div class="space-y-1.5">
                <label for="set-name" class="block text-sm font-medium">Full Name</label>
                <input id="set-name" name="name" required value="${escapeHtml(user.name)}" class="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" />
              </div>
              <div class="space-y-1.5">
                <label for="set-role" class="block text-sm font-medium">Lab Role</label>
                <input id="set-role" name="role" value="${escapeHtml(user.role)}" class="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" />
              </div>
            </div>
            <div class="grid gap-4 sm:grid-cols-2">
              <div class="space-y-1.5">
                <label for="set-dept" class="block text-sm font-medium">Department</label>
                <input id="set-dept" name="department" value="${escapeHtml(user.department)}" class="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" />
              </div>
              <div class="space-y-1.5">
                <label for="set-batch" class="block text-sm font-medium">Batch Year</label>
                <input id="set-batch" name="batchYear" type="number" value="${escapeHtml(user.batchYear)}" class="h-10 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" />
              </div>
            </div>
            <div class="space-y-1.5">
              <label for="set-github" class="block text-sm font-medium">GitHub Profile URL</label>
              <input id="set-github" name="githubUrl" type="url" value="${escapeHtml(user.githubUrl || "")}" placeholder="https://github.com/…" class="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" />
            </div>
            <div class="space-y-1.5">
              <label for="set-focus" class="block text-sm font-medium">Primary Hardware Focus</label>
              <input id="set-focus" name="focus" value="${escapeHtml(user.focus)}" class="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50" />
            </div>
            <button type="submit" class="inline-flex h-10 cursor-pointer items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-lab">
              Save Profile Changes
            </button>
          </form>
        </section>
      `;
    }

    root.innerHTML = `
      <section class="mb-8 rounded-2xl border border-border/90 bg-card p-6 sm:p-8">
        <div class="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div class="flex items-start gap-4">
            <div aria-hidden="true" class="flex size-14 shrink-0 items-center justify-center rounded-xl border border-lab/30 bg-lab-soft font-heading text-lg font-bold text-lab">
              ${escapeHtml(getInitials(user.name))}
            </div>
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <h1 class="font-heading text-2xl font-bold text-foreground sm:text-3xl">${escapeHtml(user.name)}</h1>
                <span class="rounded bg-lab-soft px-2 py-0.5 font-mono text-[11px] font-medium text-lab">${escapeHtml(user.clearanceLevel)}</span>
                <span class="rounded px-2 py-0.5 font-mono text-[11px] font-medium ${getIdStatusMeta(user.idVerificationStatus || "Not Submitted").cls}">${escapeHtml(getIdStatusMeta(user.idVerificationStatus || "Not Submitted").label)}</span>
              </div>
              <p class="mt-1 font-mono text-xs text-muted-foreground">${escapeHtml(user.role)} · ${escapeHtml(user.department)} ’${escapeHtml(String(user.batchYear).slice(-2))} · ${escapeHtml(user.email)}</p>
              <p class="mt-2 max-w-2xl text-sm text-muted-foreground">${escapeHtml(user.focus)}</p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2.5">
            <a href="lab.html#book" class="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium hover:bg-muted">
              ${ICONS.wrench("size-3.5")}
              <span>Lab Bench</span>
            </a>
            <button type="button" id="profile-signout" class="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-3 text-xs font-medium hover:bg-muted">
              ${ICONS.logOut("size-3.5")}
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <dl class="mt-6 grid grid-cols-3 gap-4 border-t border-border/70 pt-5 sm:max-w-lg">
          <div>
            <dt class="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Saved</dt>
            <dd class="mt-0.5 font-heading text-2xl font-bold tabular-nums">${savedProjects.length}</dd>
          </div>
          <div>
            <dt class="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Submissions</dt>
            <dd class="mt-0.5 font-heading text-2xl font-bold tabular-nums">${submittedBuilds.length}</dd>
          </div>
          <div>
            <dt class="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">Bookings</dt>
            <dd class="mt-0.5 font-heading text-2xl font-bold tabular-nums">${bookings.length}</dd>
          </div>
        </dl>
      </section>

      <div role="tablist" aria-label="Workbench sections" class="mb-6 flex flex-wrap gap-1.5 rounded-xl border border-border bg-secondary/70 p-1">
        ${tabDefs
          .map((t) => {
            const sel = t.id === activeTab;
            return `
            <button type="button" role="tab" aria-selected="${sel ? "true" : "false"}" data-profile-tab="${t.id}" class="inline-flex min-h-9 cursor-pointer items-center rounded-lg px-3.5 text-xs font-medium transition-colors ${sel ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground hover:text-foreground"}">
              ${escapeHtml(t.label)}
            </button>
          `;
          })
          .join("")}
      </div>

      <div id="profile-tab-panel">${panelHtml}</div>
    `;

    if (render._mounted && window.IEDCMotion) {
      const panelEl = document.getElementById("profile-tab-panel");
      if (panelEl) window.IEDCMotion.animateSwap(panelEl, { y: 8, duration: 0.28 });
      window.IEDCMotion.bindTactile(root);
      window.IEDCMotion.refreshScroll();
    }
    render._mounted = true;

    // Bind events
    const signOutBtn = document.getElementById("profile-signout");
    if (signOutBtn) {
      signOutBtn.addEventListener("click", async () => {
        await auth.signOut();
        renderHeader(null);
        render();
      });
    }

    root.querySelectorAll("[data-profile-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.getAttribute("data-profile-tab") || "overview";
        settingsMsg = "";
        try {
          window.history.replaceState(null, "", `profile.html?tab=${activeTab}`);
        } catch {
          // Ignore
        }
        render();
      });
    });

    root.querySelectorAll("[data-goto-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTab = btn.getAttribute("data-goto-tab") || "overview";
        render();
      });
    });

    root.querySelectorAll("[data-unsave-slug]").forEach((btn) => {
      btn.addEventListener("click", () => {
        auth.toggleSavedBuild(btn.getAttribute("data-unsave-slug") || "");
        renderHeader(null);
        render();
      });
    });

    root.querySelectorAll("[data-delete-build]").forEach((btn) => {
      btn.addEventListener("click", () => {
        auth.deleteSubmittedBuild(btn.getAttribute("data-delete-build") || "");
        render();
      });
    });

    root.querySelectorAll("[data-cancel-booking]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await auth.cancelBenchBooking(
          btn.getAttribute("data-cancel-booking") || ""
        );
        render();
      });
    });

    if (activeTab === "submissions") {
      initBuildSubmissionForm("profile-submit-mount", {
        onSuccess: () => render(),
      });
    }

    if (activeTab === "bookings") {
      initBenchBookingForm("profile-booking-mount", {
        onSuccess: () => render(),
      });
    }

    const toggleIdBtn = document.getElementById("toggle-id-preview-btn");
    if (toggleIdBtn) {
      toggleIdBtn.addEventListener("click", () => {
        showIdPreview = !showIdPreview;
        render();
      });
    }

    const profileIdFileEl = document.getElementById("profile-id-file");
    if (profileIdFileEl) {
      profileIdFileEl.addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        idFormError = "";
        idFormSuccess = "";
        const res = await auth.compressIdCardImage(file);
        if (!res.ok) {
          idFormError = res.error || "Invalid ID card image.";
          pendingIdUpload = { dataUrl: "", fileName: "", byteSize: 0 };
        } else {
          pendingIdUpload = {
            dataUrl: res.dataUrl,
            fileName: file.name || "college-id.jpg",
            byteSize: res.byteSize,
          };
        }
        render();
      });
    }

    const profileIdForm = document.getElementById("profile-id-form");
    if (profileIdForm) {
      profileIdForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (idSubmitting) return;
        const numInput = document.getElementById("profile-id-number");
        const idNum = String(numInput ? numInput.value : "").trim();
        idFormError = "";
        idFormSuccess = "";

        if (idNum.length < 2) {
          idFormError = "Enter your College ID / Roll Number.";
          render();
          return;
        }
        if (!pendingIdUpload.dataUrl) {
          idFormError = "Choose your College ID card photo before submitting.";
          render();
          return;
        }

        idSubmitting = true;
        render();
        const res = await auth.submitIdVerification({
          collegeIdNumber: idNum,
          idCardImage: pendingIdUpload.dataUrl,
        });
        idSubmitting = false;

        if (!res.ok) {
          idFormError = res.error || "Unable to submit College ID.";
        } else {
          pendingIdUpload = { dataUrl: "", fileName: "", byteSize: 0 };
          idFormSuccess = "College ID submitted for coordinator review.";
        }
        render();
      });
    }

    const settingsForm = document.getElementById("profile-settings-form");
    if (settingsForm) {
      settingsForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(settingsForm);
        const name = String(fd.get("name") || "").trim();
        if (!name) return;
        const res = await auth.updateProfile({
          name,
          role: String(fd.get("role") || "").trim() || "Student Builder",
          department: String(fd.get("department") || "").trim() || "ECE",
          batchYear: Number(fd.get("batchYear")) || 2026,
          githubUrl: String(fd.get("githubUrl") || "").trim() || undefined,
          focus: String(fd.get("focus") || "").trim(),
        });
        settingsMsg =
          res && res.ok === false
            ? res.error
            : "Lab member profile updated.";
        renderHeader(null);
        render();
      });
    }
  }

  function render() {
    if (auth.isReady && !auth.isReady()) {
      root.innerHTML = `
        <div class="rounded-2xl border border-border/90 bg-card p-8 text-sm text-muted-foreground">
          Connecting to your Firebase lab workbench…
        </div>
      `;
      return;
    }
    const user = auth.getUser();
    if (!user) {
      renderSignedOut();
    } else {
      renderSignedIn(user);
    }
  }

  auth.subscribe(() => {
    renderHeader(null);
    render();
  });

  render();
})();

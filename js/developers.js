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

  const DEV_IMAGES = {
    "shouri-chakraborty": "images/projects/stm32-cnc-pcb-mill.jpg",
    "subhradeep-roy-chowdhury": "images/projects/autonomous-warehouse-rover.jpg",
    "parthiba-mandal": "images/projects/artix7-fpga-dsp-analyzer.jpg",
  };

  const DEV_CODE_BY_ID = {
    "shouri-chakraborty": "DEV-01",
    "subhradeep-roy-chowdhury": "DEV-02",
    "parthiba-mandal": "DEV-03",
  };

  const developers = Array.isArray(siteConfig.webDevelopers)
    ? siteConfig.webDevelopers
    : [];
  const architectureLayers = Array.isArray(siteConfig.siteArchitecture)
    ? siteConfig.siteArchitecture
    : [];

  function getInitials(name) {
    return String(name || "")
      .replace(/^(Dr\.|Prof\.)\s+/i, "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => (part[0] || "").toUpperCase())
      .join("");
  }

  function getDeveloperByCode(code) {
    return developers.find((d) => d.code === code) || developers[0] || null;
  }

  // 1. Hero Interactive Constellation
  const CONST_DATA = {
    CORE: {
      badge: "NODE: IEDC CORE",
      title: "Connected Static Architecture",
      desc: "Hover or select any developer or system node in the constellation to trace connections, owned modules, and engineering responsibilities.",
      tags: ["index.html", "project.html", "lab.html", "profile.html"],
      actionLabel: "",
      actionType: "",
      actionTarget: "",
    },
    "DEV-01": {
      badge: "DEV-01 · SHOURI CHAKRABORTY",
      title: "Lead Frontend & Lab OS Architect",
      desc: "Architected the IEDC Lab OS makerspace console, GSAP + Motion choreography, multi-column studio footer, and hero specimen grid system.",
      tags: ["lab.html", "js/lab.js", "js/motion.js", "js/shared.js"],
      actionLabel: "Open Developer Dossier",
      actionType: "dev",
      actionTarget: "DEV-01",
    },
    "DEV-02": {
      badge: "DEV-02 · SUBHRADEEP ROY CHOWDHURY",
      title: "Firebase Auth, Security & Responsive Lead",
      desc: "Engineered Firebase Authentication, Firestore security rules, member workbench persistence, responsive polish, and the hero typing engine.",
      tags: ["firestore.rules", "js/auth.js", "js/profile.js", "js/home.js"],
      actionLabel: "Open Developer Dossier",
      actionType: "dev",
      actionTarget: "DEV-02",
    },
    "DEV-03": {
      badge: "DEV-03 · PARTHIBA MANDAL",
      title: "Core Design System & Portfolio Schema",
      desc: "Established the hardware portfolio data schema, BOM table inspector, case-study gallery views, and automated asset/slug validation pipeline.",
      tags: ["js/data.js", "project.html", "js/project.js", "validate-projects.mjs"],
      actionLabel: "Open Developer Dossier",
      actionType: "dev",
      actionTarget: "DEV-03",
    },
    "SYS-03": {
      badge: "SYS-03 / SYS-05",
      title: "Lab OS & Blueprint Motion",
      desc: "Interactive equipment bay console, real-time slot checks, multi-step submission portal, and GSAP ScrollTrigger choreography.",
      tags: ["lab.html", "js/lab.js", "js/motion.js"],
      actionLabel: "Jump to Lab OS Layer",
      actionType: "layer",
      actionTarget: "02",
    },
    "SYS-04": {
      badge: "SYS-04 · FIREBASE",
      title: "Member Workbench & Security",
      desc: "Firebase Authentication session lifecycle, per-user Firestore security rules, saved build bookmarks, and reservation history sync.",
      tags: ["profile.html", "firestore.rules", "js/auth.js"],
      actionLabel: "Inspect Security Layer",
      actionType: "layer",
      actionTarget: "03",
    },
    "SYS-02": {
      badge: "SYS-02 · VERCEL EDGE",
      title: "BOM Inspector & Static Edge",
      desc: "Structured hardware specs, copy-ready Markdown Bill of Materials tables, and instant static edge delivery.",
      tags: ["project.html", "js/data.js", "Vercel Edge"],
      actionLabel: "Inspect Schema Layer",
      actionType: "layer",
      actionTarget: "01",
    },
  };

  let activeConstId = "CORE";
  const constNodes = document.querySelectorAll("#hero-constellation .const-node");
  const constLines = document.querySelectorAll("#hero-constellation .const-line");
  const constResetBtn = document.getElementById("const-reset-btn");

  function showConstInfo(id, skipAnim) {
    activeConstId = id || "CORE";
    const d = CONST_DATA[activeConstId] || CONST_DATA.CORE;

    const badgeEl = document.getElementById("const-badge");
    const titleEl = document.getElementById("const-title");
    const descEl = document.getElementById("const-desc");
    const tagsEl = document.getElementById("const-tags");
    const actionWrap = document.getElementById("const-action-wrap");

    if (badgeEl) badgeEl.textContent = d.badge;
    if (titleEl) titleEl.textContent = d.title;
    if (descEl) descEl.textContent = d.desc;
    if (tagsEl) {
      tagsEl.innerHTML = d.tags
        .map(
          (t) =>
            `<span class="rounded-xs border border-border bg-background px-2 py-0.5 font-mono text-[0.6875rem] text-foreground">${escapeHtml(t)}</span>`
        )
        .join("");
    }
    if (actionWrap) {
      if (d.actionLabel) {
        actionWrap.innerHTML = `
          <button
            type="button"
            id="const-quick-action"
            class="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-sm border border-lab/35 bg-lab-soft/60 px-3 font-mono text-xs font-medium text-lab transition-colors hover:bg-lab hover:text-white"
          >
            <span>${escapeHtml(d.actionLabel)}</span>
            ${ICONS.arrowRight("size-3.5")}
          </button>
        `;
        const quickBtn = document.getElementById("const-quick-action");
        if (quickBtn) {
          quickBtn.addEventListener("click", () => {
            if (d.actionType === "dev") {
              openDossier(d.actionTarget);
            } else if (d.actionType === "layer") {
              selectArchLayer(Number(d.actionTarget));
              document.getElementById("anatomy")?.scrollIntoView({
                behavior: window.IEDCMotion?.isReducedMotion() ? "auto" : "smooth",
              });
            }
          });
        }
      } else {
        actionWrap.innerHTML = "";
      }
    }

    const useGsap = window.gsap && !window.IEDCMotion?.isReducedMotion();
    constLines.forEach((l) => {
      const owners = (l.getAttribute("data-owners") || "").split(",");
      const sys = l.getAttribute("data-sys");
      const isMatch =
        activeConstId === "CORE" ||
        owners.includes(activeConstId) ||
        sys === activeConstId;
      const targetOp = isMatch ? 1 : 0.16;
      const targetWidth = isMatch && activeConstId !== "CORE" ? 2.4 : 1.4;

      if (useGsap) {
        window.gsap.to(l, {
          opacity: targetOp,
          strokeWidth: targetWidth,
          duration: 0.24,
          ease: "power2.out",
          overwrite: "auto",
        });
      } else {
        l.style.opacity = String(targetOp);
        l.style.strokeWidth = String(targetWidth);
      }
    });

    constNodes.forEach((n) => {
      const nId = n.getAttribute("data-id");
      const dimmed = activeConstId !== "CORE" && nId !== activeConstId && nId !== "CORE";
      if (useGsap) {
        window.gsap.to(n, {
          opacity: dimmed ? 0.52 : 1,
          duration: 0.22,
          overwrite: "auto",
        });
      } else {
        n.style.opacity = dimmed ? "0.52" : "1";
      }
    });

    if (constResetBtn) {
      if (activeConstId === "CORE") constResetBtn.setAttribute("hidden", "");
      else constResetBtn.removeAttribute("hidden");
    }

    if (!skipAnim && window.IEDCMotion) {
      const readout = document.getElementById("const-readout");
      if (readout) window.IEDCMotion.animateSwap(readout, { y: 6, duration: 0.24 });
    }
  }

  constNodes.forEach((n) => {
    const id = n.getAttribute("data-id");
    n.addEventListener("mouseenter", () => showConstInfo(id));
    n.addEventListener("click", () => showConstInfo(id));
    n.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        showConstInfo(id);
      }
    });
  });
  if (constResetBtn) {
    constResetBtn.addEventListener("click", () => showConstInfo("CORE"));
  }
  showConstInfo("CORE", true);

  // 2. Editorial Developer Chapters (#dev-chapters-mount)
  const chaptersMount = document.getElementById("dev-chapters-mount");
  function renderDeveloperChapters() {
    if (!chaptersMount) return;
    chaptersMount.innerHTML = developers
      .map((dev, idx) => {
        const isCopper = dev.tone === "copper";
        const isReversed = idx % 2 === 1;
        const numCls =
          idx === 0
            ? "text-lab"
            : isCopper
              ? "text-copper"
              : "text-foreground";
        const badgeCls = isCopper
          ? "bg-copper-soft text-copper border-copper/30"
          : idx === 0
            ? "bg-lab-soft text-lab border-lab/30"
            : "bg-secondary text-foreground border-border";
        const roleCls = isCopper
          ? "text-copper"
          : idx === 0
            ? "text-lab"
            : "text-muted-foreground";
        const plateImg = DEV_IMAGES[dev.id] || "images/projects/stm32-cnc-pcb-mill.jpg";
        const initials = getInitials(dev.name);

        const mediaBlock = `
          <div class="lg:col-span-5 ${isReversed ? "lg:order-2" : ""} flex items-start gap-4 sm:gap-6">
            <span aria-hidden="true" class="chapter-num font-heading text-5xl leading-none font-bold tabular-nums select-none sm:text-6xl ${numCls}">0${idx + 1}</span>
            <div class="chapter-visual studio-surface-card group/card relative flex-1 overflow-hidden rounded-xl border border-border bg-background">
              <div class="relative aspect-16/10 overflow-hidden bg-muted">
                <img
                  src="${escapeHtml(plateImg)}"
                  alt="${escapeHtml(dev.name)} engineering work backdrop"
                  loading="lazy"
                  class="hover-zoom-media h-full w-full object-cover"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/15"></div>
                <div class="absolute inset-4 flex flex-col justify-between text-white">
                  <div class="flex items-center justify-between gap-2">
                    <span class="rounded-xs border border-white/25 bg-black/45 px-2 py-0.5 font-mono text-[0.6875rem] uppercase tracking-wider backdrop-blur-xs">${escapeHtml(dev.code)}</span>
                    <span class="rounded-xs border border-white/25 bg-black/45 px-2 py-0.5 font-mono text-[0.6875rem] backdrop-blur-xs">${escapeHtml(dev.specialty)}</span>
                  </div>
                  <div class="flex items-end justify-between gap-3">
                    <span class="inline-flex size-12 items-center justify-center rounded-lg border border-white/30 bg-primary/90 font-heading text-lg font-bold shadow-sm backdrop-blur-xs">${escapeHtml(initials)}</span>
                    <span class="font-mono text-xs text-white/85">${escapeHtml(dev.batch)}</span>
                  </div>
                </div>
              </div>
              <div class="flex items-center justify-between gap-2 border-t border-border bg-card px-4 py-2.5 font-mono text-[0.6875rem]">
                <span class="text-muted-foreground">CHAPTER 0${idx + 1} · ${escapeHtml(dev.specialty.toUpperCase())}</span>
                <span class="font-medium ${roleCls}">${escapeHtml(dev.handle)}</span>
              </div>
            </div>
          </div>
        `;

        const textBlock = `
          <div class="chapter-copy lg:col-span-7 ${isReversed ? "lg:order-1" : ""} flex flex-col gap-5">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span class="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.12em] ${roleCls}">${escapeHtml(dev.role)}</span>
                <h3 class="mt-1 font-heading text-2xl font-bold text-foreground sm:text-3xl">${escapeHtml(dev.name)}</h3>
              </div>
              <span class="inline-flex items-center gap-1 rounded-xs border px-2.5 py-1 font-mono text-[0.6875rem] font-medium transition-colors group-hover:bg-primary group-hover:text-white ${badgeCls}">
                <span>OPEN DOSSIER</span>
                <span>&nearr;</span>
              </span>
            </div>

            <p class="max-w-prose text-base leading-relaxed text-pretty text-muted-foreground">${escapeHtml(dev.bio)}</p>

            <ul class="space-y-1.5 border-l-2 border-border pl-4 text-xs leading-relaxed text-foreground">
              ${(dev.contributions || [])
                .map((item) => `<li>${escapeHtml(item)}</li>`)
                .join("")}
            </ul>

            <div class="chapter-tags flex flex-wrap gap-1.5 pt-1">
              ${(dev.ownedModules || [])
                .map(
                  (mod) =>
                    `<span class="rounded-xs border border-border bg-background px-2 py-0.5 font-mono text-[0.6875rem] text-foreground">${escapeHtml(mod)}</span>`
                )
                .join("")}
            </div>
          </div>
        `;

        return `
          <article
            data-dev="${escapeHtml(dev.code)}"
            tabindex="0"
            role="button"
            aria-label="Open developer dossier for ${escapeHtml(dev.name)}"
            class="dev-chapter group grid cursor-pointer grid-cols-1 items-center gap-8 py-12 first:pt-2 last:pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:grid-cols-12 lg:gap-12"
          >
            ${mediaBlock}
            ${textBlock}
          </article>
        `;
      })
      .join("");

    chaptersMount.querySelectorAll(".dev-chapter").forEach((card) => {
      const code = card.getAttribute("data-dev");
      card.addEventListener("click", () => openDossier(code));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openDossier(code);
        }
      });
    });
  }
  renderDeveloperChapters();

  // 3. Developer Dossier Modal (<dialog closedby="any"> + fallback)
  const dossierDialog = document.getElementById("dossier-modal");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const modalArchLink = document.getElementById("modal-arch-link");
  const modalCopyEmailBtn = document.getElementById("modal-copy-email");
  let activeModalDev = null;

  // Light-dismiss fallback for browsers without HTMLDialogElement closedBy
  if (dossierDialog && !("closedBy" in HTMLDialogElement.prototype)) {
    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dossierDialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    dossierDialog.addEventListener("pointerdown", (e) => {
      pressedOutside = isOutside(e);
    });
    dossierDialog.addEventListener("pointerup", (e) => {
      if (pressedOutside && isOutside(e)) {
        if (window.IEDCMotion?.closeDialog) window.IEDCMotion.closeDialog(dossierDialog);
        else dossierDialog.close();
      }
    });
  }

  function closeDossierModal() {
    if (!dossierDialog) return;
    if (window.IEDCMotion?.closeDialog) window.IEDCMotion.closeDialog(dossierDialog);
    else dossierDialog.close();
  }

  function openDossier(devCode) {
    const dev = getDeveloperByCode(devCode);
    if (!dev || !dossierDialog) return;
    activeModalDev = dev;

    document.getElementById("modal-id").textContent = `${dev.code} · DOSSIER`;
    const imgEl = document.getElementById("modal-img");
    if (imgEl) {
      imgEl.src = DEV_IMAGES[dev.id] || "images/projects/stm32-cnc-pcb-mill.jpg";
      imgEl.alt = `${dev.name} engineering showcase`;
    }
    document.getElementById("modal-monogram").textContent = getInitials(dev.name);
    document.getElementById("modal-specialty").textContent = dev.specialty;
    document.getElementById("modal-name").textContent = dev.name;
    document.getElementById("modal-role").textContent = dev.role;
    document.getElementById("modal-bio").textContent = dev.bio;
    document.getElementById("modal-github").textContent = dev.handle;
    document.getElementById("modal-github-link").href =
      dev.githubUrl || "https://github.com/shouri123/IEDC-COLLEGE-WEBSITE";
    document.getElementById("modal-email-display").textContent = dev.email || "";

    document.getElementById("modal-resp").innerHTML = (dev.contributions || [])
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join("");

    const layerPills = (dev.layerIds || [])
      .map((lid) => architectureLayers.find((l) => l.id === lid))
      .filter(Boolean);
    document.getElementById("modal-sys-map").innerHTML = layerPills
      .map(
        (layer) =>
          `<button type="button" data-modal-layer="${escapeHtml(layer.id)}" class="cursor-pointer rounded-xs border border-lab/30 bg-lab-soft px-2.5 py-1 font-mono text-[0.6875rem] font-medium text-lab transition-colors hover:bg-lab hover:text-white">${escapeHtml(layer.code)} · ${escapeHtml(layer.title)}</button>`
      )
      .join("");

    document.querySelectorAll("[data-modal-layer]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const lid = btn.getAttribute("data-modal-layer");
        const layerIdx = architectureLayers.findIndex((l) => l.id === lid);
        closeDossierModal();
        if (layerIdx >= 0) selectArchLayer(layerIdx);
        document.getElementById("anatomy")?.scrollIntoView({
          behavior: window.IEDCMotion?.isReducedMotion() ? "auto" : "smooth",
        });
      });
    });

    if (typeof dossierDialog.showModal === "function") {
      dossierDialog.showModal();
    }
    if (window.IEDCMotion) {
      window.IEDCMotion.animateDialogOpen(dossierDialog);
    }
  }

  if (closeModalBtn && dossierDialog) {
    closeModalBtn.addEventListener("click", closeDossierModal);
  }
  if (modalArchLink && dossierDialog) {
    modalArchLink.addEventListener("click", () => {
      if (activeModalDev && activeModalDev.layerIds && activeModalDev.layerIds[0]) {
        const lIdx = architectureLayers.findIndex(
          (l) => l.id === activeModalDev.layerIds[0]
        );
        if (lIdx >= 0) selectArchLayer(lIdx);
      }
      closeDossierModal();
    });
  }
  if (modalCopyEmailBtn) {
    modalCopyEmailBtn.addEventListener("click", async () => {
      if (!activeModalDev || !activeModalDev.email) return;
      try {
        await navigator.clipboard.writeText(activeModalDev.email);
        modalCopyEmailBtn.innerHTML = `${ICONS.check("size-3.5 text-lab")}<span>Copied</span>`;
        setTimeout(() => {
          modalCopyEmailBtn.innerHTML = "<span>Copy Email</span>";
        }, 1400);
      } catch {
        // Ignore clipboard errors
      }
    });
  }

  // 4. Interactive 5-Layer System Architecture (#anatomy)
  const archTablist = document.getElementById("arch-tablist");
  const archProgressBar = document.getElementById("arch-progress-bar");
  const ARCH_DEPS = [
    "DEPENDS ON: SYS-02 SCHEMA, SYS-05 MOTION",
    "FOUNDATION FOR: SYS-01 STUDIO UI & LAB OS",
    "POWERS: REAL-TIME SLOTS & 6-STEP INTAKE",
    "SECURES: WORKBENCH SESSIONS & FIRESTORE RULES",
    "ENHANCES: HERO CONSTELLATION & SCROLL STORY",
  ];
  let activeArchIdx = 0;

  function selectArchLayer(idx, shouldFocus) {
    activeArchIdx = (idx + architectureLayers.length) % architectureLayers.length;
    const layer = architectureLayers[activeArchIdx];
    if (!layer || !archTablist) return;

    archTablist.innerHTML = architectureLayers
      .map((item, i) => {
        const sel = i === activeArchIdx;
        return `
          <button
            type="button"
            role="tab"
            tabindex="${sel ? "0" : "-1"}"
            aria-selected="${sel ? "true" : "false"}"
            data-arch-idx="${i}"
            class="arch-node relative z-10 flex cursor-pointer flex-col items-start gap-1 rounded-md border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              sel
                ? "border-lab bg-lab-soft/60 shadow-2xs"
                : "border-border bg-background hover:border-input hover:bg-card"
            }"
          >
            <span class="font-mono text-[0.6875rem] font-semibold ${sel ? "text-lab" : "text-muted-foreground"}">0${i + 1} · ${escapeHtml(item.code)}</span>
            <span class="font-heading text-sm font-semibold text-foreground">${escapeHtml(item.title)}</span>
            <span class="font-mono text-[0.6875rem] text-muted-foreground">${escapeHtml(item.pageLabel)}</span>
          </button>
        `;
      })
      .join("");

    archTablist.querySelectorAll("[data-arch-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectArchLayer(Number(btn.getAttribute("data-arch-idx")));
      });
      btn.addEventListener("keydown", (e) => {
        const cur = Number(btn.getAttribute("data-arch-idx"));
        if (e.key === "ArrowRight") {
          e.preventDefault();
          selectArchLayer(cur + 1, true);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          selectArchLayer(cur - 1, true);
        }
      });
    });

    if (shouldFocus) {
      archTablist.querySelector(`[data-arch-idx="${activeArchIdx}"]`)?.focus();
    }

    const ownerNames = (layer.developerIds || [])
      .map((did) => developers.find((d) => d.id === did))
      .filter(Boolean)
      .map((d) => d.name);

    document.getElementById("arch-id").textContent = `${layer.code} · LAYER 0${activeArchIdx + 1}`;
    document.getElementById("arch-deps").textContent = ARCH_DEPS[activeArchIdx] || "";
    document.getElementById("arch-title").textContent = layer.title;
    document.getElementById("arch-desc").textContent = layer.summary;
    document.getElementById("arch-devs").textContent = ownerNames.join(", ");
    const pageLink = document.getElementById("arch-page-link");
    if (pageLink) pageLink.href = layer.href || "index.html";

    const techList = [...(layer.stack || []), layer.pageLabel].filter(Boolean);
    document.getElementById("arch-tech").innerHTML = techList
      .map(
        (t) =>
          `<span class="rounded-xs border border-border bg-card px-2 py-0.5 font-mono text-[0.6875rem] text-foreground">${escapeHtml(t)}</span>`
      )
      .join("");

    const fraction = (activeArchIdx + 1) / Math.max(1, architectureLayers.length);
    if (archProgressBar && window.IEDCMotion) {
      window.IEDCMotion.animatePipelineProgress(archProgressBar, fraction);
    }
    const readoutEl = document.getElementById("arch-readout");
    if (readoutEl && window.IEDCMotion && selectArchLayer._mounted) {
      window.IEDCMotion.animateSwap(readoutEl, { y: 8, duration: 0.28 });
    }
    selectArchLayer._mounted = true;
  }
  selectArchLayer(0);

  // 5. Technology DNA Connected Matrix (#dna)
  const DNA_DATA = {
    HTML5: {
      layer: "LAYER: 01 — INTERFACE ENGINEERING",
      purpose: "Semantic static document architecture with native dialogs, accessible landmarks, and zero client-side bundle bloat.",
      where: "MODULES: index.html, project.html, lab.html, developers.html, profile.html",
      devs: "ARCHITECTS: Shouri Chakraborty, Subhradeep Roy Chowdhury, Parthiba Mandal",
    },
    "Vanilla JavaScript": {
      layer: "LAYER: 01 / 03 — INTERACTION & LAB OS",
      purpose: "Zero-overhead ES/IIFE modules powering interactive BOM filters, real-time bench slots, and multi-step submission state.",
      where: "MODULES: js/lab.js, js/project.js, js/auth.js, js/developers.js",
      devs: "ARCHITECTS: Shouri Chakraborty, Subhradeep Roy Chowdhury, Parthiba Mandal",
    },
    "Tailwind CSS v4": {
      layer: "LAYER: 02 — DESIGN SYSTEM",
      purpose: "Compiled utility styling anchored to warm ivory surfaces, forest green (#0E5A4C), copper accents (#9E4314), and editorial spacing.",
      where: "MODULES: styles/input.css -> css/styles.css",
      devs: "ARCHITECTS: Parthiba Mandal, Shouri Chakraborty",
    },
    "GSAP + Motion": {
      layer: "LAYER: 03 / 05 — MOTION CHOREOGRAPHY",
      purpose: "Self-hosted GSAP ScrollTrigger parallax and word-mask reveals paired with Motion spring physics for crisp tactile controls.",
      where: "MODULES: js/motion.js, js/vendor/*, js/developers.js",
      devs: "ARCHITECTS: Shouri Chakraborty, Subhradeep Roy Chowdhury",
    },
    Firebase: {
      layer: "LAYER: 04 — AUTHENTICATION",
      purpose: "Student & faculty login sessions, ID card upload pipeline, and seamless offline demo account switching.",
      where: "MODULES: js/auth.js, login.html, signup.html, profile.html",
      devs: "ARCHITECTS: Subhradeep Roy Chowdhury",
    },
    Firestore: {
      layer: "LAYER: 04 — CLOUD DATABASE & RULES",
      purpose: "Real-time cloud persistence for bookmarked builds and lab bench reservations locked behind strict per-user Firestore rules.",
      where: "MODULES: firestore.rules, js/firebase-config.js, js/profile.js",
      devs: "ARCHITECTS: Subhradeep Roy Chowdhury",
    },
    "Vercel Edge": {
      layer: "LAYER: 05 — STATIC EDGE DELIVERY",
      purpose: "Automated static build verification (`npm run build`) with clean asset validation deployed onto Vercel's global edge CDN.",
      where: "MODULES: vercel.json, package.json, scripts/validate-projects.mjs",
      devs: "ARCHITECTS: Shouri Chakraborty, Parthiba Mandal, Subhradeep Roy Chowdhury",
    },
  };

  const dnaMount = document.getElementById("dna-buttons-mount");
  const dnaKeys = Object.keys(DNA_DATA);
  let activeDnaKey = dnaKeys[0];

  function selectDna(key) {
    activeDnaKey = key;
    const d = DNA_DATA[key];
    if (!d || !dnaMount) return;

    dnaMount.innerHTML = dnaKeys
      .map((k) => {
        const active = k === activeDnaKey;
        return `
          <button
            type="button"
            data-tech="${escapeHtml(k)}"
            aria-pressed="${active ? "true" : "false"}"
            class="dna-node cursor-pointer rounded-md border px-4 py-3 font-mono text-xs font-medium transition-colors ${
              active
                ? "border-lab bg-lab-soft text-lab shadow-2xs"
                : "border-border bg-background text-foreground hover:border-input hover:bg-card"
            }"
          >${escapeHtml(k)}</button>
        `;
      })
      .join("");

    dnaMount.querySelectorAll("[data-tech]").forEach((btn) => {
      btn.addEventListener("click", () => selectDna(btn.getAttribute("data-tech")));
    });

    document.getElementById("dna-layer").textContent = d.layer;
    document.getElementById("dna-name").textContent = activeDnaKey;
    document.getElementById("dna-purpose").textContent = d.purpose;
    document.getElementById("dna-where").textContent = d.where;
    document.getElementById("dna-devs").textContent = d.devs;

    if (selectDna._mounted && window.IEDCMotion) {
      const card = document.getElementById("dna-readout-card");
      if (card) window.IEDCMotion.animateSwap(card, { y: 6, duration: 0.25 });
      window.IEDCMotion.bindTactile(dnaMount);
    }
    selectDna._mounted = true;
  }
  selectDna(activeDnaKey);

  // 6. Scroll-Driven Build Story (#story)
  const storyImg = document.getElementById("story-img");
  const storyLabel = document.getElementById("story-stage-label");
  const storySteps = Array.from(document.querySelectorAll(".story-step"));
  let currentStoryIdx = 0;

  function activateStoryStep(idx) {
    const step = storySteps[idx];
    if (!step) return;
    currentStoryIdx = idx;

    storySteps.forEach((el, i) => {
      el.classList.toggle("is-active", i === idx);
    });

    const nextImg = step.getAttribute("data-story-img");
    const nextLbl = step.getAttribute("data-story-label");

    if (storyLabel && nextLbl) storyLabel.textContent = nextLbl;
    if (storyImg && nextImg && storyImg.getAttribute("src") !== nextImg) {
      storyImg.setAttribute("src", nextImg);
      if (window.gsap && !window.IEDCMotion?.isReducedMotion()) {
        window.gsap.fromTo(
          storyImg,
          { opacity: 0.35, scale: 1.03 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.38,
            ease: "power3.out",
            overwrite: "auto",
            clearProps: "transform,opacity",
          }
        );
      }
    }
  }

  storySteps.forEach((step, idx) => {
    step.addEventListener("mouseenter", () => activateStoryStep(idx));
    step.addEventListener("click", () => activateStoryStep(idx));
  });

  // 7. Rich GSAP + ScrollTrigger Exhibition Choreography
  function initExhibitionGsap() {
    if (window.IEDCMotion?.isReducedMotion()) return;
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    if (!gsap || !ScrollTrigger) return;

    gsap.registerPlugin(ScrollTrigger);

    // Hero Masked Word Reveal + Constellation Line Draw
    const heroTitle = document.getElementById("dev-hero-title");
    const heroCopy = document.getElementById("dev-hero-copy");
    const constFrame = document.getElementById("constellation-frame");
    const heroWords = window.IEDCMotion?.splitHeadingWords
      ? window.IEDCMotion.splitHeadingWords(heroTitle)
      : [];

    const heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });
    if (heroWords.length > 0) {
      heroTl.from(heroWords, {
        yPercent: 112,
        opacity: 0,
        duration: 0.56,
        stagger: 0.042,
        ease: "power4.out",
        clearProps: "transform,opacity",
      });
    }
    if (heroCopy) {
      heroTl.from(
        heroCopy,
        { y: 12, opacity: 0, duration: 0.45, clearProps: "transform,opacity" },
        "-=0.28"
      );
    }
    if (constFrame) {
      heroTl.from(
        constFrame,
        { y: 16, opacity: 0, duration: 0.5, clearProps: "transform,opacity" },
        "-=0.26"
      );
    }

    // Animate SVG constellation traces drawing from CORE out
    const svgTraces = document.querySelectorAll("#hero-constellation .const-line");
    if (svgTraces.length > 0) {
      heroTl.fromTo(
        svgTraces,
        { strokeDashoffset: 520, opacity: 0.25 },
        {
          strokeDashoffset: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.055,
          ease: "power3.out",
        },
        "-=0.35"
      );
    }
    const svgNodes = document.querySelectorAll("#hero-constellation .const-node");
    if (svgNodes.length > 0) {
      heroTl.from(
        svgNodes,
        {
          scale: 0.94,
          opacity: 0,
          duration: 0.42,
          stagger: 0.045,
          transformOrigin: "center",
          clearProps: "transform,opacity",
        },
        "-=0.65"
      );
    }

    // Subtle Constellation SVG Pointer Depth via gsap.quickTo
    const constSvg = document.getElementById("hero-constellation");
    if (
      constFrame &&
      constSvg &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      const svgX = gsap.quickTo(constSvg, "x", { duration: 0.45, ease: "power3.out" });
      const svgY = gsap.quickTo(constSvg, "y", { duration: 0.45, ease: "power3.out" });
      const mapSvg = gsap.utils.mapRange(-0.5, 0.5, -5, 5);
      constFrame.addEventListener(
        "pointermove",
        (e) => {
          const r = constFrame.getBoundingClientRect();
          if (!r.width || !r.height) return;
          svgX(mapSvg(gsap.utils.clamp(-0.5, 0.5, (e.clientX - r.left) / r.width - 0.5)));
          svgY(mapSvg(gsap.utils.clamp(-0.5, 0.5, (e.clientY - r.top) / r.height - 0.5)));
        },
        { passive: true }
      );
      constFrame.addEventListener("pointerleave", () => {
        svgX(0);
        svgY(0);
      });
    }

    // Blueprint Backdrop Parallax Scrub
    const devBackdrop = document.querySelector("#dev-grid-backdrop .hero-blueprint-parallax");
    if (devBackdrop) {
      gsap.to(devBackdrop, {
        yPercent: 7,
        ease: "none",
        scrollTrigger: {
          trigger: "#dev-grid-backdrop",
          start: "top top",
          end: "bottom top",
          scrub: 0.35,
        },
      });
    }

    // Documentary Chapters 01–03 ScrollTrigger Choreography
    document.querySelectorAll(".dev-chapter").forEach((chapter) => {
      const rect = chapter.getBoundingClientRect();
      const num = chapter.querySelector(".chapter-num");
      const visual = chapter.querySelector(".chapter-visual");
      const copy = chapter.querySelector(".chapter-copy");
      const tags = chapter.querySelectorAll(".chapter-tags > span");

      if (rect.top <= (window.innerHeight || 900) * 0.95) return;

      gsap.set([num, visual, copy].filter(Boolean), { opacity: 0, y: 18 });
      if (tags.length) gsap.set(tags, { opacity: 0, y: 8 });

      ScrollTrigger.create({
        trigger: chapter,
        start: "top 90%",
        once: true,
        onEnter() {
          const chTl = gsap.timeline({ defaults: { ease: "power3.out" } });
          if (num) {
            chTl.to(num, { y: 0, opacity: 1, duration: 0.48, clearProps: "transform,opacity" });
          }
          if (visual) {
            chTl.to(visual, { y: 0, opacity: 1, duration: 0.52, clearProps: "transform,opacity" }, "<0.06");
          }
          if (copy) {
            chTl.to(copy, { y: 0, opacity: 1, duration: 0.48, clearProps: "transform,opacity" }, "<0.08");
          }
          if (tags.length) {
            chTl.to(tags, { y: 0, opacity: 1, duration: 0.32, stagger: 0.035, clearProps: "transform,opacity" }, "-=0.22");
          }
        },
      });
    });

    // Architecture Layers & DNA Stagger
    if (window.IEDCMotion?.revealElements) {
      window.IEDCMotion.revealElements("#arch-tablist > button", {
        trigger: "#anatomy",
        y: 12,
        stagger: 0.055,
        duration: 0.42,
      });
      window.IEDCMotion.revealElements("#dna-buttons-mount > button", {
        trigger: "#dna",
        y: 10,
        stagger: 0.04,
        duration: 0.38,
      });
    }

    // Build Story Spine Scrub Progress + Stage Activation
    const spineWrap = document.getElementById("story-spine-wrap");
    const spineBar = document.getElementById("story-spine-progress");
    if (spineWrap && spineBar) {
      gsap.fromTo(
        spineBar,
        { scaleY: 0.12 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: spineWrap,
            start: "top 65%",
            end: "bottom 70%",
            scrub: 0.3,
          },
        }
      );
    }

    storySteps.forEach((step, idx) => {
      ScrollTrigger.create({
        trigger: step,
        start: "top 62%",
        end: "bottom 42%",
        onEnter() {
          activateStoryStep(idx);
        },
        onEnterBack() {
          activateStoryStep(idx);
        },
      });
    });

    // Closing Engineering Signature Masked Reveal
    const sigHeading = document.getElementById("dev-signature-heading");
    if (sigHeading && window.IEDCMotion?.splitHeadingWords) {
      const sigWords = window.IEDCMotion.splitHeadingWords(sigHeading);
      const rect = sigHeading.getBoundingClientRect();
      if (sigWords.length && rect.top > (window.innerHeight || 900) * 0.95) {
        gsap.set(sigWords, { yPercent: 108, opacity: 0 });
        ScrollTrigger.create({
          trigger: sigHeading,
          start: "top 92%",
          once: true,
          onEnter() {
            gsap.to(sigWords, {
              yPercent: 0,
              opacity: 1,
              duration: 0.54,
              stagger: 0.04,
              ease: "power4.out",
              clearProps: "transform,opacity",
            });
          },
        });
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initExhibitionGsap, { once: true });
  } else {
    queueMicrotask(initExhibitionGsap);
  }
})();

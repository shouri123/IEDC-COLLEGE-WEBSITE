(function () {
  const {
    siteConfig,
    escapeHtml,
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

  const grid = document.getElementById("dev-team-grid");
  const developers = Array.isArray(siteConfig.webDevelopers)
    ? siteConfig.webDevelopers
    : [];

  if (!grid) return;

  const dirMembers =
    window.IEDCAuth && typeof window.IEDCAuth.getRegisteredMembers === "function"
      ? window.IEDCAuth.getRegisteredMembers()
      : [];

  function findDevAvatar(dev) {
    const devName = String(dev.name || "").trim().toLowerCase();
    const match = dirMembers.find(
      (m) => m && m.avatarImage && String(m.name || "").trim().toLowerCase() === devName
    );
    return (match && match.avatarImage) || dev.image || DEV_IMAGES[dev.id] || "images/projects/stm32-cnc-pcb-mill.jpg";
  }

  grid.innerHTML = developers
    .map((dev) => {
      const imgSrc = findDevAvatar(dev);
      return `
        <article class="studio-surface-card overflow-hidden rounded-xl border border-border bg-card shadow-xs">
          <div class="aspect-4/3 overflow-hidden bg-muted">
            <img
              src="${escapeHtml(imgSrc)}"
              alt="${escapeHtml(dev.name)}"
              class="h-full w-full object-cover"
              loading="lazy"
            />
          </div>
          <div class="flex flex-col gap-1 p-5">
            <h2 class="font-heading text-lg font-bold text-foreground">${escapeHtml(dev.name)}</h2>
            <p class="font-mono text-xs text-lab">${escapeHtml(dev.role)}</p>
          </div>
        </article>
      `;
    })
    .join("");
})();

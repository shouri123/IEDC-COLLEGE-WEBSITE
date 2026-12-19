(function () {
  const M = window.Motion;
  const SPRING_TACTILE = M && M.spring ? M.spring(0.38, 0.22) : { duration: 0.32 };
  const SPRING_PHYSICS = { type: "spring", stiffness: 350, damping: 28 };

  const inputEl = document.getElementById("otp-input");
  const headerEl = document.getElementById("otp-header");
  const titleEl = document.getElementById("otp-title");
  const subtitleEl = document.getElementById("otp-subtitle");
  const targetLabelEl = document.getElementById("otp-target-label");
  const pillGroupEl = document.getElementById("otp-pill-group");
  const leftPillEl = document.getElementById("otp-pill-left");
  const rightPillEl = document.getElementById("otp-pill-right");
  const capsuleEl = document.getElementById("otp-unified-capsule");
  const dashEl = document.getElementById("otp-dash");
  const centerDotEl = document.getElementById("otp-center-dot");
  const errorBangEl = document.getElementById("otp-error-bang");
  const successLayerEl = document.getElementById("otp-success-layer");
  const successRingEl = document.getElementById("otp-success-ring");
  const successVertexEl = document.getElementById("otp-success-vertex");
  const checkPathEl = document.getElementById("otp-check-path");
  const statusTextEl = document.getElementById("otp-status-text");
  const srAssertiveEl = document.getElementById("otp-sr-assertive");
  const utilityRowEl = document.getElementById("otp-utility-row");
  const pasteBtn = document.getElementById("otp-paste-btn");
  const resendBtn = document.getElementById("otp-resend-btn");
  const continueWrapEl = document.getElementById("otp-continue-wrap");
  const continueBtn = document.getElementById("otp-continue-btn");
  const previewBannerEl = document.getElementById("otp-preview-banner");
  const previewCodeEl = document.getElementById("otp-preview-code");

  if (!inputEl || !leftPillEl || !rightPillEl) return;

  const slotEls = Array.from(document.querySelectorAll(".otp-slot"));
  const slotBgs = slotEls.map((el) => el.querySelector(".otp-slot-bg"));
  const slotChars = slotEls.map((el) => el.querySelector(".otp-slot-char"));

  function sanitizeNextUrl(raw) {
    const val = String(raw || "").trim();
    if (!val || /[\u0000-\u001F\u007F]/.test(val)) return "profile.html";
    if (val.startsWith("//") || val.includes("\\")) return "profile.html";
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(val)) return "profile.html";
    if (!/^[a-zA-Z0-9_/-]+\.html([?#][a-zA-Z0-9_=&%.-]*)?$/.test(val)) {
      return "profile.html";
    }
    return val;
  }

  const params = new URLSearchParams(window.location.search);
  const nextUrl = sanitizeNextUrl(params.get("next"));
  const rawTarget = params.get("target") || "";

  function maskDestination(raw) {
    const val = String(raw || "").trim();
    if (!val) return "your campus email";
    if (val.includes("@")) {
      const [local, domain] = val.split("@");
      const visible = local.slice(0, Math.min(2, local.length));
      return `${visible}${"•".repeat(Math.max(3, local.length - visible.length))}@${domain}`;
    }
    if (val.length >= 6) {
      return `${val.slice(0, 5)}••• ••${val.slice(-3)}`;
    }
    return val;
  }

  if (targetLabelEl) {
    targetLabelEl.textContent = maskDestination(rawTarget);
  }

  let currentCode = "";
  let prevCode = "";
  let state = "idle"; // idle | checking | error | success | verified
  let attemptsLeft = 3;
  let demoExpectedCode = "";
  let resendRemaining = 30;
  let resendTimer = 0;
  let waveStopper = null;
  let errorResetTimer = 0;
  let externalVerifier = null;

  if (previewCodeEl) {
    previewCodeEl.textContent = demoExpectedCode;
  }
  if (previewBannerEl) {
    previewBannerEl.classList.toggle("hidden", !demoExpectedCode);
  }

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function runMotion(el, props, options) {
    if (!el || !M || typeof M.animate !== "function") return null;
    try {
      return M.animate(el, props, options);
    } catch {
      return null;
    }
  }

  function formatTimer(sec) {
    const s = Math.max(0, sec);
    const m = Math.floor(s / 60);
    const rem = String(s % 60).padStart(2, "0");
    return `${m}:${rem}`;
  }

  function startResendCountdown(seconds) {
    if (resendTimer) window.clearInterval(resendTimer);
    resendRemaining = typeof seconds === "number" ? seconds : 30;
    updateResendUi();
    resendTimer = window.setInterval(() => {
      resendRemaining = Math.max(0, resendRemaining - 1);
      updateResendUi();
      if (resendRemaining <= 0) {
        window.clearInterval(resendTimer);
        resendTimer = 0;
      }
    }, 1000);
  }

  function updateResendUi() {
    if (!resendBtn) return;
    const locked = state === "checking" || state === "success" || state === "verified";
    if (resendRemaining > 0) {
      resendBtn.disabled = true;
      resendBtn.classList.add("is-muted");
      resendBtn.textContent = `Resend in ${formatTimer(resendRemaining)}`;
    } else {
      resendBtn.disabled = locked;
      resendBtn.classList.toggle("is-muted", locked);
      resendBtn.textContent = "Resend code";
    }
    if (pasteBtn) {
      pasteBtn.disabled = locked;
    }
  }

  function setStatus(html, options) {
    const opts = options || {};
    if (!statusTextEl) return;
    statusTextEl.classList.toggle("is-error", Boolean(opts.isError));
    statusTextEl.innerHTML = html;
    if (opts.assertive && srAssertiveEl) {
      srAssertiveEl.textContent = statusTextEl.textContent || "";
    }
    if (!prefersReducedMotion()) {
      runMotion(
        statusTextEl,
        { opacity: [0, 1], y: [4, 0] },
        { duration: 0.2, ease: "easeOut" }
      );
    }
  }

  function animateDigitEntry(idx) {
    if (prefersReducedMotion()) return;
    const bg = slotBgs[idx];
    const ch = slotChars[idx];
    if (bg) {
      runMotion(
        bg,
        { scale: [0.55, 1.15, 0.9], opacity: [0, 1, 0] },
        { duration: 0.26, ease: "easeOut" }
      );
    }
    if (ch) {
      runMotion(
        ch,
        { scale: [0.68, 1.1, 1], opacity: [0.35, 1] },
        { duration: 0.22, ease: "easeOut" }
      );
    }
  }

  function animateGroupComplete(pillEl, tiltDeg) {
    if (prefersReducedMotion() || !pillEl) return;
    runMotion(
      pillEl,
      {
        scale: [1, 1.045, 1],
        rotate: [0, tiltDeg, 0],
      },
      { duration: 0.34, ease: "easeOut" }
    );
  }

  function renderSlots(animateIdx) {
    const leftFilled = currentCode.length >= 3;
    const rightFilled = currentCode.length === 6;
    const wasLeftFilled = prevCode.length >= 3;
    const wasRightFilled = prevCode.length === 6;
    const isFocused = document.activeElement === inputEl;

    leftPillEl.classList.toggle("is-filled", leftFilled);
    rightPillEl.classList.toggle("is-filled", rightFilled);

    for (let i = 0; i < 6; i += 1) {
      const charEl = slotChars[i];
      if (!charEl) continue;
      const ch = currentCode[i];
      if (ch) {
        if (charEl.textContent !== ch) {
          charEl.textContent = ch;
        }
      } else if (i === currentCode.length && state === "idle" && isFocused) {
        charEl.innerHTML = '<span class="otp-slot-caret" aria-hidden="true"></span>';
      } else {
        charEl.innerHTML = '<span class="otp-slot-dot" aria-hidden="true"></span>';
      }
    }

    if (typeof animateIdx === "number" && animateIdx >= 0 && animateIdx < 6) {
      animateDigitEntry(animateIdx);
    }
    if (leftFilled && !wasLeftFilled) {
      animateGroupComplete(leftPillEl, -1.6);
    }
    if (rightFilled && !wasRightFilled) {
      animateGroupComplete(rightPillEl, 1.6);
    }
  }

  function stopCheckingWave() {
    if (waveStopper) {
      waveStopper();
      waveStopper = null;
    }
    slotChars.forEach((ch) => {
      if (ch) ch.style.transform = "";
    });
  }

  function startCheckingWave() {
    stopCheckingWave();
    if (prefersReducedMotion() || !M || typeof M.animate !== "function") return;
    const anims = slotChars
      .filter(Boolean)
      .map((ch, idx) =>
        M.animate(
          ch,
          { y: [0, -3.5, 0] },
          {
            duration: 0.72,
            delay: idx * 0.055,
            repeat: Infinity,
            ease: "easeInOut",
          }
        )
      );
    waveStopper = () => {
      anims.forEach((a) => {
        if (a && typeof a.stop === "function") a.stop();
      });
    };
  }

  function enterCheckingState() {
    state = "checking";
    inputEl.disabled = true;
    leftPillEl.classList.remove("is-reduced-error");
    rightPillEl.classList.remove("is-reduced-error");
    if (dashEl) dashEl.classList.remove("is-error-muted");
    updateResendUi();
    setStatus("Checking...");

    if (prefersReducedMotion()) {
      if (capsuleEl) capsuleEl.style.opacity = "1";
      return;
    }

    if (dashEl) {
      runMotion(dashEl, { scaleX: 0.2, opacity: 0 }, { duration: 0.16, ease: "easeOut" });
    }
    if (centerDotEl) {
      runMotion(
        centerDotEl,
        { scale: [0.2, 1], opacity: [0, 1] },
        { duration: 0.22, delay: 0.08, ease: "easeOut" }
      );
    }
    runMotion(leftPillEl, { x: 11 }, SPRING_PHYSICS);
    runMotion(rightPillEl, { x: -11 }, SPRING_PHYSICS);
    if (capsuleEl) {
      runMotion(
        capsuleEl,
        { opacity: [0, 1], scaleX: [0.94, 1] },
        { duration: 0.24, delay: 0.05, ease: "easeOut" }
      );
    }
    startCheckingWave();
  }

  function enterErrorState(failedCode) {
    state = "error";
    stopCheckingWave();
    attemptsLeft = Math.max(0, attemptsLeft - 1);

    const attemptsMsg =
      attemptsLeft === 1 ? "1 attempt left" : `${attemptsLeft} attempts left`;

    if (prefersReducedMotion()) {
      if (capsuleEl) capsuleEl.style.opacity = "0";
      leftPillEl.classList.remove("is-filled");
      rightPillEl.classList.remove("is-filled");
      leftPillEl.classList.add("is-reduced-error");
      rightPillEl.classList.add("is-reduced-error");
      if (dashEl) dashEl.style.opacity = "0";
      if (errorBangEl) {
        errorBangEl.style.opacity = "1";
        errorBangEl.style.transform = "scale(1)";
      }
      setStatus(`Incorrect code · ${escapeHtml(attemptsMsg)}`, {
        isError: true,
        assertive: true,
      });
    } else {
      if (capsuleEl) {
        runMotion(capsuleEl, { opacity: 0, scaleX: 0.96 }, { duration: 0.14 });
      }
      if (centerDotEl) {
        runMotion(centerDotEl, { opacity: 0, scale: 0.2 }, { duration: 0.12 });
      }
      runMotion(leftPillEl, { x: 0 }, SPRING_PHYSICS);
      runMotion(rightPillEl, { x: 0 }, SPRING_PHYSICS);
      leftPillEl.classList.remove("is-filled");
      rightPillEl.classList.remove("is-filled");

      runMotion(
        pillGroupEl,
        { x: [0, -10, 10, -7, 7, -3, 0] },
        { duration: 0.42, ease: "easeOut" }
      );
      if (errorBangEl) {
        runMotion(
          errorBangEl,
          { scale: [0.2, 1.18, 1], opacity: [0, 1] },
          { duration: 0.3, ease: "easeOut" }
        );
      }
      setStatus(`Incorrect code · ${escapeHtml(attemptsMsg)}`, {
        isError: true,
        assertive: true,
      });
    }

    if (errorResetTimer) window.clearTimeout(errorResetTimer);
    errorResetTimer = window.setTimeout(() => {
      prevCode = "";
      currentCode = "";
      inputEl.value = "";
      inputEl.disabled = false;
      state = "idle";
      leftPillEl.classList.remove("is-reduced-error");
      rightPillEl.classList.remove("is-reduced-error");

      if (errorBangEl) {
        if (prefersReducedMotion()) {
          errorBangEl.style.opacity = "0";
        } else {
          runMotion(errorBangEl, { scale: 0.4, opacity: 0 }, { duration: 0.18 });
        }
      }
      if (dashEl) {
        dashEl.classList.add("is-error-muted");
        if (prefersReducedMotion()) {
          dashEl.style.opacity = "1";
        } else {
          runMotion(dashEl, { scaleX: 1, opacity: 1 }, { duration: 0.22 });
        }
      }

      const formattedFailed = `${failedCode.slice(0, 3)} ${failedCode.slice(3)}`;
      setStatus(
        `<del>${escapeHtml(formattedFailed)}</del> didn't match · ${escapeHtml(attemptsMsg)}`,
        { isError: true }
      );

      inputEl.focus();
      renderSlots();
      updateResendUi();
    }, 600);
  }

  function enterSuccessAndVerifiedState() {
    state = "success";
    stopCheckingWave();
    updateResendUi();

    if (prefersReducedMotion()) {
      if (pillGroupEl) pillGroupEl.style.opacity = "0";
      if (capsuleEl) capsuleEl.style.opacity = "0";
      if (successLayerEl) successLayerEl.style.opacity = "1";
      if (checkPathEl) {
        checkPathEl.style.strokeDashoffset = "0";
        checkPathEl.style.stroke = "var(--accent-success)";
      }
      window.setTimeout(enterVerifiedState, 180);
      return;
    }

    // Digits fade out cleanly (~150ms)
    slotChars.forEach((ch) => {
      if (ch) runMotion(ch, { opacity: 0, scale: 0.75 }, { duration: 0.15 });
    });
    if (centerDotEl) {
      runMotion(centerDotEl, { opacity: 0, scale: 0 }, { duration: 0.12 });
    }

    // Unified black capsule bends upward around green center vertex into checkmark
    runMotion(
      pillGroupEl,
      { scaleX: 0.3, scaleY: 0.9, opacity: 0 },
      { duration: 0.22, delay: 0.08, ease: "easeIn" }
    );
    if (capsuleEl) {
      runMotion(
        capsuleEl,
        { scaleX: [1, 0.28], scaleY: [1, 0.92], rotate: [0, -12], opacity: [1, 0] },
        { duration: 0.24, delay: 0.08, ease: "easeIn" }
      );
    }

    if (successLayerEl) {
      runMotion(successLayerEl, { opacity: [0, 1] }, { duration: 0.16, delay: 0.12 });
    }
    if (successVertexEl) {
      runMotion(
        successVertexEl,
        { scale: [0, 1.25, 0], opacity: [0, 1, 0] },
        { duration: 0.42, delay: 0.14, ease: "easeOut" }
      );
    }
    if (checkPathEl) {
      runMotion(
        checkPathEl,
        {
          strokeDashoffset: [56, 0],
          stroke: ["#0a0a0a", "#22c55e"],
          scale: [0.85, 1.04, 1],
        },
        { duration: 0.38, delay: 0.18, ease: "easeOut" }
      );
    }
    if (successRingEl) {
      runMotion(
        successRingEl,
        { scale: [0.8, 1.25], opacity: [1, 0] },
        { duration: 0.5, delay: 0.26, ease: "easeOut" }
      );
    }

    window.setTimeout(enterVerifiedState, 520);
  }

  function enterVerifiedState() {
    state = "verified";
    updateResendUi();
    setStatus("");

    if (previewBannerEl) {
      previewBannerEl.style.display = "none";
    }

    const swapHeaderCopy = () => {
      if (titleEl) titleEl.textContent = "Verified";
      if (subtitleEl) {
        subtitleEl.innerHTML =
          "You&rsquo;re signed in to IEDC Hardware Lab.<span class=\"otp-target\" style=\"font-weight:400;color:var(--text-secondary);\">This device is now trusted.</span>";
      }
      if (srAssertiveEl) {
        srAssertiveEl.textContent = "Verified. You are signed in to IEDC Hardware Lab.";
      }
    };

    if (prefersReducedMotion()) {
      swapHeaderCopy();
      if (utilityRowEl) utilityRowEl.style.opacity = "0";
      if (continueWrapEl) {
        continueWrapEl.style.opacity = "1";
        continueWrapEl.style.transform = "none";
        continueWrapEl.classList.add("is-active");
      }
      if (continueBtn) {
        continueBtn.tabIndex = 0;
        continueBtn.focus();
      }
      return;
    }

    if (headerEl) {
      runMotion(headerEl, { opacity: [1, 0] }, { duration: 0.14 }).finished.then(
        () => {
          swapHeaderCopy();
          runMotion(
            headerEl,
            { opacity: [0, 1], y: [4, 0] },
            { duration: 0.22, ease: "easeOut" }
          );
        }
      );
    } else {
      swapHeaderCopy();
    }

    if (utilityRowEl) {
      runMotion(utilityRowEl, { opacity: 0, y: -4 }, { duration: 0.16 });
    }
    if (continueWrapEl) {
      continueWrapEl.classList.add("is-active");
      runMotion(
        continueWrapEl,
        { opacity: [0, 1], y: [8, 0] },
        { duration: 0.26, delay: 0.1, ease: "easeOut" }
      ).finished.then(() => {
        if (continueBtn) {
          continueBtn.tabIndex = 0;
          continueBtn.focus();
        }
      });
    }
  }

  async function verifyCode(code) {
    enterCheckingState();

    const start = Date.now();
    let ok = false;
    try {
      if (typeof externalVerifier === "function") {
        const res = await externalVerifier(code);
        ok = Boolean(res && res.ok);
      } else {
        await new Promise((r) => window.setTimeout(r, 420));
        ok = Boolean(demoExpectedCode) && code === demoExpectedCode;
      }
    } catch {
      ok = false;
    }

    const elapsed = Date.now() - start;
    if (elapsed < 380) {
      await new Promise((r) => window.setTimeout(r, 380 - elapsed));
    }

    if (ok) {
      enterSuccessAndVerifiedState();
    } else {
      enterErrorState(code);
    }
  }

  function applyDigitsWithStagger(digits) {
    const clean = String(digits || "").replace(/\D/g, "").slice(0, 6);
    if (!clean || state !== "idle") return;
    if (prefersReducedMotion()) {
      prevCode = currentCode;
      currentCode = clean;
      inputEl.value = clean;
      renderSlots();
      if (clean.length === 6) verifyCode(clean);
      return;
    }

    inputEl.disabled = true;
    const chars = clean.split("");
    chars.forEach((ch, idx) => {
      window.setTimeout(() => {
        prevCode = currentCode;
        currentCode = clean.slice(0, idx + 1);
        inputEl.value = currentCode;
        renderSlots(idx);
        if (idx === chars.length - 1) {
          inputEl.disabled = false;
          if (currentCode.length === 6) {
            window.setTimeout(() => verifyCode(currentCode), 160);
          } else {
            inputEl.focus();
          }
        }
      }, idx * 30);
    });
  }

  inputEl.addEventListener("input", () => {
    if (state !== "idle") return;
    const clean = String(inputEl.value || "").replace(/\D/g, "").slice(0, 6);
    if (inputEl.value !== clean) {
      inputEl.value = clean;
    }
    prevCode = currentCode;
    currentCode = clean;

    const addedIdx =
      clean.length > prevCode.length ? clean.length - 1 : -1;
    renderSlots(addedIdx);

    if (clean.length === 6) {
      window.setTimeout(() => {
        if (state === "idle" && currentCode.length === 6) {
          verifyCode(currentCode);
        }
      }, 150);
    }
  });

  inputEl.addEventListener("paste", (e) => {
    const text = (e.clipboardData && e.clipboardData.getData("text")) || "";
    const digits = text.replace(/\D/g, "").slice(0, 6);
    if (!digits) return;
    e.preventDefault();
    applyDigitsWithStagger(digits);
  });

  inputEl.addEventListener("focus", () => {
    if (state === "idle") renderSlots();
  });

  inputEl.addEventListener("blur", () => {
    if (state === "idle") renderSlots();
  });

  if (pasteBtn) {
    pasteBtn.addEventListener("click", async () => {
      if (state !== "idle") return;
      if (navigator.clipboard && typeof navigator.clipboard.readText === "function") {
        try {
          const text = await navigator.clipboard.readText();
          const digits = String(text || "").replace(/\D/g, "").slice(0, 6);
          if (digits) {
            applyDigitsWithStagger(digits);
            return;
          }
          setStatus("No 6-digit code found in clipboard.", { isError: true });
          inputEl.focus();
          return;
        } catch {
          // Clipboard read blocked by browser permission
        }
      }
      inputEl.focus();
      setStatus("Clipboard blocked — press Ctrl/Cmd+V to paste.");
    });
  }

  if (resendBtn) {
    resendBtn.addEventListener("click", () => {
      if (resendRemaining > 0 || state === "checking" || state === "success") {
        return;
      }
      attemptsLeft = 3;
      prevCode = "";
      currentCode = "";
      inputEl.value = "";
      inputEl.disabled = false;
      state = "idle";
      if (dashEl) dashEl.classList.remove("is-error-muted");
      renderSlots();
      startResendCountdown(30);
      setStatus("New verification code sent.");
      inputEl.focus();
    });
  }

  if (continueBtn) {
    continueBtn.addEventListener("click", () => {
      window.location.href = nextUrl;
    });
  }

  window.IEDCOtpWidget = {
    setVerifier(fn) {
      externalVerifier = typeof fn === "function" ? fn : null;
    },
    setExpectedCode(code) {
      demoExpectedCode = String(code || "");
      if (previewCodeEl) previewCodeEl.textContent = demoExpectedCode;
      if (previewBannerEl) {
        previewBannerEl.classList.toggle("hidden", !demoExpectedCode);
      }
    },
    getState() {
      return state;
    },
    applyDigits: applyDigitsWithStagger,
  };

  startResendCountdown(30);
  renderSlots();
  window.setTimeout(() => {
    inputEl.focus();
  }, 60);
})();

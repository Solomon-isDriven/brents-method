/**
 * script.js — Brent's Method Calculator
 * Handles: navbar scroll, tab switching, quick-insert buttons,
 *          preset buttons, form validation, API call, result rendering.
 */

/* ═══════════════════════════════════════════════
   1. NAVBAR — scroll shadow + mobile toggle
═══════════════════════════════════════════════ */
(function initNavbar() {
  const navbar   = document.getElementById("navbar");
  const toggle   = document.getElementById("navToggle");
  const navLinks = document.querySelector(".nav-links");

  // Add shadow when user scrolls down
  window.addEventListener("scroll", function () {
    if (window.scrollY > 10) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });

  // Mobile hamburger toggle
  if (toggle && navLinks) {
    toggle.addEventListener("click", function () {
      navLinks.classList.toggle("open");
    });

    // Close nav when any link is tapped (mobile)
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navLinks.classList.remove("open");
      });
    });
  }
})();


/* ═══════════════════════════════════════════════
   2. THEORY TABS — Bisection / Secant / IQI
═══════════════════════════════════════════════ */
(function initTabs() {
  const tabBtns   = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");

  tabBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const target = btn.getAttribute("data-tab");

      // Deactivate all
      tabBtns.forEach(function (b) { b.classList.remove("active"); });
      tabPanels.forEach(function (p) { p.classList.remove("active"); });

      // Activate selected
      btn.classList.add("active");
      const panel = document.getElementById("tab-" + target);
      if (panel) {
        panel.classList.add("active");
        // Re-render any MathJax inside the newly-shown panel
        if (window.MathJax && MathJax.typesetPromise) {
          MathJax.typesetPromise([panel]).catch(function () {});
        }
      }
    });
  });
})();


/* ═══════════════════════════════════════════════
   3. QUICK-INSERT BUTTONS  (sin(x), cos(x) …)
   Appends the symbol to the function input field.
═══════════════════════════════════════════════ */
(function initQuickInsert() {
  const funcInput = document.getElementById("funcInput");
  const quickBtns = document.querySelectorAll(".quick-btn");

  quickBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const text = btn.getAttribute("data-insert");
      if (!funcInput || !text) return;

      const start = funcInput.selectionStart;
      const end   = funcInput.selectionEnd;
      const val   = funcInput.value;

      // Insert at cursor position (or append if no cursor)
      funcInput.value = val.slice(0, start) + text + val.slice(end);

      // Move cursor to after inserted text
      const newPos = start + text.length;
      funcInput.setSelectionRange(newPos, newPos);
      funcInput.focus();
    });
  });
})();


/* ═══════════════════════════════════════════════
   4. PRESET BUTTONS  (x³−x−2, cos(x)−x …)
   Fill all input fields with a ready-made example.
═══════════════════════════════════════════════ */
(function initPresets() {
  const presetBtns = document.querySelectorAll(".preset-btn");

  presetBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const func = btn.getAttribute("data-func");
      const a    = btn.getAttribute("data-a");
      const b    = btn.getAttribute("data-b");

      const funcInput    = document.getElementById("funcInput");
      const aInput       = document.getElementById("aInput");
      const bInput       = document.getElementById("bInput");
      const tolInput     = document.getElementById("tolInput");
      const maxIterInput = document.getElementById("maxIterInput");

      if (funcInput)    funcInput.value    = func  || "";
      if (aInput)       aInput.value       = a     || "";
      if (bInput)       bInput.value       = b     || "";
      if (tolInput)     tolInput.value     = "1e-6";
      if (maxIterInput) maxIterInput.value = "50";

      // Clear any previous error / result
      hideError();
      hideResult();

      // Scroll to calculator so the user can see the filled form
      const calcSection = document.getElementById("calculator");
      if (calcSection) {
        calcSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
})();


/* ═══════════════════════════════════════════════
   5. CALCULATOR — validation + API call + render
═══════════════════════════════════════════════ */
(function initCalculator() {

  const solveBtn     = document.getElementById("solveBtn");
  const funcInput    = document.getElementById("funcInput");
  const aInput       = document.getElementById("aInput");
  const bInput       = document.getElementById("bInput");
  const tolInput     = document.getElementById("tolInput");
  const maxIterInput = document.getElementById("maxIterInput");

  if (!solveBtn) return;   // Safety guard

  /* ── Allow Enter key inside inputs to trigger solve ── */
  [funcInput, aInput, bInput, tolInput, maxIterInput].forEach(function (el) {
    if (el) {
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); triggerSolve(); }
      });
    }
  });

  solveBtn.addEventListener("click", triggerSolve);

  /* ── Main solve flow ────────────────────────────────── */
  function triggerSolve() {
    hideError();
    hideResult();

    /* --- Client-side validation --- */
    const func     = (funcInput    ? funcInput.value.trim()    : "");
    const aVal     = (aInput       ? aInput.value.trim()       : "");
    const bVal     = (bInput       ? bInput.value.trim()       : "");
    const tolVal   = (tolInput     ? tolInput.value.trim()     : "1e-6");
    const maxIter  = (maxIterInput ? maxIterInput.value.trim() : "50");

    if (!func) {
      showError("Please enter a function f(x). Example: x**3 - x - 2");
      funcInput && funcInput.focus();
      return;
    }
    if (aVal === "") {
      showError("Please enter the lower bound a.");
      aInput && aInput.focus();
      return;
    }
    if (bVal === "") {
      showError("Please enter the upper bound b.");
      bInput && bInput.focus();
      return;
    }
    if (isNaN(parseFloat(aVal))) {
      showError("Lower bound a must be a valid number.");
      return;
    }
    if (isNaN(parseFloat(bVal))) {
      showError("Upper bound b must be a valid number.");
      return;
    }
    if (parseFloat(aVal) === parseFloat(bVal)) {
      showError("a and b must be different values.");
      return;
    }

    /* --- Show loading state --- */
    setLoading(true);

    /* --- POST to Flask API --- */
    fetch("/api/solve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        function: func,
        a:        aVal,
        b:        bVal,
        tol:      tolVal  || "1e-6",
        max_iter: maxIter || "50",
      }),
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        setLoading(false);
        if (data.error) {
          showError(data.error);
        } else {
          renderResult(data, func);
        }
      })
      .catch(function (err) {
        setLoading(false);
        showError(
          "Network error — could not reach the server. " +
          "Make sure Flask is running (python app.py). Details: " + err.message
        );
      });
  }


  /* ═══════════════════════════════════════════════
     RENDER RESULT
  ═══════════════════════════════════════════════ */
  function renderResult(data, funcStr) {
    const card       = document.getElementById("resultCard");
    const statusEl   = document.getElementById("resultStatus");
    const rootEl     = document.getElementById("resultRoot");
    const msgEl      = document.getElementById("resultMsg");
    const statsEl    = document.getElementById("resultStats");
    const tbodyEl    = document.getElementById("iterTableBody");

    if (!card) return;

    /* -- Header -- */
    const converged = data.converged;
    statusEl.textContent = converged ? "✓ Converged" : "⚠ Max Iterations Reached";
    statusEl.style.color = converged ? "#a8e6c1" : "#ffd580";

    rootEl.textContent = "x* ≈ " + formatNum(data.root, 10);

    msgEl.textContent = data.message || "";

    /* -- Stats pills -- */
    const iters   = data.iterations || [];
    const numIter = iters.length;
    const lastErr = numIter > 0 ? iters[numIter - 1].error : "—";

    statsEl.innerHTML =
      pill(numIter,          "Iterations")            +
      pill(formatNum(data.root, 8), "Root x*")        +
      pill(formatSci(lastErr),      "Final Error")    +
      pill(converged ? "Yes" : "No", "Converged");

    /* -- Iteration table -- */
    if (tbodyEl) {
      tbodyEl.innerHTML = "";

      if (iters.length === 0) {
        tbodyEl.innerHTML =
          '<tr><td colspan="7" style="text-align:center;color:var(--color-text-dim);padding:20px">' +
          'No iterations recorded (root found at boundary).</td></tr>';
      } else {
        iters.forEach(function (row, idx) {
          const isLast    = idx === iters.length - 1;
          const rowClass  = (isLast && converged) ? ' class="row-converge"' : "";
          const methodBadge = badgeHTML(row.method);

          tbodyEl.innerHTML +=
            "<tr" + rowClass + ">" +
            "<td>" + row.iter + "</td>" +
            "<td>" + formatNum(row.a,   8) + "</td>" +
            "<td>" + formatNum(row.b,   8) + "</td>" +
            "<td><strong>" + formatNum(row.s, 8) + "</strong></td>" +
            "<td>" + formatSci(row.f_s)  + "</td>" +
            "<td>" + formatSci(row.error)  + "</td>" +
            "<td>" + methodBadge + "</td>" +
            "</tr>";
        });
      }
    }

    /* -- Show card -- */
    card.style.display = "block";
    card.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }


  /* ═══════════════════════════════════════════════
     HELPERS
  ═══════════════════════════════════════════════ */

  function pill(val, label) {
    return '<div class="stat-pill">' +
             '<div class="stat-pill-val">' + val + '</div>' +
             '<div class="stat-pill-label">' + label + '</div>' +
           '</div>';
  }

  function badgeHTML(method) {
    var cls = "badge-bisection";
    if (method === "Secant") cls = "badge-secant";
    if (method === "IQI")    cls = "badge-iqi";
    return '<span class="method-badge ' + cls + '">' + method + '</span>';
  }

  /** Format a number to `digits` significant figures (no trailing zeros). */
  function formatNum(val, digits) {
    if (val === null || val === undefined || val === "—") return "—";
    var n = Number(val);
    if (isNaN(n)) return String(val);
    // Use toPrecision then strip trailing zeros after decimal
    var s = n.toPrecision(digits || 8);
    // Convert "1.23400000e+0" style back to fixed when small
    var parsed = parseFloat(s);
    if (Math.abs(parsed) >= 0.0001 && Math.abs(parsed) < 1e10) {
      return parsed.toPrecision(digits || 8).replace(/\.?0+$/, "");
    }
    return s;
  }

  /** Format small/large numbers in scientific notation. */
  function formatSci(val) {
    if (val === null || val === undefined || val === "—") return "—";
    var n = Number(val);
    if (isNaN(n)) return String(val);
    if (Math.abs(n) < 1e-3 || Math.abs(n) >= 1e6) {
      return n.toExponential(4);
    }
    return n.toPrecision(6).replace(/\.?0+$/, "");
  }

  function setLoading(on) {
    if (on) {
      solveBtn.classList.add("loading");
      solveBtn.setAttribute("disabled", "true");
    } else {
      solveBtn.classList.remove("loading");
      solveBtn.removeAttribute("disabled");
    }
  }

  function showError(msg) {
    const el = document.getElementById("calcError");
    if (!el) return;
    el.textContent = "⚠ " + msg;
    el.classList.add("show");
    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function hideError() {
    const el = document.getElementById("calcError");
    if (el) {
      el.textContent = "";
      el.classList.remove("show");
    }
  }

  function hideResult() {
    const card = document.getElementById("resultCard");
    if (card) card.style.display = "none";
  }

})();


/* ═══════════════════════════════════════════════
   6. SMOOTH SCROLL for anchor links
   (Polyfill for browsers that don't support CSS scroll-behavior)
═══════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
  anchor.addEventListener("click", function (e) {
    const target = document.querySelector(anchor.getAttribute("href"));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

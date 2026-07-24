// Navegacion profesional: marca pestaña activa segun la URL actual
(function () {
  function safeDecode(value) {
    try {
      return decodeURIComponent(value);
    } catch (e) {
      return value;
    }
  }

  function normalizePath(p) {
    return safeDecode((p || "").replace(/\\/g, "/"))
      .split("?")[0]
      .split("#")[0]
      .trim()
      .toLowerCase();
  }

  function getFileName(path) {
    var parts = normalizePath(path).split("/").filter(Boolean);
    return parts.length ? parts[parts.length - 1] : "index.html";
  }

  function getCurrentFile() {
    return getFileName(window.location.pathname);
  }

  function markActiveNav() {
    var current = getCurrentFile();
    var links = document.querySelectorAll(".navbar-nav .nav-link[href]");

    // Map child/related pages to their main menu tab.
    var tabAliases = {
      "formacion_sindical - modelo_de_contrato.html": "formacion_sindical.html",
      "formación_sindical.html": "formación_sindical.html",
      "formacion_sindical.html": "formación_sindical.html",
      "comunicación_y_propaganda.html": "comunicación_y_propaganda.html",
      "manos que sostienen la vida.html": "comunicación_y_propaganda.html",
      "consultorio_juridico_sindical.html": "consultorio_juridico_sindical.html",
      "asesoría_legal.html": "consultorio_juridico_sindical.html",
      "calculadora.html": "consultorio_juridico_sindical.html",
      "index.html": "index.html"
    };

    var normalizedCurrent = tabAliases[current] || current;

    links.forEach(function (link) {
      var hrefFile = getFileName(link.getAttribute("href") || "");
      var normalizedHref = tabAliases[hrefFile] || hrefFile;
      var isActive = normalizedHref === normalizedCurrent || (normalizedCurrent === "" && normalizedHref === "index.html");
      if (isActive) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove("is-active");
        link.removeAttribute("aria-current");
      }
    });
  }

  function initExclusiveDropdowns() {
    var nav = document.querySelector(".menu.menu6 .navbar");
    if (!nav) {
      return;
    }

    function closeAll(except) {
      nav.querySelectorAll(".nav-item.dropdown.open, .nav-item.dropdown.show").forEach(function (item) {
        if (except && item === except) {
          return;
        }
        item.classList.remove("open");
        item.classList.remove("show");
        var menu = item.querySelector(":scope > .dropdown-menu");
        if (menu) {
          menu.classList.remove("show");
        }
      });
    }

    nav.querySelectorAll(".nav-item.dropdown > .nav-link.dropdown-toggle").forEach(function (toggle) {
      toggle.addEventListener("click", function (event) {
        event.preventDefault();
        var item = toggle.closest(".nav-item.dropdown");
        var isOpen = item.classList.contains("open") || item.classList.contains("show");
        closeAll(item);
        if (!isOpen) {
          item.classList.add("open");
          item.classList.add("show");
          var openMenu = item.querySelector(":scope > .dropdown-menu");
          if (openMenu) {
            openMenu.classList.add("show");
          }
        } else {
          item.classList.remove("open");
          item.classList.remove("show");
          var closeMenu = item.querySelector(":scope > .dropdown-menu");
          if (closeMenu) {
            closeMenu.classList.remove("show");
          }
        }
      });
    });

    document.addEventListener("click", function (event) {
      if (!event.target.closest(".menu.menu6 .navbar")) {
        closeAll();
      }
    });

    nav.querySelectorAll(".dropdown-menu .dropdown-item").forEach(function (item) {
      item.addEventListener("click", function () {
        closeAll();
      });
    });
  }

  function resetRuntimeLayoutOverrides() {
    var root = document.documentElement;
    var body = document.body;
    if (!body) {
      return;
    }

    root.classList.remove("forced-desktop-view");
    root.style.height = "";
    body.style.width = "";
    body.style.minWidth = "";
    body.style.transformOrigin = "";
    body.style.transform = "";
    body.style.margin = "";

    document.querySelectorAll(".navbar .navbar-buttons.mbr-section-btn, .collapse, .panel-collapse, .tab-content > .tab-pane").forEach(function (el) {
      el.style.display = "";
      el.style.height = "";
      el.style.opacity = "";
      el.style.visibility = "";
      el.style.position = "";
    });
  }

  function lockDesktopNavMode() {
    document.documentElement.classList.add("desktop-locked");
  }

  function scrollToAffiliationSection() {
    var target = document.getElementById("afiliacion-info") || document.getElementById("form03-4p");
    if (!target) {
      return;
    }

    var formSection = target.closest("section.form03") || document.getElementById("form03-4a") || document.getElementById("form03-4p");
    var submitBtn = formSection ? formSection.querySelector('.mbr-section-btn .btn.btn-primary, button[type="submit"]') : null;
    var header = document.querySelector(".menu.menu6 .navbar.navbar-fixed-top");
    var headerOffset = header ? header.offsetHeight + 16 : 110;

    var targetTop = target.getBoundingClientRect().top + window.pageYOffset;
    var top = targetTop - headerOffset + 18;

    // If submit button would be below viewport, shift down so both title and button fit.
    if (submitBtn) {
      var submitBottom = submitBtn.getBoundingClientRect().bottom + window.pageYOffset;
      var visibleHeight = window.innerHeight || document.documentElement.clientHeight || 900;
      var projectedBottom = submitBottom - top + 12;
      if (projectedBottom > visibleHeight) {
        // Limit how much we move down so the heading remains visible.
        var neededDown = projectedBottom - visibleHeight;
        top += Math.min(neededDown, 42);
      }
    }

    window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
  }

  function forceAffiliationScroll() {
    scrollToAffiliationSection();
    setTimeout(scrollToAffiliationSection, 180);
    setTimeout(scrollToAffiliationSection, 700);
  }

  function initAffiliationDeepLink() {
    // If page opens with the hash, force scroll after layout settles.
    if (window.location.hash === "#afiliacion-info" || window.location.hash === "#form03-4p" || window.location.hash === "#name-form03-4p") {
      setTimeout(forceAffiliationScroll, 120);
    }

    // Ensure FAQ CTA always works, even when already in index.html.
    document.querySelectorAll('.faq-footer-link[href*="index.html#afiliacion-info"], .faq-footer-link[href*="#afiliacion-info"], .faq-footer-link[href*="index.html#form03-4p"], .faq-footer-link[href*="#form03-4p"]').forEach(function (link) {
      link.addEventListener("click", function (event) {
        var current = window.location.pathname.toLowerCase();
        var inIndex = current.endsWith("/index.html") || current.endsWith("index.html") || current === "/" || current === "";
        event.preventDefault();

        if (inIndex) {
          if (window.location.hash !== "#afiliacion-info") {
            history.replaceState(null, "", "#afiliacion-info");
          }
          forceAffiliationScroll();
        } else {
          window.location.href = "index.html#afiliacion-info";
        }
      });
    });

    window.addEventListener("hashchange", function () {
      if (window.location.hash === "#afiliacion-info" || window.location.hash === "#form03-4p" || window.location.hash === "#name-form03-4p") {
        setTimeout(forceAffiliationScroll, 60);
      }
    });

    window.addEventListener("load", function () {
      if (window.location.hash === "#afiliacion-info" || window.location.hash === "#form03-4p" || window.location.hash === "#name-form03-4p") {
        setTimeout(forceAffiliationScroll, 40);
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      markActiveNav();
      resetRuntimeLayoutOverrides();
      lockDesktopNavMode();
      initExclusiveDropdowns();
      initAffiliationDeepLink();
    });
  } else {
    markActiveNav();
    resetRuntimeLayoutOverrides();
    lockDesktopNavMode();
    initExclusiveDropdowns();
    initAffiliationDeepLink();
  }
})();

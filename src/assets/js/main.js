(function () {
  "use strict";

  document.documentElement.classList.add("js-enabled");

  /* Año en el footer */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* Menú móvil */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? toggle.dataset.closeLabel || "Cerrar menú" : toggle.dataset.openLabel || "Abrir menú");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", toggle.dataset.openLabel || "Abrir menú");
      }
    });
  }

  /* Filtros del portfolio */
  var filters = Array.prototype.slice.call(document.querySelectorAll(".filter"));
  var works = Array.prototype.slice.call(document.querySelectorAll(".work"));
  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      var selected = button.getAttribute("data-filter");
      filters.forEach(function (item) {
        var active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      works.forEach(function (work) {
        work.hidden = selected !== "all" && work.getAttribute("data-category") !== selected;
      });
    });
  });

  /* Aparición suave al hacer scroll */
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    reveals.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* Modal de detalle de cada trabajo */
  var modal = document.getElementById("work-modal");
  var modalContent = modal ? modal.querySelector(".modal__content") : null;
  var closeButton = modal ? modal.querySelector(".modal__close") : null;
  var lastTrigger = null;

  function buildEmbed(url) {
    if (!url) return null;
    var youtube = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{11})/);
    var vimeo = url.match(/vimeo\.com\/(\d+)/);
    var src = "";
    if (youtube) {
      src = "https://www.youtube-nocookie.com/embed/" + youtube[1];
    } else if (vimeo) {
      src = "https://player.vimeo.com/video/" + vimeo[1];
    }
    if (!src) return null;
    var iframe = document.createElement("iframe");
    iframe.src = src;
    iframe.title = "Video del proyecto";
    iframe.loading = "lazy";
    iframe.allow = "autoplay; fullscreen; picture-in-picture";
    iframe.setAttribute("allowfullscreen", "");
    return iframe;
  }

  function openModal(trigger, template) {
    if (!modal || !modalContent || !template) return;
    lastTrigger = trigger;
    modalContent.innerHTML = "";
    modalContent.appendChild(template.content.cloneNode(true));

    var videoHolder = modalContent.querySelector("[data-video]");
    if (videoHolder) {
      var embed = buildEmbed(videoHolder.getAttribute("data-video"));
      if (embed) videoHolder.insertBefore(embed, videoHolder.firstChild);
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (closeButton) closeButton.focus();
  }

  function closeModal() {
    if (!modal) return;
    if (lightbox && !lightbox.hidden) {
      closeLightbox();
      return;
    }
    modal.hidden = true;
    modalContent.innerHTML = "";
    document.body.style.overflow = "";
    lightboxImages = [];
    transitionToken++;
    if (lastTrigger) lastTrigger.focus();
  }

  /* Visor de imágenes a pantalla completa */
  var lightbox = document.getElementById("lightbox");
  var lightboxImage = lightbox ? lightbox.querySelector(".lightbox__image:not(.lightbox__image--incoming)") : null;
  var lightboxIncoming = lightbox ? lightbox.querySelector(".lightbox__image--incoming") : null;
  var lightboxCounter = lightbox ? lightbox.querySelector(".lightbox__counter") : null;
  var transitionToken = 0;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lightboxCurrent = lightbox ? lightbox.querySelector("[data-lightbox-current]") : null;
  var lightboxTotal = lightbox ? lightbox.querySelector("[data-lightbox-total]") : null;
  var prevButton = lightbox ? lightbox.querySelector("[data-lightbox-prev]") : null;
  var nextButton = lightbox ? lightbox.querySelector("[data-lightbox-next]") : null;
  var lightboxCloseButton = lightbox ? lightbox.querySelector("[data-lightbox-close]") : null;
  var lightboxImages = [];
  var lightboxIndex = 0;
  var lastLightboxFocus = null;

  function renderLightbox(direction) {
    if (!lightboxImage || !lightboxImages.length) return;
    var item = lightboxImages[lightboxIndex];
    var token = ++transitionToken;

    if (direction && !reduceMotion && lightboxIncoming) {
      var forward = direction > 0;
      lightboxIncoming.src = item.src;
      lightboxIncoming.alt = item.alt || "";
      lightboxIncoming.className = "lightbox__image lightbox__image--incoming " + (forward ? "lb-from-right" : "lb-from-left");
      lightboxImage.className = "lightbox__image " + (forward ? "lb-to-left" : "lb-to-right");
      void lightboxIncoming.offsetWidth;
      window.setTimeout(function () {
        if (token !== transitionToken) return;
        lightboxImage.src = item.src;
        lightboxImage.alt = item.alt || "";
        lightboxImage.className = "lightbox__image";
        lightboxIncoming.className = "lightbox__image lightbox__image--incoming";
        lightboxIncoming.removeAttribute("src");
      }, 500);
    } else {
      lightboxImage.src = item.src;
      lightboxImage.alt = item.alt || "";
      lightboxImage.className = "lightbox__image";
      if (lightboxIncoming) {
        lightboxIncoming.className = "lightbox__image lightbox__image--incoming";
        lightboxIncoming.removeAttribute("src");
      }
    }

    lightboxCurrent.textContent = String(lightboxIndex + 1);
    lightboxTotal.textContent = String(lightboxImages.length);
    if (lightboxCounter) {
      lightboxCounter.classList.remove("is-updating");
      void lightboxCounter.offsetWidth;
      lightboxCounter.classList.add("is-updating");
    }
    var many = lightboxImages.length > 1;
    if (prevButton) prevButton.hidden = !many;
    if (nextButton) nextButton.hidden = !many;
  }

  function finishLightbox() {
    if (!lightbox || lightbox.hidden) return;
    transitionToken++;
    lightbox.hidden = true;
    if (lightboxImage) lightboxImage.removeAttribute("src");
    if (lightboxIncoming) {
      lightboxIncoming.className = "lightbox__image lightbox__image--incoming";
      lightboxIncoming.removeAttribute("src");
    }
    if (lastLightboxFocus && document.contains(lastLightboxFocus)) lastLightboxFocus.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    if (document.fullscreenElement === lightbox && document.exitFullscreen) {
      document.exitFullscreen().catch(function () {});
    } else {
      finishLightbox();
    }
  }

  function openLightbox(index, trigger) {
    if (!lightbox || !lightboxImages.length) return;
    lightboxIndex = (index + lightboxImages.length) % lightboxImages.length;
    lastLightboxFocus = trigger || document.activeElement;
    renderLightbox(0);
    lightbox.hidden = false;
    if (lightboxCloseButton) lightboxCloseButton.focus();
    if (lightbox.requestFullscreen) lightbox.requestFullscreen().catch(function () {});
  }

  function stepLightbox(direction) {
    if (!lightboxImages.length) return;
    lightboxIndex = (lightboxIndex + direction + lightboxImages.length) % lightboxImages.length;
    renderLightbox(direction);
  }

  function collectLightboxImages() {
    if (!modalContent) return [];
    return Array.prototype.slice
      .call(modalContent.querySelectorAll(".detail__cover img, .detail__gallery img"))
      .map(function (img) {
        return { src: img.getAttribute("src"), alt: img.getAttribute("alt") || "" };
      });
  }

  function openLightboxFromImage(img) {
    lightboxImages = collectLightboxImages();
    var index = -1;
    lightboxImages.forEach(function (item, i) {
      if (item.src === img.getAttribute("src")) index = i;
    });
    openLightbox(index < 0 ? 0 : index, img);
  }

  if (modalContent) {
    modalContent.addEventListener("dblclick", function (event) {
      var img = event.target.closest(".detail__cover img, .detail__gallery img");
      if (!img) return;
      event.preventDefault();
      openLightboxFromImage(img);
    });

    var lastTap = 0;
    modalContent.addEventListener(
      "touchend",
      function (event) {
        var img = event.target.closest(".detail__cover img, .detail__gallery img");
        if (!img) return;
        var now = Date.now();
        if (now - lastTap < 350) {
          event.preventDefault();
          openLightboxFromImage(img);
          lastTap = 0;
        } else {
          lastTap = now;
        }
      },
      { passive: false }
    );
  }

  if (lightbox) {
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox || event.target.hasAttribute("data-lightbox-close")) closeLightbox();
    });
  }
  if (prevButton) prevButton.addEventListener("click", function () { stepLightbox(-1); });
  if (nextButton) nextButton.addEventListener("click", function () { stepLightbox(1); });

  document.addEventListener("fullscreenchange", function () {
    if (lightbox && !lightbox.hidden && document.fullscreenElement !== lightbox) finishLightbox();
  });

  var touchStartX = null;
  if (lightbox) {
    lightbox.addEventListener("touchstart", function (event) {
      touchStartX = event.changedTouches[0].screenX;
    }, { passive: true });
    lightbox.addEventListener("touchend", function (event) {
      if (touchStartX === null) return;
      var delta = event.changedTouches[0].screenX - touchStartX;
      if (Math.abs(delta) > 50) stepLightbox(delta < 0 ? 1 : -1);
      touchStartX = null;
    }, { passive: true });
  }

  document.querySelectorAll(".work__button").forEach(function (button) {
    button.addEventListener("click", function () {
      var article = button.closest(".work");
      var template = article ? article.querySelector(".work__detail") : null;
      openModal(button, template);
    });
  });

  if (modal) {
    modal.addEventListener("click", function (event) {
      if (event.target.hasAttribute("data-close")) closeModal();
    });
  }

  function trapFocus(event, container) {
    if (event.key !== "Tab" || !container) return;
    var candidates = container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    var focusables = Array.prototype.slice.call(candidates).filter(function (el) {
      return !el.hidden && el.getAttribute("aria-hidden") !== "true" && el.offsetParent !== null;
    });
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    } else if (!container.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
    }
  }

  document.addEventListener("keydown", function (event) {
    if (lightbox && !lightbox.hidden) {
      trapFocus(event, lightbox);
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepLightbox(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepLightbox(-1);
      }
      return;
    }
    if (modal && !modal.hidden) {
      trapFocus(event, modal);
      if (event.key === "Escape") closeModal();
    }
  });
})();

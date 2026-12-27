(function () {
  var SHOW_ONCE_PER_SESSION = true;
  var SESSION_KEY = 'portfolio_preloader_seen';
  var IMAGE_SRC = '/images/me-1.webp';
  var COUNT_DURATION = 2500;
  var HOLD_DURATION = 400;
  var EXIT_DURATION = 800;
  var MAX_WAIT_MS = 6000;

  var docEl = document.documentElement;

  function hasSeenLoader() {
    if (!SHOW_ONCE_PER_SESSION) return false;
    try {
      return sessionStorage.getItem(SESSION_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function markSeenLoader() {
    if (!SHOW_ONCE_PER_SESSION) return;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch (e) {
      // Ignore storage errors in restricted environments
    }
  }

  function clearPendingClasses() {
    docEl.classList.remove('preloader-pending');
    if (document.body) {
      document.body.classList.remove('preloader-lock');
    }
  }

  if (hasSeenLoader()) {
    clearPendingClasses();
    var existing = document.getElementById('preloader');
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
    return;
  }

  var reducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init() {
    if (!document.body) return;

    document.body.classList.add('preloader-lock');
    if (!reducedMotion) {
      docEl.classList.add('preloader-pending');
    } else {
      docEl.classList.remove('preloader-pending');
    }

    var overlay = document.getElementById('preloader');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'preloader';
      overlay.setAttribute('role', 'status');
      overlay.setAttribute('aria-live', 'polite');
      overlay.setAttribute('aria-label', 'Loading portfolio');

      var stage = document.createElement('div');
      stage.className = 'preloader-stage';

      var charWrap = document.createElement('div');
      charWrap.className = 'preloader-character';

      var baseImg = document.createElement('img');
      baseImg.src = IMAGE_SRC;
      baseImg.alt = '';
      baseImg.decoding = 'async';
      baseImg.className = 'preloader-img preloader-img-base';

      var fillImg = document.createElement('img');
      fillImg.src = IMAGE_SRC;
      fillImg.alt = '';
      fillImg.decoding = 'async';
      fillImg.className = 'preloader-img preloader-img-fill';

      charWrap.appendChild(baseImg);
      charWrap.appendChild(fillImg);
      stage.appendChild(charWrap);

      var counter = document.createElement('div');
      counter.className = 'preloader-counter';
      counter.innerHTML =
        '<span class="preloader-number">1</span><span class="preloader-percent">%</span>';

      overlay.appendChild(stage);
      overlay.appendChild(counter);
      document.body.appendChild(overlay);
    }

    if (reducedMotion) {
      overlay.classList.add('is-reduced');
    }

    var stageEl = overlay.querySelector('.preloader-stage');
    var charEl = overlay.querySelector('.preloader-character');
    var numEl = overlay.querySelector('.preloader-number');
    var finished = false;
    var pageLoaded = document.readyState === 'complete';
    var imageReady = false;
    var startTime = null;
    var rafId = 0;

    if (!pageLoaded) {
      window.addEventListener(
        'load',
        function () {
          pageLoaded = true;
        },
        { once: true }
      );
    }

    function exitLoader() {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(rafId);
      markSeenLoader();

      if (numEl) numEl.textContent = '100';

      docEl.classList.remove('preloader-pending');
      if (!reducedMotion) {
        docEl.classList.add('preloader-hero-enter');
      }

      overlay.classList.add('is-exiting');

      var cleanupDelay = reducedMotion ? 300 : EXIT_DURATION + 40;
      setTimeout(function () {
        document.body.classList.remove('preloader-lock');
        if (overlay && overlay.parentNode) {
          overlay.parentNode.removeChild(overlay);
        }
        if (!reducedMotion) {
          setTimeout(function () {
            docEl.classList.remove('preloader-hero-enter');
          }, 1200);
        }
      }, cleanupDelay);
    }

    // Hard 6-second maximum wait so the loader never gets stuck
    var failsafeTimer = setTimeout(function () {
      pageLoaded = true;
      imageReady = true;
      exitLoader();
    }, MAX_WAIT_MS);

    function startAnimation() {
      if (finished) return;
      if (stageEl) stageEl.classList.add('is-ready');

      if (reducedMotion) {
        if (numEl) numEl.textContent = '100';
        var waitReduced = function () {
          if (pageLoaded) {
            clearTimeout(failsafeTimer);
            setTimeout(exitLoader, 180);
          } else {
            setTimeout(waitReduced, 50);
          }
        };
        waitReduced();
        return;
      }

      startTime = performance.now();

      function tick(now) {
        if (finished) return;
        var elapsed = now - startTime;
        var t = Math.min(1, elapsed / COUNT_DURATION);
        // Fast start, slower settle near the end
        var eased = 1 - Math.pow(1 - t, 2.4);
        var rawValue = Math.round(1 + eased * 99);
        var ready = pageLoaded && imageReady;
        var displayValue = ready ? rawValue : Math.min(99, rawValue);

        if (numEl) numEl.textContent = String(displayValue);
        if (charEl) charEl.style.setProperty('--p', String(displayValue));

        if (t >= 1 && ready) {
          clearTimeout(failsafeTimer);
          if (numEl) numEl.textContent = '100';
          if (charEl) {
            charEl.style.setProperty('--p', '100');
          }
          setTimeout(exitLoader, HOLD_DURATION);
          return;
        }

        rafId = requestAnimationFrame(tick);
      }

      rafId = requestAnimationFrame(tick);
    }

    // Preload and decode me-1.webp before showing character and starting counter
    var preloadImg = new Image();
    var decoded = false;
    var onImageReady = function () {
      if (decoded) return;
      decoded = true;
      imageReady = true;
      startAnimation();
    };
    var onLoadOrComplete = function () {
      if (typeof preloadImg.decode === 'function') {
        preloadImg.decode().then(onImageReady, onImageReady);
      } else {
        onImageReady();
      }
    };
    preloadImg.onload = onLoadOrComplete;
    preloadImg.onerror = onImageReady;
    preloadImg.src = IMAGE_SRC;
    if (preloadImg.complete) {
      onLoadOrComplete();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();

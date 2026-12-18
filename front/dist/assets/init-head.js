(function () {
  var docEl = document.documentElement;

  // 1. Pre-paint EN locale direction & class setup
  if (/^\/en(\/|$)/i.test(window.location.pathname || '/')) {
    docEl.lang = 'en';
    docEl.dir = 'ltr';
    docEl.classList.add('lang-en');
  }

  // 2. Non-blocking deferred stylesheet activation (replaces inline onload handler)
  function activateDeferredStyles() {
    var links = document.querySelectorAll('link[data-deferred-style]');
    for (var i = 0; i < links.length; i++) {
      var link = links[i];
      if (link.media !== 'all') {
        if (link.sheet) {
          link.media = 'all';
        } else {
          link.addEventListener('load', function () {
            this.media = 'all';
          });
        }
      }
    }
  }
  activateDeferredStyles();
  document.addEventListener('DOMContentLoaded', function () {
    var links = document.querySelectorAll('link[data-deferred-style]');
    for (var i = 0; i < links.length; i++) {
      if (links[i].sheet && links[i].media !== 'all') {
        links[i].media = 'all';
      }
    }
  });

  // 3. Anti-flicker return transition scroll restoration (home & archive pages)
  var pageId = docEl.getAttribute('data-page-id');
  if (pageId !== 'home' && pageId !== 'all') {
    return;
  }

  try {
    var isReturning = sessionStorage.getItem('amin_trigger_reverse_transition') === 'true';
    var originStr = sessionStorage.getItem('amin_project_origin');
    var shouldCover = false;

    if (pageId === 'home') {
      var navEntry =
        typeof performance !== 'undefined' && performance.getEntriesByType
          ? performance.getEntriesByType('navigation')[0]
          : null;
      var isBackForward = navEntry ? navEntry.type === 'back_forward' : false;
      var hasReturnHash = sessionStorage.getItem('amin_return_hash') === 'projects';
      shouldCover = Boolean(isReturning && originStr && (isBackForward || hasReturnHash));
    } else {
      shouldCover = Boolean(isReturning && originStr);
    }

    if (shouldCover && originStr) {
      docEl.classList.add('is-returning-from-project');
      if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
      }
      var origin = JSON.parse(originStr);
      if (origin && typeof origin.scrollY === 'number' && origin.scrollY > 0) {
        window.scrollTo(0, origin.scrollY);
      }
      setTimeout(function () {
        docEl.classList.remove('is-returning-from-project');
      }, 1800);
    }
  } catch (e) {}

  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      var isRet = sessionStorage.getItem('amin_trigger_reverse_transition') === 'true';
      if (!isRet) {
        docEl.classList.remove('is-returning-from-project');
        var clones = document.querySelectorAll('.transition-clone-card');
        for (var i = 0; i < clones.length; i++) {
          clones[i].remove();
        }
      }
    }
  });
})();

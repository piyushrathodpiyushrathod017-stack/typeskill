(function () {
  'use strict';

  window.trackEvent = function trackEvent(eventName, params) {
    if (typeof gtag === "function") {
      params = params || {};
      gtag("event", eventName, params);
    }
  };

  window.addEventListener('error', function(e) {
    if (e.target && (e.target.tagName === 'IMG' || e.target.tagName === 'LINK' || e.target.tagName === 'SCRIPT')) {
      return;
    }
    console.warn('TypeSkill: A non-critical error occurred. The page will continue to function.');
    e.preventDefault();
  });

  function safeGet(key, fallback) {
    try {
      var val = localStorage.getItem(key);
      return val !== null ? JSON.parse(val) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {}
  }

  window.safeGet = safeGet;
  window.safeSet = safeSet;

  var menuToggle = document.querySelector('.menu-toggle');
  var mainNav = document.querySelector('.main-nav');

  if (menuToggle) {
    menuToggle.setAttribute('aria-controls', 'main-nav');
  }
  if (mainNav) {
    mainNav.id = 'main-nav';
  }

  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', function () {
      var isOpen = mainNav.classList.toggle('open');
      menuToggle.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', isOpen);
    });

    mainNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mainNav.classList.remove('open');
        menuToggle.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  document.querySelectorAll('.faq-question').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      if (item) {
        var isOpen = item.classList.toggle('open');
        btn.setAttribute('aria-expanded', isOpen);
      }
    });
  });

  var currentPath = window.location.pathname.split('/').pop() || 'index.html';
  var navLinks = document.querySelectorAll('.main-nav a');
  if (navLinks.length) {
    navLinks.forEach(function (link) {
      var href = link.getAttribute('href');
      if (href === currentPath) {
        link.classList.add('active');
      }
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Cookie consent: the banner markup lives in each page's HTML (static),
  // this handles the user's choice and updates Google consent mode.
  (function() {
    function initConsent() {
      var KEY = 'typeskill_cookie_consent';
      var banner = document.getElementById('cookie-banner');
      var acceptBtn = document.getElementById('cookie-accept');
      var rejectBtn = document.getElementById('cookie-reject');
      var stored = null;
      try { stored = localStorage.getItem(KEY); } catch (e) {}

      function updateConsent(granted) {
        if (typeof gtag === 'function') {
          gtag('consent', 'update', {
            'ad_storage': granted ? 'granted' : 'denied',
            'analytics_storage': granted ? 'granted' : 'denied',
            'ad_user_data': granted ? 'granted' : 'denied',
            'ad_personalization': granted ? 'granted' : 'denied'
          });
        }
        window.dispatchEvent(new CustomEvent('typeskill:consent', { detail: { granted: granted } }));
      }

      function choose(granted) {
        try { localStorage.setItem(KEY, granted ? 'accepted' : 'rejected'); } catch (e) {}
        if (banner) banner.classList.add('cookie-banner-hidden');
        updateConsent(granted);
      }

      if (stored === 'accepted' || stored === 'true') updateConsent(true);
      else if (stored === 'rejected') updateConsent(false);

      if (stored && banner) banner.classList.add('cookie-banner-hidden');

      if (acceptBtn) acceptBtn.addEventListener('click', function() { choose(true); });
      if (rejectBtn) rejectBtn.addEventListener('click', function() { choose(false); });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initConsent);
    } else {
      initConsent();
    }
  })();

  // Google sign-in is available site-wide. Pages that need it load auth.js
  // explicitly in <head>; this loader covers every other page.
  if (!window.TypeSkillAuth && !document.querySelector('script[data-ts-auth]')) {
    var authScript = document.createElement('script');
    authScript.src = 'assets/js/auth.js';
    authScript.setAttribute('data-ts-auth', 'true');
    document.head.appendChild(authScript);
  }
})();

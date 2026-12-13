/* TypeSkill — Google Sign-In, session & per-user progress.
 *
 * Uses Google Identity Services (GIS). The browser receives an ID token, which
 * is verified against Google's public signing keys before a session is created.
 * The OAuth client SECRET is deliberately NOT used here: it must never ship in
 * front-end code. See GOOGLE-AUTH-SETUP.md.
 */
(function () {
  'use strict';

  if (window.TypeSkillAuth) return;

  var CLIENT_ID = '393823830184-ptpe70v8ks5ufjcipdec5hclnf9uh5q0.apps.googleusercontent.com';
  var SESSION_KEY = 'typeskill_auth_session';
  var SESSION_TTL = 7 * 24 * 60 * 60 * 1000; // 7 days
  var HISTORY_KEY = 'typeskill_history';
  var CERTS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
  var GIS_URL = 'https://accounts.google.com/gsi/client';
  var DATA_KEYS = ['typeskill_progress', 'typeskill_lessons', 'typeskill_dashboard', HISTORY_KEY];

  var user = null;
  var jwksCache = null;
  var gisReady = false;
  var gateEl = null;
  var authCallbacks = [];
  var cssLoaded = false;

  /* ---------------- utilities ---------------- */

  function readJSON(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function base64urlToBytes(input) {
    var padded = input.replace(/-/g, '+').replace(/_/g, '/');
    while (padded.length % 4) padded += '=';
    var binary = atob(padded);
    var bytes = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
  }

  function decodeSegment(segment) {
    var bytes = base64urlToBytes(segment);
    if (typeof TextDecoder !== 'undefined') return new TextDecoder('utf-8').decode(bytes);
    return decodeURIComponent(escape(atob(segment.replace(/-/g, '+').replace(/_/g, '/'))));
  }

  function parseJwt(token) {
    try {
      var parts = token.split('.');
      if (parts.length !== 3) return null;
      return {
        header: JSON.parse(decodeSegment(parts[0])),
        payload: JSON.parse(decodeSegment(parts[1])),
        signingInput: parts[0] + '.' + parts[1],
        signature: base64urlToBytes(parts[2])
      };
    } catch (e) { return null; }
  }

  function currentPage() {
    var path = location.pathname.split('/').pop();
    return path || 'index.html';
  }

  function nextTarget() {
    try {
      var next = new URLSearchParams(location.search).get('next');
      if (!next) return null;
      var resolved = new URL(next, location.href);
      return resolved.origin === location.origin ? resolved.pathname + resolved.search + resolved.hash : null;
    } catch (e) { return null; }
  }

  function isProtected() {
    var meta = document.querySelector('meta[name="typeskill-auth"]');
    return !!meta && meta.getAttribute('content') === 'required';
  }

  /* ---------------- token verification ---------------- */

  async function getSigningKeys() {
    if (jwksCache && jwksCache.expires > Date.now()) return jwksCache.keys;
    var response = await fetch(CERTS_URL, { cache: 'no-store' });
    if (!response.ok) throw new Error('Could not reach Google to verify your sign-in.');
    var data = await response.json();
    if (!data.keys || !data.keys.length) throw new Error('Google returned no signing keys.');
    jwksCache = { keys: data.keys, expires: Date.now() + 60 * 60 * 1000 };
    return data.keys;
  }

  async function verifyIdToken(token) {
    var parsed = parseJwt(token);
    if (!parsed) throw new Error('The sign-in response was invalid. Please try again.');

    var p = parsed.payload;
    var now = Math.floor(Date.now() / 1000);
    if (p.aud !== CLIENT_ID) throw new Error('This sign-in was issued for another application.');
    if (['accounts.google.com', 'https://accounts.google.com'].indexOf(p.iss) === -1) {
      throw new Error('This sign-in was not issued by Google.');
    }
    if (!p.exp || p.exp <= now) throw new Error('Your sign-in expired. Please try again.');
    if (p.iat && p.iat > now + 60) throw new Error('The sign-in timestamp is invalid.');

    if (parsed.header.alg !== 'RS256' || !parsed.header.kid) {
      throw new Error('Unsupported sign-in signature. Please try again.');
    }
    if (!window.crypto || !crypto.subtle) {
      throw new Error('Secure sign-in requires HTTPS or localhost.');
    }

    var keys = await getSigningKeys();
    var jwk = null;
    for (var i = 0; i < keys.length; i++) {
      if (keys[i].kid === parsed.header.kid) { jwk = keys[i]; break; }
    }
    if (!jwk) throw new Error('Google could not verify your sign-in key. Please try again.');

    try {
      var key = await crypto.subtle.importKey(
        'jwk',
        { kty: jwk.kty, n: jwk.n, e: jwk.e },
        { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
        false,
        ['verify']
      );
      var encoder = new TextEncoder();
      var valid = await crypto.subtle.verify(
        'RSASSA-PKCS1-v1_5',
        key,
        parsed.signature,
        encoder.encode(parsed.signingInput)
      );
      if (!valid) throw new Error('Your sign-in could not be verified. Please try again.');
    } catch (err) {
      if (err && err.message && err.message.indexOf('verified') !== -1) throw err;
      throw new Error('Your sign-in could not be verified. Please try again.');
    }
    return p;
  }

  /* ---------------- session & progress ---------------- */

  function restoreSession() {
    try {
      var session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
      if (!session || !session.token || !session.expiresAt || session.expiresAt <= Date.now()) {
        localStorage.removeItem(SESSION_KEY);
        return;
      }
      var parsed = parseJwt(session.token);
      if (!parsed || parsed.payload.aud !== CLIENT_ID || parsed.payload.exp * 1000 <= Date.now()) {
        localStorage.removeItem(SESSION_KEY);
        return;
      }
      user = session;
    } catch (e) {
      try { localStorage.removeItem(SESSION_KEY); } catch (ignore) {}
    }
  }

  function namespace() { return 'typeskill_user_' + user.sub; }

  function pushUserData() {
    if (!user) return;
    var snapshot = {};
    DATA_KEYS.forEach(function (key) {
      var value = readJSON(key, null);
      if (value !== null) snapshot[key] = value;
    });
    writeJSON(namespace(), snapshot);
  }

  function pullUserData() {
    if (!user) return;
    var snapshot = readJSON(namespace(), null);
    if (snapshot && typeof snapshot === 'object' && Object.keys(snapshot).length) {
      DATA_KEYS.forEach(function (key) {
        if (Object.prototype.hasOwnProperty.call(snapshot, key)) {
          writeJSON(key, snapshot[key]);
        }
      });
    } else {
      // First sign-in on this device: keep any practice already done.
      pushUserData();
    }
  }

  function clearSharedProgress() {
    DATA_KEYS.forEach(function (key) {
      try { localStorage.removeItem(key); } catch (e) {}
    });
  }

  function addHistory(entry) {
    if (!entry) return;
    var history = readJSON(HISTORY_KEY, []);
    if (!Array.isArray(history)) history = [];
    var item = { at: new Date().toISOString() };
    Object.keys(entry).forEach(function (key) { item[key] = entry[key]; });
    history.unshift(item);
    writeJSON(HISTORY_KEY, history.slice(0, 120));
    pushUserData();
  }

  window.addEventListener('typeskill:test-result', function (event) {
    addHistory(Object.assign({ type: 'speed' }, event.detail || {}));
  });
  window.addEventListener('typeskill:practice-result', function (event) {
    addHistory(Object.assign({ type: 'practice' }, event.detail || {}));
  });
  window.addEventListener('typeskill:lesson-result', function (event) {
    addHistory(Object.assign({ type: 'lesson' }, event.detail || {}));
  });

  /* ---------------- auth UI ---------------- */

  function ensureCss() {
    if (cssLoaded || document.getElementById('ts-auth-ui-css')) return;
    cssLoaded = true;
    var link = document.createElement('link');
    link.id = 'ts-auth-ui-css';
    link.rel = 'stylesheet';
    link.href = 'assets/css/auth-ui.css';
    document.head.appendChild(link);
  }

  function showError(message, root) {
    var scope = root || document;
    var nodes = scope.querySelectorAll('.ts-auth-error');
    if (!nodes.length && gateEl) nodes = gateEl.querySelectorAll('.ts-auth-error');
    Array.prototype.forEach.call(nodes, function (node) {
      node.textContent = message;
      node.hidden = false;
      node.classList.add('show');
    });
  }

  function clearErrors(root) {
    var scope = root || document;
    Array.prototype.forEach.call(scope.querySelectorAll('.ts-auth-error'), function (node) {
      node.hidden = true;
      node.textContent = '';
      node.classList.remove('show');
    });
  }

  function setBusy(busy) {
    Array.prototype.forEach.call(document.querySelectorAll('.ts-auth-busy'), function (node) {
      node.disabled = busy;
      node.classList.toggle('is-busy', busy);
    });
  }

  function accountMarkup() {
    if (user) {
      var avatar = user.picture
        ? '<img class="ts-avatar" src="' + escapeHtml(user.picture) + '" alt="" referrerpolicy="no-referrer">'
        : '<span class="ts-avatar ts-avatar-fallback">' + escapeHtml((user.name || 'U').charAt(0).toUpperCase()) + '</span>';
      return avatar +
        '<span class="ts-account-name">' + escapeHtml((user.name || user.email || 'Student').split(' ')[0]) + '</span>' +
        '<span class="ts-caret" aria-hidden="true">&#9662;</span>';
    }
    return '<span class="ts-signin-dot" aria-hidden="true">G</span><span class="ts-account-name">Sign in</span>';
  }

  function buildAccountMenu() {
    var nav = document.querySelector('.main-nav');
    if (!nav) return;
    var old = document.getElementById('ts-account-nav');
    if (old) old.remove();

    var wrap = document.createElement('div');
    wrap.className = 'ts-account-menu';
    wrap.id = 'ts-account-nav';

    if (user) {
      wrap.innerHTML =
        '<button type="button" class="ts-account-trigger" aria-haspopup="true" aria-expanded="false" aria-label="Account menu">' + accountMarkup() + '</button>' +
        '<div class="ts-account-dropdown" hidden>' +
        '<div class="ts-dropdown-head"><strong>' + escapeHtml(user.name || 'Student') + '</strong><span>' + escapeHtml(user.email || '') + '</span></div>' +
        '<a href="student-dashboard.html">Dashboard</a>' +
        '<a href="report.html">My report</a>' +
        '<a href="certificate.html">Certificate</a>' +
        '<button type="button" class="ts-signout-btn">Sign out</button>' +
        '</div>';

      var trigger = wrap.querySelector('.ts-account-trigger');
      var dropdown = wrap.querySelector('.ts-account-dropdown');
      trigger.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = dropdown.hidden;
        dropdown.hidden = !open;
        trigger.setAttribute('aria-expanded', String(open));
      });
      document.addEventListener('click', function (e) {
        if (!wrap.contains(e.target)) {
          dropdown.hidden = true;
          trigger.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          dropdown.hidden = true;
          trigger.setAttribute('aria-expanded', 'false');
        }
      });
      wrap.querySelector('.ts-signout-btn').addEventListener('click', signOut);
    } else {
      var link = document.createElement('a');
      link.href = 'login.html?next=' + encodeURIComponent(currentPage());
      link.className = 'ts-signin-link';
      link.innerHTML = accountMarkup();
      link.setAttribute('aria-label', 'Sign in with Google');
      wrap.appendChild(link);
    }
    nav.appendChild(wrap);
  }

  function buildGate() {
    if (gateEl || !isProtected() || user) return;
    document.body.classList.add('ts-auth-locked');

    var gate = document.createElement('div');
    gate.className = 'ts-auth-gate';
    gate.id = 'ts-auth-gate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-labelledby', 'ts-gate-title');
    gate.innerHTML =
      '<div class="ts-gate-card">' +
      '<div class="ts-gate-lock" aria-hidden="true">&#x1F510;</div>' +
      '<p class="ts-gate-eyebrow">Your TypeSkill space</p>' +
      '<h2 id="ts-gate-title">Sign in to see your report</h2>' +
      '<p class="ts-gate-copy">Your dashboard, performance report and certificate are private. Sign in with Google to unlock them.</p>' +
      '<div class="ts-gsi" data-google-signin data-theme="filled_blue" data-shape="pill" data-text="signin_with"></div>' +
      '<p class="ts-auth-error" role="alert" hidden></p>' +
      '<p class="ts-gate-hint">No password needed &middot; Google sign-in only</p>' +
      '<div class="ts-gate-benefits">' +
      '<span>Speed test history</span><span>Lessons &amp; practice</span><span>Certificate</span>' +
      '</div>' +
      '</div>';
    document.body.appendChild(gate);
    gateEl = gate;
    renderGoogleButtons(gate);
  }

  function closeGate() {
    document.body.classList.remove('ts-auth-locked');
    if (gateEl && gateEl.parentNode) gateEl.parentNode.removeChild(gateEl);
    gateEl = null;
  }

  function fireAuth() {
    window.dispatchEvent(new CustomEvent('typeskill:auth-ready', { detail: { user: user } }));
    authCallbacks.slice().forEach(function (cb) {
      try { cb(user); } catch (e) { /* keep the page alive */ }
    });
    authCallbacks = [];
  }

  /* ---------------- Google Identity Services ---------------- */

  function renderGoogleButtons(root) {
    if (!gisReady) return;
    var googleAuth = window.google && window.google.accounts && window.google.accounts.id;
    if (!googleAuth) return;
    var targets = (root || document).querySelectorAll('[data-google-signin]');
    Array.prototype.forEach.call(targets, function (el) {
      if (el.getAttribute('data-rendered') === 'true') return;
      try {
        googleAuth.renderButton(el, {
          theme: el.getAttribute('data-theme') || 'filled_blue',
          size: el.getAttribute('data-size') || 'large',
          shape: el.getAttribute('data-shape') || 'pill',
          text: el.getAttribute('data-text') || 'signin_with',
          logo_alignment: 'left',
          width: el.getAttribute('data-width') ? parseInt(el.getAttribute('data-width'), 10) : Math.min(300, el.clientWidth || 300)
        });
        el.setAttribute('data-rendered', 'true');
      } catch (e) {
        el.innerHTML = '<button type="button" class="ts-google-fallback ts-auth-busy" data-google-fallback>Sign in with Google</button>';
      }
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-google-fallback]'), function (button) {
      if (button.getAttribute('data-bound') === 'true') return;
      button.setAttribute('data-bound', 'true');
      button.addEventListener('click', function () {
        if (gisReady) {
          window.google.accounts.id.prompt(function () {});
        } else {
          showError('Google Sign-In could not load. Check your connection and try again.');
        }
      });
    });
  }

  function initGis() {
    var googleAuth = window.google && window.google.accounts && window.google.accounts.id;
    if (!googleAuth) {
      showError('Google Sign-In could not load. Check your connection and try again.');
      return;
    }
    googleAuth.initialize({
      client_id: CLIENT_ID,
      callback: handleCredentialResponse,
      ux_mode: 'popup',
      auto_select: false,
      cancel_on_tap_outside: false,
      itp_support: true,
      context: 'signin'
    });
    gisReady = true;
    clearErrors();
    renderGoogleButtons(document);
  }

  function loadGis() {
    if (document.querySelector('script[data-ts-gis]')) return;
    var script = document.createElement('script');
    script.src = GIS_URL;
    script.async = true;
    script.defer = true;
    script.setAttribute('data-ts-gis', 'true');
    script.onload = initGis;
    script.onerror = function () {
      showError('Google Sign-In could not load. Check your connection and try again.');
    };
    document.head.appendChild(script);
  }

  async function handleCredentialResponse(response) {
    clearErrors();
    setBusy(true);
    try {
      if (!response || !response.credential) throw new Error('Google did not return a sign-in response. Please try again.');
      var payload = await verifyIdToken(response.credential);
      user = {
        sub: payload.sub,
        email: payload.email || '',
        name: payload.name || payload.email || 'Student',
        picture: payload.picture || '',
        emailVerified: !!payload.email_verified,
        token: response.credential,
        issuedAt: Date.now(),
        expiresAt: Date.now() + SESSION_TTL
      };
      writeJSON(SESSION_KEY, user);
      pullUserData();
      buildAccountMenu();
      closeGate();
      fireAuth();
      if (typeof window.trackEvent === 'function') window.trackEvent('typeskill_signin');

      var target = nextTarget();
      if (target) location.assign(target);
    } catch (err) {
      showError(err && err.message ? err.message : 'Sign-in failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function signOut() {
    pushUserData();
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
    user = null;
    clearSharedProgress();
    if (isProtected()) location.assign('login.html');
    else location.reload();
  }

  /* ---------------- boot ---------------- */

  function boot() {
    ensureCss();
    restoreSession();
    buildAccountMenu();
    if (isProtected()) {
      if (user) fireAuth();
      else buildGate();
    } else if (user) {
      fireAuth();
    }
    loadGis();

    setInterval(function () { if (user) pushUserData(); }, 10000);
    window.addEventListener('pagehide', function () { if (user) pushUserData(); });
  }

  window.TypeSkillAuth = {
    isLoggedIn: function () { return !!user; },
    getUser: function () { return user; },
    onAuth: function (callback) {
      if (typeof callback !== 'function') return;
      if (user) callback(user);
      else authCallbacks.push(callback);
    },
    signOut: signOut,
    getHistory: function () {
      var history = readJSON(HISTORY_KEY, []);
      return Array.isArray(history) ? history : [];
    },
    getProgress: function () { return readJSON('typeskill_progress', {}); },
    getLessons: function () { return readJSON('typeskill_lessons', {}); }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

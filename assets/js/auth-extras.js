/* TypeSkill — small page enhancers that personalize protected pages after sign-in. */
(function () {
  'use strict';

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function read(key, fallback) {
    try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch (e) { return fallback; }
  }

  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  function greeting() {
    var hour = new Date().getHours();
    return hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  }

  function enhanceDashboard(user) {
    var greetingEl = document.getElementById('dash-greeting');
    if (greetingEl && user) {
      greetingEl.textContent = greeting() + ', ' + (user.name || 'Student').split(' ')[0] + '! Your typing progress at a glance.';
    }

    var welcome = document.getElementById('dash-welcome');
    if (welcome && !document.getElementById('dash-report-link')) {
      var container = welcome.querySelector('.container');
      if (container) {
        var link = document.createElement('a');
        link.id = 'dash-report-link';
        link.href = 'report.html';
        link.className = 'btn btn-secondary btn-sm';
        link.style.marginTop = '14px';
        link.innerHTML = '&#x1F4C4; View full report &rarr;';
        container.appendChild(link);
      }
    }
  }

  function bestStats() {
    var progress = read('typeskill_progress', {}) || {};
    var lessons = read('typeskill_lessons', {}) || {};
    var bestWpm = Number(progress.bestWpm) || 0;
    var bestAccuracy = Number(progress.bestAccuracy) || 0;
    var completed = 0;
    Object.keys(lessons).forEach(function (key) {
      var item = lessons[key];
      if (!item) return;
      if (item.completed) completed++;
      bestWpm = Math.max(bestWpm, Number(item.bestWpm) || 0);
      bestAccuracy = Math.max(bestAccuracy, Number(item.bestAccuracy) || 0);
    });
    return { wpm: bestWpm, accuracy: bestAccuracy, completed: completed };
  }

  function enhanceCertificate(user) {
    var nameInput = document.getElementById('cert-name');
    if (nameInput && user && user.name && !nameInput.value) nameInput.value = user.name;

    var wrapper = document.querySelector('.certificate-wrapper');
    if (wrapper && user && !document.getElementById('cert-signed-note')) {
      var note = document.createElement('div');
      note.id = 'cert-signed-note';
      note.className = 'ts-cert-unlock';
      note.innerHTML = '&#x2705; Signed in as <strong>' + esc(user.name || user.email) + '</strong>. Your certificate will include your real typing results.';
      wrapper.insertBefore(note, wrapper.firstChild);
    }

    var content = document.getElementById('certificate-content');
    if (content && !document.getElementById('cert-stats')) {
      var stats = bestStats();
      var row = document.createElement('div');
      row.id = 'cert-stats';
      row.className = 'ts-cert-stats';
      row.innerHTML =
        '<span>' + stats.wpm + ' WPM</span>' +
        '<span>' + stats.accuracy + '% accuracy</span>' +
        '<span>' + stats.completed + ' lessons completed</span>';
      var footer = content.querySelector('.certificate-footer');
      if (footer) content.insertBefore(row, footer);
      else content.appendChild(row);
    }

    var generate = document.getElementById('cert-generate');
    if (generate && user && !generate.getAttribute('data-ts-count')) {
      generate.setAttribute('data-ts-count', 'true');
      generate.addEventListener('click', function () {
        var name = nameInput && nameInput.value ? nameInput.value.trim() : '';
        if (!name) return;
        var today = new Date().toISOString().slice(0, 10);
        var progress = read('typeskill_progress', {}) || {};
        if (progress.tsCertCountDate !== today) {
          progress.tsCertCountDate = today;
          progress.certificates = (Number(progress.certificates) || 0) + 1;
          write('typeskill_progress', progress);
          window.dispatchEvent(new CustomEvent('typeskill:certificate', { detail: { name: name, at: new Date().toISOString() } }));
        }
      });
    }
  }

  function onAuth(user) {
    if (!user) return;
    if (document.getElementById('dash-greeting')) enhanceDashboard(user);
    if (document.getElementById('cert-generate')) enhanceCertificate(user);
  }

  function init() {
    if (window.TypeSkillAuth) window.TypeSkillAuth.onAuth(onAuth);
    window.addEventListener('typeskill:auth-ready', function (event) {
      onAuth(event.detail && event.detail.user);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

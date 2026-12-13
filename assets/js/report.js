/* TypeSkill — personalized report, rendered only for a signed-in user. */
(function () {
  'use strict';

  var TOTAL_LESSONS = 30;
  var SPEED_GOAL = 60;
  var ACCURACY_GOAL = 95;

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function el(id) { return document.getElementById(id); }

  function number(value, fallback) {
    var n = Number(value);
    return isFinite(n) ? n : (fallback || 0);
  }

  function safeGet(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  function formatDate(iso, withTime) {
    try {
      var d = new Date(iso);
      var options = withTime
        ? { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }
        : { month: 'long', day: 'numeric', year: 'numeric' };
      return d.toLocaleDateString('en-US', options);
    } catch (e) { return ''; }
  }

  function collect() {
    var progress = safeGet('typeskill_progress', {}) || {};
    var lessons = safeGet('typeskill_lessons', {}) || {};
    var history = [];
    try {
      if (window.TypeSkillAuth) history = window.TypeSkillAuth.getHistory() || [];
      else history = safeGet('typeskill_history', []) || [];
    } catch (e) { history = safeGet('typeskill_history', []) || []; }
    if (!Array.isArray(history)) history = [];

    var completed = 0;
    var lessonWpm = 0;
    var lessonAccuracy = 0;
    Object.keys(lessons).forEach(function (key) {
      var item = lessons[key];
      if (!item) return;
      if (item.completed) completed++;
      lessonWpm = Math.max(lessonWpm, number(item.bestWpm));
      lessonAccuracy = Math.max(lessonAccuracy, number(item.bestAccuracy));
    });

    var historyWpm = 0;
    var historyAccuracy = 0;
    history.forEach(function (item) {
      historyWpm = Math.max(historyWpm, number(item && item.wpm));
      historyAccuracy = Math.max(historyAccuracy, number(item && item.accuracy));
    });

    return {
      user: window.TypeSkillAuth ? window.TypeSkillAuth.getUser() : null,
      progress: progress,
      history: history,
      completed: completed,
      bestWpm: Math.max(number(progress.bestWpm), lessonWpm, historyWpm),
      bestAccuracy: Math.max(number(progress.bestAccuracy), lessonAccuracy, historyAccuracy),
      tests: number(progress.totalTests),
      practices: number(progress.totalPractices),
      streak: number(progress.streak),
      games: number(progress.totalGames),
      gameScore: number(progress.bestGameScore),
      certificates: number(progress.certificates)
    };
  }

  function levelFor(wpm, accuracy) {
    if (wpm >= 60 && accuracy >= 90) return { label: 'Advanced typist', icon: '&#x1F680;' };
    if (wpm >= 40) return { label: 'Confident typist', icon: '&#x26A1;' };
    if (wpm >= 20) return { label: 'Building speed', icon: '&#x1F4C8;' };
    return { label: 'Getting started', icon: '&#x1F331;' };
  }

  function renderIdentity(data) {
    var user = data.user;
    var name = user && user.name ? user.name : 'Student';
    var email = user && user.email ? user.email : '';
    var nameEl = el('report-name');
    if (nameEl) nameEl.textContent = name + (email ? '  ·  ' + email : '');

    var avatar = el('report-avatar');
    var fallback = el('report-avatar-fallback');
    if (user && user.picture && avatar) {
      avatar.src = user.picture;
      avatar.hidden = false;
      if (fallback) fallback.hidden = true;
    } else if (fallback) {
      fallback.textContent = esc(name.charAt(0).toUpperCase());
      fallback.hidden = false;
      if (avatar) avatar.hidden = true;
    }

    var dateEl = el('report-date');
    if (dateEl) dateEl.textContent = 'Generated ' + formatDate(new Date().toISOString());

    var level = levelFor(data.bestWpm, data.bestAccuracy);
    var levelEl = el('report-level');
    if (levelEl) levelEl.innerHTML = level.icon + ' Level: ' + esc(level.label);
  }

  function renderStats(data) {
    var container = el('report-stats');
    if (!container) return;
    var sessions = data.tests + data.practices;
    var items = [
      { value: data.bestWpm, label: 'Best speed (WPM)', icon: '&#x26A1;', tint: '#DBEAFE' },
      { value: data.bestAccuracy + '%', label: 'Best accuracy', icon: '&#x2713;', tint: '#DCFCE7' },
      { value: data.completed + '/' + TOTAL_LESSONS, label: 'Lessons completed', icon: '&#x1F4DA;', tint: '#EDE9FE' },
      { value: data.practices, label: 'Practice sessions', icon: '&#x1F3AF;', tint: '#FFEDD5' },
      { value: data.tests, label: 'Speed tests taken', icon: '&#x23F1;', tint: '#E0F2FE' },
      { value: data.streak + 'd', label: 'Practice streak', icon: '&#x1F525;', tint: '#FCE7F3' }
    ];
    container.innerHTML = items.map(function (item) {
      return '<div class="ts-report-stat" style="--tint:' + item.tint + '">' +
        '<div class="ts-stat-icon" aria-hidden="true">' + item.icon + '</div>' +
        '<span class="ts-stat-value">' + esc(item.value) + '</span>' +
        '<span class="ts-stat-label">' + esc(item.label) + '</span>' +
        (sessions > 0 ? '<span class="ts-stat-delta">From ' + sessions + ' recorded session' + (sessions === 1 ? '' : 's') + '</span>' : '') +
        '</div>';
    }).join('');
  }

  function chartMarkup(history) {
    var points = (history || []).filter(function (item) {
      return item && isFinite(Number(item.wpm)) && Number(item.wpm) > 0;
    }).slice(0, 10).reverse();

    if (points.length < 2) {
      return '<div class="ts-empty-chart">' +
        '<div><div class="ts-empty-icon" aria-hidden="true">&#x1F4C8;</div>' +
        '<h3>Take two speed tests to see your trend</h3>' +
        '<p>Your results will draw a line here so you can watch your speed climb with practice.</p>' +
        '<a href="speed-test.html" class="btn btn-primary">Take a speed test</a></div></div>';
    }

    var width = 600, height = 220, left = 36, right = 16, top = 16, bottom = 30;
    var plotW = width - left - right;
    var plotH = height - top - bottom;
    var maxWpm = Math.max(20, Math.ceil(Math.max.apply(null, points.map(function (p) { return number(p.wpm); })) / 10) * 10 + 10);

    var x = function (i) { return left + (points.length === 1 ? plotW / 2 : (i * plotW) / (points.length - 1)); };
    var yWpm = function (v) { return top + plotH - (number(v) / maxWpm) * plotH; };
    var yAcc = function (v) { return top + plotH - (Math.min(100, number(v)) / 100) * plotH; };

    var wpmCoords = points.map(function (p, i) { return { x: x(i), y: yWpm(p.wpm) }; });
    var accCoords = points.map(function (p, i) { return { x: x(i), y: yAcc(p.accuracy) }; });
    var wpmPath = wpmCoords.map(function (p, i) { return (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' ');
    var accPath = accCoords.map(function (p, i) { return (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1); }).join(' ');
    var areaPath = wpmPath + ' L' + wpmCoords[wpmCoords.length - 1].x.toFixed(1) + ' ' + (top + plotH) + ' L' + wpmCoords[0].x.toFixed(1) + ' ' + (top + plotH) + ' Z';

    var grid = '';
    [0, 0.5, 1].forEach(function (fraction) {
      var gy = top + plotH * fraction;
      grid += '<line class="ts-chart-grid" x1="' + left + '" y1="' + gy + '" x2="' + (width - right) + '" y2="' + gy + '"></line>';
      grid += '<text class="ts-chart-label" x="4" y="' + (gy + 4) + '">' + Math.round(maxWpm * (1 - fraction)) + '</text>';
    });

    var labels = points.map(function (p, i) {
      if (points.length > 6 && i % 2 !== 0 && i !== points.length - 1) return '';
      var d = new Date(p.at);
      var label = isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' });
      return '<text class="ts-chart-label" x="' + x(i) + '" y="' + (height - 8) + '" text-anchor="middle">' + esc(label) + '</text>';
    }).join('');

    var dots = wpmCoords.map(function (p) {
      return '<circle class="ts-chart-dot" cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="4"></circle>';
    }).join('');

    return '<svg class="ts-chart" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Typing speed and accuracy over your recent sessions">' +
      '<defs><linearGradient id="tsChartFill" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#2563EB" stop-opacity="0.22"></stop>' +
      '<stop offset="100%" stop-color="#2563EB" stop-opacity="0"></stop></linearGradient></defs>' +
      grid +
      '<path class="ts-chart-area" d="' + areaPath + '"></path>' +
      '<path class="ts-chart-accuracy" d="' + accPath + '"></path>' +
      '<path class="ts-chart-line" d="' + wpmPath + '"></path>' +
      dots + labels +
      '</svg>' +
      '<div class="ts-chart-legend"><span><i></i> WPM (left axis)</span><span><i class="acc"></i> Accuracy %</span></div>';
  }

  function renderTimeline(data) {
    var list = el('report-timeline');
    if (!list) return;
    var items = data.history.slice(0, 8);
    if (!items.length) {
      list.innerHTML = '<li><strong>No sessions yet</strong><p>Your speed tests, practice rounds and lessons will appear here.</p></li>';
      return;
    }
    var names = { speed: 'Speed test', practice: 'Word practice', lesson: 'Lesson' };
    list.innerHTML = items.map(function (item) {
      var type = names[item.type] || 'Practice';
      var detail = [];
      if (item.wpm != null) detail.push(number(item.wpm) + ' WPM');
      if (item.accuracy != null) detail.push(number(item.accuracy) + '% accuracy');
      if (item.lessonId) detail.push('Lesson ' + esc(item.lessonId));
      if (item.mode) detail.push(item.mode + '-minute test');
      return '<li data-type="' + esc(item.type || '') + '">' +
        '<strong>' + esc(type) + (detail.length ? ' &middot; ' + esc(detail.join(' · ')) : '') + '</strong>' +
        '<time>' + esc(formatDate(item.at, true)) + '</time></li>';
    }).join('');
  }

  function goalRow(title, value, target, unit, foot, tone) {
    var pct = Math.min(100, Math.round((number(value) / target) * 100));
    return '<div class="ts-goal-row">' +
      '<div class="ts-goal-top"><strong>' + esc(title) + '</strong><span>' + esc(value) + esc(unit) + ' / ' + esc(target) + esc(unit) + '</span></div>' +
      '<div class="ts-goal-track"><div class="ts-goal-fill ' + (tone || '') + '" style="width:' + pct + '%"></div></div>' +
      '<div class="ts-goal-foot">' + esc(foot) + '</div></div>';
  }

  function renderGoals(data) {
    var container = el('report-goals');
    if (!container) return;
    container.innerHTML =
      goalRow('Typing speed', data.bestWpm, SPEED_GOAL, ' WPM', data.bestWpm >= SPEED_GOAL ? 'Goal reached — keep your streak alive!' : Math.max(0, SPEED_GOAL - data.bestWpm) + ' WPM to go', '') +
      goalRow('Accuracy', data.bestAccuracy, ACCURACY_GOAL, '%', data.bestAccuracy >= ACCURACY_GOAL ? 'Sharp and accurate. Nice work!' : 'Aim for ' + ACCURACY_GOAL + '% before pushing speed', 'green') +
      goalRow('Lessons', data.completed, TOTAL_LESSONS, '', data.completed >= TOTAL_LESSONS ? 'Course complete!' : (TOTAL_LESSONS - data.completed) + ' lessons left', 'orange') +
      goalRow('Consistency', data.streak, 7, ' days', data.streak >= 7 ? 'A full week of practice!' : 'Practice 7 days in a row to build the habit', '');
  }

  function adviceItem(icon, title, text, link, label) {
    return '<div class="ts-advice-item"><span class="ts-advice-icon" aria-hidden="true">' + icon + '</span>' +
      '<div><strong>' + esc(title) + '</strong><p>' + esc(text) + '</p>' +
      '<a href="' + esc(link) + '">' + esc(label) + ' &rarr;</a></div></div>';
  }

  function renderAdvice(data) {
    var container = el('report-advice');
    if (!container) return;
    var items = [];

    if (data.bestWpm < 20) {
      items.push(adviceItem('&#x2328;', 'Build your foundations', 'Start with the home-row lessons. Correct finger placement grows speed faster than rushing.', 'lessons.html', 'Start lessons'));
    } else if (data.bestWpm < SPEED_GOAL) {
      var gap = SPEED_GOAL - data.bestWpm;
      items.push(adviceItem('&#x26A1;', 'Close the ' + gap + ' WPM gap', 'Two short word-practice rounds a day are the quickest way to add speed without losing accuracy.', 'typing-practice.html', 'Practice now'));
    } else {
      items.push(adviceItem('&#x1F680;', 'Maintain your edge', 'You have reached the speed goal. Keep one timed test a week to hold your level.', 'speed-test.html', 'Take a test'));
    }

    if (data.bestAccuracy < ACCURACY_GOAL) {
      items.push(adviceItem('&#x2713;', 'Fix accuracy first', 'Accuracy below ' + ACCURACY_GOAL + '% usually means a few stubborn keys. The accuracy test shows exactly which ones.', 'accuracy-test.html', 'Check accuracy'));
    } else {
      items.push(adviceItem('&#x2713;', 'Accuracy is solid', 'Your accuracy is ' + data.bestAccuracy + '% — you can safely push for more speed.', 'speed-test.html', 'Push your speed'));
    }

    if (data.completed < TOTAL_LESSONS) {
      items.push(adviceItem('&#x1F4DA;', 'Continue the course', 'You have finished ' + data.completed + ' of ' + TOTAL_LESSONS + ' lessons. Finish the next one to keep your progress moving.', 'lessons.html', 'Next lesson'));
    }

    if (data.streak < 7) {
      items.push(adviceItem('&#x1F525;', 'Protect your streak', 'A ' + data.streak + '-day streak is a great start. Five focused minutes a day beats one long session.', 'student-dashboard.html', 'See dashboard'));
    }

    items.push(adviceItem('&#x1F3C6;', 'Claim your certificate', 'Print a personalized certificate with your name and real results once you are happy with your progress.', 'certificate.html', 'Get certificate'));

    container.innerHTML = items.join('');
  }

  function renderBadges(data) {
    var container = el('report-badges');
    if (!container) return;
    var badges = [
      { icon: '&#x1F331;', name: 'First step', desc: 'Complete a lesson', earned: data.completed >= 1 },
      { icon: '&#x26A1;', name: 'Speed builder', desc: 'Reach 20 WPM', earned: data.bestWpm >= 20 },
      { icon: '&#x2713;', name: 'Sharp shooter', desc: '90% accuracy', earned: data.bestAccuracy >= 90 },
      { icon: '&#x1F525;', name: 'On a roll', desc: '7-day streak', earned: data.streak >= 7 },
      { icon: '&#x1F3AE;', name: 'Player', desc: 'Play a typing game', earned: data.games >= 1 },
      { icon: '&#x1F3C6;', name: 'Certificate', desc: 'Print your proof', earned: data.certificates >= 1 }
    ];
    container.innerHTML = badges.map(function (b) {
      return '<div class="ts-badge-card' + (b.earned ? ' earned' : '') + '">' +
        '<span class="ts-badge-icon" aria-hidden="true">' + b.icon + '</span>' +
        '<strong>' + esc(b.name) + '</strong><small>' + esc(b.desc) + '</small></div>';
    }).join('');
  }

  function render() {
    var data = collect();
    renderIdentity(data);
    renderStats(data);
    renderGoals(data);
    renderAdvice(data);
    renderTimeline(data);
    renderBadges(data);
    var chart = el('report-chart');
    if (chart) chart.innerHTML = chartMarkup(data.history);
  }

  function init() {
    var printBtn = el('report-print');
    if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

    if (window.TypeSkillAuth && window.TypeSkillAuth.isLoggedIn()) {
      render();
    } else if (window.TypeSkillAuth) {
      window.TypeSkillAuth.onAuth(render);
    } else {
      render();
    }

    window.addEventListener('typeskill:auth-ready', render);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

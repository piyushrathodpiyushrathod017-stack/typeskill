(function () {
  'use strict';

  function safeGet(key, fallback) {
    try {
      var val = localStorage.getItem(key);
      return val ? JSON.parse(val) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function safeSet(key, data) {
    try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) {}
  }

  function number(value, fallback) {
    var n = Number(value);
    return isFinite(n) ? n : (fallback || 0);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch (e) { return ''; }
  }

  /* Recorded test / practice rounds. Auth.js keeps this per signed-in user. */
  function getHistory() {
    try {
      if (window.TypeSkillAuth && typeof window.TypeSkillAuth.getHistory === 'function') {
        var h = window.TypeSkillAuth.getHistory();
        if (Array.isArray(h)) return h;
      }
    } catch (e) {}
    var fallback = safeGet('typeskill_history', []);
    return Array.isArray(fallback) ? fallback : [];
  }

  /* A "session" = one completed speed test or practice round.
   * Counters are authoritative (history is capped at 120 entries); history is
   * only a fallback for older data that predates the counters. */
  function countSessions(data, history) {
    var counted = number(data.totalTests) + number(data.totalPractices);
    return Math.max(counted, history.length);
  }

  function updateGreeting() {
    var el = document.getElementById('dash-greeting');
    if (!el) return;
    var h = new Date().getHours();
    var msg = 'Good ';
    if (h < 12) msg += 'morning';
    else if (h < 17) msg += 'afternoon';
    else msg += 'evening';

    var user = null;
    try {
      if (window.TypeSkillAuth && typeof window.TypeSkillAuth.getUser === 'function') {
        user = window.TypeSkillAuth.getUser();
      }
    } catch (e) {}
    if (user && user.name) msg += ', ' + String(user.name).split(' ')[0];

    el.textContent = msg + '! Your typing progress at a glance.';
  }

  function updateBadges() {
    var data = safeGet('typeskill_progress', {});
    var lessons = safeGet('typeskill_lessons', {});
    var badges = {
      'first-lesson': false,
      'accuracy-starter': false,
      'speed-builder': false,
      'streak-7': false,
      'game-starter': false
    };

    var completedCount = 0;
    var bestAccuracy = 0;
    var bestWpm = 0;
    for (var k in lessons) {
      if (lessons[k] && lessons[k].completed) completedCount++;
      if (lessons[k] && lessons[k].bestAccuracy && lessons[k].bestAccuracy > bestAccuracy) bestAccuracy = lessons[k].bestAccuracy;
      if (lessons[k] && lessons[k].bestWpm && lessons[k].bestWpm > bestWpm) bestWpm = lessons[k].bestWpm;
    }

    if (completedCount >= 1) badges['first-lesson'] = true;
    if (bestAccuracy >= 90) badges['accuracy-starter'] = true;
    if (bestWpm >= 20) badges['speed-builder'] = true;
    if ((data.streak || 0) >= 7) badges['streak-7'] = true;
    if ((data.totalGames || 0) >= 1) badges['game-starter'] = true;

    var items = document.querySelectorAll('.badge-item');
    items.forEach(function(item) {
      var badge = item.getAttribute('data-badge');
      if (badges[badge]) {
        item.classList.add('earned');
        item.classList.remove('locked');
      } else {
        item.classList.add('locked');
        item.classList.remove('earned');
      }
    });
  }

  function updateActivity(sessions) {
    var data = safeGet('typeskill_progress', {});
    var lessons = safeGet('typeskill_lessons', {});
    var listEl = document.getElementById('activity-list');
    if (!listEl) return;

    var activities = [];

    var lastPractice = data.lastPractice;
    if (lastPractice) {
      try {
        var d = new Date(lastPractice);
        activities.push({ text: 'Last practice: ' + d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), color: 'green' });
      } catch(e) {}
    }

    if (sessions > 0) {
      activities.push({ text: sessions + ' session' + (sessions > 1 ? 's' : '') + ' completed', color: 'blue' });
      var tests = number(data.totalTests);
      var practices = number(data.totalPractices);
      if (tests > 0 || practices > 0) {
        activities.push({
          text: tests + ' speed test' + (tests === 1 ? '' : 's') + ' &middot; ' +
            practices + ' practice round' + (practices === 1 ? '' : 's'),
          color: 'blue'
        });
      }
    }

    var games = data.totalGames || 0;
    if (games > 0) activities.push({ text: games + ' game' + (games > 1 ? 's' : '') + ' played', color: 'orange' });

    var completedCount = 0;
    for (var k in lessons) {
      if (lessons[k] && lessons[k].completed) completedCount++;
    }
    if (completedCount > 0) activities.push({ text: completedCount + ' lesson' + (completedCount > 1 ? 's' : '') + ' completed', color: 'green' });

    if (activities.length === 0) {
      activities.push({ text: 'No activity yet. Start practicing!', color: 'blue' });
    }

    listEl.innerHTML = '';
    activities.forEach(function(a) {
      var item = document.createElement('div');
      item.className = 'activity-item';
      item.innerHTML = '<span class="activity-dot ' + a.color + '"></span>' + a.text;
      listEl.appendChild(item);
    });
  }

  function updateProgressBars() {
    var lessons = safeGet('typeskill_lessons', {});
    var data = safeGet('typeskill_progress', {});
    var totalLessons = 30;

    var completedCount = 0;
    var bestWpm = 0;
    var bestAccuracy = 0;
    for (var k in lessons) {
      if (lessons[k] && lessons[k].completed) completedCount++;
      if (lessons[k] && lessons[k].bestWpm && lessons[k].bestWpm > bestWpm) bestWpm = lessons[k].bestWpm;
      if (lessons[k] && lessons[k].bestAccuracy && lessons[k].bestAccuracy > bestAccuracy) bestAccuracy = lessons[k].bestAccuracy;
    }

    var testWpm = data.bestWpm || 0;
    var testAccuracy = data.bestAccuracy || 0;
    var overallBestWpm = Math.max(bestWpm, testWpm);
    var overallBestAccuracy = Math.max(bestAccuracy, testAccuracy);

    var lessonPct = Math.round((completedCount / totalLessons) * 100);
    var speedPct = Math.min(100, Math.round((overallBestWpm / 60) * 100));
    var accuracyPct = Math.min(100, overallBestAccuracy);

    var bar1 = document.getElementById('progress-lessons-bar');
    var bar2 = document.getElementById('progress-speed-bar');
    var bar3 = document.getElementById('progress-accuracy-bar');
    var text1 = document.getElementById('progress-lessons-pct');
    var text2 = document.getElementById('progress-speed-text');
    var text3 = document.getElementById('progress-accuracy-text');

    if (bar1) bar1.style.width = lessonPct + '%';
    if (bar2) bar2.style.width = speedPct + '%';
    if (bar3) bar3.style.width = accuracyPct + '%';
    if (text1) text1.textContent = lessonPct + '%';
    if (text2) text2.textContent = overallBestWpm + ' WPM';
    if (text3) text3.textContent = overallBestAccuracy + '%';
  }

  function updateSuggestion() {
    var data = safeGet('typeskill_progress', {});
    var lessons = safeGet('typeskill_lessons', {});
    var completedCount = 0;
    var lastLessonId = null;
    for (var k in lessons) {
      if (lessons[k] && lessons[k].completed) { completedCount++; lastLessonId = k; }
    }

    var sugEl = document.getElementById('dash-suggestion');
    if (!sugEl) return;

    if (completedCount === 0) {
      sugEl.innerHTML = '&#x1F4A1; Start your first lesson to begin tracking progress';
    } else {
      sugEl.innerHTML = '&#x1F4A1; ' + completedCount + ' lessons done — ' + (data.streak || 0) + ' day streak. Keep going!';
    }
  }

  function renderRecentSessions(history) {
    var listEl = document.getElementById('recent-sessions-list');
    if (!listEl) return;

    var rows = (history || []).slice(0, 5).map(function (item) {
      if (!item) return '';
      var type = item.type === 'lesson' ? 'Lesson'
        : item.type === 'practice' ? 'Practice'
        : 'Speed test';
      var color = item.type === 'lesson' ? 'green'
        : item.type === 'practice' ? 'orange'
        : 'blue';
      var wpm = number(item.wpm);
      var accuracy = number(item.accuracy);
      var detail = wpm > 0 ? wpm + ' WPM &middot; ' + accuracy + '% accuracy' : accuracy + '% accuracy';
      var date = formatDate(item.at);
      return '<div class="activity-item">' +
        '<span class="activity-dot ' + color + '"></span>' +
        '<span>' + type + ' &mdash; ' + detail + '</span>' +
        '<span class="session-date">' + esc(date) + '</span>' +
        '</div>';
    }).filter(Boolean);

    if (!rows.length) {
      rows.push('<div class="activity-item"><span class="activity-dot blue"></span>' +
        '<span>No sessions recorded yet. Take a speed test to start.</span></div>');
    }
    listEl.innerHTML = rows.join('');
  }

  function loadDashboard() {
    var data = safeGet('typeskill_progress', {});
    var lessons = safeGet('typeskill_lessons', {});
    var history = getHistory();
    var sessions = countSessions(data, history);

    var completedCount = 0;
    var bestLessonWpm = 0;
    var bestLessonAccuracy = 0;
    for (var k in lessons) {
      if (lessons[k] && lessons[k].completed) completedCount++;
      if (lessons[k] && lessons[k].bestWpm && lessons[k].bestWpm > bestLessonWpm) bestLessonWpm = lessons[k].bestWpm;
      if (lessons[k] && lessons[k].bestAccuracy && lessons[k].bestAccuracy > bestLessonAccuracy) bestLessonAccuracy = lessons[k].bestAccuracy;
    }

    var historyWpm = 0;
    var historyAccuracy = 0;
    history.forEach(function (item) {
      if (!item) return;
      historyWpm = Math.max(historyWpm, number(item.wpm));
      historyAccuracy = Math.max(historyAccuracy, number(item.accuracy));
    });

    var hasData = completedCount > 0 || sessions > 0 ||
      (data.bestWpm || 0) > 0 || (data.totalGames || 0) > 0;

    var emptyEl = document.getElementById('dash-empty');
    var contentEl = document.getElementById('dash-content');
    if (emptyEl) emptyEl.classList.toggle('hidden', hasData);
    if (contentEl) contentEl.classList.toggle('hidden', !hasData);

    if (!hasData) return;

    var bestWpm = Math.max(number(data.bestWpm), bestLessonWpm, historyWpm);
    var bestAccuracy = Math.max(number(data.bestAccuracy), bestLessonAccuracy, historyAccuracy);

    var elSessions = document.getElementById('dash-sessions');
    var elWpm = document.getElementById('dash-wpm');
    var elAccuracy = document.getElementById('dash-accuracy');
    var elLessons = document.getElementById('dash-lessons');
    var elTests = document.getElementById('dash-tests');
    var elStreak = document.getElementById('dash-streak');
    var elGames = document.getElementById('dash-games');
    var elCerts = document.getElementById('dash-certificates');

    if (elSessions) elSessions.textContent = sessions;
    if (elWpm) elWpm.textContent = bestWpm || 0;
    if (elAccuracy) elAccuracy.textContent = (bestAccuracy || 0) + '%';
    if (elLessons) elLessons.textContent = completedCount || 0;
    if (elTests) elTests.textContent = number(data.totalTests);
    if (elStreak) elStreak.textContent = (data.streak || 0) + ' days';
    if (elGames) elGames.textContent = data.bestGameScore || 0;
    if (elCerts) elCerts.textContent = data.certificates || 0;

    updateBadges();
    updateActivity(sessions);
    updateProgressBars();
    updateSuggestion();
    renderRecentSessions(history);
  }

  window.saveProgress = function(extra) {
    try {
      var today = new Date().toISOString().split('T')[0];
      var data = safeGet('typeskill_progress', {});
      var lastPractice = data.lastPractice;
      data.lastPractice = today;

      if (lastPractice) {
        var lastDate = new Date(lastPractice);
        var todayDate = new Date(today);
        lastDate.setHours(0,0,0,0);
        todayDate.setHours(0,0,0,0);
        var diff = Math.round((todayDate - lastDate) / (1000 * 60 * 60 * 24));
        if (diff === 1) {
          data.streak = (data.streak || 0) + 1;
        } else if (diff > 1) {
          data.streak = 0;
        }
      } else {
        data.streak = (data.streak || 0) + 1;
      }

      if (extra) {
        for (var key in extra) {
          if (extra.hasOwnProperty(key)) data[key] = extra[key];
        }
      }

      safeSet('typeskill_progress', data);
    } catch(e) {}
  };

  function bootDashboard() {
    updateGreeting();
    loadDashboard();
    /* Re-render when a sign-in completes on this page (e.g. via the auth gate). */
    try {
      if (window.TypeSkillAuth && typeof window.TypeSkillAuth.onAuth === 'function') {
        window.TypeSkillAuth.onAuth(function () {
          updateGreeting();
          loadDashboard();
        });
      }
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootDashboard);
  } else {
    bootDashboard();
  }
})();
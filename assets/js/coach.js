/* TypeSkill — turns every test result into feedback and a next practice step. */
(function () {
  'use strict';

  var baselineBest = 0;
  var lastToast = null;

  function read(key, fallback) {
    try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch (e) { return fallback; }
  }

  function currentBest() {
    var progress = read('typeskill_progress', {}) || {};
    var lessons = read('typeskill_lessons', {}) || {};
    var best = Number(progress.bestWpm) || 0;
    Object.keys(lessons).forEach(function (key) {
      if (lessons[key]) best = Math.max(best, Number(lessons[key].bestWpm) || 0);
    });
    return best;
  }

  function nextLevel(wpm) {
    var levels = [20, 40, 60, 80, 100];
    for (var i = 0; i < levels.length; i++) {
      if (wpm < levels[i]) return { target: levels[i], gap: levels[i] - wpm };
    }
    return { target: 120, gap: 120 - wpm };
  }

  function addBestChip() {
    if (document.getElementById('ts-best-chip')) return;
    var header = document.querySelector('.page-header .container');
    if (!header) return;
    var chip = document.createElement('span');
    chip.id = 'ts-best-chip';
    chip.className = 'ts-best-chip';
    chip.style.marginTop = '12px';
    header.appendChild(chip);
  }

  function updateChip() {
    var chip = document.getElementById('ts-best-chip');
    if (!chip) return;
    var best = currentBest();
    chip.innerHTML = best > 0 ? '&#x1F3C6; Your best: <strong>' + best + ' WPM</strong>' : '&#x1F3AF; Your journey starts here';
  }

  function addBanner(wpm, accuracy, isBest, level) {
    var card = document.getElementById('result-card') || document.getElementById('word-result');
    if (!card || document.getElementById('ts-coach-banner')) return;
    var banner = document.createElement('div');
    banner.id = 'ts-coach-banner';
    banner.className = 'ts-coach-banner';
    banner.innerHTML = isBest
      ? '<strong>&#x1F680; New personal best — ' + wpm + ' WPM!</strong>' +
        'That is real progress. ' + (level.gap > 0 ? 'Just ' + level.gap + ' WPM more for ' + level.target + ' WPM.' : 'You are past the ' + level.target + ' WPM mark.') +
        ' <a href="typing-practice.html">Keep the momentum with practice &rarr;</a>'
      : '<strong>' + wpm + ' WPM &middot; ' + accuracy + '% accuracy</strong>' +
        'Your best is ' + baselineBest + ' WPM. ' + (level.gap > 0 ? level.gap + ' WPM to the next level.' : 'You are at the top level — maintain it with a test a week.') +
        ' <a href="typing-practice.html">Do a short practice round &rarr;</a>';
    card.appendChild(banner);
  }

  function showToast(wpm, accuracy, isBest, level) {
    if (lastToast && lastToast.parentNode) lastToast.parentNode.removeChild(lastToast);
    var toast = document.createElement('div');
    toast.className = 'ts-coach-toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML =
      '<button type="button" aria-label="Dismiss">&times;</button>' +
      '<strong>' + (isBest ? '&#x1F680; New personal best: ' + wpm + ' WPM' : 'Result saved: ' + wpm + ' WPM') + '</strong>' +
      '<p>' + (isBest
        ? 'Nice work! ' + (level.gap > 0 ? level.gap + ' WPM until the next level.' : 'You are at the top level.') + ' See the full picture in your report.'
        : 'Your best is ' + baselineBest + ' WPM. A few minutes of practice is the fastest way up.') +
        ' <a href="report.html">Open report</a></p>';
    document.body.appendChild(toast);
    lastToast = toast;
    toast.querySelector('button').addEventListener('click', function () {
      toast.parentNode.removeChild(toast);
      lastToast = null;
    });
    setTimeout(function () {
      if (lastToast === toast && toast.parentNode) { toast.parentNode.removeChild(toast); lastToast = null; }
    }, 9000);
  }

  function onResult(event) {
    var detail = event.detail || {};
    var wpm = Math.max(0, Number(detail.wpm) || 0);
    var accuracy = Math.max(0, Number(detail.accuracy) || 0);
    var isBest = wpm > baselineBest;
    var level = nextLevel(wpm);
    if (isBest) baselineBest = wpm;
    updateChip();
    addBanner(wpm, accuracy, isBest, level);
    showToast(wpm, accuracy, isBest, level);
  }

  function init() {
    baselineBest = currentBest();
    addBestChip();
    updateChip();
    window.addEventListener('typeskill:test-result', onResult);
    window.addEventListener('typeskill:practice-result', onResult);
    window.addEventListener('typeskill:auth-ready', function () {
      baselineBest = currentBest();
      updateChip();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

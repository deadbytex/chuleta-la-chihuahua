/*
 * Chuleta, la chihuahua negra — Motor de la novela visual.
 * Sin dependencias: se abre directamente en el navegador.
 */
(function () {
  'use strict';

  var STORY = window.CHULETA_STORY;
  var IMG = 'assets/images/';
  var STORAGE_KEY = 'chuleta-finales-v1';
  var TYPE_SPEED = 17;          // ms por letra
  var PAUSE_LONG = 230;         // pausa tras . ! ? …
  var PAUSE_MID = 90;           // pausa tras , ; :
  var PAUSE_DASH = 120;         // pausa tras —
  var REDUCED = false;
  try {
    REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch (e) { REDUCED = false; }

  /* ---------- Referencias al DOM ---------- */
  function $(id) { return document.getElementById(id); }

  var el = {
    titleScreen: $('title-screen'),
    gameScreen: $('game-screen'),
    endingScreen: $('ending-screen'),
    btnStart: $('btn-start'),
    btnHome: $('btn-home'),
    btnReplay: $('btn-replay'),
    btnEndingHome: $('btn-ending-home'),
    titleProgress: $('title-progress'),
    bgA: $('bg-a'),
    bgB: $('bg-b'),
    hudChapter: $('hud-chapter'),
    progressFill: $('progress-fill'),
    banner: $('chapter-banner'),
    bannerKicker: $('banner-kicker'),
    bannerTitle: $('banner-title'),
    stage: $('stage'),
    choices: $('choices'),
    portrait: $('portrait'),
    portraitImg: $('portrait-img'),
    dialogue: $('dialogue'),
    nameTag: $('name-tag'),
    dialogueText: $('dialogue-text'),
    advanceHint: $('advance-hint'),
    fade: $('fade-overlay'),
    endingKicker: $('ending-kicker'),
    endingTitle: $('ending-title'),
    endingSubtitle: $('ending-subtitle'),
    endingStats: $('ending-stats'),
    endingStyle: $('ending-style'),
    endingProgressText: $('ending-progress-text'),
    endingDots: $('ending-dots')
  };

  /* ---------- Estado de la partida ---------- */
  var state = null;
  var lines = [];
  var lineIndex = 0;
  var typing = false;
  var lineDone = false;
  var typeTimer = null;
  var afterLines = null;
  var choicesOpen = false;
  var currentChoice = null;
  var activeBg = 'a';
  var bgSrc = '';
  var portraitKey = '';
  var currentChapter = 0;
  var bannerTimer = null;
  var sceneToken = 0;

  function freshState() {
    return { valentia: 0, astucia: 0, ternura: 0, mood: 'feliz', flags: {}, sceneId: null };
  }

  /* ---------- Almacenamiento de finales descubiertos ---------- */
  function getDiscovered() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) return [];
      return list.filter(function (k) { return STORY.endings[k]; });
    } catch (e) { return []; }
  }

  function markDiscovered(key) {
    try {
      var list = getDiscovered();
      if (list.indexOf(key) === -1) {
        list.push(key);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      }
    } catch (e) { /* modo privado o sin almacenamiento: se ignora */ }
    return getDiscovered();
  }

  function dotsHTML(discovered) {
    var html = '';
    STORY.endingOrder.forEach(function (key) {
      var on = discovered.indexOf(key) !== -1;
      html += '<span class="final-dot' + (on ? ' is-on' : '') + '"></span>';
    });
    return html;
  }

  function refreshTitleProgress() {
    var discovered = getDiscovered();
    if (!discovered.length) {
      el.titleProgress.hidden = true;
      return;
    }
    el.titleProgress.hidden = false;
    el.titleProgress.innerHTML =
      '<span>Finales descubiertos: ' + discovered.length + ' de ' + STORY.endingOrder.length + '</span>' +
      '<span class="final-dots" aria-hidden="true">' + dotsHTML(discovered) + '</span>';
  }

  /* ---------- Pantallas ---------- */
  function showScreen(name) {
    el.titleScreen.hidden = name !== 'title';
    el.gameScreen.hidden = name !== 'game';
    el.endingScreen.hidden = name !== 'ending';
    if (name === 'title') refreshTitleProgress();
    if (name === 'ending') el.btnReplay.focus({ preventScroll: true });
  }

  /* ---------- Fondo con fundido cruzado ---------- */
  function setBackground(file) {
    var src = 'url("' + IMG + file + '")';
    if (src === bgSrc) return;
    bgSrc = src;
    var incoming = activeBg === 'a' ? el.bgB : el.bgA;
    var outgoing = activeBg === 'a' ? el.bgA : el.bgB;
    incoming.style.backgroundImage = src;
    // Forzar un frame para que la transición de opacidad se vea.
    void incoming.offsetWidth;
    incoming.classList.add('is-active');
    outgoing.classList.remove('is-active');
    activeBg = activeBg === 'a' ? 'b' : 'a';
  }

  function transitionTo(fn) {
    if (REDUCED) { fn(); return; }
    el.fade.classList.add('is-visible');
    window.setTimeout(function () {
      fn();
      window.setTimeout(function () { el.fade.classList.remove('is-visible'); }, 70);
    }, 330);
  }

  /* ---------- Retrato y etiqueta de personaje ---------- */
  function setPortrait(file) {
    if (portraitKey === file) return;
    portraitKey = file;
    el.portraitImg.src = IMG + file;
    if (!REDUCED) {
      el.portrait.classList.remove('pop');
      void el.portrait.offsetWidth;
      el.portrait.classList.add('pop');
    }
  }

  function portraitFor(line) {
    if (line.who === 'Doña Croqueta') return 'croqueta.webp';
    if (line.who === 'Don Bigotes') return 'bigotes.webp';
    if (line.who === 'Chuleta' || !line.who || line.who === 'Luis') {
      return 'chuleta-' + state.mood + '.webp';
    }
    return 'chuleta-' + state.mood + '.webp';
  }

  function applySpeaker(line) {
    if (line.who) {
      el.nameTag.hidden = false;
      el.nameTag.textContent = line.who;
      el.nameTag.style.setProperty('--tag', STORY.tags[line.who] || '#c8441f');
    } else {
      el.nameTag.hidden = true;
    }
    el.portraitImg.alt = '';
    setPortrait(portraitFor(line));
  }

  /* ---------- Cabecera: capítulo, progreso y banner ---------- */
  function flashBanner(kicker, title) {
    el.bannerKicker.textContent = kicker;
    el.bannerTitle.textContent = title;
    el.banner.classList.add('is-visible');
    window.clearTimeout(bannerTimer);
    bannerTimer = window.setTimeout(function () {
      el.banner.classList.remove('is-visible');
    }, REDUCED ? 1600 : 2400);
  }

  function setHudChapter(number, title) {
    el.hudChapter.textContent = 'Capítulo ' + number + ' de ' + STORY.totalChapters;
    el.progressFill.style.width = Math.round((number / STORY.totalChapters) * 100) + '%';
    if (number !== currentChapter) {
      currentChapter = number;
      flashBanner('Capítulo ' + number, title);
    }
  }

  function setHudFinal() {
    el.hudChapter.textContent = 'Final';
    el.progressFill.style.width = '100%';
    if (currentChapter !== -1) {
      currentChapter = -1;
      flashBanner('Fin de la historia', 'Un final entre tres');
    }
  }

  /* ---------- Texto con efecto máquina de escribir ---------- */
  function clearTypeTimer() {
    if (typeTimer) {
      window.clearTimeout(typeTimer);
      typeTimer = null;
    }
  }

  function typeText(text) {
    clearTypeTimer();
    el.dialogueText.textContent = '';
    if (REDUCED || TYPE_SPEED <= 0) {
      el.dialogueText.textContent = text;
      typing = false;
      onLineDone();
      return;
    }
    typing = true;
    lineDone = false;
    el.advanceHint.hidden = true;
    var i = 0;
    var step = function () {
      if (i >= text.length) {
        typing = false;
        onLineDone();
        return;
      }
      var ch = text.charAt(i);
      i += 1;
      el.dialogueText.textContent = text.slice(0, i);
      var delay = TYPE_SPEED;
      if ('.!?…'.indexOf(ch) !== -1) delay = PAUSE_LONG;
      else if (',;:'.indexOf(ch) !== -1) delay = PAUSE_MID;
      else if (ch === '—') delay = PAUSE_DASH;
      typeTimer = window.setTimeout(step, delay);
    };
    step();
  }

  function finishTyping() {
    if (!typing) return;
    clearTypeTimer();
    var line = lines[lineIndex];
    typing = false;
    el.dialogueText.textContent = line ? line.text : '';
    onLineDone();
  }

  function onLineDone() {
    lineDone = true;
    var line = lines[lineIndex];
    if (!line) return;
    if (line.prompt) {
      renderChoices();
      return;
    }
    if (!choicesOpen) el.advanceHint.hidden = false;
  }

  /* ---------- Reproducción de secuencias de líneas ---------- */
  function filterLines(arr) {
    return (arr || []).filter(function (l) { return !l.when || l.when(state); });
  }

  function playLines(arr, done) {
    lines = filterLines(arr);
    lineIndex = 0;
    afterLines = done || null;
    choicesOpen = false;
    el.choices.hidden = true;
    el.choices.innerHTML = '';
    el.gameScreen.classList.remove('is-choosing');
    if (!lines.length) {
      if (afterLines) afterLines();
      return;
    }
    showLine(0);
  }

  function showLine(i) {
    lineIndex = i;
    var line = lines[i];
    if (line.mood) state.mood = line.mood;
    applySpeaker(line);
    el.advanceHint.hidden = true;
    typeText(line.text);
  }

  function advance() {
    if (el.gameScreen.hidden) return;
    if (choicesOpen) return;
    if (typing) { finishTyping(); return; }
    if (!lineDone) return;
    lineDone = false;
    if (lineIndex + 1 < lines.length) {
      showLine(lineIndex + 1);
    } else if (afterLines) {
      var fn = afterLines;
      afterLines = null;
      fn();
    }
  }

  /* ---------- Elecciones ---------- */
  function renderChoices() {
    var choice = currentChoice;
    if (!choice) return;
    choicesOpen = true;
    el.advanceHint.hidden = true;
    el.gameScreen.classList.add('is-choosing');
    el.choices.innerHTML = '';
    choice.options.forEach(function (opt, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.style.animationDelay = (REDUCED ? 0 : idx * 70) + 'ms';
      btn.setAttribute('data-index', String(idx));
      var num = document.createElement('span');
      num.className = 'choice-num';
      num.setAttribute('aria-hidden', 'true');
      num.textContent = String(idx + 1);
      var label = document.createElement('span');
      label.className = 'choice-label';
      label.textContent = opt.text;
      btn.appendChild(num);
      btn.appendChild(label);
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        choose(idx);
      });
      el.choices.appendChild(btn);
    });
    el.choices.hidden = false;
  }

  function choose(idx) {
    if (!choicesOpen || !currentChoice) return;
    var opt = currentChoice.options[idx];
    if (!opt) return;
    choicesOpen = false;
    currentChoice = null;
    el.choices.hidden = true;
    el.choices.innerHTML = '';
    el.gameScreen.classList.remove('is-choosing');

    // Aplicar la decisión
    if (opt.effect) {
      Object.keys(opt.effect).forEach(function (k) {
        state[k] = (state[k] || 0) + opt.effect[k];
      });
    }
    if (opt.flag) state.flags[opt.flag] = true;

    var scene = STORY.scenes[state.sceneId];
    var outro = (scene && scene.choice && scene.choice.outro) || [];
    var target = opt.next || (scene && scene.choice && scene.choice.next);

    playLines(opt.reply, function () {
      if (opt.ending) {
        playEnding(opt.ending);
      } else if (outro.length) {
        playLines(outro, function () { startScene(target); });
      } else {
        startScene(target);
      }
    });
  }

  /* ---------- Escenas ---------- */
  function startScene(sceneId) {
    var scene = STORY.scenes[sceneId];
    if (!scene) return;
    state.sceneId = sceneId;
    var token = ++sceneToken;
    transitionTo(function () {
      if (token !== sceneToken) return;
      setBackground(scene.bg);
      setHudChapter(scene.chapter, scene.title);
      var seq = scene.lines.slice();
      if (scene.choice) {
        seq.push({ text: scene.choice.prompt, prompt: true });
      }
      currentChoice = scene.choice || null;
      playLines(seq, null);
      currentChoice = scene.choice || null;
    });
  }

  /* ---------- Finales ---------- */
  function playEnding(key) {
    var ending = STORY.endings[key];
    if (!ending) return;
    var token = ++sceneToken;
    transitionTo(function () {
      if (token !== sceneToken) return;
      setBackground(STORY.finalBgs);
      setHudFinal();
      playLines(ending.lines(state), function () { showEndingCard(key); });
    });
  }

  function statChip(label, value, color) {
    var span = document.createElement('span');
    span.className = 'stat-chip';
    span.style.setProperty('--chip', color);
    span.innerHTML = label + ' <b>' + value + '</b>';
    return span;
  }

  function showEndingCard(key) {
    var ending = STORY.endings[key];
    var discovered = markDiscovered(key);
    var total = STORY.endingOrder.length;

    el.endingKicker.textContent = 'Final ' + ending.number + ' de ' + total;
    el.endingTitle.textContent = ending.title;
    el.endingSubtitle.textContent = ending.subtitle;
    el.endingStyle.textContent = ending.style;

    el.endingStats.innerHTML = '';
    el.endingStats.appendChild(statChip('Valentía', state.valentia, '#c8441f'));
    el.endingStats.appendChild(statChip('Astucia', state.astucia, '#c98a1c'));
    el.endingStats.appendChild(statChip('Ternura', state.ternura, '#9c4a78'));

    el.endingProgressText.textContent = 'Finales descubiertos: ' + discovered.length + ' de ' + total;
    el.endingDots.innerHTML = dotsHTML(discovered);

    showScreen('ending');
    el.endingScreen.scrollTop = 0;
  }

  /* ---------- Inicio / reinicio / vuelta al inicio ---------- */
  function startGame() {
    clearTypeTimer();
    typing = false;
    lineDone = false;
    choicesOpen = false;
    afterLines = null;
    currentChoice = null;
    currentChapter = 0;
    state = freshState();
    portraitKey = '';
    bgSrc = '';
    el.bgA.classList.remove('is-active');
    el.bgB.classList.remove('is-active');
    el.choices.hidden = true;
    el.choices.innerHTML = '';
    el.banner.classList.remove('is-visible');
    el.portraitImg.src = IMG + 'chuleta-feliz.webp';
    el.dialogueText.textContent = '';
    el.nameTag.hidden = true;
    el.advanceHint.hidden = true;
    showScreen('game');
    startScene('salon');
  }

  function goHome() {
    sceneToken += 1;
    clearTypeTimer();
    typing = false;
    lineDone = false;
    choicesOpen = false;
    afterLines = null;
    currentChoice = null;
    choicesOpen = false;
    el.gameScreen.classList.remove('is-choosing');
    el.fade.classList.remove('is-visible');
    el.banner.classList.remove('is-visible');
    showScreen('title');
  }

  /* ---------- Eventos ---------- */
  el.btnStart.addEventListener('click', function (ev) { ev.stopPropagation(); startGame(); });
  el.btnReplay.addEventListener('click', function (ev) { ev.stopPropagation(); startGame(); });
  el.btnEndingHome.addEventListener('click', function (ev) { ev.stopPropagation(); goHome(); });
  el.btnHome.addEventListener('click', function (ev) { ev.stopPropagation(); goHome(); });

  el.gameScreen.addEventListener('click', function (ev) {
    if (ev.target.closest && ev.target.closest('button, .choices')) return;
    advance();
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    var key = ev.key;

    if (!el.endingScreen.hidden) {
      if (key === 'Enter') { ev.preventDefault(); startGame(); }
      return;
    }
    if (el.gameScreen.hidden) {
      if ((key === 'Enter' || key === ' ') && document.activeElement === document.body) {
        ev.preventDefault();
        startGame();
      }
      return;
    }
    if (choicesOpen) {
      if (key === '1' || key === '2' || key === '3' || key === '4') {
        ev.preventDefault();
        choose(parseInt(key, 10) - 1);
      }
      return;
    }
    if (key === ' ' || key === 'Enter' || key === 'ArrowRight') {
      if (ev.target && ev.target.closest && ev.target.closest('button') && key === 'Enter') return;
      ev.preventDefault();
      advance();
    }
  });

  // Evitar que el espacio vuelva a pulsar un botón que acaba de perder el foco.
  document.addEventListener('keyup', function (ev) {
    if (ev.key === ' ' && !el.gameScreen.hidden) ev.preventDefault();
  });

  /* ---------- Precarga de imágenes ---------- */
  function preload() {
    var files = ['cover.webp'];
    Object.keys(STORY.scenes).forEach(function (id) {
      var bg = STORY.scenes[id].bg;
      if (files.indexOf(bg) === -1) files.push(bg);
    });
    if (files.indexOf(STORY.finalBgs) === -1) files.push(STORY.finalBgs);
    STORY.moods.forEach(function (m) { files.push('chuleta-' + m + '.webp'); });
    files.push('croqueta.webp', 'bigotes.webp');
    files.forEach(function (f) {
      var img = new Image();
      img.src = IMG + f;
    });
  }

  /* ---------- Arranque ---------- */
  state = freshState();
  preload();
  refreshTitleProgress();
})();

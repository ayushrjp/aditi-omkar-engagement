/*
  Aditi & Omkar — Premium Engagement Invitation
  script.js — dependency-free interactions

  No GSAP, no external JS. Everything here works offline and cannot fail
  because a CDN script failed to load.
*/

(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   * 1. CONFIG
   * ------------------------------------------------------------------ */
  var CFG = window.CONFIG || {};

  var brideName      = CFG.brideName      || 'Aditi Rajput';
  var groomName      = CFG.groomName      || 'Omkar Shinde';
  var brideFirst     = CFG.brideFirstName || brideName.split(' ')[0];
  var groomFirst     = CFG.groomFirstName || groomName.split(' ')[0];
  var brideFamily    = CFG.brideFamily    || 'Rajput Family';
  var groomFamily    = CFG.groomFamily    || 'Shinde Family';
  var eventDate      = CFG.engagementDate instanceof Date ? CFG.engagementDate : new Date('2026-12-14T17:00:00+05:30');
  var venueName      = CFG.venueName      || 'Shreyash Banquets';
  var venueAddress   = CFG.venueAddress   || 'Pune, Maharashtra';
  var mapsUrl        = CFG.googleMapsUrl  || '#';
  var musicPath      = CFG.musicPath      || '';
  var shareMessage   = CFG.shareMessage   || ('You are warmly invited to the engagement of ' + brideName + ' & ' + groomName + '.');

  var DAY_NAMES   = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
                     'July', 'August', 'September', 'October', 'November', 'December'];

  var TOTAL_SCENES = 10;

  /* ------------------------------------------------------------------ *
   * 2. STATE
   * ------------------------------------------------------------------ */
  var currentScene = 0;
  var opened = false;
  var transitionLock = false;
  var toastTimer = null;

  /* ------------------------------------------------------------------ *
   * 3. DOM
   * ------------------------------------------------------------------ */
  var $  = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var gatekeeper  = $('#gatekeeper');
  var app         = $('#app');
  var enterBtn    = $('#enterBtn');
  var sceneEls    = $$('.scene');
  var prevBtn     = $('#prevBtn');
  var nextBtn     = $('#nextBtn');
  var navDots     = $('#navDots');
  var navCount    = $('#navCount');
  var viewport    = $('#sceneViewport');

  var envelope    = $('#envelope');
  var waxSeal     = $('#waxSeal');
  var envHint     = $('#envelopeHint');

  var scratchCanvas   = $('#scratchCanvas');
  var scratchContainer = $('#scratchContainer');
  var scratchProgress = $('#scratchProgress');

  var cdDays = $('#cd-days');
  var cdHours = $('#cd-hours');
  var cdMins = $('#cd-mins');
  var cdSecs = $('#cd-secs');
  var countdownStatus = $('#countdownStatus');

  var musicToggle  = $('#musicToggle');
  var musicToggleCtrl = $('#musicToggleCtrl');
  var volumeSlider = $('#volumeSlider');
  var musicStatus  = $('#musicStatus');

  var shareModal  = $('#shareModal');
  var shareBtn    = $('#shareBtn');
  var shareBtnCtrl = $('#shareBtnCtrl');
  var shareClose  = $('#shareClose');
  var shareWhatsapp = $('#shareWhatsapp');
  var shareCopy   = $('#shareCopy');
  var shareCopyLabel = $('#shareCopyLabel');
  var toastEl     = $('#toast');
  var calendarBtn = $('#calendarBtn');
  var mapsLink    = $('#mapsLink');
  var replayBtn   = $('#replayBtn');

  var lightbox      = $('#galleryLightbox');
  var lightboxImg   = $('#lightboxImg');
  var lightboxCap   = $('#lightboxCap');
  var lightboxClose = $('#lightboxClose');

  /* ------------------------------------------------------------------ *
   * 4. HELPERS
   * ------------------------------------------------------------------ */
  function setText(el, value) {
    if (el && value != null) el.textContent = value;
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2400);
  }

  function pad(n, len) {
    var s = String(Math.max(0, n));
    while (s.length < (len || 2)) s = '0' + s;
    return s;
  }

  /* ------------------------------------------------------------------ *
   * 5. POPULATE CONTENT FROM CONFIG
   * ------------------------------------------------------------------ */
  function populateContent() {
    var dayName = DAY_NAMES[eventDate.getDay()];
    var dayNum  = eventDate.getDate();
    var month   = MONTH_NAMES[eventDate.getMonth()];
    var year    = eventDate.getFullYear();
    var dateLabel = dayNum + ' ' + month + ' ' + year;

    // Families
    setText($('#brideFamilyName'), brideFamily);
    setText($('#groomFamilyName'), groomFamily);
    setText($('#finalBrideFamily'), brideFamily);
    setText($('#finalGroomFamily'), groomFamily);
    setText($('#finalNames'), brideFirst + ' & ' + groomFirst);

    // Envelope card
    var envNames = $('.env-card-names');
    if (envNames) envNames.innerHTML = brideFirst + '<br><span>&amp;</span><br>' + groomFirst;

    // Event details
    setText($('#eventDate'), dateLabel);
    setText($('#eventDay'), dayName);
    setText($('#eventTime'), CFG.engagementTime || '5:00 PM ONWARDS');
    setText($('#eventVenue'), venueName);
    setText($('#eventAddress'), venueAddress);

    // Scratch reveal
    setText($('#revealDay'), pad(dayNum));
    setText($('#revealMonth'), month + ' ' + year);
    setText($('#revealTime'), CFG.engagementTime || '5:00 PM ONWARDS');

    // Countdown caption
    setText(countdownStatus, dayName + ', ' + dateLabel + ' \u00B7 ' + (CFG.engagementTime || '5:00 PM ONWARDS'));

    // Maps
    if (mapsLink) {
      mapsLink.href = mapsUrl;
      if (mapsUrl === '#') {
        mapsLink.setAttribute('aria-disabled', 'true');
      }
    }

    // WhatsApp share link
    if (shareWhatsapp) {
      var text = shareMessage + ' ' + window.location.href;
      shareWhatsapp.href = 'https://wa.me/?text=' + encodeURIComponent(text);
    }

    // Document title
    document.title = brideFirst + ' & ' + groomFirst + ' \u00B7 Engagement Invitation';
  }

  /* ------------------------------------------------------------------ *
   * 6. AMBIENT DECORATION (petals + sparks)
   * ------------------------------------------------------------------ */
  function makePetals(container, count) {
    if (!container) return;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < count; i++) {
      var p = document.createElement('span');
      p.className = 'petal';
      var size = 6 + Math.random() * 9;
      p.style.left = (Math.random() * 100) + '%';
      p.style.width = size + 'px';
      p.style.height = size * 0.85 + 'px';
      p.style.animationDuration = (9 + Math.random() * 9).toFixed(2) + 's';
      p.style.animationDelay = (-(Math.random() * 14)).toFixed(2) + 's';
      p.style.setProperty('--drift', (Math.random() * 90 - 45).toFixed(0) + 'px');
      p.style.opacity = (0.55 + Math.random() * 0.4).toFixed(2);
      frag.appendChild(p);
    }
    container.appendChild(frag);
  }

  function makeSparks(container, count) {
    if (!container) return;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < count; i++) {
      var s = document.createElement('span');
      s.className = 'spark';
      s.style.left = (Math.random() * 100) + '%';
      s.style.top = (Math.random() * 100) + '%';
      s.style.animationDelay = (Math.random() * 5).toFixed(2) + 's';
      s.style.animationDuration = (3.4 + Math.random() * 3.4).toFixed(2) + 's';
      frag.appendChild(s);
    }
    container.appendChild(frag);
  }

  /* ------------------------------------------------------------------ *
   * 7. SCENE NAVIGATION
   * ------------------------------------------------------------------ */
  function buildNav() {
    if (!navDots) return;
    for (var i = 1; i <= TOTAL_SCENES; i++) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'nav-dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', 'Go to scene ' + i);
      dot.setAttribute('data-scene', String(i));
      navDots.appendChild(dot);
    }
    navDots.addEventListener('click', function (e) {
      var target = e.target.closest('.nav-dot');
      if (target) showScene(parseInt(target.getAttribute('data-scene'), 10));
    });
  }

  function updateNav() {
    if (navDots) {
      $$('.nav-dot', navDots).forEach(function (dot) {
        var n = parseInt(dot.getAttribute('data-scene'), 10);
        var active = n === currentScene;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }
    if (navCount) navCount.textContent = pad(currentScene) + ' / ' + pad(TOTAL_SCENES);
    if (prevBtn) prevBtn.disabled = currentScene <= 1;
    if (nextBtn) nextBtn.disabled = currentScene >= TOTAL_SCENES;
  }

  function showScene(n) {
    n = parseInt(n, 10);
    if (!n || n < 1 || n > TOTAL_SCENES) return;
    if (transitionLock) return;
    if (n === currentScene) { updateNav(); return; }

    transitionLock = true;
    currentScene = n;

    sceneEls.forEach(function (scene) {
      var num = parseInt(scene.getAttribute('data-scene'), 10);
      var active = num === n;
      scene.classList.toggle('is-active', active);
      scene.setAttribute('aria-hidden', active ? 'false' : 'true');
      if (active) {
        scene.scrollTop = 0;
        // Re-trigger entrance animations when a scene is revisited.
        $$('.anim', scene).forEach(function (el) {
          el.style.animation = 'none';
          // force reflow so the animation can restart
          void el.offsetWidth;
          el.style.animation = '';
        });
      }
    });

    updateNav();
    runSceneHook(n);

    window.setTimeout(function () { transitionLock = false; }, 520);
  }

  function runSceneHook(n) {
    if (n === 3) {
      // Auto-open the envelope a moment after entering.
      if (envelope) {
        window.setTimeout(function () {
          if (currentScene === 3) openEnvelope();
        }, 850);
      }
    }
    if (n === 6) {
      window.setTimeout(initScratch, 80);
    }
  }

  /* ------------------------------------------------------------------ *
   * 8. OPENING FLOW
   * ------------------------------------------------------------------ */
  function openInvitation() {
    if (opened) return;
    opened = true;

    document.body.classList.remove('is-locked');

    if (gatekeeper) gatekeeper.classList.add('is-leaving');
    if (app) {
      app.classList.add('is-visible');
      app.setAttribute('aria-hidden', 'false');
    }

    window.setTimeout(function () {
      if (gatekeeper) gatekeeper.style.display = 'none';
    }, 1000);

    currentScene = 0;
    showScene(1);

    // Ambient petals inside the app, generated once.
    if (!app.dataset.petalsReady) {
      makePetals($('#appPetals'), 14);
      app.dataset.petalsReady = '1';
    }
  }

  function replay() {
    if (app) {
      app.classList.remove('is-visible');
      app.setAttribute('aria-hidden', 'true');
    }
    if (gatekeeper) {
      gatekeeper.style.display = '';
      void gatekeeper.offsetWidth;
      gatekeeper.classList.remove('is-leaving');
    }
    document.body.classList.add('is-locked');

    if (envelope) envelope.classList.remove('is-open');
    if (envHint) envHint.textContent = 'Tap the seal to open';

    // Give the scratch card a fresh foil surface for a replay.
    if (scratchCanvas && scratchContainer) {
      scratch.done = false;
      scratchCanvas.classList.remove('is-done');
      sizeScratchCanvas();
      setText(scratchProgress, '0% revealed');
    }

    opened = false;
    currentScene = 0;
    updateNav();
    window.scrollTo(0, 0);
  }

  /* ------------------------------------------------------------------ *
   * 9. ENVELOPE
   * ------------------------------------------------------------------ */
  function openEnvelope() {
    if (!envelope) return;
    envelope.classList.add('is-open');
    if (envHint) envHint.textContent = 'With love, Aditi & Omkar';
  }

  /* ------------------------------------------------------------------ *
   * 10. COUNTDOWN
   * ------------------------------------------------------------------ */
  var countdownTimer = null;

  function tickCountdown() {
    var diff = eventDate.getTime() - Date.now();

    if (diff <= 0) {
      setText(cdDays, '000');
      setText(cdHours, '00');
      setText(cdMins, '00');
      setText(cdSecs, '00');
      setText(countdownStatus, 'The celebration has begun \u2014 thank you for being part of it.');
      if (countdownTimer) clearInterval(countdownTimer);
      return;
    }

    var sec = Math.floor(diff / 1000);
    var days = Math.floor(sec / 86400);
    var hours = Math.floor((sec % 86400) / 3600);
    var mins = Math.floor((sec % 3600) / 60);
    var secs = sec % 60;

    setText(cdDays, pad(days, 3));
    setText(cdHours, pad(hours));
    setText(cdMins, pad(mins));
    setText(cdSecs, pad(secs));
  }

  function startCountdown() {
    tickCountdown();
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = setInterval(tickCountdown, 1000);
  }

  /* ------------------------------------------------------------------ *
   * 11. SCRATCH CARD
   * ------------------------------------------------------------------ */
  var scratch = {
    ready: false,
    ctx: null,
    drawing: false,
    done: false,
    lastCheck: 0,
    dpr: 1
  };

  function sizeScratchCanvas() {
    if (!scratchCanvas || !scratchContainer) return false;

    var w = scratchContainer.clientWidth;
    var h = scratchContainer.clientHeight;
    if (!w || !h) return false;

    scratch.dpr = Math.min(window.devicePixelRatio || 1, 2);

    scratchCanvas.width = Math.round(w * scratch.dpr);
    scratchCanvas.height = Math.round(h * scratch.dpr);
    scratchCanvas.style.width = w + 'px';
    scratchCanvas.style.height = h + 'px';

    var ctx = scratchCanvas.getContext('2d');
    if (!ctx) return false;

    ctx.setTransform(scratch.dpr, 0, 0, scratch.dpr, 0, 0);
    scratch.ctx = ctx;

    // Deep ruby foil surface
    var grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#a32338');
    grad.addColorStop(0.3, '#8d1526');
    grad.addColorStop(0.55, '#790f20');
    grad.addColorStop(0.8, '#570d1a');
    grad.addColorStop(1, '#6b0e1c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Warm sparkle speckle
    ctx.fillStyle = 'rgba(255, 241, 220, 0.22)';
    for (var i = 0; i < 90; i++) {
      ctx.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6);
    }
    ctx.fillStyle = 'rgba(60, 5, 14, 0.22)';
    for (var j = 0; j < 60; j++) {
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }

    // Antique-gold ornamental double border
    ctx.strokeStyle = 'rgba(198, 161, 91, 0.95)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(8.5, 8.5, w - 17, h - 17);
    ctx.strokeStyle = 'rgba(255, 246, 225, 0.55)';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(13.5, 13.5, w - 27, h - 27);

    // Corner flourishes on the gold border
    var corners = [[16, 16, 1, 1], [w - 16, 16, -1, 1], [16, h - 16, 1, -1], [w - 16, h - 16, -1, -1]];
    ctx.strokeStyle = 'rgba(168, 129, 63, 0.85)';
    ctx.lineWidth = 1.2;
    corners.forEach(function (c) {
      ctx.beginPath();
      ctx.moveTo(c[0], c[1] + 9 * c[3]);
      ctx.lineTo(c[0], c[1]);
      ctx.lineTo(c[0] + 9 * c[2], c[1]);
      ctx.stroke();
    });

    // Instruction text
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.fillStyle = 'rgba(255, 250, 240, 0.94)';
    ctx.font = '600 ' + Math.max(11, Math.min(15, w * 0.042)) + 'px Montserrat, sans-serif';
    ctx.fillText('S C R A T C H', w / 2, h / 2 - 12);

    ctx.fillStyle = 'rgba(246, 232, 195, 0.95)';
    ctx.font = 'italic ' + Math.max(11, Math.min(16, w * 0.045)) + 'px "Cormorant Garamond", serif';
    ctx.fillText('to reveal the date', w / 2, h / 2 + 14);

    scratch.done = false;
    scratchCanvas.classList.remove('is-done');
    scratch.ready = true;
    return true;
  }

  function initScratch() {
    if (!scratchCanvas || !scratchContainer) return;

    var ok = sizeScratchCanvas();
    if (!ok) return;

    if (!scratch.bound) {
      scratch.bound = true;
      bindScratchEvents();
      window.addEventListener('resize', function () {
        if (!scratch.done) sizeScratchCanvas();
      });
    }
    setText(scratchProgress, '0% revealed');
  }

  function scratchPoint(e) {
    var rect = scratchCanvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  function scratchAt(e) {
    if (!scratch.drawing || scratch.done || !scratch.ctx) return;
    var p = scratchPoint(e);
    var ctx = scratch.ctx;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';

    checkProgress();
  }

  function checkProgress(force) {
    var now = Date.now();
    if (!force && now - scratch.lastCheck < 160) return;
    scratch.lastCheck = now;

    var ctx = scratch.ctx;
    if (!ctx) return;

    var data;
    try {
      data = ctx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
    } catch (err) {
      return;
    }

    var cleared = 0;
    var sampled = 0;
    for (var i = 3; i < data.length; i += 64) {
      if (data[i] < 48) cleared++;
      sampled++;
    }

    var pct = sampled ? Math.round((cleared / sampled) * 100) : 0;
    setText(scratchProgress, pct + '% revealed');

    if (pct >= 45 && !scratch.done) {
      scratch.done = true;
      scratchCanvas.classList.add('is-done');
      setText(scratchProgress, 'Date revealed');
    }
  }

  function bindScratchEvents() {
    var onDown = function (e) {
      if (scratch.done) return;
      scratch.drawing = true;
      if (scratchCanvas.setPointerCapture && e.pointerId != null) {
        try { scratchCanvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      }
      scratchAt(e);
    };
    var onMove = function (e) {
      if (!scratch.drawing) return;
      if (e.cancelable) e.preventDefault();
      scratchAt(e);
    };
    var onUp = function () {
      scratch.drawing = false;
      checkProgress(true);
    };

    scratchCanvas.addEventListener('pointerdown', onDown);
    scratchCanvas.addEventListener('pointermove', onMove);
    scratchCanvas.addEventListener('pointerup', onUp);
    scratchCanvas.addEventListener('pointercancel', onUp);
    scratchCanvas.addEventListener('pointerleave', function () {
      if (scratch.drawing) {
        scratch.drawing = false;
        checkProgress(true);
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * 12. MUSIC
   * ------------------------------------------------------------------ */
  var audio = {
    ctx: null,
    master: null,
    nodes: [],
    timer: null,
    playing: false,
    volume: 0.35,
    mode: 'synth',
    el: null
  };

  function buildSynth() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;

    audio.ctx = new Ctx();
    audio.master = audio.ctx.createGain();
    audio.master.gain.value = 0;

    var filter = audio.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1500;
    filter.Q.value = 0.4;

    audio.master.connect(filter);
    filter.connect(audio.ctx.destination);

    // Soft, warm drone built from a C-major-ish pad.
    var voices = [
      { f: 130.81, type: 'sine',     g: 0.22 },
      { f: 196.00, type: 'sine',     g: 0.15 },
      { f: 261.63, type: 'sine',     g: 0.13 },
      { f: 329.63, type: 'triangle', g: 0.055 },
      { f: 392.00, type: 'sine',     g: 0.045 }
    ];

    voices.forEach(function (v, i) {
      var osc = audio.ctx.createOscillator();
      var gain = audio.ctx.createGain();

      osc.type = v.type;
      osc.frequency.value = v.f;
      osc.detune.value = i % 2 === 0 ? -4 : 4;
      gain.gain.value = v.g;

      osc.connect(gain);
      gain.connect(audio.master);
      osc.start();

      audio.nodes.push(osc);
    });

    // Slow tremolo for a living, breathing feel.
    var lfo = audio.ctx.createOscillator();
    var lfoGain = audio.ctx.createGain();
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 0.012;
    lfo.connect(lfoGain);
    lfoGain.connect(audio.master.gain);
    lfo.start();
    audio.nodes.push(lfo);

    // Occasional gentle bell.
    audio.timer = setInterval(playBell, 6500);
    return true;
  }

  function playBell() {
    if (!audio.ctx || !audio.playing) return;
    var ctx = audio.ctx;
    var now = ctx.currentTime;
    var freq = [523.25, 587.33, 659.25, 783.99][Math.floor(Math.random() * 4)];

    var osc = ctx.createOscillator();
    var gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.value = freq;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

    osc.connect(gain);
    gain.connect(audio.master);
    osc.start(now);
    osc.stop(now + 3.4);
  }

  function syncMusicUi() {
    var on = audio.playing;
    [musicToggle, musicToggleCtrl].forEach(function (btn) {
      if (!btn) return;
      btn.classList.toggle('is-playing', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      btn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
    });
    setText(musicStatus, on ? 'Now playing' : 'Tap to play');
  }

  function setVolume(v) {
    audio.volume = Math.max(0, Math.min(1, v));
    if (audio.el) audio.el.volume = audio.volume;
    if (audio.master && audio.ctx) {
      audio.master.gain.setTargetAtTime(audio.volume * 0.9, audio.ctx.currentTime, 0.15);
    }
  }

  function playMusic() {
    if (audio.playing) return;

    if (musicPath && !audio.el) {
      audio.el = new Audio(musicPath);
      audio.el.loop = true;
      audio.el.volume = audio.volume;
      audio.mode = 'file';
    }

    if (audio.mode === 'file' && audio.el) {
      var p = audio.el.play();
      if (p && typeof p.then === 'function') {
        p.then(function () {
          audio.playing = true;
          syncMusicUi();
        }).catch(function () {
          audio.mode = 'synth';
          audio.el = null;
          playMusic();
        });
        return;
      }
    }

    if (!audio.ctx && !buildSynth()) {
      showToast('Audio is not supported in this browser');
      return;
    }

    if (audio.ctx.state === 'suspended') audio.ctx.resume();

    audio.playing = true;
    setVolume(audio.volume);
    if (audio.timer === null) audio.timer = setInterval(playBell, 6500);
    syncMusicUi();
  }

  function pauseMusic() {
    if (!audio.playing) return;
    audio.playing = false;

    if (audio.mode === 'file' && audio.el) {
      audio.el.pause();
    } else if (audio.ctx && audio.master) {
      audio.master.gain.setTargetAtTime(0, audio.ctx.currentTime, 0.12);
    }
    syncMusicUi();
  }

  function toggleMusic() {
    if (audio.playing) pauseMusic();
    else playMusic();
  }

  /* ------------------------------------------------------------------ *
   * 13. SHARE / COPY / CALENDAR
   * ------------------------------------------------------------------ */
  function openShareModal() {
    if (!shareModal) return;
    shareModal.hidden = false;
    // Force a reflow so the transition runs without depending on rAF
    // (rAF is throttled when the tab/window is not visible).
    void shareModal.offsetWidth;
    shareModal.classList.add('is-open');
    var closeBtn = $('#shareClose');
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeShareModal() {
    if (!shareModal) return;
    shareModal.classList.remove('is-open');
    window.setTimeout(function () {
      shareModal.hidden = true;
    }, 340);
  }

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg || !src) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || 'Venue photograph';
    setText(lightboxCap, caption || '');
    lightbox.hidden = false;
    void lightbox.offsetWidth;
    lightbox.classList.add('is-open');
    if (lightboxClose) lightboxClose.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.classList.remove('is-open');
    window.setTimeout(function () {
      lightbox.hidden = true;
      lightboxImg.src = '';
    }, 320);
  }

  function copyLink() {
    var url = window.location.href;

    function done() {
      setText(shareCopyLabel, 'Copied!');
      showToast('Invitation link copied');
      window.setTimeout(function () {
        setText(shareCopyLabel, 'Copy Link');
      }, 2200);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(fallback);
    } else {
      fallback();
    }

    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = url;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        done();
      } catch (err) {
        showToast('Copy failed — please copy the address bar');
      }
    }
  }

  function icsStamp(d) {
    return d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  }

  function addToCalendar() {
    var start = new Date(eventDate.getTime());
    var end = new Date(eventDate.getTime() + 3 * 60 * 60 * 1000);

    var lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Aditi and Omkar//Engagement Invitation//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:' + Date.now() + '@engagement-invitation',
      'DTSTAMP:' + icsStamp(new Date()),
      'DTSTART:' + icsStamp(start),
      'DTEND:' + icsStamp(end),
      'SUMMARY:' + brideName + ' & ' + groomName + ' \u2014 Engagement Ceremony',
      'DESCRIPTION:' + shareMessage.replace(/\n/g, ' '),
      'LOCATION:' + venueName + ', ' + venueAddress.replace(/\n/g, ' '),
      'END:VEVENT',
      'END:VCALENDAR'
    ];

    var blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'aditi-omkar-engagement.ics';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);

    showToast('Calendar event downloaded');
  }

  /* ------------------------------------------------------------------ *
   * 14. SWIPE NAVIGATION
   * ------------------------------------------------------------------ */
  function bindSwipe() {
    if (!viewport) return;

    var startX = 0;
    var startY = 0;
    var tracking = false;

    viewport.addEventListener('pointerdown', function (e) {
      if (e.target.closest('#scratchCanvas')) return;
      tracking = true;
      startX = e.clientX;
      startY = e.clientY;
    }, { passive: true });

    viewport.addEventListener('pointerup', function (e) {
      if (!tracking) return;
      tracking = false;

      var dx = e.clientX - startX;
      var dy = e.clientY - startY;

      if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.5) return;

      if (dx < 0) showScene(currentScene + 1);
      else showScene(currentScene - 1);
    }, { passive: true });

    viewport.addEventListener('pointercancel', function () { tracking = false; });
  }

  /* ------------------------------------------------------------------ *
   * 15. EVENT BINDING
   * ------------------------------------------------------------------ */
  function bindEvents() {
    if (enterBtn) enterBtn.addEventListener('click', openInvitation);

    $$('[data-goto]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        showScene(parseInt(btn.getAttribute('data-goto'), 10));
      });
    });

    if (prevBtn) prevBtn.addEventListener('click', function () { showScene(currentScene - 1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { showScene(currentScene + 1); });

    if (waxSeal) waxSeal.addEventListener('click', openEnvelope);
    if (envelope) {
      envelope.addEventListener('click', function (e) {
        if (e.target.closest('.wax-seal')) return;
        openEnvelope();
      });
    }

    if (musicToggle) musicToggle.addEventListener('click', toggleMusic);
    if (musicToggleCtrl) musicToggleCtrl.addEventListener('click', toggleMusic);

    if (volumeSlider) {
      volumeSlider.addEventListener('input', function () {
        setVolume(parseInt(volumeSlider.value, 10) / 100);
      });
    }

    if (shareBtn) shareBtn.addEventListener('click', openShareModal);
    if (shareBtnCtrl) shareBtnCtrl.addEventListener('click', openShareModal);
    if (shareClose) shareClose.addEventListener('click', closeShareModal);

    if (shareModal) {
      shareModal.addEventListener('click', function (e) {
        if (e.target.hasAttribute('data-close-modal')) closeShareModal();
      });
    }

    if (shareCopy) shareCopy.addEventListener('click', copyLink);
    if (calendarBtn) calendarBtn.addEventListener('click', addToCalendar);
    if (replayBtn) replayBtn.addEventListener('click', replay);

    // Venue gallery lightbox
    $$('.gallery-item').forEach(function (item) {
      item.addEventListener('click', function () {
        if (item.classList.contains('is-missing')) {
          showToast('Venue photo coming soon');
          return;
        }
        var img = item.querySelector('img');
        if (!img || !img.src) return;
        openLightbox(item.getAttribute('data-full') || img.src, item.getAttribute('data-caption'));
      });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightbox) {
      lightbox.addEventListener('click', function (e) {
        if (e.target.hasAttribute('data-close-lightbox') || e.target === lightbox) closeLightbox();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (lightbox && !lightbox.hidden) {
          closeLightbox();
          return;
        }
        if (shareModal && !shareModal.hidden) {
          closeShareModal();
          return;
        }
      }
      if (!opened) return;
      if (e.key === 'ArrowRight' && !isTypingTarget(e.target)) showScene(currentScene + 1);
      if (e.key === 'ArrowLeft' && !isTypingTarget(e.target)) showScene(currentScene - 1);
      if (e.key === 'Home') showScene(1);
      if (e.key === 'End') showScene(TOTAL_SCENES);
    });
  }

  function isTypingTarget(el) {
    if (!el) return false;
    var tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
  }

  /* ------------------------------------------------------------------ *
   * 16. BOOT
   * ------------------------------------------------------------------ */
  function boot() {
    populateContent();
    buildNav();
    updateNav();

    makePetals($('#gatekeeperPetals'), 22);
    makeSparks($('#gatekeeperSparks'), 26);

    bindEvents();
    bindSwipe();
    startCountdown();

    if (volumeSlider) volumeSlider.value = String(Math.round(audio.volume * 100));
    syncMusicUi();

    // Mark the app as ready — used only for debugging.
    document.documentElement.setAttribute('data-ready', 'true');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  // Expose a tiny debug surface so problems are diagnosable from the console.
  window.InvitationApp = {
    goToScene: showScene,
    open: openInvitation,
    config: CFG
  };
})();

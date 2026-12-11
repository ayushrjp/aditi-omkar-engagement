/* Scene controller and restrained cinematic motion system.
   Approved raster artwork is never warped or split into invented layers. */
(function () {
  "use strict";

  var root = document.getElementById("phase1");
  if (!root) return;

  var scenes = Array.prototype.slice.call(root.querySelectorAll("[data-phase-scene]"));
  var veil = document.getElementById("transitionVeil");
  var envelopeStage = root.querySelector(".envelope-stage");
  var openEnvelopeButton = document.getElementById("openEnvelopeAction");
  var revealCard = document.getElementById("revealedCard");
  var closeRevealButton = document.getElementById("closeReveal");
  var currentScene = 1;
  var transitioning = false;
  var envelopeIsOpen = false;
  var motionReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var transitionMs = motionReduced ? 0 : 640;
  var gsapEngine = window.gsap && !motionReduced ? window.gsap : null;
  var sceneTimelines = new Map();
  var revealTimeline = null;
  var countdownTimer = null;
  var countdownTarget = Date.parse("2026-12-14T17:00:00+05:30");
  var countdownValues = {
    days: root.querySelector('[data-count="days"]'),
    hours: root.querySelector('[data-count="hours"]'),
    minutes: root.querySelector('[data-count="minutes"]'),
    seconds: root.querySelector('[data-count="seconds"]')
  };
  var countdownLive = document.getElementById("liveCountdown");
  var countdownScene = root.querySelector(".countdown-content");
  var celebrationMessage = document.getElementById("countdownCelebration");

  document.body.classList.remove("is-locked");
  document.documentElement.style.overflow = "hidden";

  function killSceneTimeline(sceneNumber) {
    var timeline = sceneTimelines.get(sceneNumber);
    if (timeline) timeline.kill();
    sceneTimelines.delete(sceneNumber);
  }

  function addCurtains(scene) {
    if (!scene || scene.querySelector(".cinema-curtains")) return;
    var curtains = document.createElement("div");
    curtains.className = "cinema-curtains";
    curtains.setAttribute("aria-hidden", "true");
    curtains.innerHTML = '<span class="curtain-panel curtain-left"></span><span class="curtain-panel curtain-right"></span><i class="curtain-glint"></i>';
    scene.appendChild(curtains);
  }

  function addOrnament(scene) {
    if (!scene || scene.querySelector(".scene-ornament")) return;
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "scene-ornament");
    svg.setAttribute("viewBox", "0 0 1000 1000");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    var paths = [
      "M52 80 Q52 48 84 48 H916 Q948 48 948 80 V920 Q948 952 916 952 H84 Q52 952 52 920 Z",
      "M52 145 Q84 145 84 112 M948 145 Q916 145 916 112 M52 855 Q84 855 84 888 M948 855 Q916 855 916 888",
      "M470 48 Q500 22 530 48 M470 952 Q500 978 530 952"
    ];
    paths.forEach(function (d, index) {
      var path = document.createElementNS(ns, "path");
      path.setAttribute("d", d);
      path.setAttribute("class", "ornament-stroke ornament-stroke-" + index);
      path.setAttribute("fill", "none");
      svg.appendChild(path);
    });
    scene.appendChild(svg);
    svg.querySelectorAll("path").forEach(function (path) {
      var length = path.getTotalLength();
      path.style.strokeDasharray = String(length);
      path.style.strokeDashoffset = String(length);
    });
  }

  function enterSceneMotion(sceneNumber) {
    var scene = scenes[sceneNumber - 1];
    if (!scene) return;
    killSceneTimeline(sceneNumber);
    if (!gsapEngine) {
      scene.classList.add("motion-enter");
      window.setTimeout(function () { scene.classList.remove("motion-enter"); }, 1100);
      return;
    }
    addCurtains([1, 7].indexOf(sceneNumber) >= 0 ? scene : null);
    if ([1, 2, 4, 7].indexOf(sceneNumber) >= 0) addOrnament(scene);

    var art = scene.querySelector(".artwork-frame");
    if (art) gsapEngine.set(art, { animation: "none" });
    var ornamentStrokes = scene.querySelectorAll(".scene-ornament path");
    ornamentStrokes.forEach(function (path) {
      var length = path.getTotalLength();
      path.style.strokeDasharray = String(length);
      path.style.strokeDashoffset = String(length);
    });
    var timeline = gsapEngine.timeline({ defaults: { ease: "power3.out" } });
    sceneTimelines.set(sceneNumber, timeline);

    if (sceneNumber === 1 || sceneNumber === 7) {
      var leftCurtain = scene.querySelector(".curtain-left");
      var rightCurtain = scene.querySelector(".curtain-right");
      var curtainGlint = scene.querySelector(".curtain-glint");
      timeline.set([leftCurtain, rightCurtain], { display: "block", xPercent: 0, scaleX: 1, transformOrigin: "left center" })
        .fromTo(art, { scale: 1, opacity: .68, filter: "brightness(.72)" }, { scale: 1, opacity: 1, filter: "brightness(1)", duration: .95, ease: "power2.out" }, 0)
        .fromTo(curtainGlint, { opacity: .9, scaleY: .15 }, { opacity: 0, scaleY: 1, duration: .7, ease: "power2.inOut" }, 0)
        .to(leftCurtain, { xPercent: -104, scaleX: .92, duration: 1.25, ease: "power4.inOut" }, .12)
        .to(rightCurtain, { xPercent: 104, scaleX: .92, duration: 1.25, ease: "power4.inOut" }, .12)
        .set([leftCurtain, rightCurtain, curtainGlint], { display: "none" })
        .to(ornamentStrokes, { strokeDashoffset: 0, duration: .9, stagger: .13, ease: "power2.inOut" }, .65)
        .fromTo(scene.querySelectorAll(".scene-copy, .final-closing, .final-controls, .artwork-action"), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .11, clearProps: "transform" }, .75);
    } else if (sceneNumber === 2) {
      timeline.fromTo(art, { clipPath: "inset(46% 0 46% 0)", scale: 1.035, opacity: .4 }, { clipPath: "inset(0% 0 0% 0)", scale: 1, opacity: 1, duration: .9, ease: "power3.inOut" })
        .to(ornamentStrokes, { strokeDashoffset: 0, duration: .72, stagger: .11, ease: "power2.inOut" }, .14)
        .fromTo(scene.querySelector(".continue-action"), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .45 }, .58);
    } else if (sceneNumber === 3) {
      timeline.fromTo(art, { y: 30, rotateX: 8, scale: .96, opacity: 0 }, { y: 0, rotateX: 0, scale: 1, opacity: 1, duration: .9, ease: "power3.out" })
        .fromTo(scene.querySelector(".envelope-action"), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .45 }, .55);
    } else if (sceneNumber === 4) {
      timeline.fromTo(art, { scale: 1, x: -5, opacity: .45 }, { scale: 1, x: 0, opacity: 1, duration: 1.25, ease: "power2.out" })
        .to(ornamentStrokes, { strokeDashoffset: 0, duration: .8, stagger: .1, ease: "power2.inOut" }, .18)
        .fromTo(scene.querySelectorAll(".family-copy > *"), { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .55, stagger: .12, ease: "power3.out" }, .4)
        .to(art, { y: -3, duration: 6, yoyo: true, repeat: -1, ease: "sine.inOut" }, 1.35);
    } else if (sceneNumber === 5) {
      timeline.fromTo(art, { scale: .97, opacity: .55 }, { scale: 1, opacity: 1, duration: .8, ease: "power2.out" })
        .fromTo(scene.querySelectorAll(".count-tile"), { y: 28, rotateX: -18, opacity: 0 }, { y: 0, rotateX: 0, opacity: 1, duration: .55, stagger: .13, ease: "back.out(1.15)" }, .28)
        .fromTo(scene.querySelector(".below-art-controls"), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .4 }, .8);
    } else if (sceneNumber === 6) {
      timeline.fromTo(art, { clipPath: "inset(0 48% 0 48%)", scale: 1.04 }, { clipPath: "inset(0 0 0 0)", scale: 1, duration: 1, ease: "power3.inOut" })
        .fromTo(scene.querySelectorAll(".venue-details-live > *"), { y: 14, opacity: 0 }, { y: 0, opacity: 1, stagger: .12, duration: .45 }, .48);
    }
  }

  function transitionScene(previous, target, next, done) {
    if (!gsapEngine) {
      if (veil) veil.classList.add("is-on");
      previous.classList.add("is-leaving");
      return;
    }
    var veilColor = next === 7 || (currentScene === 6 && next === 7)
      ? "linear-gradient(90deg, #3b0612, #a97932, #3b0612)"
      : next === 3
        ? "radial-gradient(circle, rgba(255,232,178,.94), rgba(169,121,50,.78) 35%, rgba(87,13,26,.94) 78%)"
        : next === 4
          ? "radial-gradient(circle, rgba(255,241,220,.94), rgba(197,161,90,.72) 48%, rgba(87,13,26,.94))"
          : next === 5
            ? "linear-gradient(110deg, rgba(50,4,14,.96), rgba(197,161,90,.92), rgba(50,4,14,.96))"
            : "radial-gradient(circle, rgba(255,231,173,.94), rgba(169,121,50,.7) 42%, rgba(87,13,26,.94))";
    if (veil) veil.style.background = veilColor;
    gsapEngine.set([previous, target], { transition: "none" });
    var tl = gsapEngine.timeline({ onComplete: done });
    tl.to(previous, { opacity: 0, scale: next === 4 ? 1.06 : .985, duration: .34, ease: "power2.in" })
      .to(veil, { opacity: .94, duration: .28, ease: "power2.inOut" }, 0)
      .add(function () {
        previous.classList.remove("is-active", "is-leaving");
        previous.setAttribute("aria-hidden", "true");
        target.setAttribute("aria-hidden", "false");
        target.classList.add("is-active");
        gsapEngine.set(target, { opacity: 1, scale: 1 });
        currentScene = next;
        root.classList.toggle("is-scene-2", next === 2);
        enterSceneMotion(next);
        if (next === 5) startCountdown();
      }, .34)
      .to(veil, { opacity: 0, duration: .38, ease: "power2.out" }, .38);
  }

  function setCurrentScene(next) {
    if (transitioning || next < 1 || next > scenes.length || next === currentScene) return;
    transitioning = true;

    var previous = scenes[currentScene - 1];
    var target = scenes[next - 1];
    loadSceneAssets(target);
    if (currentScene === 5) stopCountdown();
    killSceneTimeline(currentScene);
    transitionScene(previous, target, next, function () {
      if (veil) {
        veil.classList.remove("is-on");
        veil.style.opacity = "";
      }
      transitioning = false;
      var focusTarget = target.querySelector("button");
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    });
    if (!gsapEngine) {
      window.setTimeout(function () {
        previous.classList.remove("is-active", "is-leaving");
        previous.setAttribute("aria-hidden", "true");
        target.setAttribute("aria-hidden", "false");
        target.classList.add("is-active");
        currentScene = next;
        root.classList.toggle("is-scene-2", next === 2);
        enterSceneMotion(next);
        if (next === 5) startCountdown();
        window.setTimeout(function () {
          if (veil) veil.classList.remove("is-on");
          transitioning = false;
          var focusTarget = target.querySelector("button");
          if (focusTarget) focusTarget.focus({ preventScroll: true });
        }, motionReduced ? 0 : 90);
      }, transitionMs * .48);
    }
  }

  function loadSceneAssets(scene) {
    if (!scene) return;
    scene.querySelectorAll("img[data-src]").forEach(function (image) {
      image.src = image.getAttribute("data-src");
      image.removeAttribute("data-src");
    });
  }

  root.querySelectorAll("[data-next]").forEach(function (button) {
    button.addEventListener("click", function () {
      var target = Number(button.getAttribute("data-next"));
      setCurrentScene(target);
    });
  });

  function openEnvelope() {
    if (currentScene !== 3 || transitioning || envelopeIsOpen || !envelopeStage) return;
    envelopeIsOpen = true;
    envelopeStage.classList.add("is-revealed");
    if (revealCard) revealCard.setAttribute("aria-hidden", "false");
    if (openEnvelopeButton) {
      openEnvelopeButton.disabled = true;
      openEnvelopeButton.setAttribute("aria-hidden", "true");
    }
    if (gsapEngine && revealCard) {
      if (revealTimeline) revealTimeline.kill();
      revealCard.style.animation = "none";
      gsapEngine.set(revealCard, { clearProps: "transform", transition: "none", x: 0, xPercent: 0, y: 0, scale: 1 });
      var cardContents = revealCard.querySelectorAll(".reveal-kicker, .reveal-intro, h1, .reveal-rule, .reveal-date, .reveal-time, .reveal-venue, .reveal-families, .reveal-actions");
      revealTimeline = gsapEngine.timeline({ onComplete: function () {
        if (closeRevealButton) closeRevealButton.focus({ preventScroll: true });
      } });
      revealTimeline.fromTo(revealCard, { opacity: 0, scale: .94, y: 18, x: 0, xPercent: 0 }, { opacity: 1, scale: 1, y: 0, x: 0, xPercent: 0, duration: .72, ease: "expo.out" })
        .fromTo(cardContents, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .42, stagger: .1, ease: "power3.out" }, .2);
    } else {
      window.setTimeout(function () {
        if (closeRevealButton) closeRevealButton.focus({ preventScroll: true });
      }, motionReduced ? 0 : 650);
    }
  }

  function closeEnvelopeReveal() {
    if (!envelopeIsOpen || !envelopeStage) return;
    envelopeIsOpen = false;
    if (revealTimeline) {
      revealTimeline.kill();
      revealTimeline = null;
    }
    envelopeStage.classList.remove("is-revealed");
    if (revealCard) revealCard.setAttribute("aria-hidden", "true");
    if (openEnvelopeButton) {
      openEnvelopeButton.disabled = false;
      openEnvelopeButton.removeAttribute("aria-hidden");
      openEnvelopeButton.focus({ preventScroll: true });
    }
  }

  if (openEnvelopeButton) openEnvelopeButton.addEventListener("click", openEnvelope);
  if (closeRevealButton) closeRevealButton.addEventListener("click", closeEnvelopeReveal);
  var envelopeImage = root.querySelector(".envelope-art > img");
  if (envelopeImage) {
    envelopeImage.addEventListener("click", function () {
      if (!envelopeIsOpen) openEnvelope();
    });
    envelopeImage.style.cursor = "pointer";
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && envelopeIsOpen) closeEnvelopeReveal();
    if (event.key === "ArrowRight" && !envelopeIsOpen) setCurrentScene(currentScene + 1);
    if (event.key === "ArrowLeft" && !envelopeIsOpen) setCurrentScene(currentScene - 1);
  });

  function renderCountdown() {
    var remainingMs = Math.max(0, countdownTarget - Date.now());
    if (remainingMs <= 0) {
      Object.keys(countdownValues).forEach(function (key) {
        if (countdownValues[key]) countdownValues[key].textContent = key === "days" ? "000" : "00";
      });
      if (countdownScene) countdownScene.classList.add("is-over");
      if (countdownLive) countdownLive.setAttribute("aria-hidden", "true");
      if (celebrationMessage) celebrationMessage.textContent = "THE CELEBRATION HAS BEGUN!";
      if (countdownScene && !countdownScene.querySelector(".countdown-celebration")) {
        var message = document.createElement("p");
        message.className = "countdown-celebration";
        message.textContent = "THE CELEBRATION HAS BEGUN!";
        countdownScene.querySelector(".countdown-art").appendChild(message);
      }
      stopCountdown();
      return;
    }

    var totalSeconds = Math.floor(remainingMs / 1000);
    var values = {
      days: Math.floor(totalSeconds / 86400),
      hours: Math.floor((totalSeconds % 86400) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60
    };

    Object.keys(values).forEach(function (key) {
      var node = countdownValues[key];
      if (!node) return;
      var text = key === "days" ? String(values[key]).padStart(3, "0") : String(values[key]).padStart(2, "0");
      if (node.textContent !== text) {
        node.classList.add("is-changing");
        node.textContent = text;
        window.setTimeout(function () { node.classList.remove("is-changing"); }, motionReduced ? 0 : 180);
      }
    });
  }

  function startCountdown() {
    stopCountdown();
    if (!countdownValues.days) return;
    if (countdownScene) countdownScene.classList.remove("is-over");
    if (countdownLive) countdownLive.removeAttribute("aria-hidden");
    if (celebrationMessage) celebrationMessage.textContent = "";
    var oldMessage = countdownScene && countdownScene.querySelector(".countdown-celebration");
    if (oldMessage) oldMessage.remove();
    renderCountdown();
    if (Date.now() < countdownTarget) countdownTimer = window.setInterval(renderCountdown, 1000);
  }

  function stopCountdown() {
    if (countdownTimer !== null) {
      window.clearInterval(countdownTimer);
      countdownTimer = null;
    }
  }

  var shareButton = document.getElementById("shareInvitation");
  var copyButton = document.getElementById("copyInvitation");
  var returnButton = document.getElementById("returnBeginning");

  function inviteUrl() { return window.location.href.split("#")[0]; }
  function inviteShareText() {
    return "Join us to celebrate the engagement of Aditi Rajput & Omkar Shinde on Monday, 14 December 2026 at 5:00 PM ONWARDS IST at Shreyash Banquets, Pune.";
  }
  function openWhatsAppShare() {
    var target = "https://wa.me/?text=" + encodeURIComponent(inviteShareText() + " " + inviteUrl());
    window.open(target, "_blank", "noopener,noreferrer");
  }
  if (shareButton) {
    shareButton.addEventListener("click", function () {
      if (navigator.share) {
        navigator.share({ title: "Aditi & Omkar · Engagement Invitation", text: inviteShareText(), url: inviteUrl() })
          .catch(function (error) {
            if (!error || error.name !== "AbortError") openWhatsAppShare();
          });
      } else {
        openWhatsAppShare();
      }
    });
  }

  function copyFallback(text) {
    var field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    var copied = false;
    try { copied = document.execCommand("copy"); } catch (error) { copied = false; }
    field.remove();
    return copied;
  }
  if (copyButton) {
    copyButton.addEventListener("click", function () {
      var text = inviteUrl();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          copyButton.textContent = "Link Copied";
          window.setTimeout(function () { copyButton.textContent = "Copy Invitation Link"; }, 2000);
        }).catch(function () {
          if (copyFallback(text)) copyButton.textContent = "Link Copied";
          else copyButton.textContent = "Copy Failed";
        });
      } else {
        copyButton.textContent = copyFallback(text) ? "Link Copied" : "Copy Failed";
      }
    });
  }
  if (returnButton) returnButton.addEventListener("click", function () {
    closeEnvelopeReveal();
    setCurrentScene(1);
  });

  function addParticles(container, count, className) {
    if (!container || motionReduced) return;
    var isSmall = window.matchMedia("(max-width: 600px)").matches;
    var actualCount = isSmall ? Math.ceil(count * 0.48) : count;
    for (var i = 0; i < actualCount; i++) {
      var particle = document.createElement("i");
      particle.className = className;
      particle.style.left = (Math.random() * 100).toFixed(2) + "%";
      particle.style.setProperty("--size", (className === "petal" ? 6 + Math.random() * 9 : 2 + Math.random() * 3) + "px");
      particle.style.setProperty("--delay", (-Math.random() * 14).toFixed(2) + "s");
      particle.style.setProperty("--duration", (className === "petal" ? 9 + Math.random() * 10 : 2.8 + Math.random() * 4) + "s");
      particle.style.setProperty("--drift", ((Math.random() - .5) * 160).toFixed(0) + "px");
      container.appendChild(particle);
    }
  }

  addParticles(document.getElementById("petalLayer"), 20, "petal");
  addParticles(document.getElementById("goldLayer"), 30, "gold-particle");

  // Load the first scene eagerly; subsequent images load on scene entry.
  loadSceneAssets(scenes[0]);
  enterSceneMotion(1);
  root.querySelectorAll(".artwork-frame img").forEach(function (image) {
    image.addEventListener("error", function () {
      console.error("Invitation artwork failed to load:", image.getAttribute("src"));
      image.closest(".artwork-frame").classList.add("artwork-load-error");
    }, { once: true });
  });

  window.InvitationPhase1 = {
    goToScene: setCurrentScene,
    getCurrentScene: function () { return currentScene; }
  };
  window.addEventListener("pagehide", stopCountdown, { once: true });
})();

/* Static page behavior only. No analytics, no network calls, no form backend. */
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initNav() {
    var btn = document.querySelector(".nav-toggle");
    var nav = document.getElementById("site-nav");
    if (!btn || !nav) return;

    function close() {
      nav.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
      btn.textContent = "Menu";
      document.body.classList.remove("nav-open");
    }

    function open() {
      nav.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
      btn.textContent = "Close";
      document.body.classList.add("nav-open");
    }

    btn.addEventListener("click", function () {
      if (nav.classList.contains("is-open")) close();
      else open();
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) close();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") close();
    });

    var desktop = window.matchMedia("(min-width: 800px)");
    function onDesktop(event) {
      if (event.matches) close();
    }
    if (desktop.addEventListener) desktop.addEventListener("change", onDesktop);
    else if (desktop.addListener) desktop.addListener(onDesktop);
  }

  function initHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    function onScroll() {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function initProgress() {
    var bar = document.querySelector(".progress");
    if (!bar) return;
    function onScroll() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var amount = max > 0 ? window.scrollY / max : 0;
      bar.style.transform = "scaleX(" + amount + ")";
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
  }

  function initClock() {
    var el = document.getElementById("utc-clock");
    if (!el) return;
    function tick() {
      var now = new Date();
      el.textContent = now.toISOString().slice(11, 19);
      el.setAttribute("datetime", now.toISOString());
    }
    tick();
    if (!reduce) window.setInterval(tick, 1000);
  }

  function initSequence() {
    var el = document.getElementById("seq");
    if (!el) return;
    var lines = [
      "T−00:03  STARS",
      "T−00:02  GUIDE",
      "T−00:01  READY",
      "T−00:00  NOMINAL"
    ];
    if (reduce) {
      el.textContent = lines[3];
      return;
    }
    var step = 0;
    el.textContent = lines[0];
    var timer = window.setInterval(function () {
      step += 1;
      el.textContent = lines[step];
      if (step >= lines.length - 1) window.clearInterval(timer);
    }, 700);
  }

  function initReveal() {
    var nodes = document.querySelectorAll("[data-reveal]");
    if (!nodes.length) return;
    if (reduce || !("IntersectionObserver" in window)) {
      for (var i = 0; i < nodes.length; i++) nodes[i].classList.add("is-in");
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    for (var j = 0; j < nodes.length; j++) observer.observe(nodes[j]);
  }

  function initStarfield() {
    var canvas = document.querySelector(".starfield");
    var hero = document.querySelector(".hero");
    if (!canvas || !hero) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var stars = [];
    var width = 1;
    var height = 1;
    var running = false;
    var raf = 0;

    function makeStar(anywhere) {
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : height + 2,
        r: Math.random() < 0.08 ? Math.random() * 1.5 + 0.8 : Math.random() * 1.05 + 0.25,
        a: Math.random() * 0.4 + 0.25,
        v: Math.random() * 0.12 + 0.03,
        tw: Math.random() * Math.PI * 2,
        spark: Math.random() < 0.06
      };
    }

    function layout() {
      var rect = hero.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.max(36, Math.min(100, Math.round((width * height) / 18000)));
      stars = [];
      for (var i = 0; i < count; i++) stars.push(makeStar(true));
    }

    function draw(time) {
      ctx.clearRect(0, 0, width, height);
      for (var i = 0; i < stars.length; i++) {
        var star = stars[i];
        var alpha = reduce ? star.a : star.a * (0.55 + 0.45 * Math.sin(time * 0.001 + star.tw));
        ctx.fillStyle = "rgba(246, 243, 236, " + alpha + ")";
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fill();
        if (star.spark) {
          ctx.strokeStyle = "rgba(243, 215, 161, " + alpha + ")";
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(star.x - star.r * 3, star.y);
          ctx.lineTo(star.x + star.r * 3, star.y);
          ctx.moveTo(star.x, star.y - star.r * 3);
          ctx.lineTo(star.x, star.y + star.r * 3);
          ctx.stroke();
        }
        if (!reduce && running) {
          star.y -= star.v;
          if (star.y < -4) stars[i] = makeStar(false);
        }
      }
      if (running) raf = window.requestAnimationFrame(draw);
    }

    function start() {
      if (reduce || running) return;
      running = true;
      raf = window.requestAnimationFrame(draw);
    }

    function stop() {
      running = false;
      window.cancelAnimationFrame(raf);
    }

    layout();
    if (reduce) draw(0);
    else start();

    if (window.ResizeObserver) {
      var resizeObserver = new ResizeObserver(function () {
        layout();
        if (reduce) draw(0);
      });
      resizeObserver.observe(hero);
    } else {
      window.addEventListener("resize", function () {
        layout();
        if (reduce) draw(0);
      });
    }

    if (!reduce && "IntersectionObserver" in window) {
      var visibility = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting && !document.hidden) start();
        else stop();
      });
      visibility.observe(hero);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else start();
    });
  }

  initNav();
  initHeader();
  initProgress();
  initClock();
  initSequence();
  initReveal();
  initStarfield();
})();

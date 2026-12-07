function initialiseNewsTicker() {
  const list = document.getElementById("home-announcements");
  const items = Array.from(list.children);
  if (items.length < 2) return;

  const controls = document.querySelector(".news-controls");
  const playback = document.getElementById("news-playback");
  const next = document.getElementById("news-next");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let active = 0;
  let paused = reducedMotion.matches;
  let visible = false;
  let hovering = false;
  let timer;

  function schedule() {
    window.clearTimeout(timer);
    if (visible && !paused && !hovering && !document.hidden) {
      timer = window.setTimeout(advance, 6500);
    }
  }

  function advance() {
    const previous = items[active];
    active = (active + 1) % items.length;
    const current = items[active];
    previous.setAttribute("aria-hidden", "true");
    current.setAttribute("aria-hidden", "false");

    if (!reducedMotion.matches && typeof current.animate === "function") {
      for (const item of items) {
        for (const animation of item.getAnimations()) animation.cancel();
      }
      const transition = { duration: 600, easing: "cubic-bezier(.4,0,.2,1)" };
      previous.animate([
        { transform: "translateY(0)", visibility: "visible" },
        { transform: "translateY(-100%)", visibility: "visible" }
      ], transition);
      current.animate([{ transform: "translateY(100%)" }, { transform: "translateY(0)" }], transition);
    }
    schedule();
  }

  function setPaused(value) {
    paused = value;
    playback.textContent = paused ? "Play" : "Pause";
    playback.setAttribute("aria-label", paused ? "Play news ticker" : "Pause news ticker");
    list.setAttribute("aria-live", paused ? "polite" : "off");
    schedule();
  }

  items.forEach((item, index) => item.setAttribute("aria-hidden", String(index !== active)));
  list.classList.add("is-ticker");
  controls.hidden = false;
  playback.addEventListener("click", () => setPaused(!paused));
  next.addEventListener("click", () => {
    setPaused(true);
    advance();
  });
  controls.addEventListener("focusin", event => {
    if (event.target.matches(":focus-visible")) setPaused(true);
  });
  list.addEventListener("pointerenter", event => {
    hovering = event.pointerType === "mouse";
    schedule();
  });
  list.addEventListener("pointerleave", () => {
    hovering = false;
    schedule();
  });
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) setPaused(true);
  });
  document.addEventListener("visibilitychange", schedule);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }).observe(list);
  } else {
    visible = true;
  }
  setPaused(paused);
}

initialiseNewsTicker();

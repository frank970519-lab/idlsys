function initialiseNewsTicker() {
  const list = document.getElementById("home-announcements");
  if (list.children.length < 2) return;

  const track = list.parentElement;
  const viewport = track.parentElement;
  const playback = document.querySelector(".news-playback");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reducedMotion.matches;
  let inView = !("IntersectionObserver" in window);

  // The original list sets the window height. Its decorative copy follows directly below it.
  const repeat = list.cloneNode(true);
  repeat.removeAttribute("id");
  repeat.setAttribute("aria-hidden", "true");
  repeat.inert = true;
  track.append(repeat);
  track.style.setProperty("--news-duration", list.children.length * 8 + "s");

  function updatePlayback() {
    track.classList.toggle("is-looping", !paused);
    track.classList.toggle("is-playing", !paused && inView && !document.hidden);
    playback.textContent = paused ? "Play" : "Pause";
    playback.setAttribute("aria-label", paused ? "Play news scrolling" : "Pause news scrolling");
  }

  playback.hidden = false;
  playback.addEventListener("click", () => {
    paused = !paused;
    updatePlayback();
  });
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) {
      paused = true;
      updatePlayback();
    }
  });
  document.addEventListener("visibilitychange", updatePlayback);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updatePlayback();
    }).observe(viewport);
  }
  updatePlayback();
}

initialiseNewsTicker();

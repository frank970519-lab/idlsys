(() => {
  const feed = document.getElementById("publication-results");
  const yearIndex = document.querySelector('nav[aria-label="Publication years"]');
  let selectedAuthor = null;

  function enableAuthorButtons(item) {
    const link = item.querySelector("a.news-item");
    const group = link?.querySelector(".publication-authors");
    const heading = link?.querySelector("h3");
    if (!group || !heading) return [];

    // Keep the paper link and the author buttons as separate interactive targets.
    const card = document.createElement("article");
    card.className = "news-item publication-card";
    link.replaceWith(card);
    card.append(...link.childNodes);
    link.className = "publication-paper-link";
    link.append(...heading.childNodes);
    heading.append(link);

    const buttons = [];
    for (const portrait of Array.from(group.children)) {
      const name = (portrait.getAttribute("alt") || portrait.getAttribute("aria-label") || portrait.title).trim();
      if (!name) continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "publication-author-button";
      button.dataset.author = name;
      button.setAttribute("aria-label", "Filter publications by " + name);
      button.setAttribute("aria-controls", feed.id);
      button.setAttribute("aria-pressed", "false");
      portrait.removeAttribute("title");
      portrait.setAttribute("aria-hidden", "true");
      portrait.replaceWith(button);
      button.append(portrait);
      buttons.push(button);
    }
    return buttons;
  }

  const years = Array.from(feed.querySelectorAll(".publication-year"), section => {
    const headingId = section.getAttribute("aria-labelledby");
    const link = yearIndex.querySelector('a[href="#' + headingId + '"]');
    const entries = Array.from(section.querySelectorAll(".news-list > li"), item => ({
      item,
      buttons: enableAuthorButtons(item)
    }));
    return { section, link, entries };
  });

  feed.addEventListener("click", event => {
    const clicked = event.target.closest(".publication-author-button");
    if (!clicked) return;
    const previousTop = clicked.getBoundingClientRect().top;
    selectedAuthor = clicked.dataset.author === selectedAuthor ? null : clicked.dataset.author;

    for (const { section, link, entries } of years) {
      let hasMatches = false;
      for (const { item, buttons } of entries) {
        let matches = !selectedAuthor;
        for (const button of buttons) {
          const selected = button.dataset.author === selectedAuthor;
          button.setAttribute("aria-pressed", String(selected));
          if (selected) matches = true;
        }
        item.hidden = !matches;
        if (matches) hasMatches = true;
      }
      section.hidden = !hasMatches;
      if (link) link.hidden = !hasMatches;
    }

    // Keep the portrait in view when earlier years collapse or expand.
    window.scrollBy({ top: clicked.getBoundingClientRect().top - previousTop, behavior: "instant" });
  });
})();

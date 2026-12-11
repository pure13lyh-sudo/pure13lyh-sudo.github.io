(() => {
  "use strict";
  const { profile, topics, papers } = window.PROFILE_CONTENT;
  const views = new Map(Array.from(document.querySelectorAll("[data-view]"), view => [view.dataset.view, view]));
  const topicIds = new Set(topics.map(topic => topic.id));
  const rows = new Map();
  const filters = new Map();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const graphemes = typeof Intl.Segmenter === "function" ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
  let state;

  function node(tag, cls, label) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (label !== undefined) el.textContent = label;
    return el;
  }
  function researchURL(topic, paper) {
    const params = new URLSearchParams();
    if (topic) params.set("topic", topic);
    if (paper) params.set("paper", paper);
    return "#research" + (params.size ? "?" + params : "");
  }
  function linkTo(resource) {
    const a = node("a", "file-link", resource.label);
    a.href = resource.url;
    if (resource.download) a.download = resource.fileName || resource.url.split("/").pop();
    else if (!resource.url.startsWith("mailto:")) { a.target = "_blank"; a.rel = "noopener"; }
    const arrow = node("span", "", resource.download ? "↓" : "↗");
    arrow.setAttribute("aria-hidden", "true");
    a.append(arrow);
    return a;
  }
  function fillProfile() {
    const values = { role: profile.role, name: profile.name, handle: profile.handle, intro: profile.intro, affiliation: profile.affiliation, "footer-name": profile.name };
    Object.entries(values).forEach(([key, value]) => {
      for (const el of document.querySelectorAll("[data-" + key + "]")) el.textContent = value || "";
    });
    for (const label of document.querySelectorAll("[data-affiliation]")) label.parentElement.hidden = !profile.affiliation;
    profile.bio.forEach(p => document.querySelector("#bio").append(node("p", "", p)));
    for (const parent of [document.querySelector("#intro-profile-links"), document.querySelector("#contact-list")]) {
      profile.contacts.forEach(item => parent.append(linkTo(item)));
    }
    const interestList = document.querySelector("#interest-list");
    for (const topic of topics.filter(topic => topic.onHome)) {
      const a = node("a", "interest-row");
      a.href = researchURL(topic.id);
      const arrow = node("span", "interest-arrow", "→");
      arrow.setAttribute("aria-hidden", "true");
      a.append(node("span", "interest-label", topic.name), node("span", "interest-description", topic.description), arrow);
      interestList.append(a);
    }
  }
  function buildFilters() {
    const parent = document.querySelector("#topic-filters");
    for (const topic of [{ id: "", name: "All topics" }, ...topics]) {
      const button = node("button", "", topic.name);
      button.type = "button";
      button.dataset.topic = topic.id;
      button.addEventListener("click", () => {
        const url = researchURL(topic.id);
        if (location.hash !== url) location.hash = url;
      });
      parent.append(button);
      filters.set(topic.id, button);
    }
  }
  function keystrokeIntervals(letters) {
    let remaining = 0, pace = 0;
    return letters.map((letter, i) => {
      if (i === 0) return 0;
      const previous = letters[i - 1];
      const afterPunctuation = /[.,;:!?…—–，。；：！？、]/u.test(previous.textContent);
      const newWord = previous.parentElement !== letter.parentElement;
      let pause = 0;
      if (afterPunctuation) pause = 125 + Math.random() * 100;
      else if (newWord) pause = 28 + Math.random() ** 2 * 115;
      else if (remaining === 0 && i > 1) pause = 16 + Math.random() * 33;
      if (remaining === 0 || newWord || afterPunctuation) {
        remaining = 2 + Math.floor(Math.random() * 4);
        pace = 18 + Math.random() * 17;
      }
      remaining--;
      return pause + pace * (.85 + Math.random() * .35);
    });
  }
  function makeTypewriter(title, text, button) {
    const letters = [];
    for (const piece of text.split(/(\s+)/u).filter(Boolean)) {
      if (/^\s+$/u.test(piece)) { title.append(document.createTextNode(piece)); continue; }
      const word = node("span", "word");
      const chars = graphemes ? Array.from(graphemes.segment(piece), part => part.segment) : Array.from(piece);
      for (const c of chars) {
        const char = node("span", "glyph", c);
        letters.push(char);
        word.append(char);
      }
      title.append(word);
    }
    let frame = 0, pointing = false, keyboardFocus = false;
    function reset() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      title.classList.remove("typing", "at-end");
      for (const letter of letters) letter.classList.remove("caret", "pending");
    }
    function release() {
      if (!pointing && !keyboardFocus && title.classList.contains("at-end")) reset();
    }
    function play() {
      if (reduced.matches || !letters.length || title.classList.contains("typing")) return;
      const intervals = keystrokeIntervals(letters);
      let shown = 0, nextAt = performance.now();
      for (const letter of letters) letter.classList.add("pending");
      title.classList.add("typing");
      const tick = now => {
        if (now >= nextAt) {
          if (shown) letters[shown - 1].classList.remove("caret");
          const letter = letters[shown++];
          letter.classList.remove("pending");
          letter.classList.add("caret");
          if (shown === letters.length) {
            frame = 0;
            title.classList.add("at-end");
            release();
            return;
          }
          nextAt = now + intervals[shown];
        }
        frame = requestAnimationFrame(tick);
      };
      tick(nextAt);
    }
    button.addEventListener("pointerenter", e => {
      if (e.pointerType === "mouse" || (e.pointerType === "pen" && e.buttons === 0)) {
        pointing = true;
        play();
      }
    });
    button.addEventListener("pointerleave", () => { pointing = false; release(); });
    button.addEventListener("focus", () => {
      keyboardFocus = button.matches(":focus-visible");
      if (keyboardFocus) play();
    });
    button.addEventListener("blur", () => { keyboardFocus = false; release(); });
    return reset;
  }
  function makePaper(paper) {
    const article = node("article", "paper");
    article.dataset.paper = paper.id;
    const heading = node("h2");
    const trigger = node("button", "paper-trigger");
    trigger.type = "button";
    trigger.setAttribute("aria-label", paper.title);
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", "details-" + paper.id);
    const meta = node("span", "paper-meta");
    meta.setAttribute("aria-hidden", "true");
    meta.append(node("span", "", paper.shortName || paper.id));
    if (paper.year) meta.append(node("span", "year", String(paper.year)));
    const title = node("span", "paper-title");
    title.setAttribute("aria-hidden", "true");
    const resetTitle = makeTypewriter(title, paper.title, trigger);
    const plus = node("span", "opener");
    plus.setAttribute("aria-hidden", "true");
    trigger.append(meta, title, plus);
    heading.append(trigger);
    const detail = node("div", "paper-detail");
    detail.id = "details-" + paper.id;
    detail.setAttribute("aria-hidden", "true");
    detail.inert = true;
    const clip = node("div", "clip");
    detail.append(clip);
    article.append(heading, detail);
    let built = false, opened = false, figure;
    function buildDetails() {
      const inner = node("div", "detail-inner");
      const copy = node("div");
      if (paper.authors) copy.append(node("p", "byline", paper.authors));
      copy.append(node("p", "summary", paper.summary));
      if (paper.links?.length) {
        const links = node("div", "paper-links");
        paper.links.forEach(item => links.append(linkTo(item)));
        copy.append(links);
      }
      inner.append(copy);
      figure = window.createPaperFigure(paper.figure);
      if (figure) inner.append(figure.element);
      else inner.classList.add("text-only");
      clip.append(inner);
      built = true;
    }
    function setOpen(next) {
      if (opened === next) return;
      if (next && !built) buildDetails();
      if (!next && detail.contains(document.activeElement) && !article.hidden && !views.get("research").hidden) trigger.focus({ preventScroll: true });
      opened = next;
      trigger.setAttribute("aria-expanded", String(next));
      detail.setAttribute("aria-hidden", String(!next));
      detail.inert = !next;
      figure?.setOpen(next);
    }
    trigger.addEventListener("click", () => togglePaper(paper.id));
    return { article, trigger, setOpen, resetTitle };
  }
  function togglePaper(id) {
    const url = researchURL(state.topic, state.paper === id ? "" : id);
    // Opening a detail changes its shareable URL without filling browser history.
    try {
      history.replaceState(null, "", url);
      applyRoute();
    } catch {
      location.hash = url;
    }
  }
  function readRoute() {
    const [page, query] = location.hash.slice(1).split("?");
    const view = views.has(page) ? page : "intro";
    const params = new URLSearchParams(query);
    const topic = view === "research" && topicIds.has(params.get("topic")) ? params.get("topic") : "";
    const requested = view === "research" && papers.find(p => p.id === params.get("paper"));
    const paper = requested && (!topic || requested.topics.includes(topic)) ? requested.id : "";
    return { view, topic, paper };
  }
  function applyRoute() {
    const next = readRoute();
    const old = state;
    state = next;
    const pageChange = !old || old.view !== next.view;
    for (const [key, page] of views) {
      page.hidden = key !== next.view;
      if (pageChange) page.classList.toggle("enter", key === next.view);
    }
    for (const nav of document.querySelectorAll("[data-nav]")) {
      if (nav.dataset.nav === next.view) nav.setAttribute("aria-current", "page");
      else nav.removeAttribute("aria-current");
    }
    for (const [id, button] of filters) button.setAttribute("aria-pressed", String(id === next.topic));
    let lastVisibleArticle = null;
    for (const paper of papers) {
      const row = rows.get(paper.id);
      const show = !next.topic || paper.topics.includes(next.topic);
      row.article.hidden = !show;
      row.article.classList.remove("paper-list-end");
      row.setOpen(next.view === "research" && next.paper === paper.id);
      if (!show || next.view !== "research") row.resetTitle();
      if (show) lastVisibleArticle = row.article;
    }
    lastVisibleArticle?.classList.add("paper-list-end");
    document.querySelector("#empty-topic").hidden = lastVisibleArticle !== null;
    const label = next.view[0].toUpperCase() + next.view.slice(1);
    document.title = profile.name + " · " + label;
    if (pageChange) {
      window.scrollTo(0, 0);
      if (old && !document.activeElement?.closest(".masthead")) document.querySelector("#content").focus({ preventScroll: true });
      if (next.paper) requestAnimationFrame(() => {
        const control = rows.get(next.paper).trigger;
        if (control.getBoundingClientRect().top > window.innerHeight * .8) control.scrollIntoView({ block: "center" });
      });
    }
  }

  fillProfile();
  buildFilters();
  for (const paper of papers) {
    const row = makePaper(paper);
    rows.set(paper.id, row);
    document.querySelector("#paper-list").append(row.article);
  }
  addEventListener("hashchange", applyRoute);
  reduced.addEventListener("change", e => { if (e.matches) for (const row of rows.values()) row.resetTitle(); });
  document.querySelector("#back-top").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduced.matches ? "auto" : "smooth" });
    document.querySelector(".brand").focus({ preventScroll: true });
  });
  document.querySelector(".skip").addEventListener("click", e => {
    e.preventDefault();
    document.querySelector("#content").focus();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && state.paper) {
      const row = rows.get(state.paper);
      togglePaper(state.paper);
      row.trigger.focus({ preventScroll: true });
    }
  });
  applyRoute();
})();

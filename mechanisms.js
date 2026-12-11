(() => {
  "use strict";
  const ns = "http://www.w3.org/2000/svg";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  function svgNode(parent, name, attrs = {}, label) {
    const node = document.createElementNS(ns, name);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    if (label !== undefined) node.textContent = label;
    parent.append(node);
    return node;
  }
  function word(svg, x, y, label, cls = "lab") {
    return svgNode(svg, "text", { x, y, class: cls, "text-anchor": "middle" }, label);
  }
  function box(svg, x, y, width, height, label) {
    const frame = svgNode(svg, "rect", { x, y, width, height, rx: 4, class: "node" });
    const text = word(svg, x + width / 2, y + height / 2 + 4.5, label);
    return { frame, text };
  }
  function wire(svg, d, cls = "wire") {
    return svgNode(svg, "path", { d, class: cls });
  }
  function pulse(svg) {
    return svgNode(svg, "circle", { r: 3.4, class: "flow", opacity: 0 });
  }
  function move(dot, path, t) {
    const point = path.getPointAtLength(path.getTotalLength() * Math.max(0, Math.min(1, t)));
    dot.setAttribute("cx", point.x);
    dot.setAttribute("cy", point.y);
  }
  function visible(node, on) { node.setAttribute("opacity", on ? 1 : 0); }
  function canvas(parent, label) {
    const svg = svgNode(parent, "svg", { viewBox: "0 0 360 151", role: "img", "aria-label": label });
    svgNode(svg, "title", {}, label);
    return svg;
  }
  function routing(parent) {
    const svg = canvas(parent, "Both proposal orders yield the same unordered pair. Only one call is executed.");
    word(svg, 43, 24, "Proposals", "tag");
    word(svg, 158, 24, "Summary", "tag");
    word(svg, 301, 24, "Run one", "tag");
    const input = wire(svg, "M80 80 H121");
    const routes = ["M196 80 H210 Q220 80 227 71 L241 53 Q247 46 255 46 H266",
                    "M196 80 H210 Q220 80 227 89 L241 107 Q247 114 255 114 H266"];
    const wires = routes.map(d => wire(svg, d));
    const highlights = routes.map(d => wire(svg, d, "active-route"));
    const order = box(svg, 7, 63, 73, 34, "(A, B)");
    const pair = box(svg, 121, 63, 75, 34, "{A, B}");
    const calls = [box(svg, 266, 30, 72, 32, "Call A"), box(svg, 266, 98, 72, 32, "Call B")];
    word(svg, 241, 36, "½", "tag");
    word(svg, 241, 129, "½", "tag");
    const dot = pulse(svg);
    // Show all four combinations so that proposal order never implies a chosen call.
    const draws = [[0, 0], [1, 0], [1, 1], [0, 1]];
    return {
      duration: 6400,
      paint(progress) {
        const staticView = progress === null;
        const p = Math.min(progress || 0, .999999) * draws.length;
        const index = Math.floor(p), part = p - index;
        const [swapped, chosen] = draws[index];
        order.text.textContent = swapped ? "(B, A)" : "(A, B)";
        highlights.forEach((path, i) => visible(path, !staticView && part > .47 && chosen === i));
        calls.forEach((call, i) => call.frame.classList.toggle("lit-node", !staticView && part > .78 && chosen === i));
        pair.frame.classList.toggle("lit-node", staticView || part > .28);
        visible(dot, !staticView && part < .9);
        if (!staticView) move(dot, part < .43 ? input : wires[chosen], part < .43 ? part / .43 : (part - .43) / .47);
      }
    };
  }
  function snapshot(parent) {
    const svg = canvas(parent, "A first run and an independent retry start from one saved backend snapshot.");
    const lines = [wire(svg, "M180 37 V49 Q180 57 163 60 L97 72 Q85 74 85 82 V89"),
                   wire(svg, "M180 37 V49 Q180 57 197 60 L263 72 Q275 74 275 82 V89")];
    const root = box(svg, 123, 7, 114, 30, "Saved state");
    const branches = [box(svg, 24, 88, 122, 30, "First run"), box(svg, 203, 88, 144, 30, "Independent retry")];
    const brace = wire(svg, "M85 123 v5 h77 m36 0 h77 v-5", "hint-line");
    svgNode(svg, "path", { d: "M172 128 h16 m-8 -4 v8", class: "hint-line" });
    word(svg, 180, 146, "linked by snapshot", "tag");
    const dots = [pulse(svg), pulse(svg)];
    return {
      duration: 3500,
      paint(progress) {
        const staticView = progress === null;
        const p = progress || 0;
        root.frame.classList.toggle("lit-node", staticView || p < .82);
        dots.forEach((dot, i) => {
          const t = (p - .12) / (i ? .57 : .51);
          visible(dot, !staticView && t >= 0 && t <= 1);
          if (!staticView) move(dot, lines[i], t);
          branches[i].frame.classList.toggle("lit-node", staticView || t >= 1);
        });
        brace.setAttribute("opacity", staticView || p > .73 ? 1 : .22);
      }
    };
  }
  function sequence(parent, spec) {
    const list = document.createElement("ol");
    list.className = "step-flow";
    spec.steps.forEach(label => {
      const item = document.createElement("li");
      const text = document.createElement("span");
      text.textContent = label;
      item.append(text);
      list.append(item);
    });
    parent.append(list);
    return {
      duration: spec.steps.length * 850,
      paint(progress) {
        const current = Math.min(list.children.length - 1, Math.floor((progress || 0) * list.children.length));
        Array.from(list.children).forEach((li, i) => {
          li.classList.toggle("active", progress !== null && i === current);
          li.classList.toggle("past", progress !== null && i < current);
        });
      }
    };
  }

  window.createPaperFigure = function createPaperFigure(spec) {
    const kinds = { routing, snapshot, steps: sequence };
    if (!spec || !Object.hasOwn(kinds, spec.kind) || (spec.kind === "steps" && !spec.steps?.length)) return null;
    const figure = document.createElement("figure");
    const head = document.createElement("div");
    const title = document.createElement("h3");
    const button = document.createElement("button");
    const caption = document.createElement("figcaption");
    figure.className = "diagram";
    head.className = "diagram-head";
    title.className = "diagram-name";
    title.textContent = spec.title;
    button.type = "button";
    button.className = "figure-controls";
    caption.textContent = spec.caption;
    head.append(title, button);
    figure.append(head);
    const graph = kinds[spec.kind](figure, spec);
    figure.append(caption);
    let frame = 0, elapsed = 0, start = 0, open = false;
    function control(label) {
      button.textContent = label;
      button.setAttribute("aria-label", label + " animation: " + spec.title);
    }
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
    }
    function tick(now) {
      elapsed = Math.min(graph.duration, Math.max(0, now - start));
      graph.paint(elapsed / graph.duration);
      if (elapsed < graph.duration) frame = requestAnimationFrame(tick);
      else { frame = 0; control("Replay"); }
    }
    function play() {
      stop();
      if (!open) return;
      if (elapsed >= graph.duration) elapsed = 0;
      start = performance.now() - elapsed;
      frame = requestAnimationFrame(tick);
      control("Pause");
    }
    function freeze() {
      stop();
      graph.paint(null);
      elapsed = 0;
      control("Play");
    }
    button.addEventListener("click", () => {
      if (frame) { stop(); control("Resume"); }
      else play();
    });
    reduced.addEventListener("change", event => { if (event.matches) freeze(); });
    document.addEventListener("visibilitychange", () => { if (document.hidden && frame) { stop(); control("Resume"); } });
    freeze();
    return {
      element: figure,
      setOpen(next) {
        if (open === next) return;
        open = next;
        freeze();
        if (open && !reduced.matches && !document.hidden) play();
      }
    };
  };
})();

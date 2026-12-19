import "./style.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import LocomotiveScroll from "locomotive-scroll";
import SITE from "./content.js";
import { startSky, painter } from "./sky.js";

(() => {
  const S = SITE || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (v = "") =>
    String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ph = (t) => `<span class="ph">[${t}]</span>`;
  const live = (src, alt) => `<div class="live"><img src="${esc(src)}" alt="${esc(alt)}" /></div>`;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  try { startSky({ reduced }); } catch (e) { console.warn("sky:", e); }
  const narrow = () => matchMedia("(max-width: 900px)").matches;
  const tilt = [-2.5, 1.8, -1.2, 2.6, -2, 1.2];

  /* ═════════════ CONTENT (from content.js) ═════════════ */

  const a = S.artist || {};
  if (a.email) {
    const e = $("[data-email]");
    e.textContent = a.email;
    e.href = `mailto:${a.email}`;
  }
  $("[data-links]").innerHTML = (a.links || [])
    .map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a></li>`)
    .join("");

  // selected works: big prints, alternating sides; a finished piece opens full screen
  const works = (S.works || []).length ? S.works : [{}, {}, {}];
  const field = (label, v) => `<div><dt>${label}</dt><dd>${v ? esc(v) : ph(label)}</dd></div>`;
  const words = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  $("[data-works]").innerHTML = works
    .map(
      (w, i) => `<article class="work">
        <figure class="work__frame"${w.image ? ` data-view data-caption="${esc([w.title, w.year].filter(Boolean).join(", "))}"` : ""}>
          ${w.image ? live(w.image, w.title || "Artwork") : `<div class="empty">your artwork here</div>`}
        </figure>
        <div class="work__info" data-reveal>
          <p class="work__no">${words[i] || i + 1}</p>
          <h3>${w.title ? esc(w.title) : ph("Artwork title")}</h3>
          <p class="work__year">${w.year ? esc(w.year) : ph("year")}</p>
          <dl>${field("inspiration", w.inspiration)}${field("concept", w.concept)}${w.story ? field("what I saw", w.story) : ""}${field("tools & techniques", w.tools)}</dl>
        </div>
      </article>`
    )
    .join("");

  // collection: a wall of prints
  const col = S.collection || [];
  const wall = $("[data-collection]");
  const filters = $("[data-filters]");
  const renderCollection = (cat) => {
    wall.innerHTML = col.length
      ? col
          .filter((c) => cat === "all" || c.category === cat)
          .map(
            (c, i) => `<figure class="print" style="--r:${tilt[i % tilt.length]}deg" data-view data-caption="${esc([c.title, c.year, c.medium].filter(Boolean).join(", "))}">
              ${live(c.image, c.title)}
              <figcaption><b>${esc(c.title)}</b>${[c.year, c.medium].filter(Boolean).map(esc).join(" · ")}</figcaption></figure>`
          )
          .join("")
      : Array.from(
          { length: 4 },
          (_, i) => `<figure class="print" style="--r:${tilt[i]}deg"><div class="empty">artwork ${["one", "two", "three", "four"][i]}</div>
            <figcaption><b>${ph("title")}</b>${ph("year · medium")}</figcaption></figure>`
        ).join("");
  };
  const cats = ["all", ...new Set(col.map((c) => c.category).filter(Boolean))];
  if (cats.length > 2) {
    filters.innerHTML = cats
      .map((c, i) => `<button role="tab" id="filter-${i}" aria-selected="${i === 0}" data-cat="${esc(c)}">${esc(c)}</button>`)
      .join("");
    filters.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      $$("button", filters).forEach((x) => x.setAttribute("aria-selected", x === b));
      renderCollection(b.dataset.cat);
      relayout();
    });
  }
  renderCollection("all");

  // process
  const prompts = {
    "Initial thought": "Where it began: a sentence, a glimpse, a feeling that wouldn't leave.",
    Inspiration: "What fed it: a painting, a place, a memory, a colour.",
    Exploration: "Sketches and studies. Looking at the idea from many sides.",
    Experimentation: "Trying, failing, changing materials, breaking rules on purpose.",
    "Final result": "The piece as it stands, and what it became along the way.",
  };
  const P = S.process || {};
  if (P.project) $("[data-process-project]").textContent = `: ${P.project}`;
  $("[data-process]").innerHTML = (P.steps || [])
    .map(
      (s) => `<li class="step" data-reveal>
        <h3>${esc(s.key)}</h3>
        ${s.image ? live(s.image, s.key) : ""}
        <p>${s.text ? esc(s.text) : `<span class="ph">${prompts[s.key] || ""}</span>`}</p>
      </li>`
    )
    .join("");

  /* ═════════════ PAGE TRANSITION ═════════════ */

  // The same swirling paint as the night, on a layer over everything. Going out, it
  // spreads from where you clicked in curling strokes until the screen is covered, and
  // the name of the place you are going appears in the middle. Coming in, a hole opens
  // from that same point in swirls and the new view shows through.
  const cover = (() => {
    const el = $(".cover");
    const no = $(".cover__no"), name = $(".cover__name");
    let paint = null;
    // drawn a little softer than the night behind the page: it fills the whole screen
    // while everything else is still loading, so it has to stay light
    try { paint = reduced ? null : painter($(".cover__paint"), { scale: 0.6, cap: 1 }); } catch (e) { console.warn("cover:", e); }
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
    const easeOpen = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
    let O = [0.5, 0.5], D = 1;
    const aim = (x, y) => {
      O = [x / innerWidth, 1 - y / innerHeight];
      const asp = innerWidth / innerHeight;
      D = Math.max(...[[0, 0], [1, 0], [0, 1], [1, 1]].map(([cx, cy]) => Math.hypot((cx - O[0]) * asp, cy - O[1])));
    };
    aim(innerWidth / 2, innerHeight / 2);
    // While covered, the paint keeps slowly swirling, so the screen is never frozen
    let holding = false;
    const hold = (now) => {
      if (!holding) return;
      paint.draw({ M: 1, P: 2, O, D, T: now / 1000 });
      requestAnimationFrame(hold);
    };
    const startHold = () => {
      if (!paint || holding) return;
      holding = true;
      requestAnimationFrame(hold);
    };
    // covered from the very first frame, so the page never flashes before it opens
    if (paint) {
      paint.draw({ M: 1, P: 2, O, D, T: performance.now() / 1000 });
      el.classList.add("is-paint");
      startHold();
    }
    let job = 0;
    const run = (kind, ms) =>
      new Promise((resolve) => {
        const id = ++job;
        holding = false;
        el.classList.remove("is-ready");
        el.hidden = false;
        el.style.setProperty("--ms", `${ms}ms`);
        el.classList.toggle("is-out", kind === "out");
        el.classList.toggle("is-in", kind === "in");
        const done = () => {
          if (id !== job) return resolve(false);
          if (kind === "in") (el.hidden = true), paint?.clear();
          else startHold(); // keep swirling under the name until it opens
          resolve(true);
        };
        if (!paint) return void setTimeout(done, ms); // without WebGL the CSS fades a plain night blue
        const t0 = performance.now();
        const tick = (now) => {
          if (id !== job) return resolve(false);
          const p = Math.min(1, (now - t0) / ms);
          const T = now / 1000;
          // opening eases more evenly, so the hole starts to part as soon as the card lifts
          if (kind === "out") paint.draw({ M: 1, P: -0.05 + 1.1 * ease(p), O, D, T });
          else paint.draw({ M: 1, P: 2, Q: 0.05 + 1.0 * easeOpen(p), O, D, T });
          p < 1 ? requestAnimationFrame(tick) : done();
        };
        requestAnimationFrame(tick);
      });
    return {
      out(ms, { x, y, number = "", title = "" } = {}) {
        if (x != null) aim(x, y);
        no.textContent = number;
        name.textContent = title;
        return run("out", ms);
      },
      in: (ms) => run("in", ms),
      ready: () => el.classList.add("is-ready"), // the opening card eases in
      hide: () => ((job += 1), (el.hidden = true)),
    };
  })();
  if (reduced) cover.hide();

  /* ═════════════ NAV, VIEWER, LOUPE ═════════════ */

  let lenis = null;
  // each menu word sits in its own window so it can rise into view, one after another
  $$(".menu a").forEach((l, i) => {
    l.style.setProperty("--i", i);
    // each letter holds two copies stacked: on hover they roll up one after another and
    // the yellow copy takes the place of the cream one
    const text = l.textContent.trim();
    const letters = [...text]
      .map((c, k) => {
        const ch = c === " " ? "&nbsp;" : esc(c);
        return `<span class="mc" style="--c:${k}"><span>${ch}</span><span aria-hidden="true">${ch}</span></span>`;
      })
      .join("");
    l.setAttribute("aria-label", text);
    l.innerHTML = `<span class="mr">${letters}</span><span class="mn" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>`;
  });
  const toggle = $(".nav__toggle");
  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", open);
    toggle.textContent = open ? "close" : "menu";
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  toggle.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

  $$('a[href^="#"]').forEach((link) =>
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      const el = id === "#top" ? null : $(id);
      if (id !== "#top" && !el) return;
      e.preventDefault();
      if (reduced) {
        setMenu(false);
        const y = el ? el.getBoundingClientRect().top + scrollY + (id === "#contact" ? 0 : 20) : 0;
        return scrollTo({ top: y });
      }
      // like changing page: the bands close over the screen, the view moves
      // behind them, and they clear to show where you have arrived
      go(el, id);
    })
  );

  // the transition starts from wherever you last clicked or tapped
  let lastPoint = [innerWidth / 2, innerHeight / 2];
  addEventListener("pointerdown", (e) => (lastPoint = [e.clientX, e.clientY]), { passive: true });
  let going = false;
  const go = async (el, id) => {
    if (going) return;
    going = true;
    lenis?.stop();
    // the name of where you are going, from the menu
    const links = [...document.querySelectorAll(".menu a")];
    const k = links.findIndex((l) => l.getAttribute("href") === id);
    await cover.out(1500, {
      x: lastPoint[0],
      y: lastPoint[1],
      number: k >= 0 ? String(k + 1).padStart(2, "0") : "",
      title: k >= 0 ? links[k].getAttribute("aria-label") : "the art of seeing",
    });
    document.body.classList.remove("menu-open");
    toggle.setAttribute("aria-expanded", false);
    toggle.textContent = "menu";
    const y = el ? el.getBoundingClientRect().top + scrollY + (id === "#contact" ? 0 : 20) : 0;
    lenis?.start();
    lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y });
    ScrollTrigger.update();
    await new Promise((r) => setTimeout(r, 650)); // a breath on the name
    await cover.in(1800);
    going = false;
  };

  const progress = $(".nav__progress");
  const onScroll = () => {
    const y = lenis ? lenis.scroll : scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  };
  addEventListener("scroll", onScroll, { passive: true });

  // any painting (and any finished work) opens full screen
  const viewer = $(".viewer");
  const vImg = $(".viewer__img");
  const vCap = $(".viewer__cap");
  document.addEventListener("click", (e) => {
    const fig = e.target.closest("[data-view]");
    if (!fig) return;
    const img = $("img", fig);
    vImg.src = fig.dataset.src || img?.currentSrc || img?.src || "";
    vImg.alt = img?.alt || "";
    vCap.textContent = fig.dataset.caption || $("figcaption", fig)?.textContent || "";
    viewer.showModal();
    lenis?.stop();
  });
  viewer.addEventListener("close", () => lenis?.start());
  viewer.addEventListener("click", (e) => e.target !== vImg && viewer.close());

  const loupe = $(".loupe");
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    $$("[data-loupe]").forEach((fig) => {
      const img = $("img", fig);
      fig.addEventListener("mouseenter", () => (loupe.style.backgroundImage = `url("${img.currentSrc || img.src}")`));
      fig.addEventListener("mouseleave", () => loupe.classList.remove("on"));
      fig.addEventListener("mousemove", (e) => {
        const r = img.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        if (x < 0 || y < 0 || x > r.width || y > r.height) return loupe.classList.remove("on");
        loupe.classList.add("on");
        const L = loupe.offsetWidth / 2;
        loupe.style.transform = `translate(${e.clientX - L}px, ${e.clientY - L}px)`;
        loupe.style.backgroundSize = `${r.width * 3}px ${r.height * 3}px`;
        loupe.style.backgroundPosition = `${-(x * 3 - L)}px ${-(y * 3 - L)}px`;
      });
    });
  }

  /* ═════════════ PAINTED TITLES ═════════════ */

  const split = (el) => {
    const walk = (node) =>
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) return frag.append(" ");
            const word = document.createElement("span");
            word.className = "word";
            word.setAttribute("aria-hidden", "true");
            [...part].forEach((c) => {
              const s = document.createElement("span");
              s.className = "ch";
              s.textContent = c;
              word.append(s);
            });
            frag.append(word);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    el.setAttribute("aria-label", el.textContent.replace(/\s+/g, " ").trim());
    walk(el);
  };
  const painted = $$(".paint").map((el) => {
    split(el);
    el.classList.add("painted");
    return { el, chars: $$(".ch", el), W: 0, H: 0, bw: 0, bh: 0, sx: 0, sy: 0, hot: 0, lens: [] };
  });
  const RATIO = 1600 / 1266;
  const measure = () =>
    painted.forEach((t) => {
      t.W = t.el.offsetWidth;
      t.H = t.el.offsetHeight;
      t.bw = Math.max(t.W * 2.2, t.H * RATIO * 2.4);
      t.bh = t.bw / RATIO;
      t.el.style.setProperty("--bw", `${t.bw}px`);
      t.chars.forEach((c) => {
        const own = c.offsetParent === t.el;
        const x = c.offsetLeft - (own ? 0 : t.el.offsetLeft), y = c.offsetTop - (own ? 0 : t.el.offsetTop);
        c.style.setProperty("--ox", `${x}px`);
        c.style.setProperty("--oy", `${y}px`);
        c._mid = [x + c.offsetWidth / 2, y + c.offsetHeight / 2]; // for the cursor lens
      });
    });
  // each title looks into the bright swirling sky, right of the cypress, above the village
  const paint = (t, p, time = 0) => {
    const u0 = 0.42, u1 = Math.max(u0, 1 - t.W / t.bw);
    const v0 = 0.03, v1 = Math.max(v0, 0.62 - t.H / t.bh);
    const u = u0 + (u1 - u0) * Math.min(1, Math.max(0, p + 0.04 * Math.sin(time * 0.35)));
    const v = v0 + (v1 - v0) * Math.min(1, Math.max(0, 0.2 + 0.6 * p + 0.06 * Math.sin(time * 0.27 + 1)));
    t.el.style.setProperty("--bx", `${-u * t.bw + t.sx}px`);
    t.el.style.setProperty("--by", `${-v * t.bh + t.sy}px`);
  };

  // The cursor and the painting inside the titles. Near a title, the painting slides
  // inside the letters as you move, like looking through a window from another angle;
  // the letters closest to the cursor zoom into the paint like a lens passing over
  // them. The letters themselves never move: only the painting inside them does.
  const pointer = { x: -1e4, y: -1e4 };
  const canHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (canHover) {
    addEventListener("pointermove", (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => (pointer.x = -1e4));
  }
  const feel = (t, r) => {
    // how close the cursor is: 1 over the title, fading to 0 within 160px of it
    const dx = Math.max(r.left - pointer.x, 0, pointer.x - r.right);
    const dy = Math.max(r.top - pointer.y, 0, pointer.y - r.bottom);
    const near = Math.max(0, 1 - Math.hypot(dx, dy) / 160);
    t.hot += (near - t.hot) * 0.08;
    const cx = pointer.x - r.left, cy = pointer.y - r.top;
    // the window: the painting slides the other way, up to 4% of its width
    const tx = near ? -(cx / r.width - 0.5) * t.bw * 0.08 : 0;
    const ty = near ? -(cy / r.height - 0.5) * t.bh * 0.06 : 0;
    t.sx += (tx - t.sx) * 0.06;
    t.sy += (ty - t.sy) * 0.06;
    if (t.hot < 0.002 && !t.lensOn) return;
    // the lens: zoom into the paint around the cursor, strongest in the nearest letters
    t.el.style.setProperty("--cx", `${cx}px`);
    t.el.style.setProperty("--cy", `${cy}px`);
    const R = r.height * 0.75;
    let on = false;
    t.chars.forEach((c, i) => {
      const m = c._mid || [0, 0];
      const d = Math.hypot(m[0] - cx, m[1] - cy);
      const want = 1 + 0.45 * t.hot * Math.exp(-(d * d) / (R * R));
      const z = (t.lens[i] ?? 1) + (want - (t.lens[i] ?? 1)) * 0.12;
      t.lens[i] = z;
      if (z > 1.001) on = true;
      c.style.setProperty("--z", z.toFixed(4));
    });
    t.lensOn = on;
  };

  /* ═════════════ THE THREAD ═════════════ */

  // one brushstroke winds the whole length of the page, from the name to the email
  const main = $("main");
  const svg = $(".thread");
  const NS = "http://www.w3.org/2000/svg";
  const thread = { paths: [], lens: [], ys: [], ls: [], L: 0, tip: null, shown: 0 };
  const smooth = (pts) => {
    const f = (v) => v.toFixed(1);
    const dist = (a, b) => Math.max(1e-3, Math.hypot(b[0] - a[0], b[1] - a[1]) ** 0.5);
    let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const d1 = dist(p0, p1), d2 = dist(p1, p2), d3 = dist(p2, p3);
      const c1 = [0, 1].map((k) => (d1 * d1 * p2[k] - d2 * d2 * p0[k] + (2 * d1 * d1 + 3 * d1 * d2 + d2 * d2) * p1[k]) / (3 * d1 * (d1 + d2)));
      const c2 = [0, 1].map((k) => (d3 * d3 * p1[k] - d2 * d2 * p3[k] + (2 * d3 * d3 + 3 * d3 * d2 + d2 * d2) * p2[k]) / (3 * d3 * (d3 + d2)));
      d += ` C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
    }
    return d;
  };
  // a new path every visit; kept for the visit, so resizing doesn't reshuffle it
  const threadSeed = Math.floor(Math.random() * 233280);
  const docTop = (el) => el.getBoundingClientRect().top - main.getBoundingClientRect().top;
  const buildThread = () => {
    const W = main.clientWidth;
    const H = main.scrollHeight;
    const name = $(".hero__script");
    const email = $(".email");
    const top = docTop(name) + name.offsetHeight * 0.75;
    const end = docTop(email) + email.offsetHeight / 2;
    let seed = threadSeed;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const between = (lo, hi) => lo + rnd() * (hi - lo);
    const small = narrow();
    // Traced like a brush moving down the page: it never jumps between points, it only
    // turns, and how sharply it turns changes gradually. So every bend and every loop
    // eases in and out, and there are no kinks anywhere.
    const endX = W / 2 + email.offsetWidth / 2 + 10;
    const ds = small ? 10 : 14;                     // length of each step
    const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
    let x = W * 0.6, y = top, h = Math.PI / 2 + between(-0.5, 0.5), k = 0;
    let goal = W * between(0.15, 0.85), goalLeft = between(300, 700);
    let loop = null;                                // { dir, r, left } while curling
    let sinceLoop = 0;
    const pts = [[x, y]];
    for (let n = 0; n < 40000 && y < end - 30; n++) {
      const near = y > end - (small ? 380 : 520);
      if (near) goal = endX;
      else if ((goalLeft -= ds) <= 0) {
        // wander somewhere new, never just the other side again
        let g;
        do g = W * between(small ? 0.2 : 0.08, small ? 0.8 : 0.92); while (Math.abs(g - x) < W * 0.2);
        goal = g;
        goalLeft = between(small ? 260 : 320, small ? 560 : 760);
      }
      sinceLoop += ds;
      if (!loop && !near && x > W * 0.25 && x < W * 0.75 && sinceLoop > (small ? 380 : 520) && Math.abs(angDiff(h, Math.PI / 2)) < 0.9 && rnd() < ds / (small ? 520 : 700)) {
        // curl into a loop, turning towards the middle of the page so it stays on it
        const r = small ? between(26, 58) : between(55, 150);
        const nx = -Math.sin(h);
        const dir = nx * (W / 2 - x) >= 0 ? 1 : -1; // the loop's centre lies towards the middle
        if (x + dir * nx * r * 2 > 14 && x + dir * nx * r * 2 < W - 14) {
          loop = { dir, r, left: Math.PI * 2 * between(0.95, 1.4) };
        }
      }
      let want;
      if (loop) {
        want = loop.dir / loop.r;
        loop.left -= Math.abs(k) * ds;
        if (loop.left <= 0.6) { loop = null; sinceLoop = 0; }
      } else {
        // steer gently towards the goal below, and away from the edges of the page
        // narrow screens turn tighter, so the line fits between the edges
        const grip = Math.max(1, 1000 / W);
        const desired = Math.atan2(near ? Math.max(40, end - y) : small ? 300 : 420, goal - x);
        want = (near ? 0.006 : 0.0034) * grip * angDiff(desired, h);
        // near an edge, turn back in towards the page (down and inwards)
        const edge = Math.max(W * 0.08, 36);
        if (x < edge) want += 0.01 * grip * angDiff(0.5, h);
        if (x > W - edge) want += 0.01 * grip * angDiff(Math.PI - 0.5, h);
      }
      // how sharply it turns eases towards what it wants: that is what keeps it smooth
      k += (want - k) * (loop ? 0.2 : 0.09);
      h += k * ds;
      x += Math.cos(h) * ds;
      y += Math.sin(h) * ds;
      x = Math.min(W - 10, Math.max(10, x));
      if (n % 2) pts.push([x, y]);
    }
    pts.push([endX, end]);
    const d = smooth(pts);
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = "";
    // one stroke with a thin highlight down its middle, like wet paint catching the light
    // (offset copies of the line drifted apart on the loops and looked scribbled)
    const strokes = narrow()
      ? [{ w: 4.5, c: "var(--yellow)", o: 1 }, { w: 1.2, c: "var(--paper)", o: 0.45 }]
      : [{ w: 7, c: "var(--yellow)", o: 1 }, { w: 1.6, c: "var(--paper)", o: 0.45 }];
    thread.paths = strokes.map((s) => {
      const p = document.createElementNS(NS, "path");
      p.setAttribute("d", d);
      p.setAttribute("stroke", s.c);
      p.setAttribute("stroke-width", s.w);
      p.setAttribute("opacity", s.o);
      svg.append(p);
      return p;
    });
    thread.tip = document.createElementNS(NS, "circle");
    thread.tip.setAttribute("r", narrow() ? 5 : 8);
    thread.tip.setAttribute("class", "tip");
    svg.append(thread.tip);
    thread.lens = thread.paths.map((p) => p.getTotalLength());
    thread.L = thread.lens[0];
    thread.paths.forEach((p, i) => p.setAttribute("stroke-dasharray", `${thread.lens[i]} ${thread.lens[i]}`));
    // a table from scroll position to length along the stroke. Sideways and looping
    // stretches count too, so a loop paints itself while you scroll past it instead of
    // appearing all at once; the total is stretched to fit between the name and the email.
    const N = 900;
    const raw = [0];
    thread.ls = [0];
    let prev = thread.paths[0].getPointAtLength(0);
    for (let i = 1; i <= N; i++) {
      const l = (thread.L * i) / N;
      const pt = thread.paths[0].getPointAtLength(l);
      raw.push(raw[i - 1] + Math.max(0, pt.y - prev.y) + 0.55 * Math.abs(pt.x - prev.x) + 0.35 * Math.max(0, prev.y - pt.y));
      thread.ls.push(l);
      prev = pt;
    }
    const scale = (end - top) / raw[N];
    thread.ys = raw.map((v) => top + v * scale);
    thread.shown = Math.min(thread.shown, thread.L);
    drawThread(reduced ? thread.L : targetLength(), true);
  };
  const targetLength = () => {
    const y = (lenis ? lenis.scroll : scrollY) + innerHeight * 0.62 - docTop(main) - (lenis ? 0 : 0);
    let lo = 0, hi = thread.ys.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      thread.ys[mid] < y ? (lo = mid + 1) : (hi = mid);
    }
    return thread.ls[lo] || 0;
  };
  // the stroke eases towards where you are, so it paints rather than jumps
  const drawThread = (target, jump = false) => {
    if (!thread.L) return;
    thread.shown = jump ? target : thread.shown + (target - thread.shown) * 0.08;
    const k = thread.shown / thread.L;
    thread.paths.forEach((p, i) => p.setAttribute("stroke-dashoffset", thread.lens[i] * (1 - k)));
    const pt = thread.paths[0].getPointAtLength(thread.shown);
    thread.tip.setAttribute("cx", pt.x);
    thread.tip.setAttribute("cy", pt.y);
    thread.tip.style.opacity = k > 0.002 && k < 0.998 ? 1 : 0;
  };

  let relayoutTimer = 0;
  function relayout() {
    clearTimeout(relayoutTimer);
    relayoutTimer = setTimeout(() => {
      measure();
      buildThread();
      ScrollTrigger.refresh();
    }, 60);
  }
  measure();
  painted.forEach((t) => paint(t, 0.4));
  buildThread();
  document.fonts?.ready.then(() => (relayout(), painted.forEach((t) => paint(t, 0.4))));
  addEventListener("load", relayout);
  addEventListener("resize", relayout);
  onScroll();

  if (reduced) return;

  /* ═════════════ MOTION ═════════════ */

  const G = gsap;
  const ST = ScrollTrigger;
  G.registerPlugin(ST);

  G.ticker.lagSmoothing(0);
  const loco = new LocomotiveScroll({
    lenisOptions: { lerp: 0.075, wheelMultiplier: 0.9, smoothWheel: true },
    scrollCallback: () => (ST.update(), onScroll()),
    initCustomTicker: (render) => G.ticker.add(render),
    destroyCustomTicker: (render) => G.ticker.remove(render),
  });
  lenis = loco.lenisInstance;

  // every frame: the thread follows you, and the painting inside the titles on screen drifts
  const onScreen = new Set();
  const watch = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? onScreen.add(e.target) : onScreen.delete(e.target))));
  painted.forEach((t) => watch.observe(t.el));
  G.ticker.add((time) => {
    drawThread(targetLength());
    painted.forEach((t) => {
      if (!onScreen.has(t.el)) return;
      const r = t.el.getBoundingClientRect();
      if (canHover) feel(t, r);
      paint(t, Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height))), time);
    });
  });

  // opening: letters rise, the name writes itself in, the notes arrive. It waits, and
  // plays as the cover opens, so the title rises into the hole as it widens.
  const credit = { opacity: 0, letterSpacing: "0.9em", paddingLeft: "0.9em", filter: "blur(6px)" };
  const settled = { opacity: 1, letterSpacing: "0.34em", paddingLeft: "0.34em", filter: "blur(0px)", duration: 2.4, ease: "power3.out", clearProps: "filter" };
  const heroIn = G.timeline({ paused: true });
  heroIn
    .from(".hero__title .ch", { yPercent: 70, opacity: 0, duration: 1.6, ease: "power4.out", stagger: 0.045 }, 0.7)
    // the name arrives like a film credit: letters drift together out of the dark
    .fromTo(".hero__script", credit, settled, 1.4)
    .from(".hero .cnr, .note", { opacity: 0, y: 14, duration: 1.2, stagger: 0.1, ease: "power2.out" }, 1.7);
  G.fromTo(".contact__script", credit, { ...settled, scrollTrigger: { trigger: ".contact__script", start: "top 88%", once: true } });

  // the page opens through the cover, like arriving on a new page: the fonts load
  // (or 3s pass), the name card eases in over the swirling paint and rests a moment,
  // then the paint opens from the middle while the title rises
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const frames = (n) => new Promise((r) => { const f = () => (--n <= 0 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); });
  const opening = async () => {
    await Promise.race([document.fonts?.ready ?? Promise.resolve(), wait(3000)]);
    cover.ready();
    await wait(900);
    await frames(2); // let the page finish laying itself out, so the reveal runs smooth
    heroIn.play();
    cover.in(2200);
  };
  opening();
  const heroOut = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
  G.to(".hero__title", { yPercent: 22, ease: "none", scrollTrigger: heroOut });

  // live paintings: the whole frame drifts a little slower than the page and breathes
  // when still. The picture inside is never enlarged or moved, so none of it is cut off.
  $$(".live").forEach((frame) => {
    G.fromTo(frame, { y: 26 }, {
      y: -26, ease: "none",
      scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: 1.2 },
    });
    G.fromTo(frame, { rotation: -0.25 }, {
      rotation: 0.25, duration: G.utils.random(6, 9),
      ease: "sine.inOut", yoyo: true, repeat: -1, delay: -G.utils.random(0, 6),
    });
  });

  // prints are laid down on the table as you scroll to them: they come up,
  // turn and settle at their own angle, moving with your scroll
  $$(".print").forEach((fig) => {
    const r = (parseFloat(getComputedStyle(fig).getPropertyValue("--r")) || 0) * (narrow() ? 0.5 : 1);
    G.fromTo(fig, { y: 140, rotation: r + (r >= 0 ? 8 : -8) }, {
      y: 0, rotation: r, ease: "power2.out",
      scrollTrigger: { trigger: fig, start: "top 98%", end: "top 55%", scrub: 1 },
    });
    // the fade runs on its own and finishes quickly, so a print is never left see-through
    G.fromTo(fig, { opacity: 0 }, { opacity: 1, duration: 0.9, ease: "power1.out",
      scrollTrigger: { trigger: fig, start: "top 96%", toggleActions: "play none none reverse" } });
  });

  // selected works tilt up off the table, like a print lifted to the light
  $$(".work__frame").forEach((f, i) =>
    G.fromTo(f, { rotationX: 32, rotationY: i % 2 ? 12 : -12, y: 120, scale: 0.86 }, {
      rotationX: 0, rotationY: 0, y: 0, scale: 1, ease: "power2.out", transformPerspective: 1400,
      scrollTrigger: { trigger: f, start: "top 98%", end: "top 40%", scrub: 1 },
    })
  );
  $$(".work__frame").forEach((f) =>
    G.fromTo(f, { opacity: 0.2 }, { opacity: 1, duration: 0.9, ease: "power1.out",
      scrollTrigger: { trigger: f, start: "top 96%", toggleActions: "play none none reverse" } })
  );

  // The Starry Night in two layers: the cypress is nearer than the sky
  const wrap = $(".scene-wrap");
  const front = $(".scene__front");
  const sceneScroll = (el, from, to) =>
    G.fromTo(el, from, { ...to, ease: "none", scrollTrigger: { trigger: wrap, start: "top bottom", end: "bottom top", scrub: 1.2 } });
  // the whole painting stays in view: only the cypress layer moves, a little
  if (getComputedStyle(front).display !== "none") {
    sceneScroll(front, { yPercent: 1.6 }, { yPercent: -1.6 });
    G.fromTo(front, { rotation: -0.3 }, { rotation: 0.3, duration: 5.5, ease: "sine.inOut", yoyo: true, repeat: -1 });
  }

  // the outlined lines drift sideways as you scroll past
  $$(".marquee").forEach((m) => {
    const rev = m.classList.contains("marquee--rev");
    G.fromTo($(".marquee__track", m), { xPercent: rev ? -50 : 0 }, {
      xPercent: rev ? 0 : -50, ease: "none",
      scrollTrigger: { trigger: m, start: "top bottom", end: "bottom top", scrub: 0.6 },
    });
  });

  // painted titles: letters rise into place; the yellow script writes itself in
  painted
    .filter((t) => !t.el.classList.contains("hero__title"))
    .forEach((t) =>
      G.from(t.chars, {
        yPercent: 55, opacity: 0, duration: 1.3, ease: "power4.out", stagger: 0.03,
        scrollTrigger: { trigger: t.el, start: "top 88%", once: true },
      })
    );
  $$(".script:not(.hero__script)").forEach((s) =>
    G.fromTo(s, { clipPath: "inset(-30% 100% -30% -10%)" }, {
      clipPath: "inset(-30% -10% -30% -10%)", duration: 1.8, ease: "power2.inOut", delay: 0.3,
      scrollTrigger: { trigger: s, start: "top 85%", once: true },
    })
  );

  // text rises in once
  $$("[data-reveal], .whisper, .contact .cnr")
    .filter((el) => !el.parentElement.closest("[data-reveal]"))
    .forEach((el) =>
      G.from(el, { opacity: 0, y: 30, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } })
    );

  // the philosophy sentence lights up word by word as you read it
  $$("[data-words]").forEach((el) => {
    el.innerHTML = el.textContent
      .split(/(\s+)/)
      .map((w) => (/^\s+$/.test(w) ? w : `<span class="w">${esc(w)}</span>`))
      .join("");
    G.fromTo($$(".w", el), { opacity: 0.15 }, {
      opacity: 1, stagger: 0.1, ease: "none",
      scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
    });
  });

  // the process line draws itself
  const vert = narrow();
  G.fromTo(".track__line", { [vert ? "scaleY" : "scaleX"]: 0 }, {
    [vert ? "scaleY" : "scaleX"]: 1, ease: "none",
    scrollTrigger: { trigger: ".track", start: "top 80%", end: "bottom 60%", scrub: true },
  });

  ST.refresh();
  relayout();
})();

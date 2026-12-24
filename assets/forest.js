(() => {
  const wood = document.querySelector("[data-wood]");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  // What stands at the end of the path: the decorated tree or the treasury cabin.
  const landmark = wood.querySelector("[data-end]");
  const VARIANTS = 9;

  // Seeded so the forest looks the same on every visit.
  function seeded(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const n = (value) => Number(value.toFixed(1));

  // A conifer standing on (0,0): layered boughs with ragged hems, and the snow lying on their left side.
  function conifer(random, height, width, tiers) {
    let body = `M${n(-width * 0.05)} 0V${n(-height * 0.14)}H${n(width * 0.05)}V0Z`;
    let snow = "";
    const boughs = [];
    for (let i = 0; i < tiers; i++) {
      const top = -height + height * 0.88 * (i / tiers) - (i ? height * 0.05 : 0);
      const hem = -height + height * 0.88 * ((i + 1) / tiers) + random() * height * 0.02;
      const half = (width / 2) * Math.pow((i + 1) / tiers, 0.82) * (0.9 + random() * 0.18);
      const drop = hem - top;
      const teeth = 3 + i;
      body += `M0 ${n(top)}Q${n(half * 0.22)} ${n(top + drop * 0.68)} ${n(half)} ${n(hem)}`;
      for (let j = 1; j < teeth * 2; j++) {
        const lift = j % 2 ? drop * (0.14 + random() * 0.16) : -random() * drop * 0.06;
        body += `L${n(half - (half * j) / teeth)} ${n(hem - lift)}`;
      }
      body += `L${n(-half)} ${n(hem)}Q${n(-half * 0.22)} ${n(top + drop * 0.68)} 0 ${n(top)}Z`;
      snow +=
        `M0 ${n(top)}Q${n(-half * 0.22)} ${n(top + drop * 0.68)} ${n(-half)} ${n(hem)}` +
        `L${n(-half * 0.6)} ${n(hem - drop * 0.24)}L${n(-half * 0.52)} ${n(hem - drop * 0.12)}` +
        `L${n(-half * 0.3)} ${n(hem - drop * 0.36)}Q${n(-half * 0.1)} ${n(top + drop * 0.5)} 0 ${n(top)}Z`;
      const cut = half * (0.2 + random() * 0.25);
      snow += `M${n(cut)} ${n(hem - drop * 0.42)}L${n(cut + half * 0.36)} ${n(hem - drop * 0.13)}L${n(cut + half * 0.1)} ${n(hem - drop * 0.24)}Z`;
      boughs.push({ half, hem, top });
    }
    return { body, snow, boughs };
  }

  function ridge(random, width, base, low, high, step) {
    let d = `M-20 ${base + 60}V${base}`;
    for (let x = -20; x < width + 40; x += step * (0.6 + random() * 0.8)) {
      const h = low + random() * (high - low);
      const w = h * 0.24;
      d += `L${n(x - w)} ${base}L${n(x - w * 0.35)} ${n(base - h * 0.5)}L${n(x - w * 0.55)} ${n(base - h * 0.48)}L${n(x)} ${n(base - h)}`;
      d += `L${n(x + w * 0.55)} ${n(base - h * 0.48)}L${n(x + w * 0.35)} ${n(base - h * 0.5)}L${n(x + w)} ${base}`;
    }
    return `${d}V${base + 60}Z`;
  }

  const box = (el) => {
    const outer = wood.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { left: r.left - outer.left, right: r.right - outer.left, top: r.top - outer.top, bottom: r.bottom - outer.top };
  };

  // The path bends to the free side of every stop, so it needs their measured positions.
  function planPath(width, horizon, narrow) {
    const lane = narrow ? 30 : 0;
    const points = [{ x: narrow ? lane : width * 0.56, y: horizon }];
    if (!narrow) {
      wood.querySelectorAll("[data-path]").forEach((el) => {
        const r = box(el);
        const room = el.dataset.path === "right" ? width - r.right : r.left;
        const reach = Math.min(room * 0.42, 190);
        const x = el.dataset.path === "right" ? r.right + reach : r.left - reach;
        points.push({ x, y: r.top + 10 }, { x, y: r.bottom + 10 });
      });
    }
    const tree = box(landmark);
    const span = tree.right - tree.left;
    if (narrow) {
      points.push({ x: lane, y: tree.bottom - 90 }, { x: tree.left + span * 0.1, y: tree.bottom + 14 });
    } else {
      points.push({ x: tree.left - 46, y: tree.top + 30 }, { x: tree.left + span * 0.06, y: tree.bottom + 16 });
    }
    const wobble = narrow ? 7 : 16;
    const at = (y) => {
      let i = 1;
      while (i < points.length - 1 && points[i].y < y) i++;
      const a = points[i - 1];
      const b = points[i];
      const t = Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y || 1)));
      return a.x + (b.x - a.x) * t * t * (3 - 2 * t) + Math.sin(y / (narrow ? 58 : 96)) * wobble;
    };
    return { at, start: horizon, end: points[points.length - 1].y };
  }

  function drawPath(random, path, half) {
    const left = [];
    const right = [];
    for (let y = path.start; y <= path.end + 26; y += 14) {
      const near = Math.min(1, 0.18 + (y - path.start) / 300);
      const close = Math.min(1, (path.end + 40 - y) / 60);
      const w = half * near * close;
      const x = path.at(Math.min(y, path.end));
      left.push(`${n(x - w - random() * 5)} ${n(y)}`);
      right.unshift(`${n(x + w + random() * 5)} ${n(y)}`);
    }
    return `M${left.join("L")}L${right.join("L")}Z`;
  }

  const lanternPost = (x, y, side, s) =>
    `<g data-post transform="translate(${n(x)} ${n(y)}) scale(${side * s} ${s})">` +
    `<ellipse class="glow" cx="26" cy="4" rx="180" ry="76" fill="url(#pool)"/>` +
    `<path fill="var(--wood)" d="M-5 4L-4-122H4L5 4Z"/><path fill="none" stroke="var(--wood)" stroke-width="6" d="M0-114H30M0-92L18-114"/>` +
    `<path fill="var(--snow)" d="M-7-122q7-7 14 0l25 4v-4q-14-5-25-5-8-5-14 1z"/>` +
    `<path fill="var(--night)" d="M19-104h18l-3-7H22zM20-76h16v4H20z"/><path fill="var(--frost)" d="M21-103h14v27H21z"/>` +
    `<path class="glow" fill="var(--lantern)" d="M21-103h14v27H21z"/><path stroke="var(--night)" stroke-width="2" d="M28-104v28"/></g>`;

  function plant() {
    const narrow = window.innerWidth < 760;
    const width = wood.clientWidth;
    const height = wood.clientHeight;
    const k = narrow ? 0.64 : 1;
    const random = seeded(2412);
    const title = wood.querySelector("[data-name]");
    const name = box(title);
    const horizon = Math.round(name.bottom - (name.bottom - name.top) * (narrow ? 0.04 : 0.08));
    const path = planPath(width, horizon, narrow);
    const half = narrow ? 15 : 34;

    const posts = [...wood.querySelectorAll("[data-lantern]")].map((el) => {
      const r = box(el);
      const y = r.top + (narrow ? 4 : 190);
      const side = narrow ? 1 : el.dataset.path === "right" ? -1 : 1;
      const x = narrow ? path.at(y) - 14 : path.at(y) + side * (half + 30);
      return { x, y: narrow ? y - 14 : y, side };
    });

    const margin = narrow ? 8 : 26;
    const clearings = [...wood.querySelectorAll("[data-clear]")].map((el) => {
      const r = box(el);
      // Only the text itself needs a clearing; trees may stand in an element's padding.
      const pad = getComputedStyle(el);
      return {
        left: r.left + parseFloat(pad.paddingLeft) - margin,
        right: r.right - parseFloat(pad.paddingRight) + margin,
        top: r.top + parseFloat(pad.paddingTop) - margin,
        bottom: r.bottom - parseFloat(pad.paddingBottom) + margin,
      };
    });
    posts.forEach((p) => clearings.push({ left: p.x - 48 * k, right: p.x + 48 * k, top: p.y - 130 * k, bottom: p.y + 34 * k }));

    let defs = "";
    const sizes = [];
    for (let v = 0; v < VARIANTS; v++) {
      const h = 104 + random() * 52;
      const w = h * (0.44 + random() * 0.16);
      const tree = conifer(random, h, w, 5 + (v % 3));
      sizes.push({ h, w });
      defs += `<g id="tree${v}"><path fill="var(--night)" d="${tree.body}"/><path fill="currentColor" d="${tree.snow}"/></g>`;
    }

    const free = (x, y, w, h) =>
      Math.min(Math.abs(x - path.at(y)), Math.abs(x - path.at(y - h * 0.5))) > half + w * 0.5 + 6 &&
      !clearings.some((c) => x + w / 2 > c.left && x - w / 2 < c.right && y > c.top && y - h < c.bottom);

    let trees = "";
    for (let y = horizon + 16; y < height + 90; y += 31 * k) {
      for (let x = -30 + random() * 40; x < width + 40; x += (50 + random() * 34) * k) {
        const v = Math.floor(random() * VARIANTS);
        const distance = Math.abs(x - path.at(Math.min(y, path.end)));
        const near = Math.min(1, (y - horizon) / 200);
        const s = k * (0.5 + 0.3 * near + random() * 0.5);
        const jitter = (random() - 0.5) * 18 * k;
        const keep = random() < 0.5 + Math.min(0.45, distance / 900);
        if (!keep || !free(x, y + jitter, sizes[v].w * s, sizes[v].h * s)) continue;
        const lit = distance < 230 * k ? "var(--soft)" : distance < 420 * k ? "#7c8794" : "var(--frost)";
        trees += `<use href="#tree${v}" color="${lit}" transform="translate(${n(x)} ${n(y + jitter)}) scale(${n(s * 100) / 100})"/>`;
      }
    }

    let cuts = "";
    for (let i = 0; i < (width * height) / 16000; i++) {
      const x = random() * width;
      const y = horizon + 40 + random() * (height - horizon);
      const l = 14 + random() * 34;
      cuts += `M${n(x)} ${n(y)}q${n(l / 2)} -5 ${n(l)} 0q${n(-l / 2)} -2 ${n(-l)} 0z`;
    }

    let stars = "";
    for (let i = 0; i < (narrow ? 26 : 60); i++) {
      stars += `<circle cx="${n(random() * width)}" cy="${n(random() * horizon * 0.8)}" r="${n(0.6 + random() * 0.8)}"/>`;
    }
    const moon = narrow ? { x: width * 0.86, y: 104, r: 22 } : { x: width * 0.735, y: Math.max(54, Math.min(name.top - 74, horizon - 232)), r: 34 };

    layer("forest", width, height,
      `<defs>${defs}<radialGradient id="pool"><stop offset="0" stop-color="var(--lantern)" stop-opacity=".34"/>` +
      `<stop offset=".45" stop-color="var(--lantern)" stop-opacity=".1"/><stop offset="1" stop-color="var(--lantern)" stop-opacity="0"/></radialGradient></defs>` +
      `<rect width="${width}" height="${horizon + 10}" fill="var(--night)"/><g fill="var(--snow)">${stars}</g>` +
      `<circle cx="${n(moon.x)}" cy="${n(moon.y)}" r="${moon.r}" fill="var(--snow)"/>` +
      `<path fill="var(--ridge-far)" d="${ridge(random, width, horizon, 70 * k, 190 * k, 30 * k)}"/>` +
      `<path fill="var(--ridge-near)" d="${ridge(random, width, horizon + 6, 40 * k, 110 * k, 26 * k)}"/>` +
      `<rect y="${horizon}" width="${width}" height="${height - horizon}" fill="var(--ground)"/>` +
      `<path fill="var(--ground-cut)" d="${cuts}"/><path fill="var(--path)" d="${drawPath(random, path, half)}"/>` +
      `${trees}${posts.map((p) => lanternPost(p.x, p.y, p.side, narrow ? 0.56 : 1)).join("")}`);

    // A few trees stand in front of the name so that it sits inside the forest.
    const size = title.dataset.name === "small" ? 0.6 : 1;
    const letters = narrow ? [0.03, 0.36, 0.71, 0.93] : [0.02, 0.09, 0.265, 0.425, 0.545, 0.69, 0.885, 0.975];
    const front = letters
      .map((at, i) => {
        const v = (i * 4 + 1) % VARIANTS;
        const s = size * (narrow ? 0.44 : 0.66) * (0.8 + random() * 0.45);
        const x = name.left + (name.right - name.left) * at;
        return `<use href="#tree${v}" color="var(--soft)" transform="translate(${n(x)} ${n(horizon + (narrow ? 26 : 42) + random() * 12)}) scale(${n(s * 100) / 100})"/>`;
      })
      .join("");
    layer("front", width, horizon + 90, front);

    let left = "";
    let right = "";
    const gap = narrow ? 3 : 6;
    for (let y = path.start + 40; y <= path.end; y += 12) {
      left += `${left ? "L" : "M"}${n(path.at(y) - gap)} ${n(y)}`;
      right += `${right ? "L" : "M"}${n(path.at(y) + gap)} ${n(y)}`;
    }
    tracks.innerHTML =
      `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" aria-hidden="true">` +
      `<path fill="none" stroke="var(--track)" stroke-width="${narrow ? 1.5 : 2.5}" d="${left}${right}"/></svg>`;

    return { path, posts, narrow };
  }

  function layer(name, width, height, content) {
    let svg = wood.querySelector(`.${name}`);
    if (!svg) {
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", name);
      svg.setAttribute("aria-hidden", "true");
      wood.append(svg);
    }
    svg.setAttribute("width", width);
    svg.setAttribute("height", height);
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.innerHTML = content;
  }

  function decorateLastTree(host) {
    const random = seeded(25);
    const tree = conifer(random, 400, 300, 7);
    let garlands = "";
    let bulbs = "";
    let balls = "";
    tree.boughs.forEach((b, i) => {
      if (i === 0) return;
      const y = b.hem - 24;
      const reach = b.half * 0.66;
      const sag = 10 + i * 2.4;
      garlands += `M${n(-reach)} ${n(y - 8)}Q0 ${n(y + sag * 1.6)} ${n(reach)} ${n(y - 12)}`;
      const count = 3 + i;
      for (let c = 0; c <= count; c++) {
        const t = c / count;
        const bx = -reach + 2 * reach * t;
        const by = (1 - t) * (1 - t) * (y - 8) + 2 * t * (1 - t) * (y + sag * 1.6) + t * t * (y - 12);
        bulbs += `<circle cx="${n(bx)}" cy="${n(by + 4)}" r="4"/>`;
      }
      for (let c = 0; c < 2 + Math.floor(i / 2); c++) {
        const bx = (random() * 1.5 - 0.75) * b.half;
        balls += `<circle cx="${n(bx)}" cy="${n(b.hem - 4 - random() * 10)}" r="${n(6 + random() * 3)}"/>`;
      }
    });
    const spikes = Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const r = i % 2 ? 11 : 25;
      return `${n(Math.cos(a) * r)},${n(-408 + Math.sin(a) * r)}`;
    }).join(" ");
    const gift = (x, w, h, fill, band) =>
      `<path fill="${fill}" d="M${x} 6v${-h}h${w}v${h}z"/><path fill="${band}" d="M${x + w / 2 - 4} 6v${-h}h8v${h}z"/>` +
      `<path fill="none" stroke="${band}" stroke-width="4" d="M${x + w / 2} ${6 - h}c-16-16-22 0 0 0c22 0 16-16 0 0"/>`;
    host.innerHTML =
      `<svg viewBox="0 0 360 480" width="360" height="480" aria-hidden="true"><defs><radialGradient id="tree-pool">` +
      `<stop offset="0" stop-color="var(--lantern)" stop-opacity=".34"/><stop offset="1" stop-color="var(--lantern)" stop-opacity="0"/></radialGradient></defs>` +
      `<g transform="translate(180 456)"><ellipse class="glow" cy="0" rx="250" ry="70" fill="url(#tree-pool)"/>` +
      `<path fill="var(--wood)" d="M-13 6V-60H13V6Z"/><path fill="var(--pine)" d="${tree.body}"/><path fill="var(--snow)" d="${tree.snow}"/>` +
      `<path fill="none" stroke="var(--night)" stroke-width="2" d="${garlands}"/><g fill="var(--red)">${balls}</g>` +
      `<g fill="var(--wood)">${bulbs}</g><g class="glow" fill="var(--lantern)">${bulbs}</g>` +
      `<polygon points="${spikes}" fill="var(--wood)"/><polygon class="glow" points="${spikes}" fill="var(--lantern)"/>` +
      `${gift(36, 54, 40, "var(--red)", "var(--snow)")}${gift(96, 38, 26, "var(--soft)", "var(--red)")}</g></svg>`;
  }

  // The treasury at the end of the system design page.
  function buildCabin(host) {
    const logs = Array.from({ length: 6 }, (_, i) => `<path d="M-112 ${-14 - i * 17}H112"/>`).join("");
    host.innerHTML =
      `<svg viewBox="0 0 360 300" width="360" height="300" aria-hidden="true"><defs><radialGradient id="cabin-pool">` +
      `<stop offset="0" stop-color="var(--lantern)" stop-opacity=".34"/><stop offset="1" stop-color="var(--lantern)" stop-opacity="0"/></radialGradient></defs>` +
      `<g transform="translate(180 262)"><ellipse class="glow" rx="250" ry="60" fill="url(#cabin-pool)"/>` +
      `<path fill="var(--night)" d="M58-226h30v70H58z"/><path fill="var(--snow)" d="M54-234q19-9 38 0v11H54z"/>` +
      `<path fill="var(--wood)" d="M-112 4V-108H112V4Z"/><path fill="var(--wood)" d="M-112-106L0-206 112-106Z"/>` +
      `<g fill="none" stroke="var(--night)" stroke-width="2">${logs}</g>` +
      `<path fill="var(--snow)" d="M-150-92L-6-222q6-5 12 0L150-92q-9 8-20 2L0-204-130-90q-11 6-20-2z"/>` +
      `<path fill="var(--night)" d="M-78 4v-76h46V4Z"/><circle cx="-41" cy="-34" r="3" fill="var(--soft)"/>` +
      `<path fill="var(--night)" d="M4-82h72v52H4z"/><path class="glow" fill="var(--lantern)" d="M9-77h62v42H9z"/>` +
      `<path fill="none" stroke="var(--night)" stroke-width="4" d="M40-80v48M6-56h68"/><path fill="var(--snow)" d="M0-32h80v6H0z"/>` +
      `<circle cx="-55" cy="-92" r="10" fill="none" stroke="var(--pine)" stroke-width="7"/><circle cx="-55" cy="-82" r="4" fill="var(--red)"/></g></svg>`;
  }

  const tracks = document.createElement("div");
  tracks.className = "tracks";
  const gnome = document.createElement("div");
  gnome.className = "gnome";
  gnome.innerHTML =
    `<svg width="104" height="78" viewBox="-66 -70 104 78" aria-hidden="true"><g data-turn>` +
    `<path fill="none" stroke="var(--soft)" stroke-width="1.5" d="M-10-14Q-22-8-32-10"/>` +
    `<path fill="none" stroke="var(--wood)" stroke-width="3.5" stroke-linecap="round" d="M-62 4H-34q6 0 5-9M-56 4v-7M-40 4v-7"/><path fill="var(--wood)" d="M-62-6h31v4h-31z"/>` +
    `<path fill="var(--red)" d="M-60-24h16v18h-16z"/><path fill="var(--snow)" d="M-54-24h4v18h-4z"/><path fill="var(--pine)" d="M-43-19h11v13h-11z"/><path fill="var(--lantern)" d="M-39-19h3v13h-3z"/>` +
    `<path fill="var(--night)" d="M-10 0h9v6h-10q-2-4 1-6zM2 0h9q4 2 3 6H3z"/><path fill="#59636f" d="M-13 2Q-15-24 0-26 15-24 14 2Z"/>` +
    `<path fill="var(--text)" d="M-10-27Q-13-9 2-4 15-9 12-27Z"/><circle cx="4" cy="-25" r="3.2" fill="#d59a78"/>` +
    `<path fill="var(--red)" d="M-14-25Q-8-46 4-66q5 3 4 9 2 16 8 32-14-5-30 0z"/>` +
    `<path fill="none" stroke="#59636f" stroke-width="5" stroke-linecap="round" d="M10-16l11 2"/><path fill="var(--night)" d="M18-13h9l-2-3h-5z"/><path fill="var(--lantern)" d="M19-13h7v11h-7z"/></g></svg>`;
  wood.append(tracks, gnome);
  const turn = gnome.querySelector("[data-turn]");
  if (landmark.dataset.end === "cabin") buildCabin(landmark);
  else decorateLastTree(landmark);

  let scene = plant();
  let current = null;
  let facing = 1;
  let frame = 0;
  let last = 0;

  // Where the gnome should be: in view at the top of the page, at the tree when the page ends.
  function goal() {
    const { path } = scene;
    const view = window.innerHeight;
    // The path can end before the page does, so the walk ends when its last stop is in view.
    const furthest = Math.max(1, Math.min(document.documentElement.scrollHeight - view, path.end - view * 0.72));
    const t = Math.min(1, Math.max(0, window.scrollY / furthest));
    const first = Math.min(0.86, (path.start + 90) / view);
    const final = (path.end - furthest) / view;
    const y = Math.min(path.end, Math.max(path.start + 90, window.scrollY + view * (first + (final - first) * t)));
    if (!calm.matches) return y;
    // Without motion the gnome does not walk, it stands at the last stop reached.
    if (y > path.end - 60) return path.end;
    return scene.posts.reduce((stop, p) => (p.y <= y ? p.y : stop), path.start + 90);
  }

  function place(y, direction) {
    const { path, narrow, posts } = scene;
    const slope = (path.at(y + 8) - path.at(y - 8)) * (direction || 1);
    // Small wobbles of the path must not make the gnome turn around.
    if (Math.abs(slope) > 3) facing = Math.sign(slope);
    const scale = narrow ? 0.62 : 1;
    const sway = calm.matches ? 0 : Math.sin(y / 10) * 3;
    gnome.style.transform = `translate(${n(path.at(y) - 66 * scale)}px, ${n(y - 70 * scale)}px) scale(${scale})`;
    turn.setAttribute("transform", `scale(${facing} 1) rotate(${n(sway)})`);
    tracks.style.height = `${Math.round(y)}px`;
    wood.querySelectorAll("[data-post]").forEach((post, i) => post.classList.toggle("is-lit", y >= posts[i].y - 60));
    landmark.classList.toggle("is-lit", y > path.end - 130);
  }

  function walk(now) {
    const target = goal();
    const seconds = Math.min((now - last) / 1000, 0.05);
    last = now;
    const step = (target - current) * (1 - Math.exp(-seconds * 6));
    current = Math.abs(target - current) < 0.5 ? target : current + step;
    place(current, Math.sign(step));
    frame = current === target ? 0 : requestAnimationFrame(walk);
  }

  function follow() {
    if (calm.matches || current === null) {
      current = goal();
      place(current, 1);
      return;
    }
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(walk);
  }

  function replant() {
    scene = plant();
    current = null;
    follow();
  }

  function letItSnow(button) {
    const canvas = document.createElement("canvas");
    canvas.className = "snowfall";
    canvas.setAttribute("aria-hidden", "true");
    wood.append(canvas);
    const ctx = canvas.getContext("2d");
    const color = getComputedStyle(document.documentElement).getPropertyValue("--snow");
    let flakes = [];
    let width = 0;
    let height = 0;
    let falling = !calm.matches;
    let tick = 0;
    let before = 0;

    function paint() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      for (const f of flakes) {
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x + Math.sin(f.phase) * 9, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function fall(now) {
      const seconds = Math.min((now - before) / 1000, 0.05);
      before = now;
      for (const f of flakes) {
        f.y += f.speed * seconds;
        f.phase += seconds * 0.6;
        if (f.y > height + 4) {
          f.y = -4;
          f.x = Math.random() * width;
        }
      }
      paint();
      tick = requestAnimationFrame(fall);
    }

    function update() {
      cancelAnimationFrame(tick);
      button.textContent = falling ? button.dataset.stop : button.dataset.start;
      if (!falling) return;
      before = performance.now();
      tick = requestAnimationFrame(fall);
    }

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.round(Math.min(130, Math.max(40, (width * height) / 8500)));
      flakes = Array.from({ length: count }, () => {
        const near = Math.random();
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.9 + near * 1.9,
          speed: 16 + near * 30,
          // Kept low so text stays above 4.5:1 while a flake passes behind it.
          alpha: 0.1 + near * 0.07,
          phase: Math.random() * Math.PI * 2,
        };
      });
      paint();
    }

    button.hidden = false;
    button.addEventListener("click", () => {
      falling = !falling;
      update();
    });
    calm.addEventListener("change", () => {
      falling = !calm.matches;
      update();
    });
    window.addEventListener("resize", resize);
    resize();
    update();
  }

  letItSnow(document.querySelector("[data-snow]"));
  follow();
  window.addEventListener("scroll", follow, { passive: true });

  // Text reflows when the fonts arrive or the window changes, and the clearings move with it.
  let size = `${wood.clientWidth}x${wood.clientHeight}`;
  let pending = 0;
  new ResizeObserver(() => {
    const next = `${wood.clientWidth}x${wood.clientHeight}`;
    if (next === size) return;
    size = next;
    clearTimeout(pending);
    pending = setTimeout(replant, 120);
  }).observe(wood);
  document.fonts.ready.then(replant);
})();

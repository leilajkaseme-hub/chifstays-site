/* 360 visit of an apartment, like Street View inside the flat (Theo, 6 Dec 2026:
 * « les mecs cliquent sur les points de l'appart, j'avance, je peux tourner la tete »).
 *
 * One 360 photo per spot. Drag (or move the phone) to look around, tap a white
 * arrow on the floor to walk to the next spot, or tap a room at the bottom.
 * Built into assets/tour360/visit.js by `node tour360/build.mjs` (esbuild).
 * Data: tour360/<flat>.json, passed by the page as data-visit="<url>".
 */
import { Viewer } from "@photo-sphere-viewer/core";
import { VirtualTourPlugin } from "@photo-sphere-viewer/virtual-tour-plugin";
import { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";
import { GyroscopePlugin } from "@photo-sphere-viewer/gyroscope-plugin";

const ARROW = `<svg viewBox="0 0 100 100" width="100%" height="100%"><circle cx="50" cy="50" r="46" fill="rgba(255,255,255,.92)"/><path d="M50 26 L74 58 L58 58 L58 74 L42 74 L42 58 L26 58 Z" fill="#0a6ba8"/></svg>`;

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

async function openVisit(url, opener) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("visit data " + res.status);
  const data = await res.json();
  const base = new URL(url, location.href);
  const abs = (p) => new URL(p, base).href;

  const root = el("div", "v360");
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "360 visit of " + data.name);
  const stage = el("div", "v360-stage");
  const top = el("div", "v360-top");
  const close = el("button", "v360-close");
  close.type = "button";
  close.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><span>Close</span>';
  const room = el("div", "v360-room");
  top.append(close, room);
  const hint = el("div", "v360-hint");
  hint.innerHTML = '<b>Drag to look around</b><span>Tap a white arrow on the floor to walk there</span>';
  const rooms = el("div", "v360-rooms");
  root.append(stage, top, hint, rooms);
  document.body.appendChild(root);
  document.documentElement.classList.add("v360-lock");

  const nodes = data.nodes.map((n) => ({
    id: n.id, name: n.name, caption: n.name,
    panorama: abs(n.panorama), thumbnail: n.thumb ? abs(n.thumb) : undefined,
    links: n.links.map((l) => ({ nodeId: l.to, position: { yaw: l.yaw + "deg", pitch: (l.pitch ?? -25) + "deg" } })),
    panoData: n.panoData, sphereCorrection: n.north != null ? { pan: n.north + "deg" } : undefined,
  }));

  const viewer = new Viewer({
    container: stage,
    navbar: false,
    defaultZoomLvl: 0,
    minFov: 40, maxFov: 100,
    mousewheel: true,
    touchmoveTwoFingers: false,
    loadingTxt: "Loading…",
    plugins: [
      MarkersPlugin,
      [GyroscopePlugin, { touchmove: true }],
      [VirtualTourPlugin, {
        positionMode: "manual",
        renderMode: "3d",
        nodes,
        startNodeId: data.start || nodes[0].id,
        preload: true,
        transitionOptions: { showLoader: false, speed: "20rpm", effect: "fade", rotation: true },
        arrowStyle: { element: () => { const d = el("div", "v360-arrow"); d.innerHTML = ARROW; return d; }, size: { width: 84, height: 84 } },
        arrowsPosition: { minPitch: 0.3 },
      }],
    ],
  });
  const tour = viewer.getPlugin(VirtualTourPlugin);

  /* Rooms at the bottom: the photo and the name, the current one marked. */
  const buttons = new Map();
  for (const n of data.nodes) {
    const b = el("button", "v360-chip");
    b.type = "button";
    if (n.thumb) { const i = el("img"); i.src = abs(n.thumb); i.alt = ""; i.loading = "lazy"; b.appendChild(i); }
    b.appendChild(el("span", null, n.name));
    b.onclick = () => tour.setCurrentNode(n.id);
    buttons.set(n.id, b);
    rooms.appendChild(b);
  }
  tour.addEventListener("node-changed", ({ node }) => {
    room.textContent = node.name;
    for (const [id, b] of buttons) { b.classList.toggle("on", id === node.id); b.setAttribute("aria-current", id === node.id ? "true" : "false"); }
    buttons.get(node.id)?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  });

  /* The hint stays until the guest has looked around once. */
  const seen = () => { hint.classList.add("gone"); };
  viewer.addEventListener("position-updated", seen, { once: true });
  viewer.addEventListener("click", seen, { once: true });

  const shut = () => {
    viewer.destroy();
    root.remove();
    document.documentElement.classList.remove("v360-lock");
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("popstate", onPop);
    if (opener && opener.focus) opener.focus();
  };
  const onKey = (e) => { if (e.key === "Escape") { history.state?.v360 ? history.back() : shut(); } };
  const onPop = () => shut();
  close.onclick = () => (history.state?.v360 ? history.back() : shut());
  window.addEventListener("keydown", onKey);
  history.pushState({ v360: 1 }, "");
  window.addEventListener("popstate", onPop);
  close.focus();
}

/* Opened by assets/tour360/loader.js, which loads this file only on the first click. */
window.ChifstaysVisit = { open: openVisit };

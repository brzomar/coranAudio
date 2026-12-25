// Dessine le paysage de fond, matin et nuit : node tools/build-scene.mjs
import { writeFileSync } from "node:fs";
const W = 1600, H = 1200;
function rng(s) { return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
function ridge(seed, base, amp, rough) {
  const r = rng(seed); let pts = [r(), r()];
  while (pts.length < 257) { const next = []; const k = amp * rough ** Math.log2(pts.length - 1 || 1);
    for (let i = 0; i < pts.length - 1; i++) next.push(pts[i], (pts[i] + pts[i + 1]) / 2 + (r() - .5) * k / amp); next.push(pts.at(-1)); pts = next; }
  const x = i => (i * W / (pts.length - 1)).toFixed(0);
  return `M0 ${H}L` + pts.map((p, i) => `${x(i)} ${(base - (p - .5) * amp).toFixed(0)}`).join("L") + `L${W} ${H}Z`;
}
const layers = [[11, 640, 230, .56], [29, 730, 210, .54], [47, 840, 200, .52], [83, 965, 190, .5]];
function scene(name, sky, glow, tones, extra = "") {
  const defs = tones.map(([a, b], i) => `<linearGradient id="m${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".7" stop-color="${b}"/></linearGradient>`).join("");
  writeFileSync(new URL(`../assets/${name}.svg`, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1">${sky.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient><radialGradient id="g" cx=".62" cy=".5" r=".45"><stop offset="0" stop-color="${glow}" stop-opacity=".95"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>${defs}</defs><rect width="${W}" height="${H}" fill="url(#s)"/><rect width="${W}" height="${H}" fill="url(#g)"/>${extra}${layers.map((l, i) => `<path d="${ridge(...l)}" fill="url(#m${i})"/>`).join("")}</svg>\n`);
}
scene("matin", [[0, "#5f8fbd"], [.32, "#a5c3dc"], [.52, "#f3cfa4"], [.7, "#f6dcc0"]], "#ffe2a8",
  [["#9fb0c9", "#d5cfd2"], ["#7590b0", "#b3bccb"], ["#4d6d8f", "#8ba0b6"], ["#2c4a68", "#5b7690"]]);
const r = rng(7);
const stars = Array.from({ length: 130 }, () => `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() ** 1.4 * 560).toFixed(0)}" r="${(.6 + r() * 1.3).toFixed(1)}" opacity="${(.25 + r() * .6).toFixed(2)}"/>`).join("");
scene("nuit", [[0, "#060b1a"], [.35, "#10203f"], [.55, "#2b4168"], [.7, "#3d5277"]], "#5f7fae",
  [["#2c4064", "#3a5076"], ["#1e3050", "#2b4061"], ["#132239", "#1e304c"], ["#0a1424", "#121f34"]], `<g fill="#fff">${stars}</g>`);

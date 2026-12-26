import { AUDIO_BASE, BACKUP_BASE, SURAHS } from "./data.js?v=0202f279";

const $ = id => document.getElementById(id);
const audio = $("audio"), list = $("list"), search = $("search"), seek = $("seek"), player = $("player"), dial = $("dial"), lens = $("lens");
const byN = new Map(SURAHS.map(s => [s.n, s]));

/* ---------- Mémoire de l'appareil ---------- */
const KEY = "coran-audio";
let storageOk = true;
const memory = { last: 0, pos: {}, fav: [] };
function read(raw) {
  const saved = JSON.parse(raw || "{}") || {};
  memory.pos = {}; memory.fav = [];
  if (byN.has(saved.last)) memory.last = saved.last;
  for (const [n, t] of Object.entries(saved.pos || {})) if (byN.has(+n) && t > 0) memory.pos[n] = t;
  if (Array.isArray(saved.fav)) memory.fav = saved.fav.filter(n => byN.has(n));
}
try { read(localStorage.getItem(KEY)); } catch { /* mémoire absente ou illisible : on repart de zéro */ }
// Un autre onglet a changé la mémoire : on s'aligne au lieu de l'écraser.
addEventListener("storage", e => {
  if (e.key !== KEY) return;
  try { read(e.newValue); } catch { return; }
  SURAHS.forEach(s => paintRow(s.n));
  filter();
});
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(memory)); storageOk = true; }
  catch { storageOk = false; }
  $("storage-note").hidden = storageOk;
}

/* ---------- Source audio ---------- */
let onBackup = false;
function source(n, backup = false) {
  onBackup = backup;
  audio.src = `${backup ? BACKUP_BASE : AUDIO_BASE}${pad(n, 3)}.mp3`;
}
try { localStorage.removeItem("coran-audio-archive"); } catch { /* ancienne donnée, sans effet */ }

/* ---------- Formats ---------- */
const pad = (v, size = 2) => String(v).padStart(size, "0");
function clock(t) {
  t = Math.max(0, Math.floor(t || 0));
  const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60, s = t % 60;
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}
function spoken(t) {
  t = Math.round(t || 0);
  if (t < 60) return `${t} s`;
  const h = Math.floor(t / 3600), m = Math.floor(t / 60) % 60;
  return h ? `${h} h ${pad(m)}` : `${m} min`;
}
const icon = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;

/* ---------- Liste ---------- */
const rows = new Map();
for (const s of SURAHS) {
  const li = document.createElement("li");
  li.className = "row";
  li.innerHTML = `
    <button class="pick" type="button">
      <span class="num">${s.n}</span>
      <span class="names"><span class="tr">${s.tr}</span>${s.fr !== s.tr ? `<span class="meta">${s.fr}</span>` : ""}<span class="meta dur"></span></span>
      <span class="ar" lang="ar" dir="rtl">${s.ar}</span>
      <span class="road" aria-hidden="true"><i></i></span>
    </button>
    <button class="fav" type="button" aria-label="Favori : ${s.tr}">${icon("i-star")}</button>`;
  li.querySelector(".pick").addEventListener("click", () => s.n === current ? toggle() : open(s.n, true));
  li.querySelector(".fav").addEventListener("click", () => toggleFav(s.n));
  rows.set(s.n, li);
  list.append(li);
}
function paintRow(n) {
  const s = byN.get(n), li = rows.get(n), t = memory.pos[n] || 0, active = n === current;
  li.style.setProperty("--done", Math.min(1, t / s.d).toFixed(4));
  li.classList.toggle("active", active);
  li.classList.toggle("started", t > 0);
  const pick = li.querySelector(".pick");
  active ? pick.setAttribute("aria-current", "true") : pick.removeAttribute("aria-current");
  li.querySelector(".dur").textContent = t ? `reste ${spoken(s.d - t)}` : spoken(s.d);
  li.querySelector(".fav").setAttribute("aria-pressed", memory.fav.includes(n));
}

/* ---------- Recherche et favoris ---------- */
const fold = v => v.toLowerCase()
  .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
  .normalize("NFD").replace(/\p{M}|\u0640/gu, "")
  .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/œ/g, "oe")
  .replace(/[^\p{L}\p{N}]/gu, "")
  .replace(/ou/g, "u").replace(/ch/g, "sh").replace(/([a-z])\1+/g, "$1");
const index = SURAHS.map(s => ({ n: s.n, keys: [s.tr, s.fr, s.ar].map(fold) }));
let onlyFav = false;
function filter() {
  const raw = fold(search.value), q = raw.length > 3 ? raw.replace(/[eh]$/, "") : raw;
  let shown = 0;
  for (const { n, keys } of index) {
    const hit = !raw || (/^\d+$/.test(raw) ? String(n).startsWith(String(+raw)) : keys.some(k => k.includes(q)));
    const ok = hit && (!onlyFav || memory.fav.includes(n));
    rows.get(n).hidden = !ok;
    if (ok) shown++;
  }
  document.body.classList.toggle("searching", !!search.value);
  $("clear").hidden = !search.value;
  $("empty").hidden = shown > 0;
  $("empty-title").textContent = raw ? `Aucune sourate pour « ${search.value.trim()} »` : "Pas encore de favori";
  $("empty-text").textContent = raw
    ? (onlyFav ? "La recherche porte sur tes favoris seulement." : "Essaie son numéro, son nom français ou arabe.")
    : "Touche l'étoile d'une sourate pour la retrouver ici.";
  $("show-all").textContent = raw && !onlyFav ? "Effacer la recherche" : "Voir toutes les sourates";
  $("count").textContent = raw || onlyFav ? `${shown} sourate${shown > 1 ? "s" : ""}` : "";
}
function setTab(fav) {
  onlyFav = fav;
  $("tab-all").setAttribute("aria-pressed", !fav);
  $("tab-fav").setAttribute("aria-pressed", fav);
  filter();
}
function toggleFav(n) {
  const i = memory.fav.indexOf(n);
  i < 0 ? memory.fav.push(n) : memory.fav.splice(i, 1);
  persist(); paintRow(n);
  if (onlyFav) {
    const hadFocus = rows.get(n).contains(document.activeElement);
    filter();
    if (hadFocus) $("tab-fav").focus();
  }
}
search.addEventListener("input", () => { filter(); scrollTo(0, 0); });   // la recherche est accessible depuis toute la liste
$("search-form").addEventListener("submit", e => { e.preventDefault(); search.blur(); });
$("clear").addEventListener("click", () => { search.value = ""; filter(); search.focus(); });
$("tab-all").addEventListener("click", () => setTab(false));
$("tab-fav").addEventListener("click", () => setTab(true));
$("show-all").addEventListener("click", () => { search.value = ""; setTab(false); $("tab-all").focus(); });

/* ---------- Lecture ---------- */
let current = 0;        // sourate affichée dans le lecteur
let wanted = false;     // l'utilisateur veut entendre
let target = null;      // position à rejoindre une fois l'audio prêt
let state = "idle";     // idle | loading | playing | paused | error | done
let heard = 0;          // dernière position sûre : une panne peut remettre l'audio à zéro
let dragging = false, lastSave = 0, slowTimer = 0;

const duration = () => Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : byN.get(current)?.d || 0;
const position = () => target ?? audio.currentTime;

function setState(next) {
  state = next;
  clearTimeout(slowTimer);
  player.dataset.state = dial.dataset.state = next;
  const busy = next === "loading", on = next === "playing" || busy;
  $("play").setAttribute("aria-label", on ? "Mettre en pause" : "Lire");
  $("play").querySelector("use").setAttribute("href", on ? "#i-pause" : "#i-play");
  $("play").setAttribute("aria-busy", busy);
  $("status").textContent = { loading: "Chargement…", error: "Lecture interrompue. Vérifie ta connexion.", done: "Récitation terminée." }[next] || "";
  $("retry").hidden = next !== "error";
  $("now-ar").hidden = next === "error";
  paintPlate();
  if (busy) slowTimer = setTimeout(() => { $("status").textContent = "La connexion est lente, patiente encore un peu…"; }, 8000);
  if ("mediaSession" in navigator) navigator.mediaSession.playbackState = on ? "playing" : current ? "paused" : "none";
}
function open(n, play) {
  if (current) remember();
  const before = current, s = byN.get(n);
  current = n; wanted = play;
  memory.last = n; persist();
  const saved = memory.pos[n] || 0;
  target = heard = saved < s.d - 3 ? saved : 0;
  source(n);
  if (before) paintRow(before);
  paintRow(n);
  $("now-num").textContent = n;
  $("now-tr").textContent = s.tr;
  $("now-ar").textContent = s.ar;
  $("prev").disabled = n === 1;
  $("next").disabled = n === 114;
  $("plate-ar").textContent = s.ar;
  $("plate-tr").textContent = s.tr;
  $("lens-num").textContent = n;
  document.title = play ? `${s.tr} · Coran audio` : "Coran audio, arabe et français";
  mediaInfo(s);
  paintTime();
  play ? start() : setState("paused");
}
function paintPlate() {
  const d = duration(), t = position(), on = state === "playing" || state === "loading";
  $("plate-verb").lastElementChild.textContent = state === "error" ? "Réessayer" : state === "loading" ? "Chargement…" : on ? "Pause" : t >= 1 ? "Reprendre" : "Écouter";
  $("plate-verb").querySelector("use").setAttribute("href", on ? "#i-pause" : "#i-play");
  $("plate-left").textContent = t >= 1 ? `reste ${spoken(d - t)}` : spoken(d);
}
function start() {
  wanted = true;
  if (audio.error) { target ??= heard; audio.load(); }
  setState("loading");
  const asked = audio.src;
  audio.play().catch(e => {
    if (e.name === "AbortError" || audio.src !== asked) return;             // remplacé par une autre action
    if (e.name === "NotAllowedError") { wanted = false; setState("paused"); }
    else fail();
  });
}
function pause() { wanted = false; audio.pause(); remember(); setState("paused"); }
function toggle() {
  if (!current) return;
  if (state === "error") retry();
  else if (state === "playing" || state === "loading") pause();
  else start();
}
function fail() {
  if (!current || state === "error") return;
  target ??= heard;
  if (!onBackup) { source(current, true); return start(); }   // un essai sur la collection de secours
  setState("error");
  remember();
}
function retry() {
  target ??= heard;
  source(current);
  start();
}
function jump(t) {
  t = Math.min(Math.max(0, t), Math.max(0, duration() - 1));
  heard = t;
  if (audio.readyState >= 1) { target = null; audio.currentTime = t; } else target = t;
  if (state === "done") setState("paused");
  paintTime(); remember();
}
function step(delta) {
  const n = current + delta;
  if (byN.has(n)) open(n, wanted);
}
function remember() {
  if (!current) return;
  const t = Math.floor(position());
  if (state === "done") return;
  if (t > 0) memory.pos[current] = t; else delete memory.pos[current];
  lastSave = Date.now();
  persist(); paintRow(current); paintPlate();
}

audio.addEventListener("loadedmetadata", () => {
  if (target !== null) { const t = Math.min(target, Math.max(0, audio.duration - 1)); target = null; if (t > 0) audio.currentTime = t; }
  paintTime();
});
audio.addEventListener("playing", () => { if (wanted) setState("playing"); });
audio.addEventListener("waiting", () => { if (wanted && state !== "error") setState("loading"); });
audio.addEventListener("pause", () => {              // casque débranché, appel entrant…
  if (state === "playing" && !audio.ended && !audio.error) { wanted = false; remember(); setState("paused"); }
});
audio.addEventListener("play", () => { wanted = true; });
audio.addEventListener("error", () => { if (audio.error && wanted) fail(); });
audio.addEventListener("timeupdate", () => {
  if (target !== null || audio.readyState < 2) return;
  heard = audio.currentTime;
  if (!dragging) paintTime();
  if (state === "playing" && Date.now() - lastSave >= 5000) remember();
});
audio.addEventListener("ended", () => {
  // La sourate est finie : la prochaine écoute repart du début.
  const n = current;
  delete memory.pos[n];
  if (n < 114) { state = "done"; delete memory.pos[n + 1]; open(n + 1, true); }
  else { wanted = false; audio.currentTime = heard = 0; setState("done"); paintTime(); persist(); paintRow(n); }
});
addEventListener("online", () => { if (state === "error" && wanted) retry(); });
const flush = () => { if (current && state !== "done") remember(); };
addEventListener("pagehide", flush);
document.addEventListener("visibilitychange", () => { if (document.hidden) flush(); });

function paintTime(preview) {
  const d = duration(), t = preview ?? position();
  if (!dragging) { seek.max = Math.floor(d); seek.value = t; }
  const done = d ? Math.min(1, t / d).toFixed(5) : 0;
  player.style.setProperty("--done", done);
  dial.style.setProperty("--done", done);
  seek.setAttribute("aria-valuetext", `${clock(t)} sur ${clock(d)}`);
  $("elapsed").textContent = clock(t);
  $("total").textContent = clock(d);
  if ("mediaSession" in navigator && navigator.mediaSession.setPositionState && d && preview === undefined) {
    try { navigator.mediaSession.setPositionState({ duration: d, position: Math.min(t, d), playbackRate: 1 }); } catch { /* facultatif */ }
  }
}
seek.addEventListener("input", () => { dragging = true; paintTime(+seek.value); });
seek.addEventListener("change", () => { dragging = false; jump(+seek.value); });
// La lentille se tire autour du cadran. Le curseur du lecteur offre la même action au clavier.
let turn = 0;
function turnTo(e) {
  const box = dial.getBoundingClientRect();
  const a = Math.atan2(e.clientX - box.left - box.width / 2, box.top + box.height / 2 - e.clientY) / (2 * Math.PI);
  const next = (a + 1) % 1;
  if (Math.abs(next - turn) < .5) turn = next;          // ne saute pas de la fin au début
  else turn = turn > .5 ? .9999 : 0;
  paintTime(turn * duration());
}
lens.addEventListener("pointerdown", e => {
  if (e.button) return;
  e.preventDefault(); lens.setPointerCapture(e.pointerId);
  dragging = true; turn = Math.min(.9999, position() / (duration() || 1));
});
lens.addEventListener("pointermove", e => { if (dragging && lens.hasPointerCapture(e.pointerId)) turnTo(e); });
lens.addEventListener("pointerup", e => { if (!dragging) return; dragging = false; jump(turn * duration()); });
lens.addEventListener("pointercancel", () => { dragging = false; paintTime(); });
// Tant que le cadran est visible, le nom n'est pas répété dans le lecteur.
new IntersectionObserver(([e]) => document.body.classList.toggle("dial-seen", e.isIntersecting), { threshold: .45, rootMargin: "-108px 0px 0px" }).observe(dial);   // 108 px : en-tête fixe
const onScroll = () => document.body.classList.toggle("scrolled", scrollY > 8);
addEventListener("scroll", onScroll, { passive: true });
onScroll();

$("play").addEventListener("click", toggle);
$("plate").addEventListener("click", toggle);
$("prev").addEventListener("click", () => step(-1));
$("next").addEventListener("click", () => step(1));
$("back").addEventListener("click", () => jump(position() - 15));
$("forward").addEventListener("click", () => jump(position() + 15));
$("retry").addEventListener("click", retry);
$("now").addEventListener("click", () => {
  if (rows.get(current).hidden) { search.value = ""; setTab(false); }
  rows.get(current).scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
});

/* ---------- Thème ---------- */
const THEME_KEY = "coran-audio-theme", root = document.documentElement, systemDark = matchMedia("(prefers-color-scheme: dark)");
const systemTheme = () => systemDark.matches ? "dark" : "light";
function setTheme(theme) {
  const dark = theme === "dark";
  root.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = dark ? "#0f0d18" : "#1a1626";
  $("theme").querySelector("use").setAttribute("href", dark ? "#i-sun" : "#i-moon");
  $("theme").setAttribute("aria-label", dark ? "Passer en thème clair" : "Passer en thème sombre");
}
setTheme(root.dataset.theme);
$("theme").addEventListener("click", () => {
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  setTheme(theme);
  // Revenir au réglage du téléphone, c'est de nouveau le suivre.
  try { theme === systemTheme() ? localStorage.removeItem(THEME_KEY) : localStorage.setItem(THEME_KEY, theme); } catch { /* choix valable pour cette visite */ }
});
systemDark.addEventListener("change", () => {
  let choice = null;
  try { choice = localStorage.getItem(THEME_KEY); } catch { /* pas de choix enregistré */ }
  if (!choice) setTheme(systemTheme());
});

/* ---------- Fenêtres ---------- */
for (const box of document.querySelectorAll("dialog")) {
  box.querySelector("[id$=-close]").addEventListener("click", () => box.close());
  box.addEventListener("click", e => {                // toucher à côté de la fenêtre la ferme
    const b = box.getBoundingClientRect();
    if (e.target === box && (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)) box.close();
  });
}
$("about").addEventListener("click", () => $("about-box").showModal());
const mail = ["brz.omar", "gmail.com"].join("@");     // assemblée ici pour compliquer la tâche des robots à spam
$("contact").href = `mailto:${mail}?subject=Coran%20audio`;
$("contact").textContent = mail;

/* ---------- Partage ---------- */
const shareBox = $("share-box"), shareUrl = "https://brzomar.github.io/coranAudio/";   // même adresse que assets/qr.svg
$("share").addEventListener("click", () => { $("install-help").textContent = ""; shareBox.showModal(); });
let copyTimer = 0;
$("share-copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(shareUrl); $("share-copy").textContent = "Lien copié"; }
  catch { $("share-copy").textContent = "brzomar.github.io/coranAudio"; }   // copie refusée : on montre l'adresse
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => { $("share-copy").textContent = "Copier le lien"; }, 4000);
});
$("share-send").hidden = !navigator.share;
$("share-send").addEventListener("click", () => {
  navigator.share({ title: "Coran audio, arabe et français", url: shareUrl })
    .catch(() => { /* envoi annulé */ });
});

/* ---------- Installation sur l'écran d'accueil ---------- */
let installPrompt = null;
const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
$("install").hidden = installed || !apple;            // Apple n'offre pas d'installation directe : on explique le geste
addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  installPrompt = e;
  $("install").hidden = false;
});
addEventListener("appinstalled", () => { installPrompt = null; $("install").hidden = true; });
$("install").addEventListener("click", async () => {
  if (!installPrompt) {
    $("install-help").textContent = "Touche le bouton Partager de ton navigateur, puis « Sur l'écran d'accueil ».";
    $("share-close").scrollIntoView({ block: "end" });
    return;
  }
  const asked = installPrompt;
  installPrompt = null;                               // le navigateur n'accepte qu'une demande par invitation
  $("install").hidden = true;
  await asked.prompt();
});

/* ---------- Écran verrouillé ---------- */
function mediaInfo(s) {
  if (!("mediaSession" in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({ title: `${s.n}. ${s.tr}`, artist: s.ar, album: "Coran, arabe et français", artwork: [{ src: new URL("assets/icon-512.png", document.baseURI).href, sizes: "512x512", type: "image/png" }] });
}
if ("mediaSession" in navigator) {
  const on = (name, fn) => { try { navigator.mediaSession.setActionHandler(name, fn); } catch { /* action non gérée */ } };
  on("play", () => { if (current) state === "error" ? retry() : start(); });
  on("pause", pause);
  on("previoustrack", () => step(-1));
  on("nexttrack", () => step(1));
  on("seekbackward", e => jump(position() - (e.seekOffset || 15)));
  on("seekforward", e => jump(position() + (e.seekOffset || 15)));
  on("seekto", e => jump(e.seekTime));
}

/* ---------- Démarrage ---------- */
SURAHS.forEach(s => paintRow(s.n));
filter();
open(memory.last || 1, false);

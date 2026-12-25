// Vérifie data.js et les 114 adresses audio : node tools/check-audio.mjs
import { AUDIO_BASE, SURAHS } from "../data.js";
if (SURAHS.length !== 114 || SURAHS.some((s, i) => s.n !== i + 1 || !s.tr || !s.fr || !s.ar || !(s.d > 0))) throw Error("data.js invalide");
const queue = [...SURAHS], bad = [];
await Promise.all(Array.from({ length: 10 }, async () => {
  for (let s; (s = queue.shift());) {
    let why = "";
    for (let i = 0; i < 2; i++) {
      why = "";
      try {
        const r = await fetch(`${AUDIO_BASE}${String(s.n).padStart(3, "0")}.mp3`, { headers: { Range: "bytes=1000-1099" }, signal: AbortSignal.timeout(15000) });
        await r.body?.cancel();
        if (r.status !== 206 || !/^audio\/mpeg/.test(r.headers.get("content-type"))) why = `${r.status} ${r.headers.get("content-type")}`;
      } catch (e) { why = e.message; }
      if (!why) break;
    }
    if (why) bad.push(`${s.n} : ${why}`);
  }
}));
console.log(`${114 - bad.length}/114 adresses correctes`); if (bad.length) { console.log(bad.join("\n")); process.exitCode = 1; }

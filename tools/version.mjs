// À lancer avant chaque publication : node tools/version.mjs
// Ajoute l'empreinte du contenu aux adresses, pour qu'un téléphone ne mélange jamais deux versions.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
const at = f => new URL(`../${f}`, import.meta.url);
const read = f => readFileSync(at(f), "utf8").replaceAll("\r\n", "\n");
const hash = f => createHash("sha256").update(read(f)).digest("hex").slice(0, 8);
function stamp(file, target) {
  const re = new RegExp(`(["'](?:\\./)?${target.replace(".", "\\.")})(?:\\?v=\\w+)?(["'])`, "g");
  const before = read(file), after = before.replace(re, `$1?v=${hash(target)}$2`);
  if (!re.test(before)) throw Error(`${target} introuvable dans ${file}`);
  writeFileSync(at(file), after);
}
stamp("app.js", "data.js");        // d'abord : l'empreinte d'app.js en dépend
stamp("index.html", "app.js");
stamp("index.html", "styles.css");
// Date affichée dans « À propos »
const now = new Date(), iso = now.toLocaleDateString("sv"), text = now.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
writeFileSync(at("index.html"), read("index.html").replace(/(<time id="updated" datetime=")[^"]*(">)[^<]*/, `$1${iso}$2${text}`));
console.log("Versions à jour.");

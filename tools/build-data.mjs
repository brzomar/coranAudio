// Génère data.js. Usage : node tools/build-data.mjs [identifiant Internet Archive]
import { writeFileSync } from "node:fs";
const id = process.argv[2] ?? "coran-arabe-francais-114";
const names = `Al-Fatiha|L'ouverture
Al-Baqara|La vache
Al Imran|La famille d'Imran
An-Nisa|Les femmes
Al-Maida|La table servie
Al-Anam|Les bestiaux
Al-Araf|Al-Araf
Al-Anfal|Le butin
At-Tawba|Le repentir
Yunus|Jonas
Hud|Houd
Yusuf|Joseph
Ar-Rad|Le tonnerre
Ibrahim|Abraham
Al-Hijr|Al-Hijr
An-Nahl|Les abeilles
Al-Isra|Le voyage nocturne
Al-Kahf|La caverne
Maryam|Marie
Ta-Ha|Ta-Ha
Al-Anbiya|Les prophètes
Al-Hajj|Le pèlerinage
Al-Muminun|Les croyants
An-Nur|La lumière
Al-Furqan|Le discernement
Ash-Shuara|Les poètes
An-Naml|Les fourmis
Al-Qasas|Le récit
Al-Ankabut|L'araignée
Ar-Rum|Les Romains
Luqman|Luqman
As-Sajda|La prosternation
Al-Ahzab|Les coalisés
Saba|Saba
Fatir|Le Créateur
Ya-Sin|Ya-Sin
As-Saffat|Les rangés
Sad|Sad
Az-Zumar|Les groupes
Ghafir|Le Pardonneur
Fussilat|Les versets détaillés
Ash-Shura|La consultation
Az-Zukhruf|L'ornement
Ad-Dukhan|La fumée
Al-Jathiya|L'agenouillée
Al-Ahqaf|Al-Ahqaf
Muhammad|Muhammad
Al-Fath|La victoire éclatante
Al-Hujurat|Les appartements
Qaf|Qaf
Adh-Dhariyat|Qui éparpillent
At-Tur|At-Tur
An-Najm|L'étoile
Al-Qamar|La lune
Ar-Rahman|Le Tout Miséricordieux
Al-Waqia|L'événement
Al-Hadid|Le fer
Al-Mujadala|La discussion
Al-Hashr|L'exode
Al-Mumtahana|L'éprouvée
As-Saff|Le rang
Al-Jumua|Le vendredi
Al-Munafiqun|Les hypocrites
At-Taghabun|La grande perte
At-Talaq|Le divorce
At-Tahrim|L'interdiction
Al-Mulk|La royauté
Al-Qalam|La plume
Al-Haqqa|Celle qui montre la vérité
Al-Maarij|Les voies d'ascension
Nuh|Noé
Al-Jinn|Les djinns
Al-Muzzammil|L'enveloppé
Al-Muddaththir|Le revêtu d'un manteau
Al-Qiyama|La résurrection
Al-Insan|L'homme
Al-Mursalat|Les envoyés
An-Naba|La nouvelle
An-Naziat|Les anges qui arrachent les âmes
Abasa|Il s'est renfrogné
At-Takwir|L'obscurcissement
Al-Infitar|La rupture
Al-Mutaffifin|Les fraudeurs
Al-Inshiqaq|La déchirure
Al-Buruj|Les constellations
At-Tariq|L'astre nocturne
Al-Ala|Le Très-Haut
Al-Ghashiya|L'enveloppante
Al-Fajr|L'aube
Al-Balad|La cité
Ash-Shams|Le soleil
Al-Layl|La nuit
Ad-Duha|Le jour montant
Ash-Sharh|L'ouverture de la poitrine
At-Tin|Le figuier
Al-Alaq|L'adhérence
Al-Qadr|La destinée
Al-Bayyina|La preuve
Az-Zalzala|La secousse
Al-Adiyat|Les coursiers
Al-Qaria|Le fracas
At-Takathur|La course aux richesses
Al-Asr|Le temps
Al-Humaza|Les calomniateurs
Al-Fil|L'éléphant
Quraysh|Les Coraïchites
Al-Maun|L'ustensile
Al-Kawthar|L'abondance
Al-Kafirun|Les infidèles
An-Nasr|Les secours
Al-Masad|Les fibres
Al-Ikhlas|Le monothéisme pur
Al-Falaq|L'aube naissante
An-Nas|Les hommes`.split("\n").map(l => l.trim().split("|"));
const json = async u => { const r = await fetch(u); if (!r.ok) throw Error(`${r.status} ${u}`); return r.json(); };
const [q, a] = await Promise.all([json("https://api.alquran.cloud/v1/surah"), json(`https://archive.org/metadata/${id}/files`)]);
const files = new Map(a.result.filter(f => /^\d{3}\.mp3$/.test(f.name)).map(f => [f.name, f]));
const rows = names.map(([tr, fr], i) => {
  const n = i + 1, f = files.get(String(n).padStart(3, "0") + ".mp3"), s = q.data[i];
  if (!f || !(+f.length > 0) || s.number !== n) throw Error(`Donnée manquante : sourate ${n}`);
  return { n, tr, fr, ar: s.name.normalize("NFC").replace(/^\S+\s+/, "").replace(/ٱ/g, "ا").replace(/[\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed]/g, ""), d: Math.round(+f.length) };
});
if (rows.length !== 114) throw Error(`${rows.length} sourates`);
writeFileSync(new URL("../data.js", import.meta.url), `// Généré par tools/build-data.mjs
export const AUDIO_BASE = "https://archive.org/download/${id}/";
// Collection publique du même enregistrement, utilisée si la première ne répond pas (voir app.js).
export const BACKUP_BASE = "https://archive.org/download/Le-Coran-complet/";
export const SURAHS = [
${rows.map(r => "  " + JSON.stringify(r)).join(",\n")}
];
`);
console.log("114 sourates écrites, total", (rows.reduce((t, r) => t + r.d, 0) / 3600).toFixed(1), "h");

# Coran audio

Lecteur web des 114 sourates, en arabe suivi de la traduction française.
La reprise et les favoris restent sur l'appareil.

## Lancer en local
`node tools/serve.mjs`, puis http://localhost:8123

## Changer la source audio
1. Extraire les ZIP de Drive, puis `.\tools\prepare-audio.ps1 -Source "C:\dossier\extrait"`. Le résultat est dans `audio\controle.csv`.
2. `.\tools\upload-archive.ps1 -Identifiant mon-identifiant` (ajouter `-Simulation` pour un essai sans envoi).
3. `node tools/build-data.mjs mon-identifiant` met à jour l'adresse et les durées dans `data.js`.
4. `node tools/check-audio.mjs` vérifie les 114 adresses.

Si Windows bloque un script : `powershell -ExecutionPolicy Bypass -File .\tools\...`

## Polices
Overpass et Noto Kufi Arabic, sous licence SIL Open Font License 1.1.

## Publier une modification

Lancer `node tools/version.mjs` avant le commit : les téléphones chargent alors la nouvelle version sans mélange.

## Visites

Comptées sans cookies par GoatCounter : https://wodtimer.goatcounter.com/, ligne `/coranAudio/`.

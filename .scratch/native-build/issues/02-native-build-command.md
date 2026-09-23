# 02 — Commande native `build` hors gulp-cli + retrait des legacy

**Status:** open
**Triage:** ready-for-agent
**Labels:** `bug`

**What to build:** `wpbuilder build` est une commande native Commander qui invoque le pipeline de build existant sans passer par gulp-cli ni le gulpfile monolithe. Elle fonctionne sans fichier de config ni prompt d'environnement de développement, produit les artefacts habituels sous `build/`, conserve les filtres `--plugin` / `--snippet`, et n'est plus interceptée par la liste / l'early-exit des tâches legacy.

**Blocked by:** 01 — Config legacy lazy + publish tolérant à l'absence de config

## Acceptance criteria

- [ ] `wpbuilder build` est enregistrée avec les commandes natives (plus décrite comme tâche legacy Gulp)
- [ ] `build` n'est plus dans l'ensemble des tâches legacy et n'est plus pris par l'early-exit legacy
- [ ] L'exécution n'utilise pas le chemin gulp-cli + gulpfile monolithe
- [ ] Sans `.wpbuilderrc.json`, `wpbuilder build` ne prompt pas et produit les artefacts plugins/snippets attendus pour un projet source valide
- [ ] Les filtres `--plugin` et `--snippet` restent utilisables comme aujourd'hui
- [ ] Avec un `.wpbuilderrc.json` existant, pas de régression visible sur les artefacts de build

## Out of scope

- Migrer d'autres commandes legacy vers le natif
- Refondre le pipeline de build au-delà de l'appel hors gulpfile
- Supprimer gulp / gulp-cli du projet
- Brancher `build` sur le nouveau moteur de config

## Parent

[Native build hors config et hors gulp-cli](../spec.md)

# 02 — Commande native `build` hors gulp-cli + retrait des legacy

**Status:** delivered
**Delivered:** 2026-09-23
**Labels:** `bug`

**What to build:** `wpbuilder build` est une commande native Commander qui invoque le pipeline de build existant sans passer par gulp-cli ni le gulpfile monolithe. Elle fonctionne sans fichier de config ni prompt d'environnement de développement, produit les artefacts habituels sous `build/`, conserve les filtres `--plugin` / `--snippet`, et n'est plus interceptée par la liste / l'early-exit des tâches legacy.

**Blocked by:** 01 — Config legacy lazy + publish tolérant à l'absence de config

## Acceptance criteria

- [x] `wpbuilder build` est enregistrée avec les commandes natives (plus décrite comme tâche legacy Gulp)
- [x] `build` n'est plus dans l'ensemble des tâches legacy et n'est plus pris par l'early-exit legacy
- [x] L'exécution n'utilise pas le chemin gulp-cli + gulpfile monolithe
- [x] Sans `.wpbuilderrc.json`, `wpbuilder build` ne prompt pas et produit les artefacts plugins/snippets attendus pour un projet source valide
- [x] Les filtres `--plugin` et `--snippet` restent utilisables comme aujourd'hui
- [x] Avec un `.wpbuilderrc.json` existant, pas de régression visible sur les artefacts de build

## Out of scope

- Migrer d'autres commandes legacy vers le natif
- Refondre le pipeline de build au-delà de l'appel hors gulpfile
- Supprimer gulp / gulp-cli du projet
- Brancher `build` sur le nouveau moteur de config

## Parent

[Native build hors config et hors gulp-cli](../spec.md)

## Seams

| Seam | Depends on |
|------|------------|
| `Legacy Task Set` | `—` |
| `Native Build Command` | `Legacy Task Set` |

### Behaviors

- [x] **Legacy Task Set**: `build` n'appartient plus à l'ensemble des tâches legacy (early-exit et enregistrement Commander)
- [x] **Native Build Command**: `wpbuilder build` est enregistrée comme commande native (description hors « legacy Gulp »)
- [x] **Native Build Command**: l'exécution n'emprunte pas `runLegacyGulpTask` / gulp-cli / gulpfile monolithe
- [x] **Native Build Command**: sans `.wpbuilderrc.json`, `wpbuilder build` ne lance aucun prompt
- [x] **Native Build Command**: `wpbuilder build` produit les artefacts plugins/snippets attendus sous `build/` pour un projet source valide — cas: sans `.wpbuilderrc.json`, avec `.wpbuilderrc.json`
- [x] **Native Build Command**: les filtres restreignent le build comme aujourd'hui — cas: `--plugin`, `--snippet`

### Deliverables

### Out of scope

- Migrer d'autres commandes legacy vers le natif
- Refondre le pipeline de build au-delà de l'appel hors gulpfile
- Supprimer gulp / gulp-cli du projet
- Brancher `build` sur le nouveau moteur de config

## Comments

**2026-09-23 — Delivered**
Commande native `build` (hors gulp-cli) + retrait de `build` de `LEGACY_TASKS`. Vérifié avec `yarn test` (dont `tests/legacy-task-set.test.mjs` et `tests/native-build-command.test.mjs`) et `yarn build:cli` / `yarn build:legacy`.

Note tracker (US15 parent) : le gulpfile peut encore exporter la tâche `build` pour un appel gulp direct ; la commande CLI native n'implique pas la suppression de cet export.

# 01 — Config legacy lazy + publish tolérant à l'absence de config

**Status:** delivered
**Delivered:** 2026-09-23
**Labels:** `bug`

**What to build:** Charger le graphe de build (ou tout module qui touchait la config legacy) ne déclenche plus de prompt ni de création interactive de `.wpbuilderrc.json`. Sans fichier de config, le publish optionnel pendant un build no-op au lieu de bloquer. Avec une config présente et le publish activé, le comportement de publish reste le même.

**Blocked by:** None — can start immediately

## Acceptance criteria

- [x] Importer / charger le graphe de build sans `.wpbuilderrc.json` ne lance aucun prompt interactif (chemin WordPress, version checker, author, etc.)
- [x] Appeler le publish optionnel sans config disponible no-op (pas d'exception bloquante, pas de prompt)
- [x] Avec un `.wpbuilderrc.json` valide et publish activé, le publish optionnel se comporte comme avant
- [x] Les flux qui ont réellement besoin de créer/compléter la config legacy peuvent toujours le faire via un appel explicite (pas d'effet de bord à l'import)

## Out of scope

- Enregistrer la commande native `build` ou retirer `build` des tâches legacy
- Brancher quoi que ce soit sur le nouveau moteur de config
- Changer le format des artefacts de build

## Parent

[Native build hors config et hors gulp-cli](../spec.md)

## Seams

| Seam | Depends on |
|------|------------|
| `Legacy Config` | `—` |
| `Optional Publish` | `Legacy Config` |

### Behaviors

- [x] **Legacy Config**: importer le module sans `.wpbuilderrc.json` ne lance aucun prompt et ne crée pas le fichier
- [x] **Legacy Config**: importer le module avec un `.wpbuilderrc.json` valide charge la config sans prompt
- [x] **Legacy Config**: un appel explicite à `createConfig` crée / complète encore `.wpbuilderrc.json` (prompts inchangés)
- [x] **Optional Publish**: sans config disponible, le publish optionnel no-op (pas d'exception bloquante, pas de prompt) — cas: plugin, snippet
- [x] **Optional Publish**: avec `.wpbuilderrc.json` valide et `publish.use` activé, le publish optionnel publie la version comme avant — cas: plugin, snippet

### Deliverables

### Out of scope

- Enregistrer la commande native `build` ou retirer `build` des tâches legacy
- Brancher quoi que ce soit sur le nouveau moteur de config
- Changer le format des artefacts de build

## Comments

**2026-09-23 — Delivered**
Lazy load de la config legacy (`tryGetConfig`, plus de `createConfig` à l'import) ; publish plugin/snippet et `processDoc` no-op sans config. Vérifié avec `node --test tests/legacy-config.test.mjs tests/optional-publish.test.mjs` et `yarn build:legacy`. Native `build` CLI reporté à l'issue suivante.

# 01 — Config legacy lazy + publish tolérant à l'absence de config

**Status:** open
**Triage:** ready-for-agent
**Labels:** `bug`

**What to build:** Charger le graphe de build (ou tout module qui touchait la config legacy) ne déclenche plus de prompt ni de création interactive de `.wpbuilderrc.json`. Sans fichier de config, le publish optionnel pendant un build no-op au lieu de bloquer. Avec une config présente et le publish activé, le comportement de publish reste le même.

**Blocked by:** None — can start immediately

## Acceptance criteria

- [ ] Importer / charger le graphe de build sans `.wpbuilderrc.json` ne lance aucun prompt interactif (chemin WordPress, version checker, author, etc.)
- [ ] Appeler le publish optionnel sans config disponible no-op (pas d'exception bloquante, pas de prompt)
- [ ] Avec un `.wpbuilderrc.json` valide et publish activé, le publish optionnel se comporte comme avant
- [ ] Les flux qui ont réellement besoin de créer/compléter la config legacy peuvent toujours le faire via un appel explicite (pas d'effet de bord à l'import)

## Out of scope

- Enregistrer la commande native `build` ou retirer `build` des tâches legacy
- Brancher quoi que ce soit sur le nouveau moteur de config
- Changer le format des artefacts de build

## Parent

[Native build hors config et hors gulp-cli](../spec.md)

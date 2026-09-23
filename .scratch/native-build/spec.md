# Native build hors config et hors gulp-cli

**Status:** delivered
**Delivered:** 2026-09-23
**Labels:** `bug`

## Problem Statement

Aujourd'hui, lancer `wpbuilder build` exige de facto un fichier de configuration (ou un questionnaire interactif pour l'environnement de développement WordPress), alors que la compilation des plugins et snippets n'a pas besoin de cet environnement. La commande passe par le chemin legacy (gulp-cli + gulpfile monolithe), ce qui charge aussi d'autres tâches et la config legacy avec un effet de bord à l'import : sans `.wpbuilderrc.json`, l'utilisateur est bloqué par des prompts inutiles.

## Solution

`wpbuilder build` devient une commande native du CLI : elle invoque le pipeline de build existant sans passer par gulp-cli ni le gulpfile monolithe, et fonctionne sans fichier de config ni prompt d'environnement de développement. La config legacy n'est chargée / créée que lorsqu'elle est réellement nécessaire (ex. publish optionnel) ; en son absence, le build continue et le publish no-op.

## User Stories

1. As a développeur WordPress, I want de lancer `wpbuilder build` sans `.wpbuilderrc.json`, so that je peux compiler en CI ou sur une machine sans serveur local.
2. As a développeur WordPress, I want que `wpbuilder build` ne me demande jamais le chemin d'installation WordPress, so that je ne suis pas bloqué par un questionnaire hors sujet.
3. As a développeur WordPress, I want que le build produise toujours les artefacts plugins et snippets sous `build/`, so that mon flux de livraison reste le même.
4. As a développeur WordPress, I want conserver les filtres `--plugin` et `--snippet`, so that je peux builder une cible isolée.
5. As a développeur WordPress, I want que `build` apparaisse comme commande native (pas « legacy Gulp »), so that le modèle CLI reflète les commandes vraiment découplées de gulp-cli.
6. As a développeur WordPress, I want que les autres tâches legacy (`dev`, `init`, etc.) restent disponibles via le chemin legacy, so that la migration se fasse commande par commande.
7. As a mainteneur, I want que charger le graphe de build n'exécute plus d'effet de bord de création de config, so that l'import seul n'est pas interactif.
8. As a mainteneur, I want que le publish optionnel pendant le build no-op sans config, so that l'absence de `.wpbuilderrc.json` ne fasse pas planter le build sur `main`/`master`.
9. As a mainteneur, I want que le publish optionnel continue de fonctionner quand la config existe et l'autorise, so that les projets déjà configurés ne régressent pas.
10. As a développeur en CI, I want un build non interactif de bout en bout, so that le job ne reste pas bloqué sur un prompt.
11. As a utilisateur de `wpbuilder info` / `wpbuilder config`, I want que l'ajout de `build` suive le même style d'enregistrement des commandes natives, so that le CLI reste cohérent.
12. As a développeur, I want que la liste des tâches legacy n'intercepte plus `build` en early-exit, so that Commander traite bien la commande native.
13. As a développeur qui a déjà un `.wpbuilderrc.json`, I want que `wpbuilder build` se comporte comme avant côté artefacts, so that la migration est transparente.
14. As a développeur, I want que le prompt de création de config legacy ne se déclenche que pour les flux qui en ont vraiment besoin (ex. `dev`), so that `build` n'en paie plus le coût.
15. As a mainteneur, I want documenter dans le tracker que gulpfile peut encore exporter `build` pour compatibilité directe gulp, so that on ne confonde pas « commande CLI native » et « suppression totale de l'export gulp ».
16. As a agent d'implémentation, I want des critères d'acceptance vérifiables au seam CLI, so that la livraison est démontrable sans suite de tests automatisés préexistante.
17. As a développeur, I want que l'échec d'un plugin/snippet isolé reste géré comme aujourd'hui (log + continuation selon le comportement actuel), so that la native-isation ne change pas la sémantique d'erreur du pipeline.
18. As a mainteneur du nouveau moteur de config, I want que ce chantier ne couple pas le runtime config nouveau au legacy, so that la migration reste explicite côté appelants (PHILOSOPHY / règles agent : pas de fallback automatique).

## Implementation Decisions

- **Cible** : option « native hors gulp-cli » — la commande Commander `build` appelle le pipeline de build existant (parallèle plugins + snippets) sans `runLegacyGulpTask` / gulp-cli / chargement du gulpfile monolithe.
- **Retrait legacy** : `build` est retiré de l'ensemble des tâches legacy et de l'early-exit associé, puis enregistré avec les autres commandes natives.
- **Config legacy lazy** : plus d'appel automatique de création/prompt au chargement du module de config legacy. Lecture / création uniquement sur demande explicite des flux qui en ont besoin.
- **Publish optionnel** : si la config legacy est absente, les chemins de publish déclenchés par le build no-op (pas d'erreur bloquante, pas de prompt). Si la config est présente et le publish activé, comportement inchangé.
- **Nouveau moteur de config** : hors de ce chantier — pas de branchement de `build` sur le runtime config nouveau, pas de fallback automatique legacy ↔ nouveau.
- **Seam de vérification** : la commande CLI `wpbuilder build` (comportement externe) ; le prefix config lazy est un enabler, pas un produit séparé pour l'utilisateur.
- **Compat gulp directe** : conserver l'export `build` côté gulpfile pour d'éventuels appels gulp directs n'est pas un objectif de ce spec, mais sa suppression n'est pas requise non plus (voir Out of Scope).

## Testing Decisions

- **Bon test** : vérifier le comportement externe au seam CLI, pas les détails d'implémentation internes (chemins de fichiers, structure Commander, etc.).
- **Contrat principal** : sans `.wpbuilderrc.json`, `wpbuilder build` ne prompt pas et produit les artefacts attendus pour un projet source valide ; avec config existante, pas de régression artefacts / publish quand publish est configuré.
- **Modules sous contrat** : commande native `build` ; module de config legacy (lazy + tolérance à l'absence) ; consommateurs publish du graphe de build.
- **Prior art** : aucune suite de tests automatisés dans le dépôt à ce jour — la vérification se fait par critères d'acceptance démontrables (manuel ou tests ajoutés au seam CLI si l'agent en introduit). Ne pas exiger l'introduction d'un framework de test comme prérequis du chantier.

## Out of Scope

- Migrer d'autres commandes legacy (`dev`, `init`, `addPlugin`, etc.) vers le natif.
- Brancher `build` sur le nouveau moteur de config (`src/core/config`).
- Refondre le pipeline de build lui-même (format des zips, preprocessing snippets, etc.) au-delà de ce qui est nécessaire pour l'appeler hors gulpfile.
- Supprimer gulp / gulp-cli du projet.
- Exiger ou supprimer l'export `build` du gulpfile pour les utilisateurs qui appellent gulp directement.
- Réécrire la documentation README complète (sauf si un critère de ticket le demande explicitement plus tard).
- Introduire une suite de tests automatisés complète pour tout le builder.

## Further Notes

- Cause racine rappelée : effet de bord à l'import de la config legacy (`createConfig` / prompts) + chargement monolithe du gulpfile via le chemin legacy.
- Tickets d'implémentation : voir `.scratch/native-build/issues/`.
- Décision produit tranchée en triage : option 2 (hors gulp-cli), seams et découpage validés par le mainteneur.
- Compat gulpfile : l'export `build` du gulpfile peut rester pour des appels gulp directs ; la commande CLI native n'implique pas sa suppression.

## Comments

**2026-09-23 — Delivered**
Issues `01-lazy-legacy-config` et `02-native-build-command` livrées. `wpbuilder build` est natif (hors gulp-cli), config legacy lazy, publish optionnel no-op sans config. Vérifié avec `yarn test` et `yarn build`.

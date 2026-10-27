# Deepen Build — orchestrer derrière une vraie jointure

**Status:** open
**Triage:** needs-info
**Labels:** `enhancement`

## Blockers

**Recommandés avant (meilleur résultat / surface réduite) :**

1. [`deepen-publish`](../deepen-publish/spec.md) — le pipeline de build appelle Publish ; un Publish déjà profond évite de refactorer deux jumeaux pendant l’orchestration.
2. [`legacy-config-load-wizard`](../legacy-config-load-wizard/spec.md) — faces load claires pour que le module Build n’importe jamais le wizard.

**Non blockers :** [`new-config-registry-reporter`](../new-config-registry-reporter/spec.md) (build reste hors nouveau moteur, comme native-build). [`deepen-plugin-sync`](../deepen-plugin-sync/spec.md) et [`reduce-plugin-snippet-mirror`](../reduce-plugin-snippet-mirror/spec.md) n’ont pas besoin d’être avant.

## Problem Statement

`wpbuilder build` est une commande native qui ne fait qu’importer le pipeline gulp-callback et le lancer. Le filtrage `--plugin` / `--snippet` (via `process.argv`), la confirmation d’override, le suffixe de branche et l’orchestration réelle vivent encore dans les writables Plugin/Snippet. La commande CLI est superficielle : peu de levier, tests obligés de mocker argv et le graphe entier, jointure CLI↔builder absente.

## Solution

Introduire un module Build d’orchestration derrière une face d’options typées (filtres, etc.). La CLI (et éventuellement gulp) deviennent de simples adaptateurs qui traduisent argv/flags vers ces options. Le filtre et les politiques communes d’orchestration ne fuient plus dans chaque writable.

## User Stories

1. As a développeur, I want que `wpbuilder build` produise les mêmes artefacts qu’aujourd’hui, so that la native-isation déjà livrée ne régresse pas.
2. As a développeur, I want conserver `--plugin` / `--snippet`, so that je peux builder une cible isolée.
3. As a mainteneur, I want un seul endroit pour le filtre de cibles, so that Plugin et Snippet ne dupliquent plus la regex argv.
4. As an agent d’implémentation, I want tester l’orchestration avec des options explicites, so that je n’ai pas besoin de falsifier `process.argv`.
5. As a mainteneur, I want que la CLI reste mince (adaptateur), so that la profondeur vit dans le module Build.
6. As a développeur, I want que confirm override zip et suffixe branche restent, so that le comportement produit ne change pas sans décision de grill.
7. As a mainteneur, I want que publish pendant le build passe par le module Publish approfondi, so that on ne re-duplique pas HTTP.
8. As a mainteneur, I want build sans config = pas de prompt + publish no-op, so that le contrat native-build tient.
9. As a mainteneur, I want éventuellement garder l’export gulp `build` comme adaptateur, so that les appels gulp directs ne cassent pas sans décision contraire.
10. As a grill session, I want trancher le périmètre exact des options (filters only vs confirm/git aussi), so that le module ne grossisse pas sans levier.
11. As a mainteneur, I want aucun branchement sur le nouveau moteur de config dans ce chantier, so that la migration reste explicite plus tard.
12. As a développeur CI, I want un build non interactif quand aucune confirm n’est requise, so that les jobs ne bloquent pas.
13. As a mainteneur, I want des erreurs de pipeline reportées comme aujourd’hui au seam CLI, so that le code de sortie reste compréhensible.
14. As a lecteur, I want une jointure unique « options → artefacts », so that AI et humains naviguent un seul contrat.
15. As a mainteneur du miroir, I want éviter d’unifier Plugin/Snippet build trees ici, so that ce chantier reste de l’orchestration, pas du mega-merge.

## Implementation Decisions

_Provisoires — à figer au `/modeling-batch-grill`._

- **Module** : orchestration Build (options → lancement pipelines plugin/snippet).
- **Adaptateurs** : commande CLI native ; éventuellement export gulp.
- **Jointure de test proposée** : `build(options)` (ou équivalent) au plus haut — une jointure ; la CLI testée seulement comme traduction flags→options si nécessaire.
- **Filtres** : sortis de `process.argv` globaux vers les options.
- **Publish** : délégué au module Publish si déjà livré.
- **Config** : lecture passive uniquement ; pas de wizard ; pas de nouveau moteur.

## Testing Decisions

_Provisoires — à figer au grill._

- **Bon test** : options données → cibles sélectionnées / artefacts attendus / pas de prompt ; pas l’interne Vinyl.
- **Prior art** : `tests/native-build-command.test.mjs`, `tests/legacy-task-set.test.mjs`.

## Out of Scope

- Migrer `dev` / autres legacy hors gulp-cli.
- Fusionner les pipelines internes Plugin et Snippet.
- Brancher Build sur le nouveau moteur de config.
- Changer le format des zips ou du preprocessing snippet.

## Further Notes

- Candidat « Fort » de la revue ; dépend idéalement de Publish + faces legacy load.
- Prochaine étape : `/modeling-batch-grill` puis tickets.
- Triage `needs-info` jusqu’à fin de grill.

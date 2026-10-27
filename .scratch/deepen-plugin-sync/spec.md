# Deepen Plugin sync — un module Dev sync

**Status:** open
**Triage:** needs-info
**Labels:** `enhancement`

## Blockers

**Recommandé avant :**

1. [`deepen-publish`](../deepen-publish/spec.md) — le chemin d’envoi fichier déclenche Publish sur le fichier principal ; Publish profond réduit la surface pendant le regroupement sync.

**Non requis avant :** legacy-config (Dev gardera un ensure/wizard côté appelant), new-config, build-orchestration, miroir.

**Indépendance relative :** peut démarrer après Publish sans attendre Build.

## Problem Statement

Le sync Dev des plugins enchaîne clean → copy → watch, mais copy et watch reconstruisent à la main le même câblage vers l’envoi serveur. Seul le pipeline d’envoi est relativement profond ; ignore, unlink, changeType, chokidar et la politique d’erreur sont éparpillés. Un bug d’ignore ou d’unlink se corrige à plusieurs endroits ; pas de face unique « synchroniser les plugins vers le serveur ».

## Solution

Un module Plugin sync derrière une face publique du genre « synchroniser (root, mode…) » : nettoyer, semer, surveiller. Les utilitaires stream restent des adaptateurs internes. copy/watch cessent d’être des orchestrateurs jumeaux superficiels.

## User Stories

1. As a développeur, I want que `dev` / sync plugins continue d’uploader vers `server.root`, so that mon flux local ne change pas.
2. As a développeur, I want le message READY au même moment qu’aujourd’hui, so that je sache quand le seed est fini.
3. As a mainteneur, I want une seule politique d’ignore pour seed et watch, so that vendor / deps ne divergent pas.
4. As a mainteneur, I want unlink et changeType au même endroit conceptuel, so that suppressions et renommages restent cohérents.
5. As an agent d’implémentation, I want pouvoir tester le seed sans monter chokidar, so that les tests de sync sont stables.
6. As a mainteneur, I want que l’envoi fichier (doc/code/publish) reste le cœur du pipeline, so that on ne casse pas processDoc / processCode.
7. As a mainteneur, I want Publish via le module approfondi quand le main file change, so that HTTP n’est pas re-dupliqué.
8. As a grill session, I want trancher si le sync snippets est in/out, so that le chantier ne glisse pas vers le miroir.
9. As a mainteneur, I want une politique d’erreur de pipeline unique, so that pipelineFollowError vs stream.pipeline ne cohabitent plus sans règle.
10. As a développeur, I want le watch bidirectionnel languages (serveur→projet) préservé ou explicitement retranché au grill, so that on ne le perde pas par accident.
11. As a mainteneur, I want que ce chantier n’exige pas le nouveau moteur de config, so that Dev continue sur legacy ensure/wizard.
12. As a lecteur, I want une jointure haute « sync », so that AI ne doive pas relire cinq fichiers pour un comportement.
13. As a mainteneur, I want conserver chokidar (pas retour gulp-watch), so that les gains déjà obtenus restent.
14. As a développeur, I want le compteur de fichiers watchés (si présent) préservé ou décidé au grill, so that la UX récente ne disparaisse pas.
15. As a mainteneur du miroir, I want éviter d’unifier plugin sync et snippet sync ici, so that on respecte « deux adaptateurs = jointure réelle » seulement après Publish et décisions explicites.

## Implementation Decisions

_Provisoires — à figer au `/modeling-batch-grill`._

- **Module** : Plugin sync (clean → seed → watch) derrière une face unique.
- **Jointure de test proposée** : comportement sync (seed produit les fichiers serveur attendus ; ignore ; delete) — une jointure ; watch éventuellement seam secondaire ou test d’intégration limité.
- **Internes** : send pipeline, ignoreFilter, unlink, changeType comme détails / adaptateurs, pas comme face publique du chantier.
- **Publish** : appel au module Publish si livré.
- **Snippets sync** : hors scope par défaut sauf décision contraire au grill.

## Testing Decisions

_Provisoires — à figer au grill._

- **Bon test** : effets FS / politique ignore / no-op publish, pas le détail des Transform.
- **Prior art** : peu de tests sync aujourd’hui ; s’aligner sur le style `tests/*.mjs` et fixtures FS si on en introduit.

## Out of Scope

- Native-iser `dev` hors gulp-cli (chantier CLI séparé).
- Fusion plugin↔snippet sync.
- Nouveau moteur de config.
- Remplacer chokidar.

## Further Notes

- Candidat « À explorer » ; churn historique fort sur watch/ignore/unlink.
- Prochaine étape : `/modeling-batch-grill` puis tickets.
- Triage `needs-info` jusqu’à fin de grill.

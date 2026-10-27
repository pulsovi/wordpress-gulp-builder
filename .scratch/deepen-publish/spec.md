# Deepen Publish — un module « publier une version »

**Status:** open
**Triage:** needs-info
**Labels:** `enhancement`

## Blockers

Aucun. Premier chantier du lot architecture : aucune autre spec de ce lot n’est requise avant.

Débloque / réduit la surface de : [`deepen-plugin-sync`](../deepen-plugin-sync/spec.md), [`deepen-build-orchestration`](../deepen-build-orchestration/spec.md), [`reduce-plugin-snippet-mirror`](../reduce-plugin-snippet-mirror/spec.md).

## Problem Statement

Plugin et Snippet publient chacun une version vers le même endpoint HTTP (config `publish`, auth, anti-doublon en mémoire, POST). Les deux chemins sont quasi identiques ; un correctif ou un test doit être rejoué deux fois. L’appelant doit connaître trop de détails (config, règles « version `~` », dedup) alors que le besoin métier est : « publier ce nom à cette version ».

## Solution

Un module profond « publier une version » derrière une petite face publique du type `{ name, version }` (plus la config publish déjà lue passivement). Les côtés Plugin et Snippet ne gardent que de fins adaptateurs (extraire titre/version, éventuellement le Transform stream côté Plugin). Un seul endroit pour HTTP, auth, anti-doublon et règles métier communes.

## User Stories

1. As a mainteneur, I want un seul endroit pour le POST de publication, so that un correctif HTTP ne se fait qu’une fois.
2. As a mainteneur, I want un seul anti-doublon nom→version, so that Plugin et Snippet ne divergent pas sur le « déjà publié ».
3. As a mainteneur, I want que l’absence de config publish reste un no-op, so that le build sans `.wpbuilderrc.json` continue de fonctionner.
4. As a mainteneur, I want que publish activé avec config valide continue d’envoyer name+version, so that les projets déjà configurés ne régressent pas.
5. As a mainteneur, I want que les erreurs réseau restent non bloquantes (log + continuation) comme aujourd’hui, so that le sync/build ne plante pas sur un publish raté.
6. As a développeur Plugin, I want que le publish au build zip reste déclenché au même moment, so that le flux de livraison ne change pas.
7. As a développeur Plugin, I want que le stream de sync (changement du fichier principal) continue de publier, so that le flux Dev ne change pas.
8. As a développeur Snippet, I want que build et hot-update continuent de publier, so that le flux Snippet ne change pas.
9. As a mainteneur, I want que la règle « versions postfixées `~` non publiables » (Plugin) reste explicite et testable, so that on ne publie pas une version de branche par accident.
10. As a mainteneur, I want que Snippet ne gagne pas cette règle `~` par accident sans décision, so that le grill tranche le partage vs la différence.
11. As an agent d’implémentation, I want une face publique minimale à tester, so that les tests ne recréent pas axios+config deux fois.
12. As a mainteneur, I want que ce chantier ne couple pas le nouveau moteur de config au legacy, so that la migration reste explicite dans les appelants.
13. As a mainteneur, I want que les adaptateurs Plugin/Snippet restent minces, so that le module profond absorbe la complexité HTTP.
14. As a lecteur du code, I want un nom de module aligné sur le vocabulaire Publish du domaine, so that on ne parle plus de deux « publishVersion » jumeaux.
15. As a mainteneur, I want documenter dans le grill si le cache anti-doublon est process-global partagé ou isolé par type d’artefact, so that le comportement cross Plugin/Snippet est décidé.
16. As a développeur, I want que title ou version manquants restent un no-op avec log, so that un fichier incomplet n’envoie pas de POST partiel.
17. As a mainteneur du lot architecture, I want cette spec livrable sans attendre sync/build/miroir, so that le levier arrive tôt.
18. As a mainteneur, I want que les tests existants de publish optionnel / config lazy restent verts, so that native-build ne régresse pas.

## Implementation Decisions

_Provisoires — à figer au `/modeling-batch-grill`._

- **Module cible** : un module Publish unique (comportement HTTP + config publish + dedup + règles partagées).
- **Face publique proposée** : quelque chose du genre `publishVersion({ name, version })` (+ lecture passive de la config publish) ; pas d’exposition axios aux appelants.
- **Adaptateurs** : Plugin et Snippet dérivent `name`/`version` ; Plugin conserve un adaptateur stream qui appelle le module profond.
- **Jointure de test proposée** : comportement externe de `publishVersion` (no-op sans config ; POST avec config ; dedup ; erreurs avalées) — une jointure, la plus haute possible.
- **Nouveau moteur de config** : hors chantier ; continuer `tryGetConfig` / lecture passive legacy tant que les appelants ne sont pas migrés.
- **Pas de fusion** des arbres `plugin/` et `snippet/` dans ce chantier (voir miroir, plus tard).

## Testing Decisions

_Provisoires — à figer au grill._

- **Bon test** : comportement observable à la face Publish (entrée name/version + présence/absence de config publish), pas la structure interne des fichiers Plugin/Snippet.
- **Module sous contrat** : le module Publish approfondi ; les adaptateurs seulement pour non-régression d’intégration légère si besoin.
- **Prior art** : `tests/` autour du build natif, config lazy, publish optionnel (fixtures axios / prompt) — réutiliser le style de mock HTTP plutôt qu’inventer un second harnais.

## Out of Scope

- Migrer Publish vers le nouveau moteur de config.
- Unifier build/sync Plugin↔Snippet au-delà de Publish.
- Changer l’URL ou le contrat REST izi-cerfa.
- Rendre le publish bloquant en cas d’erreur réseau.
- Refonte du Transform Vinyl au-delà de l’appel au nouveau module.

## Further Notes

- Issu de la revue d’architecture (candidat « Fort », recommandation principale).
- Prochaine étape : `/modeling-batch-grill` sur cette spec avant découpe en tickets (`/to-tickets`).
- Triage volontairement `needs-info` jusqu’à la fin du grill.

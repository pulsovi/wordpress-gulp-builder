# Séparer lecture legacy et assistant interactif

**Status:** open
**Triage:** needs-info
**Labels:** `enhancement`

## Blockers

Aucun. Indépendant de Publish ; peut avancer en parallèle de [`deepen-publish`](../deepen-publish/spec.md).

Recommandé **avant** [`deepen-build-orchestration`](../deepen-build-orchestration/spec.md) pour une surface plus claire (load passif vs ensure vs wizard) lors de l’orchestration.

Ne bloque pas [`new-config-registry-reporter`](../new-config-registry-reporter/spec.md) (pas de couplage runtime entre les deux moteurs).

## Problem Statement

La config legacy expose surtout `getConfig()`, qui lit **et** peut lancer l’assistant interactif (création / prompts) si rien n’est chargé. Le build a déjà contourné via `tryGetConfig` pour rester non interactif. Les appelants Dev et autres paient encore une face publique confuse : « j’ai besoin de `server.root` » implique potentiellement questionnaire, validation FS et écriture fichier. Difficile à tester et à migrer explicitement vers le nouveau moteur.

## Solution

Séparer clairement trois intentions derrière la config legacy : **lecture passive**, **lecture obligatoire** (échec net si absent), **assistant** (adaptateur CLI / Dev). Les appelants choisissent explicitement. Aucun branchement runtime vers le nouveau moteur — la migration reste dans le code appelant, plus tard.

## User Stories

1. As a mainteneur, I want une lecture passive qui ne prompt jamais, so that build et publish optionnel restent non interactifs.
2. As a développeur Dev, I want un chemin explicite « assurer la config » (assistant si besoin), so that `dev` continue de pouvoir créer `.wpbuilderrc.json`.
3. As a mainteneur, I want qu’un appelant qui exige la config échoue clairement si elle est absente, so that on ne confonde plus absence et wizard.
4. As an agent d’implémentation, I want tester la lecture sans mocker prompt-sync, so that les tests de load restent simples.
5. As a mainteneur, I want conserver le lazy-load déjà livré (pas d’effet de bord à l’import), so that native-build ne régresse pas.
6. As a mainteneur, I want que `getConfigKey` / profil user restent cohérents avec la nouvelle séparation, so that les prompts auteur ne cassent pas.
7. As a lecteur du code, I want des noms de faces qui disent l’intention (load / ensure / wizard), so that un agent ne réintroduise pas le mélange.
8. As a mainteneur, I want que ce chantier ne couple pas au nouveau moteur, so that la règle agent et `docs/config-engine.md` restent respectés.
9. As a développeur qui a déjà un `.wpbuilderrc.json`, I want un comportement inchangé au quotidien, so that la séparation est transparente.
10. As a mainteneur du lot, I want documenter quelles tâches legacy appellent encore le wizard, so that la migration future des appelants est cartographiée.
11. As a développeur CI, I want qu’aucun chemin « lecture seule » ne bloque sur un prompt, so that les jobs restent non interactifs.
12. As a mainteneur, I want que les tests legacy-config existants restent le prior art, so that on étend plutôt qu’on réécrit.
13. As a mainteneur, I want que l’écriture du fichier projet reste le seul store d’écriture, so that le contrat projet/user ne change pas silencieusement.
14. As a grill session, I want trancher si `getConfig()` disparaît, devient alias déprécié, ou reste comme « ensure », so that l’API legacy est stabilisée avant tickets.
15. As a mainteneur de build orchestration, I want pouvoir dépendre d’une face load claire, so that le module Build n’importe pas le wizard par accident.

## Implementation Decisions

_Provisoires — à figer au `/modeling-batch-grill`._

- **Périmètre** : module de config legacy uniquement ; pas de pont vers `src/core/config`.
- **Faces proposées** : load passif (équivalent enrichi de `tryGetConfig`), ensure/fail, wizard/assistant ; devenir de `getConfig` à trancher au grill.
- **Jointure de test proposée** : comportement des faces load / ensure / wizard (prompt ou non, écriture ou non) — une jointure haute sur le module config legacy.
- **Store** : `.wpbuilderrc.json` projet + lecture user inchangés dans leur rôle documenté.
- **Appelants** : mise à jour minimale pour pointer la bonne face ; pas de migration massive vers le nouveau moteur.

## Testing Decisions

_Provisoires — à figer au grill._

- **Bon test** : « cet appel prompt-il / écrit-il / renvoie-t-il null ? » — pas la structure interne du JSON.
- **Prior art** : `tests/legacy-config.test.mjs` et fixtures prompt-sync / axios du chantier native-build.

## Out of Scope

- Brancher legacy ↔ nouveau moteur (fallback, façade unique, etc.).
- Migrer tous les appelants builder vers le nouveau moteur.
- Changer le schéma des clés legacy ou le format du fichier.
- Refonte de `wpbuilder config` (nouveau moteur).

## Further Notes

- Suite logique de `native-build` / lazy legacy (déjà livré) : clarifier les intentions d’appel.
- Prochaine étape : `/modeling-batch-grill` puis découpe tickets.
- Triage `needs-info` jusqu’à fin de grill.

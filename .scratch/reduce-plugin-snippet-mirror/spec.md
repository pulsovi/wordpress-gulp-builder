# Réduire le miroir Plugin ↔ Snippet (extractions ciblées)

**Status:** open
**Triage:** needs-info
**Labels:** `enhancement`

## Blockers

**Hard — livrer avant :**

1. [`deepen-publish`](../deepen-publish/spec.md) — première extraction réelle « deux adaptateurs » ; sans elle ce chantier n’a pas de jointure justifiée.

**Recommandés avant (réduit le risque de mega-merge) :**

2. [`deepen-build-orchestration`](../deepen-build-orchestration/spec.md) — clarifie ce qui est orchestration vs spécifique artefact.
3. [`deepen-plugin-sync`](../deepen-plugin-sync/spec.md) — clarifie ce qui est sync Plugin vs potentiellement partageable.

**Non blockers :** legacy-config load/wizard, new-config registry/reporter (sauf si une extraction touche la config, ce qui n’est pas l’objectif).

## Problem Statement

Les dossiers Plugin et Snippet exposent ~11 homonymes (build, sync, publish, getTitle, getVersion…). Beaucoup de modules sont superficiels : la duplication coûte cher, mais fusionner les arbres trop tôt inventerait une jointure hypothétique (un seul vrai adaptateur par côté pour beaucoup de comportements). Sans discipline, on crée un mega-module illisible.

## Solution

Ne **pas** fusionner les arbres. N’extraire que là où **deux adaptateurs réels** existent déjà (Publish en tête ; ensuite seulement les helpers clairement jumeaux validés au grill). Chaque extraction devient un petit module profond avec adaptateurs Plugin/Snippet minces. Règle directrice : un adaptateur = jointure hypothétique ; deux = jointure réelle.

## User Stories

1. As a mainteneur, I want que Publish soit déjà un module partagé avant toute autre extraction, so that le premier levier est en place.
2. As a mainteneur, I want interdire un mega-module « Artefact » fourre-tout sans liste d’extractions, so that on ne dilue pas la localité.
3. As a grill session, I want une liste explicite des prochains candidats d’extraction (ex. getTitle/getVersion patterns), so that le chantier est borné.
4. As a mainteneur, I want que build/sync restent séparés Plugin/Snippet sauf preuve de twin réel, so that on ne force pas l’isomorphisme.
5. As a développeur, I want que les flux Plugin et Snippet restent utilisables à l’identique après extractions, so that le produit ne change pas.
6. As a lecteur, I want des noms de modules tirés du domaine (Publish, éventuellement « artefact versionné » si le terme est grillé dans CONTEXT), so that le glossaire avance avec le code.
7. As a mainteneur, I want documenter dans un ADR seulement si le refus de fusionner les trees est hard-to-reverse / surprenant / trade-off, so that on ne pollue pas docs/adr.
8. As an agent, I want des critères « twin réel » (même contrat observable, pas seulement même nom de fichier), so that on n’extrait pas sur homonymie seule.
9. As a mainteneur, I want que chaque extraction ait sa propre jointure de test, so that on ne teste pas un god-module.
10. As a mainteneur du lot, I want pouvoir livrer ce chantier en plusieurs tickets après grill, so that chaque extraction est un incrément.
11. As a mainteneur, I want éviter de toucher phpPreprocessor / spécificités Snippet sous prétexte de miroir, so that les asymétries réelles restent.
12. As a futur agent d’architecture, I want que le refus de fusion totale soit capturé (CONTEXT / ADR / PHILOSOPHY selon silo), so that la revue suivante ne re-suggère pas le mega-merge.

## Implementation Decisions

_Provisoires — à figer au `/modeling-batch-grill`._

- **Stratégie** : extractions ciblées post-Publish ; pas de merge `builder/plugin` ↔ `builder/snippet`.
- **Critère d’extraction** : deux adaptateurs + contrat observable partagé (pas l’homonymie seule).
- **Jointure(s) de test** : une par module extrait ; pas une jointure unique « miroir ».
- **Vocabulaire** : n’introduire « artefact versionné » dans CONTEXT que si le grill le cristallise.
- **Dépendances** : s’appuyer sur Publish livré ; s’inspirer des seams Build/Sync pour savoir quoi *ne pas* fusionner.

## Testing Decisions

_Provisoires — à figer au grill._

- **Bon test** : contrat du module extrait via ses deux adaptateurs ; pas « les dossiers ont la même forme ».
- **Prior art** : tests Publish une fois livrés ; tests build natif pour non-régression produit.

## Out of Scope

- Fusion directory-level plugin/snippet.
- Native-iser Dev ou autres commandes.
- Unifier les preprocessors / formats de sortie (zip vs code-snippets.json).
- Migration config nouveau moteur.

## Further Notes

- Candidat « Spéculatif » : discipline plus que gros rewrite.
- Prochaine étape : `/modeling-batch-grill` **après** Publish (et idéalement Build/Sync).
- Triage `needs-info` jusqu’à fin de grill.

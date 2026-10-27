# Renforcer le nouveau moteur — registre + canal de messages

**Status:** open
**Triage:** needs-info
**Labels:** `enhancement`

## Blockers

Aucun. Indépendant de Publish et de la séparation legacy load/wizard. Peut avancer en parallèle.

**Ne bloque pas** les autres specs du lot tant qu’aucune migration d’appelants builder n’est dans ce chantier. Le levier reste faible tant que peu d’appelants utilisent le nouveau moteur.

À livrer **avant** une future migration d’appelants vers le nouveau moteur (hors lot actuel), pour une face publique testable et sans `console.*` dans le cœur.

## Problem Statement

Le nouveau moteur a déjà de la profondeur sur la politique de clés (`getValue`, schéma required XOR default). En revanche le registre de clés est global au process (mal cloisonné par instance), les messages d’erreur/avertissement partent en `console.*` depuis le cœur, et certains appelants CLI contournent la face publique documentée. Peu de tests dédiés : difficile d’étendre le moteur sans régression silencieuse.

## Solution

Lier le registre à l’instance de runtime ; injecter un canal de messages (adaptateur CLI pour stdout/stderr) ; faire passer les appelants par la face publique du module. Garder la politique `getValue` / schéma comme cœur profond. Toujours aucun fallback vers le legacy.

## User Stories

1. As a mainteneur, I want que deux runtimes de test n’interfèrent pas via un registre global, so that les tests restent isolés.
2. As a mainteneur, I want que le cœur n’écrive pas directement sur console, so that les messages sont testables et remplaçables.
3. As a développeur CLI, I want un adaptateur qui affiche erreurs/warnings, so that l’UX `wpbuilder config` reste claire.
4. As a lecteur de `docs/config-engine.md`, I want que le code respecte la face publique documentée, so that les exemples ne mentent pas.
5. As an agent d’implémentation, I want des tests sur getValue (required, default, unknown key) sans capturer stdout, so that le harnais reste simple.
6. As a mainteneur, I want conserver required XOR defaultValue, so that les invariants schéma ne régressent pas.
7. As a mainteneur, I want le merge projet→user et l’écriture projet-only inchangés, so that le contrat fichiers reste stable.
8. As a mainteneur, I want aucun couplage runtime vers la config legacy, so that la règle agent tient.
9. As a développeur, I want que `wpbuilder config` continue de fonctionner, so that la CLI ne régresse pas.
10. As a grill session, I want trancher si le reporter est obligatoire ou a un no-op par défaut, so that les appelants non-CLI restent simples.
11. As a mainteneur, I want clarifier create vs getInstance, so that l’instanciation reste explicite (préférences agent : singleton via méthode dédiée).
12. As a mainteneur du lot, I want accepter que le levier soit faible tant que les builders n’ont pas migré, so that on ne surestime pas le ROI immédiat.
13. As a futur migrateur d’appelants, I want un moteur déjà testable avant migration, so that chaque appelant migré s’appuie sur un contrat stable.
14. As a mainteneur, I want que les clés déjà enregistrées près des consommateurs restent le modèle, so that on ne centralise pas un catalogue géant sans décision.

## Implementation Decisions

_Provisoires — à figer au `/modeling-batch-grill`._

- **Module** : runtime / registry / provider / schéma du nouveau moteur ; CLI comme adaptateur de messages.
- **Jointure de test proposée** : face publique du moteur (register + getValue / setValue + messages via reporter injectable) — une jointure.
- **Registre** : lié à l’instance (plus de Map process-globale partagée entre instances).
- **Reporter** : seam injectée ; pas de `console.*` dans la politique pure.
- **Legacy** : hors scope ; pas de pont.

## Testing Decisions

_Provisoires — à figer au grill._

- **Bon test** : politique de clés et isolation d’instance, pas le détail Commander.
- **Prior art** : peu/pas de tests dédiés nouveau moteur aujourd’hui ; s’aligner sur le style des tests `tests/*.mjs` du dépôt.

## Out of Scope

- Migrer Plugin/Snippet/Dev vers le nouveau moteur.
- Unifier le fichier `.wpbuilderrc.json` avec un adaptateur de persistence partagé legacy/new (sujet distinct, risque ADR).
- Changer le format JSON on-disk.
- Refonte UX complète de `wpbuilder config`.

## Further Notes

- Candidat « Spéculatif » de la revue : ROI immédiat limité ; valeur surtout avant migration.
- Prochaine étape : `/modeling-batch-grill` puis tickets.
- Triage `needs-info` jusqu’à fin de grill.

# Moteur de Configuration (nouveau système)

Ce document explique comment utiliser le nouveau moteur de config exposé par `src/core/config/index.ts`.

## Objectif

- Déclarer des clés de config typées avec description, validation, et politique de fallback (`required`, `defaultValue`, ou `null` pour clés enregistrées sans défaut).
- Lire/écrire les valeurs via une API unique.
- Laisser la migration legacy au code appelant (pas de couplage automatique runtime <-> legacy).

## Point d'entrée public

Utiliser uniquement les fonctions exportées par `src/core/config/index.ts`:

- `registerConfigKey<T>(definition)`
- `hasConfigKey(key)`
- `getConfigKeyValue<T>(key)`
- `getConfig()` (accès au runtime singleton)

## Déclarer une clé

Chaque clé doit être enregistrée avant lecture/écriture.

```ts
import { registerConfigKey } from '../core/config/index.js';

registerConfigKey<string>({
  key: 'server.root',
  description: 'Chemin racine de l installation WordPress',
  required: true,
  validate: (value: unknown): value is string =>
    typeof value === 'string' && value.length > 0,
});
```

### Règles de définition

- `required` et `defaultValue` sont mutuellement exclusifs.
- `validate` est optionnel mais recommandé.
- Si `defaultValue` est fourni et `validate` existe, la valeur par défaut est validée à l'enregistrement.
- Une clé ne peut être enregistrée qu'une seule fois (doublon => erreur).

## Lire une valeur

```ts
import { getConfigKeyValue } from '../core/config/index.js';

const root = getConfigKeyValue<string>('server.root');
```

Comportement:

- Clé non enregistrée: erreur `UnknownConfigKeyError`.
- Clé enregistrée + valeur trouvée: retourne la valeur (après validation).
- Clé enregistrée + absente + `required`: message explicite + erreur `RequiredConfigMissingError`.
- Clé enregistrée + absente + `defaultValue`: message explicite + retour de la valeur par défaut.
- Clé enregistrée + absente + sans défaut: message explicite + retour de la valeur `null`.

## Écrire une valeur

Via runtime:

```ts
import { getConfig } from '../core/config/index.js';

getConfig().setValue('server.root', '/mnt/c/dev/wordpress');
```

La valeur est validée avant écriture. En cas d'échec: erreur `InvalidConfigValueError`.

## Localisation des fichiers de config

Résolution en lecture:

1. `.wpbuilderrc.json` du projet courant
2. `.wpbuilderrc.json` utilisateur (HOME/USERPROFILE)

Écriture:

- toujours dans `.wpbuilderrc.json` du projet courant

## Exemple complet

```ts
import {
  registerConfigKey,
  getConfigKeyValue,
  getConfig,
} from '../core/config/index.js';

registerConfigKey<number>({
  key: 'build.parallelism',
  description: 'Nombre de workers de build',
  defaultValue: 4,
  validate: (value: unknown): value is number =>
    typeof value === 'number' && value >= 1,
});

const workers = getConfigKeyValue<number>('build.parallelism');
getConfig().setValue('build.parallelism', 8);
```

## Convention migration (devs et agents)

- Ne pas ajouter de fallback automatique vers le module legacy dans le runtime du nouveau moteur.
- Le basculement legacy -> nouveau moteur doit être explicite dans le code appelant.
- Déclarer les clés au plus proche des composants qui les consomment.

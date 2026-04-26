import { ConfigKeyDefinition, validateConfigKeyDefinition } from './schema.js';

const registry = new Map<string, ConfigKeyDefinition<unknown>>();

export function registerConfigKey<T>(definition: ConfigKeyDefinition<T>): void {
  const normalizedDefinition = validateConfigKeyDefinition(definition);
  const existing = registry.get(normalizedDefinition.key);

  if (existing) {
    throw new Error(`Configuration key "${normalizedDefinition.key}" is already registered.`);
  }

  registry.set(normalizedDefinition.key, normalizedDefinition as ConfigKeyDefinition<unknown>);
}

export function hasRegisteredConfigKey(key: string): boolean {
  return registry.has(key);
}

export function getRegisteredConfigKey<T>(key: string): ConfigKeyDefinition<T> | null {
  const definition = registry.get(key);
  if (!definition) return null;
  return definition as ConfigKeyDefinition<T>;
}

export function listRegisteredConfigKeys(): ReadonlyArray<ConfigKeyDefinition<unknown>> {
  return Array.from(registry.values());
}

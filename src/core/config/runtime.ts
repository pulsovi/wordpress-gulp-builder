import {
  getRegisteredConfigKey,
  hasRegisteredConfigKey,
  registerConfigKey,
} from './registry.js';
import { ConfigProvider } from './provider.js';
import { ConfigKeyDefinition, validateConfigValue } from './schema.js';

export class RequiredConfigMissingError extends Error {
  public constructor(
    public readonly key: string,
    public readonly description: string,
  ) {
    super(`Required configuration key "${key}" is missing.`);
  }
}

export class InvalidConfigValueError extends Error {
  public constructor(
    public readonly key: string,
    public readonly reason?: string,
  ) {
    super(
      reason
        ? `Invalid value for configuration key "${key}": ${reason}`
        : `Invalid value for configuration key "${key}".`,
    );
  }
}

export class UnknownConfigKeyError extends Error {
  public constructor(public readonly key: string) {
    super(`Configuration key "${key}" is not registered.`);
  }
}

export class ConfigRuntime {
  private static instance: ConfigRuntime | null = null;

  private constructor(private readonly provider: ConfigProvider) {}

  public static create(provider: ConfigProvider = ConfigProvider.create()): ConfigRuntime {
    return new ConfigRuntime(provider);
  }

  public static getInstance(): ConfigRuntime {
    if (ConfigRuntime.instance) return ConfigRuntime.instance;
    ConfigRuntime.instance = ConfigRuntime.create();
    return ConfigRuntime.instance;
  }

  private validateOrThrow(key: string, value: unknown): void {
    const definition = getRegisteredConfigKey<unknown>(key);
    if (!definition) return;

    const validation = validateConfigValue(definition, value);
    if (validation.valid) return;
    throw new InvalidConfigValueError(key, validation.reason);
  }

  private fromPolicy<T>(key: string, definition: ConfigKeyDefinition<T>): T | null {
    if (definition.required) {
      console.error(`Missing required config key "${key}".`);
      if (definition.description) console.error(`Description: ${definition.description}`);
      console.error(`Set it with: wpbuilder config set ${key} <value>`);
      throw new RequiredConfigMissingError(key, definition.description);
    }

    if ('defaultValue' in definition) {
      console.warn(`Config key "${key}" is missing.`);
      if (definition.description) console.warn(`Description: ${definition.description}`);
      console.warn(`Using default value: ${this.stringifyForDisplay(definition.defaultValue)}`);
      return definition.defaultValue;
    }

    console.warn(`Config key "${key}" is missing.`);
    if (definition.description) console.warn(`Description: ${definition.description}`);
    console.warn('No default value is defined, using null.');
    return null;
  }

  private stringifyForDisplay(value: unknown): string {
    if (typeof value === 'string') return `"${value}"`;
    const serialized = JSON.stringify(value);
    if (typeof serialized === 'undefined') return String(value);
    return serialized;
  }

  public registerKey<T>(definition: ConfigKeyDefinition<T>): void {
    registerConfigKey(definition);
  }

  public hasKey(key: string): boolean {
    return hasRegisteredConfigKey(key);
  }

  public getProjectConfigPath(): string {
    return this.provider.getProjectConfigPath();
  }

  public setValue(key: string, rawValue: unknown): void {
    this.validateOrThrow(key, rawValue);
    this.provider.set(key, rawValue);
  }

  public getValue<T>(key: string): T | null {
    const definition = getRegisteredConfigKey<T>(key);
    if (!definition) throw new UnknownConfigKeyError(key);

    const providerValue = this.provider.get(key);
    if (providerValue !== null) {
      this.validateOrThrow(key, providerValue);
      return providerValue as T;
    }

    return this.fromPolicy(key, definition);
  }
}

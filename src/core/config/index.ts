import { ConfigRuntime } from "./runtime";
import { ConfigKeyDefinition } from "./schema";

export function getConfigKeyValue<T>(key: string): T | null {
    return getConfig().getValue<T>(key);
}

export function registerConfigKey<T>(definition: ConfigKeyDefinition<T>): void {
    getConfig().registerKey(definition);
}

export function hasConfigKey(key: string): boolean {
    return getConfig().hasKey(key);
}

export function getConfig(): ConfigRuntime {
    return ConfigRuntime.getInstance();
}

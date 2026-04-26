export interface ConfigKeyDefinition<T> {
  key: string;
  description: string;
  /**
   * A function that validates the value of the config key.
   * If the function returns true, the value is valid.
   * If the function returns false, the value is invalid.
   * The function can throw an error to indicate a validation error.
   */
  validate?: (value: unknown) => value is T;
  required?: boolean;
  defaultValue?: T;
}

export type ConfigValidationResult<T> =
  | {
    valid: true;
    value: T;
  }
  | {
    valid: false;
    reason: string;
  }

export function validateConfigKeyDefinition<T>(definition: ConfigKeyDefinition<T>): ConfigKeyDefinition<T> {
  if (definition.required === true && 'defaultValue' in definition) {
    throw new Error(
      `Invalid config definition for "${definition.key}": "required" and "defaultValue" are mutually exclusive.`,
    );
  }

  if ('validate' in definition && typeof definition.validate !== 'function') {
    throw new Error(`Invalid validate function for "${definition.key}": ${typeof definition.validate}`);
  }

  if ('validate' in definition && 'defaultValue' in definition) {
    const validation = validateConfigValue(definition, definition.defaultValue);
    if (!validation.valid) {
      throw new Error(`Invalid default value for "${definition.key}": ${validation.reason}`);
    }

    return definition;
  }

  return definition;
}

export function validateConfigValue<T>(
  definition: ConfigKeyDefinition<T>,
  value: unknown,
): ConfigValidationResult<T> {
  if (!('validate' in definition)) {
    return {
      valid: true,
      value: value as T,
    };
  }

  try {
    const result = definition.validate?.(value);
    if (result === true) {
      return {
        valid: true,
        value: value as T,
      };
    }

    return {
      valid: false,
      reason: 'Invalid value',
    };
  } catch (error) {
    return {
      valid: false,
      reason: `Invalid value: ${error.message}`,
    };
  }
}

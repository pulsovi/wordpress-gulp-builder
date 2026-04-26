import fs from 'fs';
import os from 'os';
import path from 'path';

type JsonObject = Record<string, unknown>;

export class ConfigProvider {
  private constructor(
    private readonly projectConfigPath: string,
    private readonly userConfigPath: string,
  ) {}

  public static create(cwd = process.cwd()): ConfigProvider {
    const projectConfigPath = path.resolve(cwd, '.wpbuilderrc.json');
    const userConfigPath = path.resolve(
      process.env.USERPROFILE || process.env.HOME || os.homedir(),
      '.wpbuilderrc.json',
    );

    return new ConfigProvider(projectConfigPath, userConfigPath);
  }

  private static isRecord(value: unknown): value is JsonObject {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  private static splitPath(key: string | string[]): string[] {
    if (Array.isArray(key)) return key;
    return key.split('.');
  }

  private static getNested(root: unknown, key: string | string[]): unknown | null {
    const parts = ConfigProvider.splitPath(key);
    let parent: unknown = root;

    for (const part of parts) {
      if (!ConfigProvider.isRecord(parent) || !(part in parent)) return null;
      parent = parent[part];
    }

    return parent;
  }

  private static setNested(root: JsonObject, key: string | string[], value: unknown): JsonObject {
    const parts = ConfigProvider.splitPath(key);
    const lastPart = parts.pop();
    if (!lastPart) return root;

    let parent: JsonObject = root;
    for (const part of parts) {
      const existing = parent[part];
      if (!ConfigProvider.isRecord(existing)) {
        parent[part] = {};
      }
      parent = parent[part] as JsonObject;
    }

    parent[lastPart] = value;
    return root;
  }

  private static parseJsonFile(filePath: string): JsonObject | null {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const parsed = JSON.parse(content);
      if (!ConfigProvider.isRecord(parsed)) return {};
      return parsed;
    } catch {
      return null;
    }
  }

  public get(key: string | string[]): unknown | null {
    const projectConfig = ConfigProvider.parseJsonFile(this.projectConfigPath);
    if (projectConfig) {
      const projectValue = ConfigProvider.getNested(projectConfig, key);
      if (projectValue !== null) return projectValue;
    }

    const userConfig = ConfigProvider.parseJsonFile(this.userConfigPath);
    if (!userConfig) return null;
    return ConfigProvider.getNested(userConfig, key);
  }

  public set(key: string | string[], value: unknown): void {
    const projectConfig = ConfigProvider.parseJsonFile(this.projectConfigPath) ?? {};
    const updated = ConfigProvider.setNested(projectConfig, key, value);
    fs.writeFileSync(this.projectConfigPath, JSON.stringify(updated, null, 2), 'utf8');
  }

  public getProjectConfigPath(): string {
    return this.projectConfigPath;
  }
}

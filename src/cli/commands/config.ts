import { Command } from 'commander';

import { ConfigRuntime } from '../../core/config/runtime.js';

function parseConfigValue(rawValue: string, asJson: boolean): unknown {
  if (!asJson) return rawValue;
  return JSON.parse(rawValue);
}

export function registerConfigCommand(program: Command) {
  const command = program.command('config').description('Gestion de la configuration du nouveau moteur');

  command
    .command('set')
    .description('Definit une valeur de configuration')
    .argument('<key>', 'Cle de configuration (ex: server.root)')
    .argument('<value>', 'Valeur de configuration')
    .option('--json', 'Interprete la valeur comme JSON', false)
    .action((key: string, value: string, options: { json?: boolean }) => {
      const runtime = ConfigRuntime.getInstance();
      const parsedValue = parseConfigValue(value, Boolean(options.json));

      runtime.setValue(key, parsedValue);
      console.log(`Config "${key}" mise a jour dans ${runtime.getProjectConfigPath()}`);
    });
}

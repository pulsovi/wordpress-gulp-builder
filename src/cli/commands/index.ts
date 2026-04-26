import { Command } from 'commander';

import { registerInfoCommand } from './info.js';

export function registerNativeCommands(program: Command) {
  registerInfoCommand(program);
}

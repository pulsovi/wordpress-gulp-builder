import { Command } from 'commander';

import { registerConfigCommand } from './config.js';
import { registerInfoCommand } from './info.js';

export function registerNativeCommands(program: Command) {
  registerConfigCommand(program);
  registerInfoCommand(program);
}

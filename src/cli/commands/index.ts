import { Command } from 'commander';

import { registerBuildCommand } from './build.js';
import { registerConfigCommand } from './config.js';
import { registerInfoCommand } from './info.js';

export function registerNativeCommands(program: Command) {
  registerBuildCommand(program);
  registerConfigCommand(program);
  registerInfoCommand(program);
}

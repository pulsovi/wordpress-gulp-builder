import path from 'path';
import { readFileSync } from 'fs';

import { Command } from 'commander';

export function registerInfoCommand(program: Command) {
  program
    .command('info')
    .description('Affiche des infos du projet (nouveau moteur, sans Gulp)')
    .action(() => {
      const pkgPath = path.resolve(process.cwd(), 'package.json');
      try {
        const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
        console.log('Projet:', pkg.name || '(sans nom)');
        console.log('CWD:', process.cwd());
      } catch {
        console.log('CWD:', process.cwd());
      }
    });
}

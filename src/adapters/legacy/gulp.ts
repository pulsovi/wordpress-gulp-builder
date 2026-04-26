import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function runLegacyGulpTask(
  taskName: string,
  args: string[] = process.argv.slice(3)
) {
  const cwd = path.resolve(process.cwd());
  const gulpfile = path.resolve(__dirname, '../../../dist/gulpfile.js');

  process.argv = [
    process.argv[0],
    process.argv[1],
    '--cwd',
    cwd,
    '-f',
    gulpfile,
    taskName,
    ...args,
  ];

  const { default: run } = await import('gulp-cli');
  run();
}

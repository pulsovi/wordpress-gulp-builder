import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const configModuleUrl = pathToFileURL(
  path.join(repoRoot, 'dist/builder/util/config.js'),
).href;

/**
 * @param {{ cwd: string, code: string, timeoutMs?: number, input?: string }} options
 */
function runNode ({ cwd, code, timeoutMs = 4000, input = '' }) {
  return new Promise(resolve => {
    const child = spawn(process.execPath, ['--input-type=module', '-e', code], {
      cwd,
      env: { ...process.env },
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let stdout = '';
    let stderr = '';
    let settled = false;

    const finish = result => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      finish({
        timedOut: true,
        code: null,
        stdout,
        stderr,
      });
    }, timeoutMs);

    child.stdout.on('data', chunk => { stdout += chunk; });
    child.stderr.on('data', chunk => { stderr += chunk; });
    child.on('error', error => {
      clearTimeout(timer);
      finish({ timedOut: false, code: null, stdout, stderr: String(error), error });
    });
    child.on('close', exitCode => {
      clearTimeout(timer);
      finish({ timedOut: false, code: exitCode, stdout, stderr });
    });

    if (input) child.stdin.write(input);
    child.stdin.end();
  });
}

test('Legacy Config: importer sans .wpbuilderrc.json ne lance aucun prompt et ne crée pas le fichier', async () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'wpbuilder-legacy-config-'));
  try {
    const result = await runNode({
      cwd,
      code: `
        await import(${JSON.stringify(configModuleUrl)});
        console.log('IMPORT_OK');
      `,
    });

    assert.equal(result.timedOut, false, `import a bloqué (prompt?): ${result.stderr}`);
    assert.equal(result.code, 0, `exit ${result.code}\n${result.stderr}\n${result.stdout}`);
    assert.match(result.stdout, /IMPORT_OK/);
    assert.equal(
      fs.existsSync(path.join(cwd, '.wpbuilderrc.json')),
      false,
      '.wpbuilderrc.json ne doit pas être créé à l\'import',
    );
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
});

test('Legacy Config: importer avec un .wpbuilderrc.json valide charge la config sans prompt', async () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'wpbuilder-legacy-config-'));
  try {
    fs.writeFileSync(
      path.join(cwd, '.wpbuilderrc.json'),
      JSON.stringify({ server: { root: 'C:/fake-wp' }, publish: { use: false } }, null, 2),
      'utf8',
    );

    const result = await runNode({
      cwd,
      code: `
        const { tryGetConfig } = await import(${JSON.stringify(configModuleUrl)});
        const config = tryGetConfig();
        console.log(JSON.stringify({ root: config?.server?.root, publishUse: config?.publish?.use }));
      `,
    });

    assert.equal(result.timedOut, false, `import a bloqué (prompt?): ${result.stderr}`);
    assert.equal(result.code, 0, `exit ${result.code}\n${result.stderr}\n${result.stdout}`);
    assert.equal(
      result.stdout.trim(),
      JSON.stringify({ root: 'C:/fake-wp', publishUse: false }),
    );
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
});

test('Legacy Config: un appel explicite à createConfig crée / complète encore .wpbuilderrc.json', async () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'wpbuilder-legacy-config-'));
  const wpRoot = path.join(cwd, 'wordpress');
  const registerUrl = pathToFileURL(
    path.join(repoRoot, 'tests/fixtures/register-prompt-mock.mjs'),
  ).href;
  try {
    fs.mkdirSync(wpRoot);
    fs.writeFileSync(path.join(wpRoot, 'wp-config.php'), '<?php\n', 'utf8');

    const wpRootPosix = wpRoot.replace(/\\/g, '/');
    const result = await new Promise(resolve => {
      const child = spawn(
        process.execPath,
        [
          '--import',
          registerUrl,
          '--input-type=module',
          '-e',
          `
            const { createConfig, tryGetConfig } = await import(${JSON.stringify(configModuleUrl)});
            createConfig();
            const config = tryGetConfig();
            console.log(JSON.stringify({
              root: config?.server?.root,
              publishUse: config?.publish?.use,
              author: config?.author,
            }));
          `,
        ],
        {
          cwd,
          env: {
            ...process.env,
            USERPROFILE: cwd,
            PROMPT_ANSWERS: [wpRootPosix, 'n', 'Test Author'].join('\n'),
          },
          stdio: ['ignore', 'pipe', 'pipe'],
        },
      );

      let stdout = '';
      let stderr = '';
      let settled = false;
      const finish = payload => {
        if (settled) return;
        settled = true;
        resolve(payload);
      };
      const timer = setTimeout(() => {
        child.kill('SIGKILL');
        finish({ timedOut: true, code: null, stdout, stderr });
      }, 8000);

      child.stdout.on('data', chunk => { stdout += chunk; });
      child.stderr.on('data', chunk => { stderr += chunk; });
      child.on('close', code => {
        clearTimeout(timer);
        finish({ timedOut: false, code, stdout, stderr });
      });
    });

    assert.equal(result.timedOut, false, `createConfig a bloqué: ${result.stderr}`);
    assert.equal(result.code, 0, `exit ${result.code}\n${result.stderr}\n${result.stdout}`);
    assert.equal(fs.existsSync(path.join(cwd, '.wpbuilderrc.json')), true);

    const written = JSON.parse(fs.readFileSync(path.join(cwd, '.wpbuilderrc.json'), 'utf8'));
    assert.equal(written.server.root.replace(/\\/g, '/'), wpRootPosix);
    assert.equal(written.publish.use, false);
    assert.equal(written.author, 'Test Author');
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
});

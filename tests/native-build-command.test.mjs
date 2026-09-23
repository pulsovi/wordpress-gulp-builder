import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, test } from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const wpbuilderBin = path.join(repoRoot, 'bin/wpbuilder.js');
const gulpfilePath = path.join(repoRoot, 'dist/gulpfile.js');

/**
 * @param {{ cwd?: string, args: string[], timeoutMs?: number, input?: string, env?: Record<string, string> }} options
 */
function runWpbuilder ({ cwd = repoRoot, args, timeoutMs = 20000, input = '', env = {} }) {
  return new Promise(resolve => {
    const child = spawn(process.execPath, [wpbuilderBin, ...args], {
      cwd,
      env: { ...process.env, ...env },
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
      finish({ timedOut: true, code: null, stdout, stderr });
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

/**
 * @param {{ withConfig?: boolean, extraPlugins?: string[], extraSnippets?: string[] }} [options]
 */
function createProjectFixture (options = {}) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'wpbuilder-native-build-'));
  const plugins = ['demo-plugin', ...(options.extraPlugins ?? [])];
  const snippets = ['demo-snippet', ...(options.extraSnippets ?? [])];

  for (const pluginName of plugins) {
    const dir = path.join(cwd, 'src/plugins', pluginName);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, `${pluginName}.php`),
      `<?php\n/**\n * Plugin Name: ${pluginName}\n * Version: 1.0.0\n */\n`,
      'utf8',
    );
  }

  for (const snippetName of snippets) {
    const dir = path.join(cwd, 'src/snippets', snippetName);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, `${snippetName}.php`),
      `<?php\n/**\n * Snippet Name: ${snippetName}\n * Version: 1.0.0\n * Scope: global\n */\n`,
      'utf8',
    );
  }

  if (options.withConfig) {
    fs.writeFileSync(
      path.join(cwd, '.wpbuilderrc.json'),
      JSON.stringify({
        server: { root: 'C:/fake-wp' },
        publish: { use: false },
      }, null, 2),
      'utf8',
    );
  }

  execFileSync('git', ['init', '-b', 'master'], { cwd, stdio: 'pipe' });
  execFileSync('git', ['add', '-A'], { cwd, stdio: 'pipe' });
  execFileSync(
    'git',
    ['-c', 'user.email=test@example.com', '-c', 'user.name=Test', 'commit', '-m', 'init'],
    { cwd, stdio: 'pipe' },
  );

  return cwd;
}

function assertBuiltArtifacts (cwd) {
  assert.equal(
    fs.existsSync(path.join(cwd, 'build/plugins/demo-plugin/demo-plugin_1.0.0.zip')),
    true,
    'zip plugin manquant',
  );
  assert.equal(
    fs.existsSync(
      path.join(cwd, 'build/snippets/demo-snippet/demo-snippet_1.0.0.code-snippets.json'),
    ),
    true,
    'json snippet manquant',
  );
}

describe('Native Build Command', { concurrency: 1 }, () => {
  test('wpbuilder build est enregistrée hors « legacy Gulp »', async () => {
    const result = await runWpbuilder({ args: ['build', '--help'], timeoutMs: 8000 });

    assert.equal(result.timedOut, false, `help a bloqué: ${result.stderr}`);
    assert.equal(result.code, 0, `exit ${result.code}\n${result.stderr}\n${result.stdout}`);
    assert.match(result.stdout, /Usage:\s*wpbuilder build/i);
    assert.doesNotMatch(result.stdout, /legacy Gulp/i);
  });

  test('l\'exécution n\'emprunte pas gulp-cli / gulpfile monolithe', async () => {
    const cwd = createProjectFixture();
    const backup = `${gulpfilePath}.bak-test`;
    assert.equal(fs.existsSync(gulpfilePath), true, 'dist/gulpfile.js attendu pour le test');
    fs.renameSync(gulpfilePath, backup);

    try {
      const result = await runWpbuilder({ cwd, args: ['build'] });

      assert.equal(result.timedOut, false, `build a bloqué: ${result.stderr}`);
      assert.equal(result.code, 0, `exit ${result.code}\n${result.stderr}\n${result.stdout}`);
      assertBuiltArtifacts(cwd);
    } finally {
      if (fs.existsSync(backup)) fs.renameSync(backup, gulpfilePath);
      fs.rmSync(cwd, { recursive: true, force: true });
    }
  });

  test('sans .wpbuilderrc.json, pas de prompt et artefacts produits', async () => {
    const cwd = createProjectFixture();
    try {
      const result = await runWpbuilder({ cwd, args: ['build'] });

      assert.equal(result.timedOut, false, `build a bloqué (prompt?): ${result.stderr}`);
      assert.equal(result.code, 0, `exit ${result.code}\n${result.stderr}\n${result.stdout}`);
      assert.equal(fs.existsSync(path.join(cwd, '.wpbuilderrc.json')), false);
      assertBuiltArtifacts(cwd);
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true });
    }
  });

  test('avec .wpbuilderrc.json, artefacts de build produits', async () => {
    const cwd = createProjectFixture({ withConfig: true });
    try {
      const result = await runWpbuilder({ cwd, args: ['build'] });

      assert.equal(result.timedOut, false, `build a bloqué: ${result.stderr}`);
      assert.equal(result.code, 0, `exit ${result.code}\n${result.stderr}\n${result.stdout}`);
      assert.equal(fs.existsSync(path.join(cwd, '.wpbuilderrc.json')), true);
      assertBuiltArtifacts(cwd);
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true });
    }
  });

  test('--plugin restreint le build aux plugins ciblés', async () => {
    const cwd = createProjectFixture({ extraPlugins: ['other-plugin'] });
    try {
      const result = await runWpbuilder({ cwd, args: ['build', '--plugin=demo-plugin'] });

      assert.equal(result.timedOut, false, `build a bloqué: ${result.stderr}`);
      assert.equal(result.code, 0, `exit ${result.code}\n${result.stderr}\n${result.stdout}`);
      assert.equal(
        fs.existsSync(path.join(cwd, 'build/plugins/demo-plugin/demo-plugin_1.0.0.zip')),
        true,
      );
      assert.equal(
        fs.existsSync(path.join(cwd, 'build/plugins/other-plugin/other-plugin_1.0.0.zip')),
        false,
      );
      assert.equal(
        fs.existsSync(
          path.join(cwd, 'build/snippets/demo-snippet/demo-snippet_1.0.0.code-snippets.json'),
        ),
        false,
      );
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true });
    }
  });

  test('--snippet restreint le build aux snippets ciblés', async () => {
    const cwd = createProjectFixture({ extraSnippets: ['other-snippet'] });
    try {
      const result = await runWpbuilder({ cwd, args: ['build', '--snippet=demo-snippet'] });

      assert.equal(result.timedOut, false, `build a bloqué: ${result.stderr}`);
      assert.equal(result.code, 0, `exit ${result.code}\n${result.stderr}\n${result.stdout}`);
      assert.equal(
        fs.existsSync(
          path.join(cwd, 'build/snippets/demo-snippet/demo-snippet_1.0.0.code-snippets.json'),
        ),
        true,
      );
      assert.equal(
        fs.existsSync(
          path.join(cwd, 'build/snippets/other-snippet/other-snippet_1.0.0.code-snippets.json'),
        ),
        false,
      );
      assert.equal(
        fs.existsSync(path.join(cwd, 'build/plugins/demo-plugin/demo-plugin_1.0.0.zip')),
        false,
      );
    } finally {
      fs.rmSync(cwd, { recursive: true, force: true });
    }
  });
});

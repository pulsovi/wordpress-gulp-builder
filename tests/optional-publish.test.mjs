import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import test from 'node:test';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pluginPublishUrl = pathToFileURL(
  path.join(repoRoot, 'dist/builder/plugin/publishVersion.js'),
).href;
const snippetPublishUrl = pathToFileURL(
  path.join(repoRoot, 'dist/builder/snippet/publishVersion.js'),
).href;
const registerAxiosMockUrl = pathToFileURL(
  path.join(repoRoot, 'tests/fixtures/register-axios-mock.mjs'),
).href;

/**
 * @param {{ cwd: string, code: string, env?: Record<string, string>, timeoutMs?: number }} options
 */
function runPublishChild ({ cwd, code, env = {}, timeoutMs = 5000 }) {
  return new Promise(resolve => {
    const child = spawn(
      process.execPath,
      ['--import', registerAxiosMockUrl, '--input-type=module', '-e', code],
      {
        cwd,
        env: { ...process.env, USERPROFILE: cwd, ...env },
        stdio: ['ignore', 'pipe', 'ignore'],
      },
    );

    let stdout = '';
    let settled = false;
    const finish = payload => {
      if (settled) return;
      settled = true;
      resolve(payload);
    };
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      finish({ timedOut: true, code: null, stdout, stderr: '' });
    }, timeoutMs);

    child.stdout.on('data', chunk => { stdout += chunk; });
    child.on('close', exitCode => {
      clearTimeout(timer);
      finish({ timedOut: false, code: exitCode, stdout, stderr: '' });
    });
  });
}

test('Optional Publish: sans config, pluginPublishVersion no-op', async () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'wpbuilder-publish-'));
  try {
    const result = await runPublishChild({
      cwd,
      code: `
        const { pluginPublishVersion } = await import(${JSON.stringify(pluginPublishUrl)});
        const out = await pluginPublishVersion({ title: 'Demo Plugin', version: '1.2.3' });
        console.log(JSON.stringify({ out: out ?? null, axiosCalls: Number(process.env.AXIOS_CALL_COUNT || 0) }));
      `,
    });

    assert.equal(result.timedOut, false, `publish a bloqué (prompt?): ${result.stderr}`);
    assert.equal(result.code, 0, `exit ${result.code}\n${result.stderr}\n${result.stdout}`);
    assert.equal(result.stdout.trim(), JSON.stringify({ out: null, axiosCalls: 0 }));
    assert.equal(fs.existsSync(path.join(cwd, '.wpbuilderrc.json')), false);
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
});

test('Optional Publish: sans config, snippetPublishVersion no-op', async () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'wpbuilder-publish-'));
  try {
    const result = await runPublishChild({
      cwd,
      code: `
        const { snippetPublishVersion } = await import(${JSON.stringify(snippetPublishUrl)});
        const out = await snippetPublishVersion({ title: 'Demo Snippet', version: '1.2.3' });
        console.log(JSON.stringify({ out: out ?? null, axiosCalls: Number(process.env.AXIOS_CALL_COUNT || 0) }));
      `,
    });

    assert.equal(result.timedOut, false, `publish a bloqué (prompt?): ${result.stderr}`);
    assert.equal(result.code, 0, `exit ${result.code}\n${result.stderr}\n${result.stdout}`);
    assert.equal(result.stdout.trim(), JSON.stringify({ out: null, axiosCalls: 0 }));
    assert.equal(fs.existsSync(path.join(cwd, '.wpbuilderrc.json')), false);
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
});

test('Optional Publish: avec config et publish.use, pluginPublishVersion publie', async () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'wpbuilder-publish-'));
  try {
    fs.writeFileSync(
      path.join(cwd, '.wpbuilderrc.json'),
      JSON.stringify({
        server: { root: 'C:/fake-wp' },
        publish: { use: true, url: 'https://versions.example', auth: 'secret-key' },
      }, null, 2),
      'utf8',
    );

    const result = await runPublishChild({
      cwd,
      code: `
        const { pluginPublishVersion } = await import(${JSON.stringify(pluginPublishUrl)});
        const out = await pluginPublishVersion({ title: 'Demo Plugin', version: '1.2.3' });
        const calls = Number(process.env.AXIOS_CALL_COUNT || 0);
        console.log(JSON.stringify({
          axiosCalls: calls,
          publishedName: out?.data?.echo?.name ?? null,
          publishedVersion: out?.data?.echo?.version ?? null,
        }));
      `,
    });

    assert.equal(result.timedOut, false, result.stderr);
    assert.equal(result.code, 0, `exit ${result.code}\n${result.stdout}`);
    const pluginReport = JSON.parse(result.stdout.trim().split(/\r?\n/).at(-1));
    assert.deepEqual(pluginReport, {
      axiosCalls: 1,
      publishedName: 'Demo Plugin',
      publishedVersion: '1.2.3',
    });
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
});

test('Optional Publish: avec config et publish.use, snippetPublishVersion publie', async () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'wpbuilder-publish-'));
  try {
    fs.writeFileSync(
      path.join(cwd, '.wpbuilderrc.json'),
      JSON.stringify({
        server: { root: 'C:/fake-wp' },
        publish: { use: true, url: 'https://versions.example', auth: 'secret-key' },
      }, null, 2),
      'utf8',
    );

    const result = await runPublishChild({
      cwd,
      code: `
        const { snippetPublishVersion } = await import(${JSON.stringify(snippetPublishUrl)});
        const out = await snippetPublishVersion({ title: 'Demo Snippet', version: '9.9.9' });
        const calls = Number(process.env.AXIOS_CALL_COUNT || 0);
        console.log(JSON.stringify({
          axiosCalls: calls,
          publishedName: out?.data?.echo?.name ?? null,
          publishedVersion: out?.data?.echo?.version ?? null,
        }));
      `,
    });

    assert.equal(result.timedOut, false, result.stderr);
    assert.equal(result.code, 0, `exit ${result.code}\n${result.stdout}`);
    const snippetReport = JSON.parse(result.stdout.trim().split(/\r?\n/).at(-1));
    assert.deepEqual(snippetReport, {
      axiosCalls: 1,
      publishedName: 'Demo Snippet',
      publishedVersion: '9.9.9',
    });
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
});

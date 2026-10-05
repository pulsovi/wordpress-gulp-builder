/** Counts axios invocations across the child process via AXIOS_CALLS file in cwd. */
import fs from 'node:fs';
import path from 'node:path';

function bumpCallCount () {
  const file = path.join(process.cwd(), '.axios-call-count');
  const next = Number(fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : 0) + 1;
  fs.writeFileSync(file, String(next), 'utf8');
  process.env.AXIOS_CALL_COUNT = String(next);
  return next;
}

export default async function axios (options) {
  bumpCallCount();
  return {
    data: { ok: true, echo: options?.data ?? null },
    status: 200,
    config: options,
  };
}

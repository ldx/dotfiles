import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createConnection } from 'node:net';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const dir = import.meta.dirname;

// Start from Pi's host so macOS can apply its Chrome app-data permission.
// lockf holds the lock for the server's lifetime, including during startup.
function start() {
  const child = spawn('/usr/bin/lockf', [
    '-ks', '-t', '0', 'bridge.lock', process.execPath, join(dir, 'server.mjs'),
  ], {
    cwd: dir,
    detached: true,
    stdio: 'ignore',
    env: { HOME: homedir(), TMPDIR: tmpdir(), PATH: '/usr/bin:/bin' },
  });
  child.unref();
}

async function connect() {
  const deadline = Date.now() + 5000;
  let started = false;
  for (;;) {
    const socket = createConnection(join(dir, 'bridge.sock'));
    try {
      await once(socket, 'connect');
      return socket;
    } catch (err) {
      if (err.code !== 'ENOENT' && err.code !== 'ECONNREFUSED') throw err;
      if (Date.now() >= deadline) {
        throw new Error('Chrome MCP did not start. Check directory permissions and npm ci.', { cause: err });
      }
      if (!started) {
        start();
        started = true;
      }
      await delay(50);
    }
  }
}

const socket = await connect();
socket.on('close', () => process.stdin.destroy());
process.stdin.pipe(socket).pipe(process.stdout);

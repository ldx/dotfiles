import { lstatSync, unlinkSync } from 'node:fs';
import { createServer } from 'node:net';
import { join } from 'node:path';
import 'chrome-devtools-mcp/out/Default/gen/src/utils/polyfill.js';
import { McpServer } from 'chrome-devtools-mcp';
import { BrowserManager } from 'chrome-devtools-mcp/out/Default/gen/src/BrowserManager.js';
import { ServerConfig } from 'chrome-devtools-mcp/out/Default/gen/src/config/ServerConfig.js';
import { StdioServerTransport } from 'chrome-devtools-mcp/out/Default/gen/src/third_party/index.js';

process.umask(0o077);
const dir = lstatSync(import.meta.dirname);
if (dir.uid !== process.getuid() || (dir.mode & 0o077)) {
  throw new Error('The chrome-mcp directory must be private (chmod 700).');
}

const config = ServerConfig.create({
  cliArgs: { autoConnect: true, usageStatistics: false, performanceCrux: false },
  fileArgs: {},
});
const browser = new BrowserManager(config);

// Only the service owns the Chrome connection. Client teardown still disposes
// that client's MCP state, including its file roots and page listeners.
const browserManager = {
  ensureBrowser: deadline => browser.ensureBrowser(deadline),
  abandonPendingAttempt: () => browser.abandonPendingAttempt(),
  close: async () => {},
};

const listener = createServer(async socket => {
  socket.on('error', () => socket.destroy());
  try {
    const session = await McpServer.from(config, { browserManager });
    socket.once('close', () => session.close());
    await session.connect(new StdioServerTransport(socket, socket));
  } catch {
    socket.destroy();
  }
});

// lockf (macOS) or systemd (Linux) ensures only one server removes a stale socket.
const path = join(import.meta.dirname, 'bridge.sock');
if (lstatSync(path, { throwIfNoEntry: false })?.isSocket()) unlinkSync(path);
listener.listen(path);

process.once('SIGTERM', async () => {
  listener.close();
  await browser.close();
  process.exit(0);
});

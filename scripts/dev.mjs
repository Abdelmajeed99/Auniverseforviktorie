import { spawn } from 'node:child_process';

const isWin = process.platform === 'win32';

const serverProc = spawn('node', ['server/index.mjs'], {
  stdio: 'inherit',
  shell: false,
});

const clientProc = spawn(isWin ? 'npx.cmd' : 'npx', ['vite'], {
  stdio: 'inherit',
  shell: isWin,
});

function cleanup() {
  serverProc.kill();
  clientProc.kill();
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

serverProc.on('exit', (code) => {
  if (code && code !== 0) {
    clientProc.kill();
    process.exit(code);
  }
});

clientProc.on('exit', (code) => {
  serverProc.kill();
  process.exit(code ?? 0);
});

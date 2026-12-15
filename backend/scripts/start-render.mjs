import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { setTimeout } from 'node:timers/promises';

const cwd = fileURLToPath(new URL('../', import.meta.url));
const children = [];
let stopping = false;

function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) child.kill('SIGTERM');
  // Bound shutdown time if a child does not respond.
  setTimeout(5000).then(() => process.exit(code)).catch(() => {});
}

function start(args) {
  const child = spawn(process.execPath, args, { cwd, stdio: 'inherit' });
  children.push(child);
  child.on('error', (error) => { console.error(error); stop(1); });
  child.on('exit', (code) => { if (!stopping) stop(code || 1); });
  return child;
}

process.on('SIGTERM', () => stop(0));
process.on('SIGINT', () => stop(0));

// Only NestJS is public. The JSON database listens on the loopback interface.
start(['node_modules/json-server/lib/bin.js', 'data/db.json', '--host', '127.0.0.1', '--port', '3001']);
let ready = false;
for (let attempt = 0; attempt < 60 && !stopping; attempt++) {
  try {
    const response = await fetch('http://127.0.0.1:3001/games', {
      signal: AbortSignal.timeout(1000),
    });
    if (response.ok) { ready = true; break; }
  } catch { /* Wait for the database to start. */ }
  await setTimeout(500);
}
if (!stopping) {
  if (ready) start(['dist/main.js']);
  else { console.error('JSON database did not start'); stop(1); }
}

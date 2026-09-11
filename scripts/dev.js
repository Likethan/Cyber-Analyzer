import { spawn } from 'child_process';
import http from 'http';
import net from 'net';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Check if port 5000 is listening
function isPortOpen(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(800);

    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });

    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });

    socket.on('error', () => {
      socket.destroy();
      resolve(false);
    });

    socket.connect(port, host);
  });
}

// Find suitable Python executable
function getPythonCommand() {
  const possiblePaths = [
    path.join(rootDir, 'venv', 'Scripts', 'python.exe'),
    path.join(rootDir, 'api', 'venv', 'Scripts', 'python.exe'),
    path.join(rootDir, 'venv', 'bin', 'python'),
    path.join(rootDir, 'api', 'venv', 'bin', 'python'),
    'python3',
    'python'
  ];

  for (const p of possiblePaths) {
    if (p.includes(path.sep) && fs.existsSync(p)) {
      return p;
    }
  }

  return 'python';
}

async function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function startBackendIfNeeded() {
  const port = 5000;
  const isOpen = await isPortOpen(port);

  if (isOpen) {
    console.log('\x1b[32m%s\x1b[0m', `✓ Backend is already running on http://127.0.0.1:${port}`);
    return null;
  }

  console.log('\x1b[36m%s\x1b[0m', `⚡ Starting Flask backend server on http://127.0.0.1:${port}...`);
  const pythonCmd = getPythonCommand();
  const scriptPath = path.join(rootDir, 'api', 'app.py');

  const backendProcess = spawn(pythonCmd, [scriptPath], {
    cwd: rootDir,
    stdio: 'inherit',
    shell: true,
    env: { ...process.env, PYTHONUNBUFFERED: '1' }
  });

  backendProcess.on('error', (err) => {
    console.error('\x1b[31m%s\x1b[0m', `Failed to start backend process: ${err.message}`);
  });

  // Wait for the server to come online
  let retries = 30;
  while (retries > 0) {
    await wait(500);
    const ready = await isPortOpen(port);
    if (ready) {
      console.log('\x1b[32m%s\x1b[0m', `✓ Flask backend is ready on http://127.0.0.1:${port}!`);
      break;
    }
    retries--;
  }

  if (retries === 0) {
    console.warn('\x1b[33m%s\x1b[0m', `⚠ Backend did not respond on port ${port} in 15s. Proceeding with frontend...`);
  }

  return backendProcess;
}

async function main() {
  let backendProc = null;

  try {
    backendProc = await startBackendIfNeeded();
  } catch (err) {
    console.error('Error checking/starting backend:', err);
  }

  console.log('\x1b[36m%s\x1b[0m', '⚡ Starting Vite frontend server...');
  
  const viteCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const frontendProcess = spawn(viteCmd, ['vite'], {
    cwd: rootDir,
    stdio: 'inherit',
    shell: true
  });

  function cleanup() {
    if (backendProc && !backendProc.killed) {
      try {
        if (process.platform === 'win32') {
          spawn('taskkill', ['/pid', backendProc.pid, '/f', '/t']);
        } else {
          backendProc.kill();
        }
      } catch (e) {
        // ignore
      }
    }
    process.exit();
  }

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
  process.on('exit', cleanup);
}

main();

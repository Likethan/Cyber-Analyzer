import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { spawn } from 'child_process';
import net from 'net';
import path from 'path';
import fs from 'fs';

function isPortOpen(port: number, host = '127.0.0.1'): Promise<boolean> {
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

function getPythonCommand(rootDir: string): string {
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

function autoStartBackend(): Plugin {
  return {
    name: 'auto-start-backend',
    configureServer(server) {
      const rootDir = process.cwd();
      const port = 5000;

      isPortOpen(port).then((isOpen) => {
        if (isOpen) {
          console.log('\x1b[32m%s\x1b[0m', `✓ [Vite] Flask backend is active on http://127.0.0.1:${port}`);
          return;
        }

        console.log('\x1b[36m%s\x1b[0m', `⚡ [Vite] Starting Flask backend on http://127.0.0.1:${port}...`);
        const pythonCmd = getPythonCommand(rootDir);
        const scriptPath = path.join(rootDir, 'api', 'app.py');

        const proc = spawn(pythonCmd, [scriptPath], {
          cwd: rootDir,
          stdio: 'inherit',
          shell: true,
          env: { ...process.env, PYTHONUNBUFFERED: '1' }
        });

        proc.on('error', (err) => {
          console.error(`[Vite] Failed to start backend: ${err.message}`);
        });

        process.on('exit', () => {
          if (!proc.killed) {
            try {
              if (process.platform === 'win32') {
                spawn('taskkill', ['/pid', proc.pid?.toString() || '', '/f', '/t']);
              } else {
                proc.kill();
              }
            } catch (e) {
              // ignore
            }
          }
        });
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), autoStartBackend()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true
      }
    }
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'lucide-react',
      'axios',
      'framer-motion',
      '@headlessui/react',
      'styled-components'
    ]
  }
});

import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const useHttps = env.VITE_USE_HTTPS === 'true';

  let httpsOptions = false;

  if (useHttps) {
    try {
      // Look for certificates in the backend certs folder for consistency
      const certPath = path.resolve(__dirname, '../backend/certs');
      httpsOptions = {
        key: fs.readFileSync(path.join(certPath, 'key.pem')),
        cert: fs.readFileSync(path.join(certPath, 'cert.pem')),
      };
    } catch (e) {
      console.warn('⚠️ Vite: HTTPS requested but certificates not found in ../backend/certs. Defaulting to insecure HTTP.');
      httpsOptions = false;
    }
  }

  return {
    plugins: [react()],
    server: {
      https: httpsOptions,
      port: 3000,
      proxy: {
        '/api': {
          target: useHttps ? 'https://localhost:5000' : 'http://localhost:5000',
          changeOrigin: true,
          secure: false
        },
        '/uploads': {
          target: useHttps ? 'https://localhost:5000' : 'http://localhost:5000',
          changeOrigin: true,
          secure: false
        }
      }
    }
  }
})

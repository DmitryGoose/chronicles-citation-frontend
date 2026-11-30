import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const backend = 'http://127.0.0.1:8000';
const proxy = {
  '/api': { target: backend, changeOrigin: true },
  '/s3': { target: 'http://127.0.0.1:9000', changeOrigin: true, rewrite: (path: string) => path.replace(/^\/s3/, '') },
};
export default defineConfig({ plugins: [react()], base: './', server: { proxy }, preview: { proxy } });

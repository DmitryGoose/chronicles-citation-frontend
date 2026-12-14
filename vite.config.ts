import { networkInterfaces } from 'node:os';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { generate } from 'selfsigned';

const proxy = {
  '/api': { target: 'http://127.0.0.1:8000', changeOrigin: true },
  '/s3': { target: 'http://127.0.0.1:9000', changeOrigin: true, rewrite: (path: string) => path.replace(/^\/s3/, '') },
};

async function localHttps() {
  const addresses = Object.values(networkInterfaces()).flat()
    .filter(address => address?.family === 'IPv4')
    .map(address => ({ type: 7 as const, ip: address!.address }));
  const keys = await generate([{ name: 'commonName', value: 'localhost' }], {
    keySize: 2048, algorithm: 'sha256',
    extensions: [
      { name: 'basicConstraints', cA: false },
      { name: 'extKeyUsage', serverAuth: true },
      { name: 'subjectAltName', altNames: [{ type: 2, value: 'localhost' }, ...addresses] },
    ],
  });
  return { key: keys.private, cert: keys.cert };
}

export default defineConfig(async ({ mode }) => {
  const pages = mode === 'pages';
  const https = mode === 'lan' ? await localHttps() : undefined;
  return {
    base: pages ? '/chronicles-citation-frontend/' : '/',
    server: { proxy, https },
    preview: { proxy: pages ? {} : proxy, https },
    plugins: [react(), VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Летописные источники', short_name: 'Летописи', lang: 'ru',
        start_url: './', scope: './', display: 'standalone',
        theme_color: '#800020', background_color: '#F4EFEA',
        icons: [192, 512].map(size => ({
          src: 'icon-' + size + '.png', sizes: size + 'x' + size, type: 'image/png',
        })),
      },
      workbox: {
        globPatterns: ['**/*.{html,js,css,png,jpg,webmanifest}'],
        navigateFallbackDenylist: [/^\/(api|s3)\//],
      },
    })],
  };
});

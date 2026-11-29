import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon-v3.svg',
        'apple-touch-icon-v3.png',
        'pwa-192x192-v3.png',
        'pwa-512x512-v3.png',
      ],
      manifest: {
        name: 'Stupid English — Học Tiếng Anh Không Quạu',
        short_name: 'Stupid English',
        description:
          'Web App học tiếng Anh phong cách Mèo & Súp siêu bựa chuẩn PWA by vucongngocthai. Tích hợp Gemini AI (BYOK) — Ngữ pháp, Luyện nói, Luyện viết & Flashcard 3D.',
        theme_color: '#FAF3E0',
        background_color: '#FAF3E0',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        lang: 'vi',
        categories: ['education', 'entertainment'],
        icons: [
          {
            src: 'pwa-192x192-v3.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-512x512-v3.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-512x512-v3.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2,webp}'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  server: {
    port: 5173,
    host: true,
  },
});

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const vitePWAConfig={
      registerType: 'autoUpdate',
      includeAssets: [
        'images/favicon/favicon.ico',
        'images/favicon/favicon.svg',
        'images/favicon/favicon-96x96.png',
        'images/favicon/apple-touch-icon.png',
        'images/favicon/web-app-manifest-192x192.png',
        'images/favicon/web-app-manifest-512x512.png',
      ],
      manifest: {
        name: 'Vishwageeta',
        short_name: 'Vishwageeta',
        description:
          'Spreading Bhagavad Gita wisdom across India and the world',
        theme_color: '#FF6B00',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: '/images/favicon/favicon-96x96.png',
            sizes: '96x96',
            type: 'image/png',
          },
          {
            src: '/images/favicon/web-app-manifest-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: '/images/favicon/web-app-manifest-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // defining cached files formats
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webmanifest}"],
      }
};

export default defineConfig({
  plugins: [
    react(),
    VitePWA(vitePWAConfig),
  ],

  optimizeDeps: {
    include: ['react-pdf'],
  },

  css: {
    preprocessorOptions: {
      scss: { api: 'modern-compiler' },
    },
  },

  publicDir: 'public',

  server: {
    port: 3000,
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
        cookieDomainRewrite: 'localhost',
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
});

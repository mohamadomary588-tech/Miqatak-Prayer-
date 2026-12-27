import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { miqatakPrecachePlugin } from './scripts/vite-precache-plugin.mjs';

export default defineConfig({
  plugins: [react(), tailwindcss(), miqatakPrecachePlugin()],
  resolve: {
    alias: {
      '@brain': fileURLToPath(new URL('./src/brain', import.meta.url)),
      '@routing': fileURLToPath(new URL('./src/routing', import.meta.url)),
      '@tools': fileURLToPath(new URL('./src/tools', import.meta.url)),
      '@ui': fileURLToPath(new URL('./src/ui', import.meta.url)),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
              priority: 30,
            },
            {
              name: 'vendor-state',
              test: /node_modules[\\/](@reduxjs|react-redux|redux|immer|zod)[\\/]/,
              priority: 25,
            },
            {
              name: 'vendor-motion',
              test: /node_modules[\\/](motion|motion-dom|motion-utils|framer-motion)[\\/]/,
              priority: 20,
            },
            {
              name: 'vendor-prayer',
              test: /node_modules[\\/]adhan[\\/]/,
              priority: 15,
            },
            {
              name: 'vendor-icons',
              test: /node_modules[\\/]lucide-react[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.js'],
  },
});

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      dedupe: ['react', 'react-dom', 'react-router'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    optimizeDeps: {
      entries: ['index.html'],
      holdUntilCrawlEnd: false,
      include: [
        'react',
        'react/jsx-runtime',
        'react/jsx-dev-runtime',
        'react-dom',
        'react-dom/client',
        'react-router',
        'firebase/app',
        'firebase/auth',
        'firebase/firestore',
        'firebase/storage',
        'lucide-react',
        '@react-oauth/google',
        'recharts',
        'qrcode.react',
        'date-fns',
        'clsx',
        'tailwind-merge',
        'react-markdown',
      ],
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks: (id) => {
            if (id.includes('/src/lib/errorHandler') || id.includes('\\src\\lib\\errorHandler')) {
              return 'vendor-firebase';
            }
            if (id.includes('node_modules')) {
              if (
                id.includes('/node_modules/react/') ||
                id.includes('/node_modules/react-dom/') ||
                id.includes('/node_modules/react-router/') ||
                id.includes('/node_modules/scheduler/') ||
                id.includes('\\node_modules\\react\\') ||
                id.includes('\\node_modules\\react-dom\\') ||
                id.includes('\\node_modules\\react-router\\') ||
                id.includes('\\node_modules\\scheduler\\')
              ) {
                return 'vendor-react';
              }
              if (
                id.includes('/node_modules/firebase/') ||
                id.includes('/node_modules/@firebase/') ||
                id.includes('\\node_modules\\firebase\\') ||
                id.includes('\\node_modules\\@firebase\\')
              ) {
                return 'vendor-firebase';
              }
              if (id.includes('/node_modules/three/') || id.includes('\\node_modules\\three\\')) {
                return 'vendor-three';
              }
              if (
                id.includes('/node_modules/lucide-react/') ||
                id.includes('/node_modules/motion/') ||
                id.includes('/node_modules/framer-motion/') ||
                id.includes('\\node_modules\\lucide-react\\') ||
                id.includes('\\node_modules\\motion\\') ||
                id.includes('\\node_modules\\framer-motion\\')
              ) {
                return 'vendor-ui';
              }
            }
          },
        },
      },
      chunkSizeWarningLimit: 1200,
    },
  };
});

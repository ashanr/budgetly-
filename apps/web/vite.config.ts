import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@expense-tracker/types': path.resolve(__dirname, '../../packages/types/src/index.ts'),
      '@expense-tracker/schemas': path.resolve(__dirname, '../../packages/schemas/src/index.ts'),
      '@expense-tracker/utils': path.resolve(__dirname, '../../packages/utils/src/index.ts'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});

import { defineConfig } from 'vite';
import solid from '@solidjs/vite-plugin';

export default defineConfig({
  plugins: [solid()],
  server: {
    port: 8484,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true
      },
      '/services': {
        target: 'http://localhost:8000',
        changeOrigin: true
      },
      '/availability': {
        target: 'http://localhost:8000',
        changeOrigin: true
      },
      '/appointment_request': {
        target: 'http://localhost:8000',
        changeOrigin: true
      }
    }
  },
  build: {
    target: 'esnext'
  }
});

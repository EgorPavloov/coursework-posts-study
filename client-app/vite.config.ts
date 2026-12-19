import { defineConfig } from 'vite';

const API_TARGET = 'http://localhost:5053';  

export default defineConfig({
  server: {
    port: 5173,
    proxy: {
      '/api':     { target: API_TARGET, changeOrigin: true },
      '/uploads': { target: API_TARGET, changeOrigin: true },
    },
  },
});
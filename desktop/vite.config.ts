import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // Rutas relativas: el ejecutable carga dist/index.html desde el disco (file://).
  base: './',
  server: {
    // No vigilar la carpeta donde electron-builder arma el .exe (bloquea archivos en Windows).
    watch: { ignored: ['**/release/**', '**/dist/**'] },
  },
  build: {
    // html5-qrcode pesa ~400 kB; en una app de escritorio no afecta la carga.
    chunkSizeWarningLimit: 1000,
  },
});

import { defineConfig } from 'vite';
import react from
  '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
export default defineConfig({
  plugins: [react(), svgr({
    exportAsDefault: true,
    svgo: true,
    svgoConfig: {
      plugins: [{
        removeViewBox: false
      }],
    },
  })],
  css: {
    devSourcemap: true,
  },
  server: {
    port: 7000,
    open: true,
  },
});

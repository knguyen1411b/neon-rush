import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 2500,
    rollupOptions: {
      output: {
        manualChunks: {
          'three-vendor': ['three', '@react-three/fiber', '@react-three/drei'],
          'rapier-vendor': ['@dimforge/rapier3d-compat', '@react-three/rapier']
        }
      }
    }
  },
  test: {
    environment: 'node'
  }
});

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { attachLocalEdge } from './vite-local-edge.mjs'

export default defineConfig({
  plugins: [
    react(),
    { name: 'geolab-local-edge', configureServer: attachLocalEdge, configurePreviewServer: attachLocalEdge },
  ],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})

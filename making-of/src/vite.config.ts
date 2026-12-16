import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
export default defineConfig({
  root: __dirname,
  base: './',
  plugins: [react(), viteSingleFile()],
  build: { target: 'es2020', outDir: 'dist', emptyOutDir: false },
  resolve: { dedupe: ['react', 'react-dom'] },
})

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  base: './', // Endha folder-la host pannaalum odum
  build: { chunkSizeWarningLimit: 1200, assetsInlineLimit: 0 },
})

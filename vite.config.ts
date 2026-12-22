import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// Tək fayl kimi yığılır ki, təqdimatda dist/index.html serversiz və internetsiz açılsın.
export default defineConfig({ plugins: [react(), viteSingleFile()] })

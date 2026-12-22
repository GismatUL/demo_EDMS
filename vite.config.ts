import { existsSync, readFileSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { API, cavabla } from './src/api/registry'
import { testUser } from './src/data/testUser'

// Test istifadəçisinin məlumatı. Fayl yoxdursa, uydurma şəxs işlədilir.
const fayl = new URL('./test-user.json', import.meta.url)
const yerli = existsSync(fayl) ? JSON.parse(readFileSync(fayl, 'utf8')) : null

const api = (req: IncomingMessage, res: ServerResponse, next: () => void) => {
  const path = (req.url ?? '').split('?')[0]
  if (!path.startsWith(API)) return next()
  let metn = ''
  req.on('data', d => { metn += d; if (metn.length > 10_000) req.destroy() })
  req.on('end', () => {
    let body: unknown
    try { body = metn ? JSON.parse(metn) : undefined } catch { body = undefined }
    const c = cavabla({ method: req.method ?? 'GET', path, acar: req.headers['x-demo-key'] as string | undefined, body }, testUser(yerli))
    res.writeHead(c.status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }).end(JSON.stringify(c.body, null, 2))
  })
}
const demoApi: Plugin = { name: 'demo-api', configureServer: s => { s.middlewares.use(api) }, configurePreviewServer: s => { s.middlewares.use(api) } }

// Tək fayl kimi yığılır ki, təqdimatda dist/index.html serversiz və internetsiz açılsın.
export default defineConfig({ plugins: [react(), viteSingleFile(), demoApi], define: { __TEST_USER__: JSON.stringify(yerli) } })

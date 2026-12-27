import { defineConfig, type ViteDevServer, type PreviewServer } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { createApi } from './server/api.ts'

function mount(server: ViteDevServer | PreviewServer) {
  const api = createApi()
  server.middlewares.use((req, res, next) => {
    if (req.url?.startsWith('/api/')) void api(req, res)
    else next()
  })
}

export default defineConfig({
  root: 'client',
  plugins: [react(), { name: 'benchmark-api', configureServer: mount, configurePreviewServer: mount }],
  server: { fs: { allow: ['client', 'shared', 'node_modules'].map((path) => resolve(path)) } },
  build: { outDir: '../dist', emptyOutDir: true },
})

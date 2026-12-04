/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { getRequestListener } from '@hono/node-server'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { loadEnv, type Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

type Handler = (request: Request) => Promise<Response>

function apiCopilote(): Plugin {
  return {
    name: 'api-copilote',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next()
        server
          .ssrLoadModule('/server/app.ts')
          .then((mod) => getRequestListener(mod.handleApi as Handler)(req, res))
          .catch(next)
      })
    },
    async configurePreviewServer(server) {
      const { createServer } = await import('vite')
      const chargeur = await createServer({
        configFile: false,
        logLevel: 'silent',
        appType: 'custom',
        server: { middlewareMode: true, hmr: false, ws: false },
      })
      const mod = await chargeur.ssrLoadModule('/server/app.ts')
      const listener = getRequestListener(mod.handleApi as Handler)
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next()
        void listener(req, res)
      })
      server.httpServer?.once('close', () => void chargeur.close())
    },
  }
}

function entetesProduction(): Record<string, string> {
  const config = JSON.parse(readFileSync(path.resolve(import.meta.dirname, 'vercel.json'), 'utf8')) as {
    headers: { source: string; headers: { key: string; value: string }[] }[]
  }
  const global = config.headers.find((h) => h.source === '/(.*)')
  return Object.fromEntries(
    (global?.headers ?? []).filter((h) => h.key !== 'Strict-Transport-Security').map((h) => [h.key, h.value]),
  )
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  for (const cle of ['GEMINI_API_KEY', 'GEMINI_MODELE', 'COPILOTE_DELAI_MS']) {
    if (env[cle] && !process.env[cle]) process.env[cle] = env[cle]
  }

  return {
    plugins: [react(), tailwindcss(), apiCopilote()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    preview: {
      headers: entetesProduction(),
    },
    build: {
      chunkSizeWarningLimit: 600,
    },
    test:
      mode === 'eval'
        ? { include: ['eval/**/*.eval.ts'], environment: 'node', testTimeout: 60_000, fileParallelism: false }
        : { include: ['tests/**/*.test.ts'], environment: 'node' },
  }
})

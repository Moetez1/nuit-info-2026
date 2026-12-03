/// <reference types="vitest/config" />
import path from 'node:path'
import { getRequestListener } from '@hono/node-server'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

type Handler = (request: Request) => Promise<Response>

/**
 * Serves /api/* from server/app.ts during `npm run dev` and `npm run preview`,
 * exactly like the Vercel function does in production.
 */
function apiCopilote(): Plugin {
  return {
    name: 'api-copilote',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next()
        // Reloaded on each request so server edits apply without restarting Vite.
        server
          .ssrLoadModule('/server/app.ts')
          .then((mod) => getRequestListener(mod.handleApi as Handler)(req, res))
          .catch(next)
      })
    },
    async configurePreviewServer(server) {
      // A headless Vite instance only to load the TypeScript server code (relative imports only).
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

/** Preloads the interface font so the timeline does not jump when it arrives (CLS). */
export function prechargerPolice(): Plugin {
  return {
    name: 'precharger-police',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const fichier = Object.keys(ctx.bundle ?? {}).find((f) => /archivo-latin-wdth-normal-[\w-]+\.woff2$/.test(f))
        if (!fichier) return []
        return [
          {
            tag: 'link',
            attrs: { rel: 'preload', href: `/${fichier}`, as: 'font', type: 'font/woff2', crossorigin: '' },
            injectTo: 'head-prepend',
          },
        ]
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Server-only secrets from .env.local (no VITE_ prefix, so they are never bundled for the browser).
  const env = loadEnv(mode, process.cwd(), '')
  for (const cle of ['ANTHROPIC_API_KEY', 'COPILOTE_MODELE', 'COPILOTE_EFFORT', 'COPILOTE_DELAI_MS']) {
    if (env[cle] && !process.env[cle]) process.env[cle] = env[cle]
  }

  return {
    // prechargerPolice() measured: CLS 0.03 → 0 but LCP +370 ms on slow 4G (bandwidth competition
    // with the JS bundle). Off until the HTML is prerendered.
    plugins: [react(), tailwindcss(), apiCopilote()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    test: {
      include: ['tests/**/*.test.ts'],
      environment: 'node',
    },
  }
})

/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'vite'

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

await build({
  configFile: false,
  logLevel: 'warn',
  root: racine,
  resolve: { alias: { '@': path.join(racine, 'src') } },
  build: {
    ssr: path.join(racine, 'server', 'app.ts'),
    outDir: path.join(racine, 'api'),
    emptyOutDir: false,
    target: 'node22',
    minify: false,
    copyPublicDir: false,
    rolldownOptions: {
      output: {
        entryFileNames: '_app.mjs',
        format: 'es',
      },
    },
  },
})
const entete = `/*
 * Musée des réussites 2006-2046
 * Code écrit pendant la Nuit de l'Info 2026 par l'équipe EPI_CyberStein.
 */
`
const fichier = path.join(racine, 'api', '_app.mjs')
await writeFile(fichier, entete + (await readFile(fichier, 'utf8')))
console.log('api/_app.mjs pret')

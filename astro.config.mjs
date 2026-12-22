import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'astro/config'

const require = createRequire(import.meta.url)

// Emit @aisaaskit/kit/billing-ui as /js/aisaas-billing-ui.js so upgrades flow via npm
// while pages load only external same-origin scripts (Paddle CHECKOUT_CSP: zero inline JS).
function aisaasBillingUi() {
  const readSource = () =>
    readFileSync(require.resolve('@aisaaskit/kit/billing-ui'), 'utf8').replace(
      /\n\/\/# sourceMappingURL=.*\s*$/,
      '\n',
    )
  return {
    name: 'aisaas-billing-ui',
    hooks: {
      'astro:server:setup'({ server }) {
        server.middlewares.use('/js/aisaas-billing-ui.js', (_req, res) => {
          res.setHeader('Content-Type', 'text/javascript; charset=utf-8')
          res.end(readSource())
        })
      },
      'astro:build:done'({ dir }) {
        const jsDir = join(fileURLToPath(dir), 'js')
        mkdirSync(jsDir, { recursive: true })
        writeFileSync(join(jsDir, 'aisaas-billing-ui.js'), readSource(), 'utf8')
      },
    },
  }
}

export default defineConfig({
  srcDir: './web/src',
  publicDir: './public',
  outDir: './dist',
  output: 'static',
  trailingSlash: 'never',
  site: 'https://aisaaskit.app',
  integrations: [aisaasBillingUi()],
})

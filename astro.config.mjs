import { defineConfig } from 'astro/config'
export default defineConfig({
  srcDir: './web/src',
  publicDir: './public',
  outDir: './dist',
  output: 'static',
  trailingSlash: 'never',
  site: 'https://aisaaskit.app',
  build: { format: 'file', inlineStylesheets: 'never' },
})

export const aisaasConfig = {
  projectId: 'aisaaskit',
  name: 'aisaaskit',
  template: 'tool-first',
  domains: {
    local: 'http://localhost:4321',
    sandbox: 'https://sandbox.aisaaskit.app',
    production: 'https://aisaaskit.app',
  },
  channels: ['web'],
  capabilities: ['analytics', 'seo'],
  plugins: [],
} as const

export default aisaasConfig

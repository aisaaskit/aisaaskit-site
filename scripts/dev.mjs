// Wrangler tracks applied local migrations and serves the same Worker + assets as deploy.
import { spawnSync } from 'node:child_process'
const port = process.env.PORT || '4321'
const ip = process.env.HOST || '127.0.0.1'
if (!['127.0.0.1', 'localhost'].includes(ip))
  throw Error('Use a loopback address for local test accounts')
const childEnv = { ...process.env, CI: '1' }
delete childEnv.CLOUDFLARE_API_TOKEN
for (const [bin, ...args] of [
  ['astro', 'build'],
  ['wrangler', 'd1', 'migrations', 'apply', 'DB', '--local'],
  [
    'wrangler',
    'dev',
    '--local',
    '--port',
    port,
    '--ip',
    ip,
    '--inspector-port',
    '0',
  ],
]) {
  const result = spawnSync(bin, args, { stdio: 'inherit', env: childEnv })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}

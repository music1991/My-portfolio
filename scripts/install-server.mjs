/**
 * postinstall: installs the production dependencies of server/ (Express API).
 *
 * Runs npm inside server/ with a clean environment. Calling `npm --prefix server install` straight from
 * pnpm's lifecycle inherits pnpm's npm_config_* variables, and on Windows that npm can end up running the
 * root postinstall again, which starts another npm, and so on. The guard variable stops any nested run.
 */
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const GUARD = 'PORTFOLIO_SERVER_INSTALL'
if (process.env[GUARD]) process.exit(0)

const env = { ...process.env, [GUARD]: '1' }
for (const key of Object.keys(env)) {
  if (key.toLowerCase().startsWith('npm_config_')) delete env[key]
}

const serverDir = fileURLToPath(new URL('../server/', import.meta.url))
const result = spawnSync('npm', ['install', '--omit=dev', '--no-audit', '--no-fund'], {
  cwd: serverDir,
  env,
  stdio: 'inherit',
  shell: process.platform === 'win32',
})

process.exit(result.status ?? 1)

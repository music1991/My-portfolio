/**
 * Model behind the "which attacks does your team stop?" simulator in security.html.
 * CHECKS are the ten checks from the post; ATTACKS are ten common attacks, each stopped by one or more checks.
 */

export const CHECKS = [
  { id: 'pnpm', name: 'Switch from npm to pnpm', short: 'pnpm' },
  { id: 'lockfile', name: 'Committed lockfile, frozen installs', short: 'Lockfile' },
  { id: 'deps', name: 'Audited, verified dependencies', short: 'Dependencies' },
  { id: 'isolate', name: 'Untrusted code only in isolation', short: 'Isolation' },
  { id: 'agents', name: 'Least-privilege AI agents', short: 'AI agents' },
  { id: 'secrets', name: 'Secrets out of the code', short: 'Secrets' },
  { id: 'tokens', name: 'Short-lived, least-privilege tokens', short: 'Tokens' },
  { id: 'auth', name: 'Strong authentication (2FA, passkeys)', short: '2FA' },
  { id: 'ci', name: 'Protected main branch and pipeline', short: 'CI' },
  { id: 'people', name: 'Verify people and processes', short: 'People' },
]

export const ATTACKS = [
  {
    id: 'postinstall',
    name: 'A dependency with a malicious postinstall',
    what: 'A package in your dependency tree ships a script that runs at install time and steals environment variables and tokens.',
    blockedBy: ['pnpm', 'isolate'],
  },
  {
    id: 'fresh-release',
    name: 'A compromised version published two hours ago',
    what: 'A maintainer account is hijacked and a version with malware is published. Anyone who installs before it is pulled gets it.',
    blockedBy: ['pnpm', 'lockfile'],
  },
  {
    id: 'slopsquatting',
    name: 'A package invented by AI (slopsquatting)',
    what: 'The assistant suggests a package that never existed; an attacker registered it with malware and someone installs it without checking.',
    blockedBy: ['deps', 'agents'],
  },
  {
    id: 'known-cve',
    name: 'A dependency with a known vulnerability',
    what: 'An outdated library has a published flaw that can be exploited from the internet.',
    blockedBy: ['deps'],
  },
  {
    id: 'trojan-repo',
    name: 'A "test" repository with trojan code',
    what: 'A supposed client, partner or recruiter shares a project that, when started, downloads and runs a remote program.',
    blockedBy: ['isolate', 'people'],
  },
  {
    id: 'agent-runs',
    name: 'An AI agent that runs things without asking',
    what: 'An agent with terminal access installs, deletes or runs whatever it finds in a tampered README or issue.',
    blockedBy: ['agents'],
  },
  {
    id: 'leaked-secret',
    name: 'An API key pushed to the repository',
    what: 'A .env file or a key ends up in a commit. Bots scanning GitHub find it within minutes.',
    blockedBy: ['secrets'],
  },
  {
    id: 'stolen-token',
    name: 'A stolen long-lived token',
    what: 'An npm, cloud or CI token with no expiry leaks and lets someone publish or deploy for months.',
    blockedBy: ['tokens'],
  },
  {
    id: 'phishing',
    name: 'A phished GitHub password',
    what: 'A page identical to the real one captures a teammate\'s username and password.',
    blockedBy: ['auth'],
  },
  {
    id: 'pipeline',
    name: 'A compromised GitHub Action',
    what: 'A third-party action referenced by tag changes its contents and exfiltrates the pipeline\'s secrets.',
    blockedBy: ['ci'],
  },
]

/** @typedef {{ id: string, blockedBy: string[] }} Attack */
/** @typedef {{ id: string }} Check */

/**
 * Which attacks the enabled checks stop, and which of the enabled checks stop each one.
 * @param {Iterable<string>} enabled ids of the checks the team has
 * @param {Attack[]} [attacks]
 */
export function evaluate(enabled, attacks = ATTACKS) {
  const on = new Set(enabled)
  const results = attacks.map(attack => {
    const stoppedBy = attack.blockedBy.filter(id => on.has(id))
    return { id: attack.id, blocked: stoppedBy.length > 0, stoppedBy }
  })
  return { results, blocked: results.filter(r => r.blocked).length, total: attacks.length }
}

/**
 * The check not yet enabled that stops the most attacks still getting through (ties keep the order of `checks`).
 * Returns null when every attack is already stopped.
 * @param {Iterable<string>} enabled ids of the checks the team has
 * @param {Check[]} [checks]
 * @param {Attack[]} [attacks]
 */
export function nextStep(enabled, checks = CHECKS, attacks = ATTACKS) {
  const on = new Set(enabled)
  const open = attacks.filter(attack => !attack.blockedBy.some(id => on.has(id)))
  let best = null
  let bestCount = 0
  for (const check of checks) {
    if (on.has(check.id)) continue
    const count = open.filter(attack => attack.blockedBy.includes(check.id)).length
    if (count > bestCount) {
      best = check.id
      bestCount = count
    }
  }
  return best === null ? null : { id: best, stops: bestCount }
}

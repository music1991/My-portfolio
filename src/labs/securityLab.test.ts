import { describe, expect, it } from 'vitest'
import { ATTACKS, CHECKS, evaluate, nextStep } from '../../public/labs/security-lab.js'

/** Three attacks and three checks, small enough to reason about by hand. */
const checks = [{ id: 'a' }, { id: 'b' }, { id: 'c' }]
const attacks = [
  { id: 'x', blockedBy: ['a'] },
  { id: 'y', blockedBy: ['a', 'b'] },
  { id: 'z', blockedBy: ['c'] },
]

describe('security lab', () => {
  it('lets every attack through when no check is enabled', () => {
    expect(evaluate([], attacks)).toEqual({
      results: [
        { id: 'x', blocked: false, stoppedBy: [] },
        { id: 'y', blocked: false, stoppedBy: [] },
        { id: 'z', blocked: false, stoppedBy: [] },
      ],
      blocked: 0,
      total: 3,
    })
  })

  it('stops an attack when any of its checks is enabled, and says which ones did', () => {
    const { results, blocked } = evaluate(['b', 'a'], attacks)
    expect(results[1]).toEqual({ id: 'y', blocked: true, stoppedBy: ['a', 'b'] })
    expect(blocked).toBe(2)
  })

  it('recommends the check that stops the most attacks still getting through', () => {
    expect(nextStep([], checks, attacks)).toEqual({ id: 'a', stops: 2 })
    expect(nextStep(['a'], checks, attacks)).toEqual({ id: 'c', stops: 1 })
  })

  it('recommends nothing once every attack is stopped', () => {
    expect(nextStep(['a', 'c'], checks, attacks)).toBeNull()
  })

  describe('the ten checks and ten attacks on the page', () => {
    it('has ten of each, every attack stopped only by checks that exist', () => {
      const ids = new Set(CHECKS.map(check => check.id))
      expect([CHECKS.length, ATTACKS.length]).toEqual([10, 10])
      expect(ATTACKS.every(attack => attack.blockedBy.length > 0 && attack.blockedBy.every(id => ids.has(id)))).toBe(true)
    })

    it('gives every check at least one attack to stop', () => {
      expect(CHECKS.filter(check => !ATTACKS.some(attack => attack.blockedBy.includes(check.id)))).toEqual([])
    })

    it('stops all ten attacks when the whole checklist is in place', () => {
      expect(evaluate(CHECKS.map(check => check.id)).blocked).toBe(10)
    })

    it('starts the recommendations with pnpm: it stops two attacks on its own', () => {
      expect(nextStep([])).toEqual({ id: 'pnpm', stops: 2 })
    })
  })
})

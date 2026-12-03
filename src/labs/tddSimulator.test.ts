import { describe, expect, it } from 'vitest'
import { STEPS, summarize } from '../../public/labs/tdd-simulator.js'

/** Three changes in a row; each team's outcome is [status, time spent]. */
const steps = [
  { change: 'A', withoutTdd: ['ok', 1], withTdd: ['ok', 2] },
  { change: 'B', withoutTdd: ['bug', 1], withTdd: ['caught', 1.5] },
  { change: 'C', withoutTdd: ['bug', 4], withTdd: ['ref', 1.5] },
] as const

describe('TDD simulator', () => {
  it('only counts the changes made so far', () => {
    expect(summarize(steps, 0)).toEqual({
      withoutTdd: { inProduction: 0, caught: 0, time: 1 },
      withTdd: { inProduction: 0, caught: 0, time: 2 },
    })
  })

  it('counts bugs that reach production, bugs caught by tests and time spent', () => {
    expect(summarize(steps, 2)).toEqual({
      withoutTdd: { inProduction: 2, caught: 0, time: 6 },
      withTdd: { inProduction: 0, caught: 1, time: 5 },
    })
  })

  describe('the story told by the ten real changes', () => {
    it('starts with the TDD team behind: writing tests first costs time', () => {
      const { withoutTdd, withTdd } = summarize(STEPS, 3)
      expect([withoutTdd.time, withTdd.time]).toEqual([4, 8])
    })

    it('ends with four bugs in production without TDD and none with it', () => {
      const { withoutTdd, withTdd } = summarize(STEPS, STEPS.length - 1)
      expect([withoutTdd.inProduction, withTdd.inProduction]).toEqual([4, 0])
    })

    it('ends with the TDD team ahead on time spent', () => {
      const { withoutTdd, withTdd } = summarize(STEPS, STEPS.length - 1)
      expect([withoutTdd.time, withTdd.time]).toEqual([19, 17.5])
    })
  })
})

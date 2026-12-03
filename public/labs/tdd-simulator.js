/**
 * Model behind the "same ten changes, two teams" simulator in tdd.html.
 * Each team's outcome for a change is [status, time spent, note]:
 *   ok     works
 *   bug    a bug that reaches production
 *   caught a bug a test caught before the merge
 *   ref    a refactor done with the test suite green
 */

export const STEPS = [
  {
    change: 'Free shipping on orders over $50,000',
    withoutTdd: ['ok', 1, 'A quick if statement, and it works.'],
    withTdd: ['ok', 2, 'Threshold test first, then the if. Slightly slower.'],
  },
  {
    change: 'Surcharge for parcels over 20 kg',
    withoutTdd: ['ok', 1, 'Another if. Still works.'],
    withTdd: ['ok', 2, 'New failing test, code, green.'],
  },
  {
    change: 'SHIP10 coupon (10% off shipping)',
    withoutTdd: ['bug', 1, 'The coupon also applies to free shipping and produces a negative cost. Nobody notices.'],
    withTdd: ['caught', 2, 'The free-shipping test turns red in CI. Fixed in minutes.'],
  },
  {
    change: '30% surcharge for Patagonia',
    withoutTdd: ['ok', 1, 'It works, though the function is now 40 lines long.'],
    withTdd: ['ok', 2, 'One test per zone. The function stays small.'],
  },
  {
    change: 'Refactor: move rates into a table',
    withoutTdd: ['bug', 1, 'While moving the rates, Patagonia loses its surcharge. It ships to production.'],
    withTdd: ['ref', 1.5, 'Everything is reorganized with the suite green. No behavior changes.'],
  },
  {
    change: 'Round to two decimals',
    withoutTdd: ['bug', 1, '0.1 + 0.2 leaves amounts like 3500.0000001 on invoices.'],
    withTdd: ['caught', 1.5, 'A decimals test fails before the merge.'],
  },
  {
    change: 'Free in-store pickup',
    withoutTdd: ['ok', 1, 'Works.'],
    withTdd: ['ok', 1.5, 'Test, code, green.'],
  },
  {
    change: 'Friday: a customer reports the negative coupon',
    withoutTdd: ['bug', 4, 'A rushed hotfix fixes the coupon and breaks the weight surcharge.'],
    withTdd: ['ok', 1.5, 'That bug never reached production. A quiet Friday.'],
  },
  {
    change: 'A new developer joins the team',
    withoutTdd: ['ok', 3, 'Nobody remembers every rule. She asks around, tests by hand and loses days.'],
    withTdd: ['ok', 1.5, "She reads the tests: they're the complete list of shipping rules."],
  },
  {
    change: 'Migration to TypeScript',
    withoutTdd: ['ok', 5, "Nobody wants to touch the function. It's done slowly, with lots of manual testing."],
    withTdd: ['ref', 2, 'Migrated file by file. The tests confirm nothing changed.'],
  },
]

const teamSummary = (steps, team) => ({
  inProduction: steps.filter(step => step[team][0] === 'bug').length,
  caught: steps.filter(step => step[team][0] === 'caught').length,
  time: steps.reduce((total, step) => total + step[team][1], 0),
})

/** Both teams' running totals after the change at `index` (0-based, inclusive). */
export function summarize(steps, index) {
  const done = steps.slice(0, index + 1)
  return { withoutTdd: teamSummary(done, 'withoutTdd'), withTdd: teamSummary(done, 'withTdd') }
}

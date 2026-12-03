import { describe, expect, it } from 'vitest'
import { readingProgress } from './scrollProgress'

describe('reading progress', () => {
  it('is the share of the scrollable distance already scrolled', () => {
    expect(readingProgress({ scrollY: 500, scrollHeight: 3000, viewportHeight: 1000 })).toBe(0.25)
  })

  it('is complete at the bottom of the page', () => {
    expect(readingProgress({ scrollY: 2000, scrollHeight: 3000, viewportHeight: 1000 })).toBe(1)
  })

  it('stays between 0 and 1 during overscroll (iOS bounce)', () => {
    expect(readingProgress({ scrollY: -40, scrollHeight: 3000, viewportHeight: 1000 })).toBe(0)
    expect(readingProgress({ scrollY: 2100, scrollHeight: 3000, viewportHeight: 1000 })).toBe(1)
  })

  it('is 0 when the page fits on screen and cannot scroll', () => {
    expect(readingProgress({ scrollY: 0, scrollHeight: 800, viewportHeight: 1000 })).toBe(0)
  })
})

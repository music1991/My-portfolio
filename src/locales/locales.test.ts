import { describe, expect, it } from 'vitest'
import en from './en.json'
import es from './es.json'

type Tree = { [key: string]: unknown }

/** Every leaf key as a dotted path: { a: { b: 'x' } } -> ['a.b']. Arrays count by index. */
const keyPaths = (node: unknown, prefix = ''): string[] =>
  node !== null && typeof node === 'object'
    ? Object.entries(node as Tree).flatMap(([key, value]) => keyPaths(value, prefix ? `${prefix}.${key}` : key))
    : [prefix]

const missing = (from: unknown, to: unknown) => {
  const target = new Set(keyPaths(to))
  return keyPaths(from).filter(key => !target.has(key))
}

describe('translations', () => {
  it('has every Spanish text in English', () => {
    expect(missing(es, en)).toEqual([])
  })

  it('has every English text in Spanish', () => {
    expect(missing(en, es)).toEqual([])
  })
})

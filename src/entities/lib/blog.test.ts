import { describe, expect, it } from 'vitest'
import { parseBody, slugify } from './blog'

describe('slugify', () => {
  it('turns a Spanish heading into a URL-safe id', () => {
    expect(slugify('¿Qué es TDD, y por qué?')).toBe('que-es-tdd-y-por-que')
  })
})

describe('parseBody', () => {
  it('reads headings, paragraphs and lists, skipping blank lines', () => {
    const body = ['## Qué es TDD', 'Primero el test.', '', '- Rojo', '- Verde', 'Fin.'].join('\n')

    expect(parseBody(body)).toEqual([
      { type: 'heading', text: 'Qué es TDD', id: 'que-es-tdd' },
      { type: 'paragraph', text: 'Primero el test.' },
      { type: 'list', items: ['Rojo', 'Verde'] },
      { type: 'paragraph', text: 'Fin.' },
    ])
  })

  it('starts a new list after a paragraph interrupts one', () => {
    expect(parseBody('- a\ntexto\n- b')).toEqual([
      { type: 'list', items: ['a'] },
      { type: 'paragraph', text: 'texto' },
      { type: 'list', items: ['b'] },
    ])
  })

  it('gives repeated headings unique ids so the index links do not collide', () => {
    const ids = parseBody('## Ejemplo\n## Ejemplo\n## Ejemplo').map(block => (block.type === 'heading' ? block.id : ''))
    expect(ids).toEqual(['ejemplo', 'ejemplo-2', 'ejemplo-3'])
  })

  it('falls back to a generic id when a heading has no letters or digits', () => {
    expect(parseBody('## ¿?')).toEqual([{ type: 'heading', text: '¿?', id: 'section' }])
  })

  it('keeps fallback ids unique too', () => {
    const ids = parseBody('## ¿?\n## ...').map(block => (block.type === 'heading' ? block.id : ''))
    expect(ids).toEqual(['section', 'section-2'])
  })
})

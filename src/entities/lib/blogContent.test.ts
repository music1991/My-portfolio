import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import en from '../../locales/en.json'
import es from '../../locales/es.json'
import { BLOG_POSTS, parseBody } from './blog'

type PostCopy = { title?: string; excerpt?: string; body?: string; interactiveText?: string }
const copies = { es: es.blog.posts as Record<string, PostCopy>, en: en.blog.posts as Record<string, PostCopy> }
const headingCount = (body = '') => parseBody(body).filter(block => block.type === 'heading').length

describe.each(BLOG_POSTS.map(post => [post.id, post] as const))('post "%s"', (id, post) => {
  it.each(['es', 'en'] as const)('has a title, excerpt and body in %s', lang => {
    const copy = copies[lang][id] ?? {}
    expect([copy.title, copy.excerpt, copy.body].every(text => typeof text === 'string' && text.trim() !== '')).toBe(true)
  })

  it('has sections for the in-article index, the same number in both languages', () => {
    const sections = headingCount(copies.es[id]?.body)
    expect(sections).toBeGreaterThan(0)
    expect(headingCount(copies.en[id]?.body)).toBe(sections)
  })

  it('links to an interactive page that exists in /public', () => {
    if (!post.interactive) return
    expect(existsSync(resolve(__dirname, '../../../public', `.${post.interactive}`))).toBe(true)
  })

  it('describes its own interactive page in both languages', () => {
    if (!post.interactive) return
    expect([copies.es[id]?.interactiveText, copies.en[id]?.interactiveText].every(text => typeof text === 'string' && text.trim() !== '')).toBe(true)
  })
})

it('gives every post a unique id', () => {
  const ids = BLOG_POSTS.map(post => post.id)
  expect(new Set(ids).size).toBe(ids.length)
})

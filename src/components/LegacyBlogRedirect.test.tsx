// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LegacyBlogRedirect } from './LegacyBlogRedirect'

const Where = () => {
  const { pathname, search, hash } = useLocation()
  return <p>{pathname + search + hash}</p>
}

const renderAt = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route path="/blog" element={<LegacyBlogRedirect to="/journal" />} />
        <Route path="/en/blog" element={<LegacyBlogRedirect to="/en/journal" />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  )

describe('old /blog links', () => {
  it('land on /journal with the open post and section intact', () => {
    renderAt('/blog?nota=tdd#que-es-tdd')
    expect(screen.getByText('/journal?nota=tdd#que-es-tdd')).toBeInTheDocument()
  })

  it('land on /en/journal in English', () => {
    renderAt('/en/blog?nota=chequeos-seguridad')
    expect(screen.getByText('/en/journal?nota=chequeos-seguridad')).toBeInTheDocument()
  })
})

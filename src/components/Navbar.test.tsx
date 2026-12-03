// @vitest-environment jsdom
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { LanguageProvider } from '../context/Language'
import { ThemeProvider } from '../context/Theme'
import Navbar from './Navbar'

beforeAll(() => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })
})

const renderNavbar = (url: string) =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[url]}>
        <LanguageProvider>
          <Navbar />
        </LanguageProvider>
      </MemoryRouter>
    </ThemeProvider>,
  )

describe('navbar', () => {
  it('links the blog as "Diario"', () => {
    renderNavbar('/')
    expect(screen.getAllByRole('button', { name: 'Diario' }).length).toBeGreaterThan(0)
  })

  it('links the blog as "Journal" in English', () => {
    renderNavbar('/en')
    expect(screen.getAllByRole('button', { name: 'Journal' }).length).toBeGreaterThan(0)
  })
})

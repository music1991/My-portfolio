// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { LanguageSelector } from '../components/LanguajeSelector'
import { LanguageProvider } from '../context/Language'
import BlogPage from './Blog'

const TITLE_ES = '¿Por qué falló? Es que no usaste TDD'

beforeAll(() => {
  // Browser APIs jsdom doesn't implement: layout and scrolling are out of scope for these tests.
  window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })
  Element.prototype.scrollIntoView = vi.fn()
  // The list's sidebar index appears once there are two or more sections and tracks them with IntersectionObserver.
  window.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver
})

const renderBlog = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <LanguageProvider>
        <LanguageSelector />
        <Routes>
          <Route path="/journal" element={<BlogPage />} />
          <Route path="/en/journal" element={<BlogPage />} />
        </Routes>
      </LanguageProvider>
    </MemoryRouter>,
  )

const tab = (name: string | RegExp) => screen.getByRole('tab', { name })

describe('blog post reader', () => {
  it('opens the post linked with ?nota=<id>', () => {
    renderBlog('/journal?nota=tdd')
    expect(screen.getByRole('heading', { level: 1, name: TITLE_ES })).toBeInTheDocument()
    expect(tab(TITLE_ES)).toHaveAttribute('aria-selected', 'true')
  })

  it('opens it in English under /en', () => {
    renderBlog('/en/journal?nota=tdd')
    expect(screen.getByRole('heading', { level: 1, name: "Why did it fail? You didn't use TDD" })).toBeInTheDocument()
  })

  it('shows the list of notes when the link points to a post that does not exist', () => {
    renderBlog('/journal?nota=no-existe')
    expect(tab('Todas las notas')).toHaveAttribute('aria-selected', 'true')
    expect(screen.queryByRole('heading', { level: 1, name: TITLE_ES })).not.toBeInTheDocument()
  })

  it('opens a post from its card in the list', async () => {
    renderBlog('/journal')
    const card = screen.getByRole('heading', { level: 3, name: TITLE_ES }).closest('article') as HTMLElement
    await userEvent.click(within(card).getByRole('button', { name: /Leer artículo/ }))
    expect(screen.getByRole('heading', { level: 1, name: TITLE_ES })).toBeInTheDocument()
  })

  it('marks the section picked in the index as the current one', async () => {
    renderBlog('/journal?nota=tdd')
    const index = screen.getAllByRole('navigation', { name: 'En esta nota' })[0]
    const [, second] = within(index).getAllByRole('link')
    await userEvent.click(second)
    expect(second).toHaveAttribute('aria-current', 'location')
  })

  it('keeps the post open when switching language', async () => {
    renderBlog('/journal?nota=tdd')
    await userEvent.click(screen.getByRole('button', { name: 'EN' }))
    expect(screen.getByRole('heading', { level: 1, name: "Why did it fail? You didn't use TDD" })).toBeInTheDocument()
  })

  it('goes back to the list and removes the post tab when it is closed', async () => {
    renderBlog('/journal?nota=tdd')
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar artículo' }))
    expect(tab('Todas las notas')).toHaveAttribute('aria-selected', 'true')
    expect(screen.queryByRole('tab', { name: TITLE_ES })).not.toBeInTheDocument()
  })
})

describe('blog header', () => {
  it('titles the list of notes "Diario de un ingeniero en tiempos de IA"', () => {
    renderBlog('/journal')
    expect(screen.getByRole('heading', { level: 1, name: /^Diario de un ingeniero en tiempos de IA/ })).toBeInTheDocument()
  })

  it("is called An Engineer's Journal in the Age of AI in English", () => {
    renderBlog('/en/journal')
    expect(screen.getByRole('heading', { level: 1, name: /^An Engineer's Journal in the Age of AI/ })).toBeInTheDocument()
  })

  it('does not show the journal hero on the list of notes', () => {
    renderBlog('/journal')
    expect(screen.queryByText(/^Notas desde el trabajo diario/)).not.toBeInTheDocument()
  })

  it('is hidden while reading a note, so the article starts at the top', () => {
    renderBlog('/journal?nota=tdd')
    expect(screen.queryByText(/^Notas desde el trabajo diario/)).not.toBeInTheDocument()
  })
})


describe('list of notes', () => {
  it('groups every note under its category, with no separate featured section', () => {
    renderBlog('/journal')
    const headings = screen.getAllByRole('heading', { level: 2 }).map(h => h.textContent)
    expect(headings).toEqual(['Testing y calidad', 'Seguridad'])
  })
})

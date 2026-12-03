import { describe, expect, it } from 'vitest'
import { createContactHandler } from './contact.cjs'

const validBody = { name: 'Ada Lovelace', email: 'ada@example.com', message: 'Hola!' }

type Email = { from: string; to: string; subject: string; replyTo: string; html: string }

/** In-memory adapter for the email provider: records what would have been sent. */
const fakeOutbox = () => {
  const sent: Email[] = []
  return { sent, sendEmail: async (email: Email) => (sent.push(email), { id: `email_${sent.length}` }) }
}

const setup = (sendEmail = fakeOutbox().sendEmail) =>
  createContactHandler({ sendEmail, from: 'web@example.com', to: 'me@example.com', logger: { error: () => {} } })

describe('contact handler', () => {
  it('rejects anything that is not a POST', async () => {
    const res = await setup()({ method: 'GET', body: validBody })
    expect(res).toEqual({ status: 405, body: { ok: false, error: 'Method Not Allowed' } })
  })

  it.each(['name', 'email', 'message'])('requires %s', async field => {
    const res = await setup()({ method: 'POST', body: { ...validBody, [field]: '  ' } })
    expect(res).toEqual({ status: 400, body: { ok: false, error: 'Campos requeridos' } })
  })

  it('answers 200 with the id of the sent email', async () => {
    const res = await setup()({ method: 'POST', body: validBody })
    expect(res).toEqual({ status: 200, body: { ok: true, id: 'email_1' } })
  })

  it('emails the message to the owner, replying to the visitor', async () => {
    const outbox = fakeOutbox()
    await setup(outbox.sendEmail)({ method: 'POST', body: validBody })

    expect(outbox.sent).toHaveLength(1)
    expect(outbox.sent[0]).toMatchObject({
      from: 'web@example.com',
      to: 'me@example.com',
      replyTo: 'ada@example.com',
      subject: 'Portafolio | Nuevo mensaje: Ada Lovelace',
    })
    expect(outbox.sent[0].html).toContain('Hola!')
  })

  it('escapes visitor input so it cannot inject HTML into the email', async () => {
    const outbox = fakeOutbox()
    await setup(outbox.sendEmail)({
      method: 'POST',
      body: { ...validBody, name: '<img src=x onerror=alert(1)>', company: '"Acme" & <b>Co</b>' },
    })

    const { html } = outbox.sent[0]
    expect(html).not.toContain('<img')
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;')
    expect(html).toContain('&quot;Acme&quot; &amp; &lt;b&gt;Co&lt;/b&gt;')
  })

  it('keeps the subject on one line even if the name has line breaks', async () => {
    const outbox = fakeOutbox()
    const name = ['Ada', 'Bcc: x@evil.com'].join('\r\n')
    await setup(outbox.sendEmail)({ method: 'POST', body: { ...validBody, name } })

    expect(outbox.sent[0].subject).toBe('Portafolio | Nuevo mensaje: Ada Bcc: x@evil.com')
  })

  it('rejects a malformed email without sending anything', async () => {
    const outbox = fakeOutbox()
    const res = await setup(outbox.sendEmail)({ method: 'POST', body: { ...validBody, email: 'ada@example' } })

    expect(res).toEqual({ status: 400, body: { ok: false, error: 'Email inválido' } })
    expect(outbox.sent).toHaveLength(0)
  })

  it('answers 500 with a generic error when the email provider fails', async () => {
    const failing = async () => {
      throw new Error('resend: invalid api key re_secret')
    }
    const res = await setup(failing)({ method: 'POST', body: validBody })

    expect(res).toEqual({ status: 500, body: { ok: false, error: 'No se pudo enviar el mensaje' } })
  })
})

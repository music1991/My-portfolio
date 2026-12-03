'use strict'

const isBlank = value => typeof value !== 'string' || value.trim() === ''

/** Email headers must stay on one line: collapse any line break into a space. */
const oneLine = value => value.replace(/[\r\n]+/g, ' ').trim()

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const HTML_ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => HTML_ENTITIES[char])

const OPTIONAL_FIELDS = [
  ['company', 'Empresa'],
  ['projectType', 'Tipo de proyecto'],
  ['budget', 'Presupuesto'],
  ['timeline', 'Timeline'],
]

const renderEmail = form => `
  <div style="font-family:system-ui;line-height:1.5">
    <h2>Nuevo mensaje desde el Portafolio</h2>
    <p><b>Nombre:</b> ${escapeHtml(form.name)}</p>
    <p><b>Email:</b> ${escapeHtml(form.email)}</p>
    ${OPTIONAL_FIELDS.filter(([key]) => !isBlank(form[key]))
      .map(([key, label]) => `<p><b>${label}:</b> ${escapeHtml(form[key])}</p>`)
      .join('\n    ')}
    <p><b>Mensaje:</b><br/>${escapeHtml(form.message).replace(/\n/g, '<br/>')}</p>
  </div>
`

function createContactHandler({ sendEmail, from, to, logger = console }) {
  return async function handleContact({ method, body }) {
    if (method !== 'POST') return { status: 405, body: { ok: false, error: 'Method Not Allowed' } }

    const form = body || {}
    if ([form.name, form.email, form.message].some(isBlank)) {
      return { status: 400, body: { ok: false, error: 'Campos requeridos' } }
    }
    if (!EMAIL_PATTERN.test(form.email.trim())) {
      return { status: 400, body: { ok: false, error: 'Email inválido' } }
    }

    try {
      const { id } = await sendEmail({
        from,
        to,
        replyTo: form.email.trim(),
        subject: `Portafolio | Nuevo mensaje: ${oneLine(form.name)}`,
        html: renderEmail(form),
      })
      return { status: 200, body: { ok: true, id } }
    } catch (error) {
      logger.error('[contact] email provider failed:', error)
      return { status: 500, body: { ok: false, error: 'No se pudo enviar el mensaje' } }
    }
  }
}

/**
 * Adapter for the real provider. The client is created on first send, so a missing
 * RESEND_API_KEY becomes a logged 500 instead of crashing the server on boot.
 * Resend reports failures in `error` instead of throwing.
 */
function createResendSender(apiKey) {
  let resend
  return async function sendEmail(email) {
    if (!resend) {
      const { Resend } = require('resend')
      resend = new Resend(apiKey)
    }
    const { data, error } = await resend.emails.send(email)
    if (error) throw new Error(`Resend: ${error.message || JSON.stringify(error)}`)
    return { id: data?.id ?? null }
  }
}

module.exports = { createContactHandler, createResendSender }

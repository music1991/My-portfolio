import contact from '../server/lib/contact.cjs';

const { createContactHandler, createResendSender } = contact;

const handleContact = createContactHandler({
  sendEmail: createResendSender(process.env.RESEND_API_KEY),
  from: process.env.EMAIL_FROM,
  to: process.env.TO_EMAIL,
});

/** Vercel serverless adapter: same behaviour as the Express server's /api/contact. */
export default async function handler(req, res) {
  const { status, body } = await handleContact({ method: req.method, body: req.body });
  return res.status(status).json(body);
}

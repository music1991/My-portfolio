export default function handler(req, res) {
  res.status(200).json({ ok: true, hasKey: Boolean(process.env.RESEND_API_KEY) });
}

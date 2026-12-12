import { addEnquiry } from '../server/store.js'

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const result = addEnquiry(req.body || {})
  if (result.error) {
    return res.status(result.statusCode).json({ error: result.error })
  }

  return res.status(201).json({ ok: true, enquiry: result.record })
}

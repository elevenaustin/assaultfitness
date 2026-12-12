import { createSessionToken, verifyActivationCode } from '../../server/store.js'

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  if (!verifyActivationCode(req.body?.code)) {
    return res.status(401).json({ error: 'Invalid activation code.' })
  }

  return res.status(200).json({ ok: true, token: createSessionToken() })
}

import { extractBearerToken, readEnquiries, verifySessionToken } from '../../server/store.js'

export default function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const token = extractBearerToken(req)
  if (!verifySessionToken(token)) {
    return res.status(401).json({ error: 'Unauthorized. Please enter activation code.' })
  }

  return res.status(200).json({ ok: true, enquiries: readEnquiries() })
}

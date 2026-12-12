import {
  deleteEnquiry,
  extractBearerToken,
  updateEnquiryStatus,
  verifySessionToken,
} from '../../../server/store.js'

export default function handler(req, res) {
  const token = extractBearerToken(req)
  if (!verifySessionToken(token)) {
    return res.status(401).json({ error: 'Unauthorized. Please enter activation code.' })
  }

  const { id } = req.query
  const enquiryId = Array.isArray(id) ? id[0] : id

  if (req.method === 'PATCH') {
    const result = updateEnquiryStatus(enquiryId, req.body || {})
    if (result.error) {
      return res.status(result.statusCode).json({ error: result.error })
    }
    return res.status(200).json({ ok: true, enquiry: result.record })
  }

  if (req.method === 'DELETE') {
    const result = deleteEnquiry(enquiryId)
    if (result.error) {
      return res.status(result.statusCode).json({ error: result.error })
    }
    return res.status(200).json({ ok: true })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}

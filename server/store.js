import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const DEFAULT_ACTIVATION_CODE = 'AF202601'
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000
const VALID_STATUSES = new Set(['new', 'contacted', 'joined', 'archived'])

// Ephemeral fallback secret per process if ADMIN_SESSION_SECRET is not set.
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  crypto.createHash('sha256').update(`assault-fitness-${process.env.ADMIN_ACTIVATION_CODE || DEFAULT_ACTIVATION_CODE}`).digest('hex')

function resolveDataFile() {
  const localDir = path.resolve(process.cwd(), 'server', 'data')
  try {
    fs.mkdirSync(localDir, { recursive: true })
    const probe = path.join(localDir, '.write-probe')
    fs.writeFileSync(probe, 'ok')
    fs.unlinkSync(probe)
    return path.join(localDir, 'enquiries.json')
  } catch {
    return '/tmp/assault-fitness-enquiries.json'
  }
}

const DATA_FILE = resolveDataFile()

export function getActivationCode() {
  return process.env.ADMIN_ACTIVATION_CODE || DEFAULT_ACTIVATION_CODE
}

export function verifyActivationCode(candidate) {
  const expected = getActivationCode()
  const a = Buffer.from(String(candidate || '').trim())
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export function createSessionToken() {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS,
  }
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url')
  return `${encoded}.${sig}`
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return false
  }
  const [encoded, sig] = token.split('.')
  if (!encoded || !sig) return false

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url')

  const a = Buffer.from(sig)
  const b = Buffer.from(expectedSig)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false
  }

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'))
    return payload.role === 'admin' && typeof payload.exp === 'number' && payload.exp > Date.now()
  } catch {
    return false
  }
}

export function extractBearerToken(req) {
  const header = req.headers?.authorization || req.headers?.Authorization || ''
  if (typeof header === 'string' && header.startsWith('Bearer ')) {
    return header.slice(7).trim()
  }
  return ''
}

export function readEnquiries() {
  try {
    if (!fs.existsSync(DATA_FILE)) return []
    const raw = fs.readFileSync(DATA_FILE, 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeEnquiries(list) {
  const dir = path.dirname(DATA_FILE)
  fs.mkdirSync(dir, { recursive: true })
  const tmpFile = `${DATA_FILE}.${process.pid}.tmp`
  fs.writeFileSync(tmpFile, JSON.stringify(list, null, 2), 'utf8')
  fs.renameSync(tmpFile, DATA_FILE)
}

export function addEnquiry(input) {
  const fullName = String(input?.fullName || '').trim()
  const phone = String(input?.phone || '').trim()
  const digits = phone.replace(/\D/g, '')

  if (fullName.length < 2) {
    return { error: 'Name must be at least 2 characters.', statusCode: 400 }
  }
  if (digits.length < 10) {
    return { error: 'Please provide a valid 10-digit phone number.', statusCode: 400 }
  }

  const record = {
    id: `AF-${Date.now().toString().slice(-5)}-${crypto.randomBytes(1).toString('hex').toUpperCase()}`,
    mode: input?.mode === 'general' ? 'general' : 'plans',
    type:
      input?.mode === 'general'
        ? 'General Enquiry'
        : 'Unlock Membership Plan Details',
    fullName: fullName.slice(0, 120),
    phone: phone.slice(0, 32),
    goal: String(input?.goal || 'Strength & Muscle').slice(0, 80),
    timeWindow: String(input?.timeWindow || 'Morning · 5 AM – 11 AM').slice(0, 80),
    notes: String(input?.notes || '').trim().slice(0, 500),
    status: 'new',
    createdAt: new Date().toISOString(),
  }

  const list = readEnquiries()
  list.unshift(record)
  writeEnquiries(list)

  return { record, statusCode: 201 }
}

export function updateEnquiryStatus(id, patch) {
  const list = readEnquiries()
  const idx = list.findIndex((item) => item.id === id)
  if (idx === -1) {
    return { error: 'Enquiry not found.', statusCode: 404 }
  }

  const next = { ...list[idx] }
  if (patch?.status !== undefined) {
    if (!VALID_STATUSES.has(patch.status)) {
      return { error: 'Invalid status value.', statusCode: 400 }
    }
    next.status = patch.status
  }
  if (patch?.adminNote !== undefined) {
    next.adminNote = String(patch.adminNote).trim().slice(0, 500)
  }
  next.updatedAt = new Date().toISOString()

  list[idx] = next
  writeEnquiries(list)
  return { record: next, statusCode: 200 }
}

export function deleteEnquiry(id) {
  const list = readEnquiries()
  const filtered = list.filter((item) => item.id !== id)
  if (filtered.length === list.length) {
    return { error: 'Enquiry not found.', statusCode: 404 }
  }
  writeEnquiries(filtered)
  return { deleted: true, statusCode: 200 }
}

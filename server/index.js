import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {
  addEnquiry,
  createSessionToken,
  deleteEnquiry,
  extractBearerToken,
  readEnquiries,
  updateEnquiryStatus,
  verifyActivationCode,
  verifySessionToken,
} from './store.js'

const PORT = Number(process.env.PORT) || 4174
const HOST = process.env.HOST || '0.0.0.0'
const DIST_DIR = path.resolve(process.cwd(), 'dist')

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.ico': 'image/x-icon',
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  res.end(JSON.stringify(data))
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ''
    req.on('data', (chunk) => {
      raw += chunk
      if (raw.length > 100_000) {
        reject(new Error('Payload too large'))
        req.destroy()
      }
    })
    req.on('end', () => {
      if (!raw) return resolve({})
      try {
        resolve(JSON.parse(raw))
      } catch {
        reject(new Error('Invalid JSON body'))
      }
    })
    req.on('error', reject)
  })
}

function serveStaticFile(reqPath, res) {
  if (!fs.existsSync(DIST_DIR)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end('Build directory not found. Run npm run build first.')
    return
  }

  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '')
  let filePath = path.join(DIST_DIR, safePath === '/' ? 'index.html' : safePath)

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    // SPA fallback so /admin2026 and deep routes render index.html
    filePath = path.join(DIST_DIR, 'index.html')
  }

  const ext = path.extname(filePath).toLowerCase()
  const contentType = MIME_TYPES[ext] || 'application/octet-stream'

  res.writeHead(200, { 'Content-Type': contentType })
  fs.createReadStream(filePath).pipe(res)
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
  const pathname = url.pathname

  try {
    // Public: Submit a new enquiry / membership plan access request
    if (pathname === '/api/enquiries' && req.method === 'POST') {
      const body = await readJsonBody(req)
      const result = addEnquiry(body)
      if (result.error) {
        return sendJson(res, result.statusCode, { error: result.error })
      }
      return sendJson(res, 201, { ok: true, enquiry: result.record })
    }

    // Admin Auth: Verify Activation Code
    if (pathname === '/api/admin/auth' && req.method === 'POST') {
      const body = await readJsonBody(req)
      if (!verifyActivationCode(body?.code)) {
        return sendJson(res, 401, { error: 'Invalid activation code.' })
      }
      const token = createSessionToken()
      return sendJson(res, 200, { ok: true, token })
    }

    // Admin Protected: List all registered enquiries
    if (pathname === '/api/admin/enquiries' && req.method === 'GET') {
      const token = extractBearerToken(req)
      if (!verifySessionToken(token)) {
        return sendJson(res, 401, { error: 'Unauthorized. Please enter activation code.' })
      }
      const enquiries = readEnquiries()
      return sendJson(res, 200, { ok: true, enquiries })
    }

    // Admin Protected: Update or delete specific enquiry
    if (pathname.startsWith('/api/admin/enquiries/')) {
      const token = extractBearerToken(req)
      if (!verifySessionToken(token)) {
        return sendJson(res, 401, { error: 'Unauthorized. Please enter activation code.' })
      }

      const id = decodeURIComponent(pathname.replace('/api/admin/enquiries/', ''))

      if (req.method === 'PATCH') {
        const body = await readJsonBody(req)
        const result = updateEnquiryStatus(id, body)
        if (result.error) {
          return sendJson(res, result.statusCode, { error: result.error })
        }
        return sendJson(res, 200, { ok: true, enquiry: result.record })
      }

      if (req.method === 'DELETE') {
        const result = deleteEnquiry(id)
        if (result.error) {
          return sendJson(res, result.statusCode, { error: result.error })
        }
        return sendJson(res, 200, { ok: true })
      }
    }

    if (pathname.startsWith('/api/')) {
      return sendJson(res, 404, { error: 'API endpoint not found.' })
    }

    serveStaticFile(pathname, res)
  } catch (err) {
    sendJson(res, 400, { error: err?.message || 'Bad request' })
  }
})

server.listen(PORT, HOST, () => {
  console.log(`Assault Fitness server listening on http://${HOST}:${PORT}`)
})

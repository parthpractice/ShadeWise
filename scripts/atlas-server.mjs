// A single-user, loopback-only renderer gateway. No incoming URL is sent to Google.
// Only follow child links from Google-issued 3D Tiles documents for the active session.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, extname } from 'node:path'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { Buffer } from 'node:buffer'
const host = 'https://tile.googleapis.com'
const root = host + '/v1/3dtiles/root.json'
const directory = fileURLToPath(new URL('../dist/', import.meta.url))
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.txt': 'text/plain',
}
const send = (r, status, body = '', mime = 'text/plain') => {
  r.writeHead(status, {
    'Content-Type': mime,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'X-Frame-Options': 'DENY',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Cross-Origin-Resource-Policy': 'same-origin',
  })
  r.end(body)
}
async function limited(response, max) {
  if (!response.ok || Number(response.headers.get('content-length')) > max) {
    await response.body?.cancel()
    throw Error('Unavailable')
  }
  const parts = []
  let size = 0
  for await (const part of response.body) {
    size += part.length
    if (size > max) throw Error('Too large')
    parts.push(part)
  }
  return Buffer.concat(parts)
}
export function makeGateway(apiKey, request = globalThis.fetch) {
  const routes = new Map()
  let session = '',
    started = 0,
    requests = 0,
    opening = false
  const register = (input, base) => {
    if (typeof input !== 'string' || input.length > 8192 || routes.size >= 80000)
      throw Error('Invalid child')
    const u = new URL(input, base)
    if (
      u.origin !== host ||
      u.username ||
      u.password ||
      u.hash ||
      !u.pathname.startsWith('/v1/3dtiles/') ||
      u.pathname === new URL(root).pathname ||
      !/[.](json|glb|b3dm)$/i.test(u.pathname)
    )
      throw Error('Untrusted child')
    u.searchParams.delete('key')
    if (u.searchParams.get('session')) session = u.searchParams.get('session')
    const id = '/atlas-api/content/' + randomUUID() + extname(u.pathname)
    routes.set(id, u.href)
    return id
  }
  function rewrite(doc, base) {
    if (!doc?.root || !doc.asset || !doc.asset.version) throw Error('Invalid tileset')
    const stack = [doc.root]
    let count = 0
    while (stack.length) {
      const t = stack.pop()
      if (!t || ++count > 80000) throw Error('Invalid tileset')
      for (const c of [t.content, ...(t.contents ?? [])]) {
        if (!c) continue
        c.uri = register(c.uri ?? c.url, base)
        delete c.url
      }
      if (t.children) for (const child of t.children) stack.push(child)
    }
    const out = JSON.stringify(doc)
    if (out.includes(apiKey)) throw Error('Refused secret')
    return out
  }
  return async (route, r) => {
    if (route === '/atlas-api/status')
      return send(r, 200, JSON.stringify({ enabled: Boolean(apiKey) }), 'application/json')
    if (!apiKey) return send(r, 503)
    const start = route === '/atlas-api/root.json'
    if (start && (opening || Date.now() - started < 15000)) return send(r, 429)
    if (!start && (!routes.has(route) || Date.now() - started > 3 * 3600000 || requests >= 30000))
      return send(r, 410)
    if (start) {
      opening = true
      started = Date.now()
      requests = 0
      routes.clear()
      session = ''
    }
    const epoch = started
    try {
      const ref = start ? root : routes.get(route)
      const u = new URL(ref)
      if (!start && session && !u.searchParams.has('session'))
        u.searchParams.set('session', session)
      u.searchParams.set('key', apiKey)
      requests++
      const res = await request(u, {
        redirect: 'error',
        signal: globalThis.AbortSignal.timeout(24000),
        headers: { 'Cache-Control': 'no-store' },
      })
      if (!res.ok) {
        await res.body?.cancel()
        return send(r, [400, 401, 403, 404, 429].includes(res.status) ? res.status : 502)
      }
      const json = u.pathname.endsWith('.json')
      const data = await limited(res, json ? 16 * 1024 * 1024 : 28 * 1024 * 1024)
      if (epoch !== started) return send(r, 410)
      if (json)
        return send(r, 200, rewrite(JSON.parse(data.toString('utf8')), ref), 'application/json')
      if (!['glTF', 'b3dm'].includes(data.toString('ascii', 0, 4)) || data.includes(apiKey))
        return send(r, 502)
      return send(r, 200, data, 'application/octet-stream')
    } catch {
      return send(r, 502)
    } finally {
      if (start) opening = false
    }
  }
}
export function createAtlasServer(apiKey, request) {
  const gateway = makeGateway(apiKey, request)
  const server = createServer(async (q, r) => {
    try {
      const origin = '127.0.0.1:' + server.address().port
      if (
        q.method !== 'GET' ||
        q.headers.host !== origin ||
        q.url.includes('?') ||
        q.url.includes('..')
      )
        return send(r, 403)
      if (q.url.startsWith('/atlas-api/')) {
        if (
          q.headers['x-atlas-view'] !== '1' ||
          (q.headers['sec-fetch-site'] && q.headers['sec-fetch-site'] !== 'same-origin') ||
          (q.headers.origin && q.headers.origin !== 'http://' + origin)
        )
          return send(r, 403)
        return await gateway(q.url, r)
      }
      const path = q.url === '/' ? '/atlas.html' : q.url
      if (
        !/^\/(index\.html|decision\.html|atlas\.html|impact\.html|intelligence\.html|THIRD-PARTY\.txt|(?:assets|draco)\/[a-zA-Z0-9._-]+)$/.test(
          path,
        ) ||
        !types[extname(path)]
      )
        return send(r, 404)
      const bytes = await readFile(resolve(directory, path.slice(1)))
      return send(r, 200, bytes, types[extname(path)])
    } catch {
      return send(r, 404)
    }
  })
  return server
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const key = process.env.SHADEWISE_MAP_TILES_KEY?.trim()
  delete process.env.SHADEWISE_MAP_TILES_KEY
  const server = createAtlasServer(key)
  server.on('error', () => {
    console.error('Could not start Atlas Pro. Close the other Atlas Pro window and try again.')
    process.exitCode = 1
  })
  server.listen(4196, '127.0.0.1', () =>
    console.log(
      'ShadeWise Atlas Pro   http://127.0.0.1:4196/   ' +
        (key ? 'Google viewer configured' : 'Planning only') +
        '   Ctrl+C to stop.',
    ),
  )
}

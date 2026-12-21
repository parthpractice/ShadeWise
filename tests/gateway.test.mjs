import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { createAtlasServer } from '../scripts/atlas-server.mjs'
const headers = { 'x-atlas-view': '1' }
async function fixture(t, key, request) {
  const server = createAtlasServer(key, request)
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
  t.after(() => {
    server.closeAllConnections()
    server.close()
  })
  return (route, h = headers) =>
    globalThis.fetch('http://127.0.0.1:' + server.address().port + route, { headers: h })
}
test('gateway never requests Google without a key and rejects cross-site or non-app access', async (t) => {
  const read = await fixture(t, '', () => assert.fail())
  assert.equal((await read('/atlas-api/root.json')).status, 503)
  assert.deepEqual(await (await read('/atlas-api/status')).json(), { enabled: false })
  assert.equal((await read('/atlas-api/root.json', {})).status, 403)
  assert.equal(
    (await read('/atlas-api/root.json', { ...headers, origin: 'https://example.invalid' })).status,
    403,
  )
  assert.equal((await read('/.env')).status, 404)
  assert.equal((await read('/atlas-api/root.json?key=bad')).status, 403)
})
test('only Google-issued children are routed and an inherited provider session stays on server', async (t) => {
  const key = randomUUID(),
    session = randomUUID(),
    calls = []
  const read = await fixture(t, key, async (u, init) => {
    calls.push([u, init])
    if (u.pathname.endsWith('.glb')) return new globalThis.Response('glTFpayload')
    return globalThis.Response.json({
      asset: { version: '1.0' },
      root: {
        content: {
          uri: u.pathname.endsWith('root.json')
            ? '/v1/3dtiles/datasets/test/child.json?session=' + session
            : '/v1/3dtiles/datasets/test/part.glb',
        },
      },
    })
  })
  const r = await read('/atlas-api/root.json')
  assert.equal(r.headers.get('cache-control'), 'no-store')
  const doc = await r.text()
  assert(!doc.includes(key) && !doc.includes(session))
  const child = await (await read(JSON.parse(doc).root.content.uri)).json()
  assert.equal(await (await read(child.root.content.uri)).text(), 'glTFpayload')
  assert.equal(calls.length, 3)
  assert(
    calls.every(
      ([u, init]) =>
        u.origin === 'https://tile.googleapis.com' &&
        u.searchParams.get('key') === key &&
        init.redirect === 'error',
    ),
  )
  assert.equal(calls[2][0].searchParams.get('session'), session)
  assert.equal((await read('/atlas-api/content/bad.glb')).status, 410)
  assert.equal((await read('/atlas-api/root.json')).status, 429)
})
test('external redirect targets, provider text and oversized content are never relayed', async (t) => {
  for (const resp of [
    globalThis.Response.json({
      asset: { version: '1.1' },
      root: { content: { uri: 'https://example.invalid/data.glb' } },
    }),
    new globalThis.Response('private', { status: 403 }),
    new globalThis.Response('huge', { headers: { 'content-length': '90000000' } }),
  ]) {
    const read = await fixture(t, randomUUID(), async () => resp)
    const r = await read('/atlas-api/root.json')
    assert.equal(await r.text(), '')
    assert(!r.ok)
  }
})

// Produce both a hosted static bundle and a single offline HTML file from one build.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { basename } from 'node:path'
const read = (p) => readFileSync(p, 'utf8')
const html = read('dist/index.html')
const jsTag = html.match(/<script [^>]*src="\.\/assets\/([\w.-]+\.js)"[^>]*><\/script>/)
const cssTag = html.match(/<link [^>]*href="\.\/assets\/([\w.-]+\.css)"[^>]*>/)
if (!jsTag || !cssTag) throw Error('Unexpected build layout. Cannot package the planner.')
const js = read('dist/assets/' + jsTag[1])
  .replaceAll(/<\/script/gi, '<\\/script')
  .replaceAll('\r\n', '\n')
const css = read('dist/assets/' + cssTag[1])
  .replace(/url\(["']?[^)'"\s]+\.woff2["']?\)/g, (match) => {
    const file = basename(match.slice(4, -1).replaceAll(/["']/g, ''))
    const data = readFileSync('dist/assets/' + file).toString('base64')
    return 'url(data:font/woff2;base64,' + data + ')'
  })
  .replaceAll('\r\n', '\n')
if (css.includes('.woff2') || /<\/style/i.test(css))
  throw Error('Unexpected style resource in release.')
const packages = [
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  '@fontsource-variable/dm-sans',
  'three',
  '3d-tiles-renderer',
  '@mapbox/point-geometry',
  'pbf',
  'fflate',
  'protocol-buffers-schema',
  '@mapbox/vector-tile',
]
const notices =
  packages
    .map(
      (n) =>
        n +
        '\n' +
        read('node_modules/' + n + (n === '@mapbox/vector-tile' ? '/LICENSE.txt' : '/LICENSE')),
    )
    .join('\n\n') +
  '\n\npmtiles\n' +
  read('docs/PMTiles-LICENSE.txt') +
  '\n\nDraco decoder. Copyright The Draco Authors. Apache License 2.0 as reproduced above for 3d-tiles-renderer. https://github.com/google/draco\nGoogle Maps logo © Google. Used for attribution only.\n'
mkdirSync('dist/draco', { recursive: true })
for (const file of ['draco_wasm_wrapper.js', 'draco_decoder.wasm'])
  copyFileSync('node_modules/three/examples/jsm/libs/draco/gltf/' + file, 'dist/draco/' + file)
const restriction =
  "default-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; connect-src https://storage.googleapis.com/storage/v1/b/open-buildings-temporal-data/o/ https://overturemaps-extras-us-west-2.s3.us-west-2.amazonaws.com https://tiles.openfreemap.org https://photon.komoot.io https://server.arcgisonline.com https://static.arcgis.com; img-src data: blob:; font-src 'self' data:; "
const hosted =
  restriction.replace('connect-src ', "connect-src 'self' blob: data: ") +
  "script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:; style-src 'self'"
function withPolicy(source, policy) {
  return source.replace(
    '<meta charset="UTF-8" />',
    () =>
      '<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="' +
      policy +
      '" />',
  )
}
const hash = (value) => "'sha256-" + createHash('sha256').update(value).digest('base64') + "'"
const offline = withPolicy(
  html,
  restriction + 'script-src ' + hash(js) + '; style-src ' + hash(css),
)
  .replace(jsTag[0], () => '<script type="module">' + js + '</script>')
  .replace(cssTag[0], () => '<style>' + css + '</style>')
  .replace(
    '</body>',
    () =>
      '<template id="third-party-notices">' +
      notices.replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
      '</template></body>',
  )
if (!offline.includes('http-equiv="Content-Security-Policy"') || offline.includes('src="./assets/'))
  throw Error('Missing offline security policy or unresolved assets.')
writeFileSync('dist/atlas.html', withPolicy(html, hosted))
writeFileSync('dist/THIRD-PARTY.txt', notices)
writeFileSync(
  'dist/_headers',
  [
    '/*',
    '  X-Frame-Options: DENY',
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: no-referrer',
    '  Permissions-Policy: geolocation=(), camera=(), microphone=()',
    '  Content-Security-Policy: ' + hosted + "; frame-ancestors 'none'",
    '',
  ].join('\n'),
)
mkdirSync('release', { recursive: true })
writeFileSync('release/ShadeWise.html', offline)
const impact = offline
  .replace(/<html\b/i, '<html data-impact')
  .replace(/<title>.*?<\/title>/, '<title>ShadeWise Impact — School planning studio</title>')
if (!impact.includes('<html data-impact')) throw Error('Missing impact entry point.')
writeFileSync('release/ShadeWise-Impact.html', impact)
writeFileSync('dist/impact.html', withPolicy(html, hosted).replace(/<html\b/i, '<html data-impact'))
function intelligencePage(page) {
  return page
    .replace(/<html\b/i, '<html data-impact data-intelligence')
    .replace(/<title>.*?<\/title>/, '<title>ShadeWise Intelligence — Annual shade strategy</title>')
}
writeFileSync('release/ShadeWise-Intelligence.html', intelligencePage(offline))
writeFileSync('dist/intelligence.html', intelligencePage(withPolicy(html, hosted)))
function decisionPage(page) {
  return page
    .replace(/<html\b/i, '<html data-decision')
    .replace(
      /<title>.*?<\/title>/,
      '<title>ShadeWise Decision Intelligence — School investment planner</title>',
    )
}
writeFileSync('release/ShadeWise-Decision-Intelligence.html', decisionPage(offline))
const home = decisionPage(withPolicy(html, hosted))
writeFileSync('dist/index.html', home)
writeFileSync('dist/decision.html', home)
console.log('Packaged Decision Intelligence, annual, study-day and Atlas workspaces')

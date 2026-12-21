import { spawn } from 'node:child_process'
import { stdin, stdout } from 'node:process'
import { createAtlasServer } from './atlas-server.mjs'
// Do not display or persist a key. No command-line arguments or shell history.
export async function promptKey() {
  if (!stdin.isTTY) return ''
  stdout.write('Restricted Google Map Tiles key (hidden). Press Enter to skip: ')
  stdin.setRawMode(true)
  stdin.setEncoding('utf8')
  let key = ''
  try {
    return await new Promise((resolve) => {
      const read = (chunk) => {
        for (const char of chunk) {
          if (char === '\r' || char === '\n' || char === '\u0003') {
            stdin.off('data', read)
            resolve(char === '\u0003' ? null : key)
            return
          }
          if (char === '\b' || char === '\u007f') key = key.slice(0, -1)
          else if (/[\w-]/.test(char) && key.length < 128) key += char
        }
      }
      stdin.on('data', read)
    })
  } finally {
    if (stdin.isTTY) stdin.setRawMode(false)
    stdin.pause()
    stdout.write('\n')
  }
}
console.log(
  'ShadeWise Atlas Pro | Local session only. A Google session can incur charges when started in the viewer.',
)
const key = await promptKey()
if (key === null) process.exit(0)
if (key && key.length < 15) {
  console.error('The value looks incomplete. Restart the launcher to try again.')
  process.exit(1)
}
const port = process.argv.includes('--test-port') ? 0 : 4196
const server = createAtlasServer(key)
server.on('error', () => {
  console.error('Unable to start. Close any running Atlas Pro session and retry.')
  process.exitCode = 1
})
server.listen(port, '127.0.0.1', () => {
  const address = 'http://127.0.0.1:' + server.address().port + '/' + (key ? '#google' : '')
  console.log('Open ' + address + ' in your browser. Close this window when finished.')
  if (process.platform === 'win32' && !process.argv.includes('--no-browser'))
    spawn('rundll32.exe', ['url.dll,FileProtocolHandler', address], {
      windowsHide: true,
      stdio: 'ignore',
    }).on('error', () => console.log('Open the local address shown above.'))
})

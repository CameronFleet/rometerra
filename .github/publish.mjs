// Standalone Vibetropolis publisher. No dependencies or code from the build execute in this job.
import { appendFileSync, readdirSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { setTimeout as sleep } from 'node:timers/promises'
const env = process.env
const id = env.GAME_ID
if (!/^[a-z0-9-]{2,40}$/.test(id)) throw Error('Set GAME_ID')
const origin = 'https://vibetropolis.com'
const url = origin + '/api/games/' + id
const summary = text => {
  console.log(text)
  appendFileSync(env.GITHUB_STEP_SUMMARY, text + '\n\n')
}
const oidc = new URL(env.ACTIONS_ID_TOKEN_REQUEST_URL)
oidc.searchParams.set('audience', url)
const opts = () => ({ redirect: 'error', signal: AbortSignal.timeout(90000) })
const proof = await fetch(oidc, { ...opts(), headers: { Authorization: 'Bearer ' + env.ACTIONS_ID_TOKEN_REQUEST_TOKEN } })
if (!proof.ok) throw Error('GitHub OIDC unavailable')
let token = (await proof.json()).value
async function request(path, body) {
  const part = Buffer.isBuffer(body)
  const r = await fetch(url + path, {
    ...opts(), method: part ? 'PUT' : body ? 'POST' : 'GET',
    headers: { Origin: origin, Authorization: 'Bearer ' + token, 'Content-Type': part ? 'application/octet-stream' : 'application/json' },
    body: part ? body : JSON.stringify(body),
  })
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw Error('Publishing HTTP ' + r.status + ' ' + (data.say || 'Check My games'))
  return data
}
token = (await request('/oidc', {})).token
if (!token) throw Error('Missing publishing grant')
const game = await request('')
const { alreadySubmitted, nextAvailableAt } = game.automation
summary('## ' + id + ' · ' + env.GITHUB_SHA.slice(0, 12) + ' · active v' + game.activeVersion)
if (!game.activeVersion) throw Error('Publish the first version in My games')
if (alreadySubmitted) summary('Already submitted · ' + game.status)
else if (nextAvailableAt) summary('Deferred until ' + new Date(nextAvailableAt).toISOString() + '. The hourly run will take the latest commit.')
else if (['queued', 'reviewing', 'held', 'escalated', 'approved'].includes(game.status)) summary('Waiting for earlier review · ' + game.status)
else if (process.argv[2] === 'check') {
  appendFileSync(env.GITHUB_OUTPUT, 'version=' + game.activeVersion + '\n')
  summary('Ready to build')
} else if (process.argv[2] === 'submit') {
  if (Number(env.FROM_VERSION) !== game.activeVersion) throw Error('Live version changed. Rebuild against the new version.')
  const files = []
  const size = 1024 * 1024
  function walk(dir) {
    for (const item of readdirSync('dist/' + dir, { withFileTypes: true })) {
      const name = dir + item.name
      if (item.isDirectory()) walk(name + '/')
      else {
        if (!item.isFile()) throw Error('Only regular files are supported')
        const bytes = readFileSync('dist/' + name)
        const parts = []
        for (let i = 0; i < bytes.length; i += size)
          parts.push(createHash('sha256').update(bytes.subarray(i, i + size)).digest('hex'))
        files.push({ name: 'build/' + name, size: bytes.length, parts })
      }
    }
  }
  walk('')
  files.sort((a, b) => a.name < b.name ? -1 : 1)
  const session = await request('/uploads', { files })
  if (session.submitted) summary('Identical package already submitted · ' + game.status)
  else {
    const { upload } = session
    const done = new Set(session.received)
    for (const [i, f] of files.entries()) {
      const data = readFileSync('dist/' + f.name.slice(6))
      for (let j = 0; j < f.parts.length; j++)
        if (!done.has(i + '-' + j)) await request('/uploads/' + upload + '/' + i + '/' + j, data.subarray(j * size, (j + 1) * size))
    }
    const candidate = await request('/versions', { upload, from: game.activeVersion, request: upload, rights: true, terms: '1' })
    const v = candidate.candidateVersion
    summary('Submitted v' + v + ' · ' + files.length + ' files')
    let result = candidate
    while (['queued', 'reviewing'].includes(result.status)) {
      await sleep(15000)
      result = await request('')
      if (result.candidateVersion !== v) throw Error('Review superseded')
    }
    if (result.status !== 'live' || result.activeVersion !== v) {
      summary('Review · ' + result.status + ' · see My games for findings')
      throw Error('Release remains private')
    }
    for (let n = 0; n < 12; n++) {
      const catalog = await fetch(origin + '/games/list.json', opts())
      if (catalog.ok && (await catalog.json()).some(g => g.id === id && g.community && g.release.version === v)) {
        summary('Verified public v' + v)
        process.exit(0)
      }
      await sleep(5000)
    }
    throw Error('Approved version missing from the public catalogue')
  }
} else throw Error('Use check or submit')

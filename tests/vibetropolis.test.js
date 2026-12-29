// Exercise the actual publisher in a disposable directory. No credentials or network.
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const publisher = fileURLToPath(new URL('../.github/publish.mjs', import.meta.url))
const mock = `
import assert from 'node:assert/strict'
let parts = 0, submitted = false
globalThis.fetch = async (url, opts) => {
  const path = new URL(url).pathname
  if (path === '/') return Response.json({value:'proof'})
  if (path.endsWith('/oidc')) return Response.json({token:'grant'})
  if (path.endsWith('/mock')) return Response.json({activeVersion:3, status:'live',
    automation:{nextAvailableAt:process.env.DEFER ? Date.now()+120000 : null}})
  if (path.endsWith('/uploads')) {
    assert.equal(JSON.parse(opts.body).files[0].name,'build/index.html')
    return Response.json({upload:'demo',received:[]})
  }
  if (path.endsWith('/versions')) {
    assert.equal(parts,2)
    assert.equal(JSON.parse(opts.body).from,3)
    submitted = true
    return Response.json({candidateVersion:4,activeVersion:4,status:'live'})
  }
  if (path.endsWith('/games/list.json')) {
    assert(submitted)
    return Response.json([{id:'mock',community:'f'.repeat(64),release:{version:4}}])
  }
  assert.equal(opts.method,'PUT')
  parts++
  return Response.json({})
}
`

test('Vibetropolis defers busy days, uploads chunks and checks the public version', () => {
  const cwd = mkdtempSync(join(tmpdir(),'rome-publish-'))
  try {
    mkdirSync(join(cwd,'dist'))
    writeFileSync(join(cwd,'dist/index.html'),Buffer.alloc(1048577))
    writeFileSync(join(cwd,'mock.mjs'),mock)
    const run = (command, extra={}) => {
      const result = spawnSync(process.execPath,['--import','./mock.mjs',publisher,command], {
        cwd, encoding:'utf8', env:{GAME_ID:'mock', GITHUB_SHA:'f'.repeat(40), GITHUB_OUTPUT:'job.txt',
          GITHUB_STEP_SUMMARY:'summary.md', ACTIONS_ID_TOKEN_REQUEST_URL:'https://local.invalid',
          FROM_VERSION:'3', ...extra}
      })
      assert.equal(result.status,0,result.stderr)
      return result.stdout
    }
    assert.match(run('check',{DEFER:'1'}),/Deferred until/)
    assert.match(run('check'),/Ready to build/)
    assert.equal(readFileSync(join(cwd,'job.txt'),'utf8'),'version=3\n')
    assert.match(run('submit'),/Verified public v4/)
  } finally { rmSync(cwd,{recursive:true,force:true}) }
})

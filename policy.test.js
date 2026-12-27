import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import test from 'node:test'
import { apply, inventory, targetFor } from './index.js'
import { projectCatalog, skillToolDenial } from './catalog.js'
import { canonicalSpelling, emptyState, matchingManual, parseRules, revisionStore } from './rules.js'
import { randomUUID } from 'node:crypto'

function user(kind, extra = {}) {
  return { id: randomUUID(), role: 'user', source: { kind, ...extra }, content: [{ type: 'text', text: 'original' }] }
}
const skills = ['paper-review', 'paper-write', 'drawing']
const catalog = (names = skills, extra = {}) => user('skill-catalog', {
  form: 'catalog', entries: names.map(name => ({ name, description: `${name} <description>` })), ...extra,
})
const rule = (match = {}, extras = {}) => ({ id: randomUUID(), label: 'Test', enabled: true, skills: skills.slice(0, 2), mode: 'manual', match, ...extras })

async function harnessSession() {
  if (!process.env.DSH_INSTALL_DIR) return
  const req = createRequire(join(process.env.DSH_INSTALL_DIR, 'package.json'))
  const base = await import(pathToFileURL(req.resolve('@deepseek-ai/dsh-session')))
  if (base.Session?.create) return () => base.Session.create('test-skill-policy')
  const [store, data] = await Promise.all([
    import(pathToFileURL(req.resolve('@deepseek-ai/dsh-session-store'))),
    import(pathToFileURL(req.resolve('@deepseek-ai/dsh-session-data'))),
  ])
  return () => {
    const header = base.buildSessionHeader('test-skill-policy')
    const log = base.checkSessionLog('test-skill-policy', header, undefined, 0, 'create')
    return store.Session.fromData(new data.ArraySessionData(log), { mode: 'create' })
  }
}

function fakeSession() {
  const surface = { nodes: [] }
  const log = []
  return {
    id: 'session-test', surface, log, header: { cwd: process.cwd() },
    eventAt: seq => log[seq],
    append(batch) {
      for (const [type, data, opts] of batch) {
        const seq = log.length
        log.push({ seq, type, data, ...opts })
        if (opts.surfaceOp === 'append') surface.nodes.push(seq)
        else surface.nodes.splice(surface.nodes.indexOf(opts.surfaceOp.startSeq), 1, seq)
      }
    },
  }
}

const append = (session, ...messages) => session.append(messages.map(message => ['user/message', message, { surfaceOp: 'append' }]))
const visible = session => session.surface.nodes.map(seq => session.eventAt(seq).data)

test('all populated conditions must match; unchanged skills are never added', () => {
  const rows = parseRules([rule({ provider: 'one', model: 'fast', preset: 'standard', workspace: 'work-123' })])
  const scope = { provider: 'one', model: 'fast', preset: 'standard', workspaceId: 'work-123' }
  assert.deepEqual([...matchingManual(rows, scope)], skills.slice(0, 2))
  for (const key of Object.keys(scope)) assert.equal(matchingManual(rows, { ...scope, [key]: 'different' }).size, 0)
})

test('later matching native rules make exceptions and disabled rules do not participate', () => {
  const rows = parseRules([
    rule(), rule({ model: 'f' }, { mode: 'native', skills: ['paper-review'] }),
    rule({}, { enabled: false, skills: ['drawing'] }),
  ])
  assert.deepEqual([...matchingManual(rows, { model: 'f' })], ['paper-write'])
  assert.deepEqual([...matchingManual(rows, { model: 'other' })], skills.slice(0, 2))
})

test('exact absolute workspace spelling, workspace ID, and scoped cwd resolution', async () => {
  const ctx = {
    agentPresets: { presetForSession: () => 'standard' }, workingDirectory: { ensure: async () => process.cwd() },
    workspaceRegistry: { list: () => [{ id: 'workspace-123', path: process.cwd(), sessionIds: ['session-test'] }] },
  }
  const rows = parseRules([rule({ workspace: process.cwd() + '/./' }), rule({ workspace: 'workspace-123' })])
  const scope = await targetFor(ctx, { session: fakeSession() }, { provider: 'p', model: 'm' }, AbortSignal.timeout(2000), rows)
  assert.equal(canonicalSpelling(process.cwd() + '/./'), process.cwd())
  assert.equal(scope.workspaceId, 'workspace-123')
  assert.match(scope.paths[0], /.+/)
  assert.deepEqual([...matchingManual(rows, scope)], skills.slice(0, 2))
  assert.equal(matchingManual(rows, { paths: [scope.paths[0] + '/nested'] }).size, 0)
  assert.equal((await targetFor(ctx, { session: fakeSession() }, { provider: 'p', model: 'm' }, AbortSignal.timeout(2000), [rule()])).workspaceId, undefined)
})

test('DSH 0.4 workspace environments: inventory and targetFor resolve defaultEnvironmentId without Workspace.path', async () => {
  const mainDir = process.cwd()
  const extraDir = join(mainDir, 'extra-env-dir')
  const envs = new Map([['env-1', { id: 'env-1', resources: [{ kind: 'dir', path: mainDir }, { kind: 'dir', path: extraDir }] }]])
  const workspaceRegistry = {
    list: () => [{ id: 'ws-env', title: 'Env Workspace', defaultEnvironmentId: 'env-1', sessionIds: ['session-test'] }],
    environments: {
      get: id => envs.get(id),
      mainDirectory: id => envs.get(id).resources[0].path,
    },
  }
  const { ctx } = fixture()
  ctx.workspaceRegistry = workspaceRegistry
  const list = inventory(ctx)
  const result = await list('ws-env', AbortSignal.timeout(1000))
  assert.deepEqual(result.workspaces, [{ id: 'ws-env', label: 'Env Workspace', path: mainDir }])
  assert.deepEqual(result.skills.map(skill => skill.name), ['drawing', 'project-only'])

  const rows = parseRules([rule({ workspace: extraDir }), rule({ workspace: 'ws-env' })])
  const scope = await targetFor(ctx, { session: fakeSession() }, { provider: 'p', model: 'm' }, AbortSignal.timeout(2000), rows)
  assert.equal(scope.workspaceId, 'ws-env')
  assert.ok(scope.paths.includes(mainDir))
  assert.ok(scope.paths.includes(extraDir))
  assert.deepEqual([...matchingManual(rows, scope)], skills.slice(0, 2))

  const unattached = fakeSession()
  unattached.id = 'session-other'
  const byPath = await targetFor(ctx, { session: unattached }, { provider: 'p', model: 'm' }, AbortSignal.timeout(2000), rows)
  assert.equal(byPath.workspaceId, 'ws-env')
})

test('validation rejects bad names, duplicate IDs and unknown conditions', () => {
  const row = rule()
  assert.throws(() => parseRules([row, row]), /duplicate/)
  assert.throws(() => parseRules([rule({}, { skills: ['../a'] })]), /Invalid skill name/)
  assert.throws(() => parseRules([rule({ invalid: 'a' })]), /Unknown condition/)
  assert.throws(() => parseRules([rule({}, { skills: [] })]), /Select between/)
  assert.deepEqual(parseRules([rule({ provider: '  ' }, { skills: ['a', 'a'] })])[0].skills, ['a'])
})

test('storage revisions reject racing edits and allow a later valid save', async () => {
  let durable = emptyState
  const store = revisionStore(() => durable, async state => { durable = state })
  const [one, two] = await Promise.allSettled([store.save(0, [rule()]), store.save(0, [rule()])])
  assert.equal(one.value.revision, 1)
  assert.equal(two.reason.status, 409)
  assert.equal((await store.save(1, [])).revision, 2)
})

test('fresh catalog keeps ordinary skills and explicit manual invocation unchanged', () => {
  const explicit = user('skill-invocation', { name: 'paper-review', form: 'instructions' })
  const input = user('user')
  const proposal = [input, catalog(), explicit]
  const projected = projectCatalog(fakeSession(), proposal, new Set(skills.slice(0, 2)))
  assert.strictEqual(projected[0], input)
  assert.strictEqual(projected[2], explicit)
  assert.deepEqual(projected[1].source.entries.map(item => item.name), ['drawing'])
  assert.match(projected[1].content[0].text, /&lt;description&gt;/)
  assert.doesNotMatch(projected[1].content[0].text, /paper/)
  assert.strictEqual(projectCatalog(fakeSession(), proposal, new Set()), proposal)
  assert.deepEqual(projectCatalog(fakeSession(), [catalog()], new Set(skills)), [])
  assert.equal(projectCatalog(fakeSession(), [catalog(skills, { incomplete: true })], new Set(skills))[0].source.incomplete, true)
})

test('same-session model switch redacts old catalogs without touching explicit loads or unclaimed user text', async t => {
  const createInstalled = await harnessSession()
  for (const [label, session] of [['adapter fixture', fakeSession()], ...(createInstalled ? [['real DSH Session', createInstalled()]] : [])]) {
    await t.test(label, () => {
      const old = catalog()
      const manual = user('skill-invocation', { name: 'paper-review', form: 'instructions' })
      append(session, old, manual, catalog(skills, { update: true }))
      const hidden = new Set(['paper-review'])
      assert.deepEqual(projectCatalog(session, [catalog()], hidden), [])
      const snapshot = visible(session).filter(item => item.source.kind === 'skill-catalog')
      assert.equal(snapshot.length, 2)
      assert.ok(snapshot.every(item => item.source.entries.every(entry => entry.name !== 'paper-review')))
      assert.ok(visible(session).some(item => item.id === manual.id))
      assert.ok(!visible(session).some(item => item.id === old.id))
      assert.ok(session.eventAt(session.surface.nodes[0]).sourceEventSeqs.length)
      const next = [catalog(skills, { update: true })]
      assert.strictEqual(projectCatalog(session, next, new Set()), next)
    })
  }
})

test('guard denies even guessed skill names but not unrelated tools', () => {
  const set = new Set(['paper-review'])
  assert.match(skillToolDenial({ name: 'skill', arguments: { name: 'paper-review' } }, set), /manual-only/)
  assert.match(skillToolDenial({ name: 'meta_invoke', arguments: { kind: 'skill', id: 'paper-review' } }, set), /manual-only/)
  assert.equal(skillToolDenial({ name: 'skill', arguments: { name: 'drawing' } }, set), undefined)
  assert.equal(skillToolDenial({ name: 'read', arguments: {} }, set), undefined)
})

function fixture() {
  let state = emptyState
  const live = { closed: false, disposed: 0 }
  const summary = { name: 'drawing', description: 'Create figures', invocation: { userInvocable: true, modelInvocable: true } }
  const ctx = {
    profileContext: { dir: '/simulated/profile' }, logger: { warn() {} },
    storageDomain: { open: async spec => {
      assert.match(spec.name, /^local_skill_policy_[0-9a-f]{16}$/)
      assert.deepEqual(spec.global.schema.parse(emptyState), emptyState)
      return { global: { get: () => state, set: async value => { state = value } }, close: async () => { live.closed = true } }
    } },
    connection: { fetch: { register(route) { live.route = route } } },
    effect(registration) { live.dispose = registration() },
    on(event, hook, options) { assert.equal(event, 'agent/pre-step'); assert.equal(options.prepend, true); live.before = hook },
    tools: { guard(fn) { live.guard = fn } },
    skills: { list: async ({ cwd }) => cwd ? [summary, { ...summary, name: 'project-only' }] : [summary] },
    llm: { listProviders: () => [{ id: 'route', name: 'Route' }], listModels: async () => [{ id: 'model', name: 'Model' }] },
    agentPresets: {
      presetForSession: () => 'standard', list: async () => [{ id: 'standard', name: 'Standard' }],
      acquireScope: async () => ({ key: 'standard', async [Symbol.asyncDispose]() { live.disposed++ } }),
    },
    workspaceRegistry: { list: () => [{ id: 'test-ws', title: 'Test', path: '/sandbox/workspace', sessionIds: ['session-test'] }] },
    workingDirectory: { ensure: async () => '/sandbox/workspace' },
  }
  return { live, ctx }
}

function api(fn, input, mime = 'application/json') {
  return fn(new Request('http://localhost/api/local-dsh-skill-policy', {
    method: 'POST', headers: { 'content-type': mime }, body: JSON.stringify(input),
  }))
}

test('inventory returns workspace project skills and always releases acquired scopes', async () => {
  const { ctx, live } = fixture()
  const list = inventory(ctx)
  const result = await list('test-ws', AbortSignal.timeout(1000))
  assert.equal(live.disposed, 1)
  assert.deepEqual(result.skills.map(skill => skill.name), ['drawing', 'project-only'])
  assert.deepEqual(result.providers[0].models[0], { id: 'model', label: 'Model' })
  await assert.rejects(list('gone', AbortSignal.timeout(1000)), { status: 404 })
})

test('Host integration: save updates next step; switching model restores native path; manual injection survives', async () => {
  const { live, ctx } = fixture()
  await apply(ctx)
  assert.equal(live.route.path, '/api/local-dsh-skill-policy')
  const handle = live.route.fetch
  assert.equal((await api(handle, { action: 'load' }, 'text/plain')).status, 415)
  assert.equal((await api(handle, { action: 'invalid' })).status, 400)
  assert.equal((await api(handle, { action: 'save', rules: [] })).status, 400)
  assert.equal((await api(handle, { action: 'load', workspace: 'x' })).status, 404)
  assert.equal((await api(handle, { action: 'load', extra: 'x'.repeat(200_000) })).status, 413)
  const loaded = await (await api(handle, { action: 'load' })).json()
  assert.equal(loaded.revision, 0)
  const rows = [rule({ provider: 'route', model: 'model', preset: 'standard', workspace: 'test-ws' }, { skills: ['drawing'] })]
  const save = await api(handle, { action: 'save', revision: 0, rules: rows })
  assert.equal(save.status, 200)
  assert.equal((await save.json()).revision, 1)
  assert.equal((await api(handle, { action: 'save', revision: 0, rules: [] })).status, 409)

  const agent = { session: fakeSession() }
  const native = catalog(['drawing'])
  const explicit = user('skill-invocation', { name: 'drawing' })
  const props = { agent, modelSelection: { provider: 'route', model: 'model' }, signal: AbortSignal.timeout(2000) }
  const enter = { kind: 'enter', messages: [native, explicit], startsRequestSeries: true }
  const denied = await live.before(props, async () => enter)
  assert.deepEqual(denied.messages, [explicit])
  assert.equal(denied.startsRequestSeries, true)
  assert.match(live.guard({ agent, name: 'skill', arguments: { name: 'drawing' } }), /manual-only/)
  assert.strictEqual(await live.before({ ...props, modelSelection: { provider: 'route', model: 'other' } }, async () => enter), enter)
  assert.equal(live.guard({ agent, name: 'skill', arguments: { name: 'drawing' } }), undefined)
  await live.dispose()
  assert.equal(live.closed, true)
})

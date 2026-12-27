import { createHash } from 'node:crypto'
import { realpath } from 'node:fs/promises'
import { canonicalSpelling, emptyState, matchingManual, MAX_BODY, parseState, PolicyError, revisionStore } from './rules.js'
import { projectCatalog, skillToolDenial } from './catalog.js'

export const name = 'local-dsh-skill-policy'
export const inject = ['connection', 'tools', 'skills', 'llm', 'workingDirectory', 'agentPresets', 'workspaceRegistry', 'storageDomain', 'storage.backend.json', 'profileContext']
const route = '/api/local-dsh-skill-policy'

async function payload(request) {
  if (request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase() !== 'application/json') {
    throw new PolicyError(415, 'Expected an application/json request')
  }
  if (!request.body) throw new PolicyError(400, 'Missing request body')
  const reader = request.body.getReader()
  const chunks = []
  let bytes = 0
  try {
    for (;;) {
      const { value, done } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > MAX_BODY) {
        void reader.cancel().catch(() => {})
        throw new PolicyError(413, 'Skill policy request is too large')
      }
      chunks.push(Buffer.from(value))
    }
  } finally {
    reader.releaseLock()
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')) }
  catch { throw new PolicyError(400, 'Invalid JSON') }
}

function response(value, status = 200) {
  return Response.json(value, { status, headers: { 'cache-control': 'no-store' } })
}

function delayLimit(promise, ms, fallback) {
  let timeout
  return Promise.race([promise, new Promise(resolve => { timeout = setTimeout(resolve, ms, fallback); timeout.unref?.() })])
    .finally(() => clearTimeout(timeout))
}

function workspaceMainDirectory(registry, workspace) {
  if (typeof workspace?.path === 'string') return workspace.path
  if (workspace?.defaultEnvironmentId !== undefined && typeof registry?.environments?.mainDirectory === 'function') {
    try { return registry.environments.mainDirectory(workspace.defaultEnvironmentId) }
    catch { return undefined }
  }
  return undefined
}

function workspaceDirectories(registry, workspace) {
  const dirs = []
  const main = workspaceMainDirectory(registry, workspace)
  if (typeof main === 'string' && main) dirs.push(main)
  if (workspace?.defaultEnvironmentId !== undefined && typeof registry?.environments?.get === 'function') {
    const env = registry.environments.get(workspace.defaultEnvironmentId)
    for (const resource of env?.resources ?? []) {
      if (resource?.kind === 'dir' && typeof resource.path === 'string' && resource.path) dirs.push(resource.path)
    }
  }
  return [...new Set(dirs)]
}

export function inventory(ctx) {
  let cachedProviders
  let providerExpiry = 0
  async function providers() {
    const visible = ctx.llm.listProviders()
    const signature = JSON.stringify(visible)
    if (cachedProviders?.signature === signature && Date.now() < providerExpiry) return cachedProviders.promise
    const promise = Promise.all(visible.map(async ({ id, name }) => {
      const models = await delayLimit(Promise.resolve().then(() => ctx.llm.listModels(id)).catch(() => []), 1600, [])
      return { id, label: name || id, models: models.map(model => ({ id: model.id, label: model.name || model.id })) }
    }))
    providerExpiry = Date.now() + 20_000
    cachedProviders = { signature, promise }
    return promise
  }

  return async function list(selected, signal) {
    const workspaces = ctx.workspaceRegistry.list().map(item => {
      const path = workspaceMainDirectory(ctx.workspaceRegistry, item) ?? ''
      return { id: item.id, label: item.title || path || item.id, path }
    })
    const selectedWorkspace = selected ? workspaces.find(workspace => workspace.id === selected) : undefined
    if (selected && !selectedWorkspace) throw new PolicyError(404, 'Workspace no longer exists')
    const cwd = selectedWorkspace?.path || undefined
    const [presets, routes] = await Promise.all([ctx.agentPresets.list(), providers()])
    const skills = new Map()
    function collect(entries) {
      for (const skill of entries) {
        const observed = skills.get(skill.name)
        if (observed) {
          observed.userInvocable ||= skill.invocation.userInvocable
          observed.modelInvocable ||= skill.invocation.modelInvocable
        } else {
          skills.set(skill.name, {
            name: skill.name, description: (skill.description ?? '').slice(0, 500),
            userInvocable: skill.invocation.userInvocable, modelInvocable: skill.invocation.modelInvocable,
          })
        }
      }
    }
    collect(await ctx.skills.list({ cwd, signal }))
    for (const preset of presets) {
      if (preset.broken) continue
      signal.throwIfAborted()
      const scope = await ctx.agentPresets.acquireScope(preset.id)
      try { collect(await ctx.skills.list({ cwd, signal, scope: scope.key })) }
      finally { await scope[Symbol.asyncDispose]() }
    }
    return {
      workspaces, providers: routes, presets: presets.map(({ id, name }) => ({ id, label: name || id })),
      skills: [...skills.values()].sort((a, b) => a.name.localeCompare(b.name)),
    }
  }
}

export async function targetFor(ctx, agent, selection, signal, rules) {
  const session = agent.session
  const target = { provider: selection.provider, model: selection.model, preset: ctx.agentPresets.presetForSession(session) }
  if (!rules.some(rule => rule.enabled && rule.match.workspace
    && ['provider', 'model', 'preset'].every(key => rule.match[key] === undefined || rule.match[key] === target[key]))) return target
  const cwd = await ctx.workingDirectory.ensure(agent, signal)
  const headerPath = session.header.cwd
  const paths = await Promise.all([cwd, headerPath].map(async path => {
    if (typeof path !== 'string') return []
    const spelling = canonicalSpelling(path)
    if (!spelling) return []
    const canonical = await realpath(path).then(canonicalSpelling, () => undefined)
    return canonical ? [spelling, canonical] : [spelling]
  }))
  const workspaces = ctx.workspaceRegistry.list()
  const workspace = workspaces.find(item => item.sessionIds.includes(session.id))
    ?? workspaces.find(item => workspaceDirectories(ctx.workspaceRegistry, item).some(dir => paths[1].includes(dir)))
    ?? workspaces.find(item => workspaceDirectories(ctx.workspaceRegistry, item).some(dir => paths[0].includes(dir)))
  target.workspaceId = workspace?.id
  target.paths = [...new Set([...paths.flat(), ...(workspace ? workspaceDirectories(ctx.workspaceRegistry, workspace) : [])])]
  signal.throwIfAborted()
  return target
}

export async function apply(ctx) {
  const identity = createHash('sha256').update(ctx.profileContext.dir).digest('hex').slice(0, 16)
  const domain = await ctx.storageDomain.open({
    name: `local_skill_policy_${identity}`,
    version: 1,
    global: { initial: emptyState, schema: { parse: parseState } },
    tables: {},
  })
  ctx.effect(() => () => domain.close(), 'skill-policy: state')
  const state = revisionStore(() => domain.global.get(), value => domain.global.set(value))
  const list = inventory(ctx)
  ctx.connection.fetch.register({
    path: route, methods: ['POST'], requestBody: 'streaming',
    fetch: async request => {
      try {
        const body = await payload(request)
        if (!body || !['load', 'save'].includes(body.action)
          || (body.workspace !== undefined && (typeof body.workspace !== 'string' || body.workspace.length > 180))) {
          throw new PolicyError(400, 'Invalid skill policy operation')
        }
        if (body.action === 'save' && !Number.isSafeInteger(body.revision)) throw new PolicyError(400, 'Missing rules revision')
        const catalog = await list(body.workspace, request.signal)
        const saved = body.action === 'save' ? await state.save(body.revision, body.rules) : state.read()
        return response({ ...saved, ...catalog })
      } catch (error) {
        if (error instanceof PolicyError) return response({ error: error.message }, error.status)
        if (!request.signal.aborted) ctx.logger.warn(`Skill policy operation failed: ${String(error)}`)
        return response({ error: 'Skill policy operation failed. Check the DSH host log for details.' }, 500)
      }
    },
  })

  const forStep = new WeakMap()
  ctx.on('agent/pre-step', async ({ agent, modelSelection, signal }, next) => {
    const decision = await next()
    if (decision.kind !== 'enter') return decision
    const { rules } = state.read()
    const manual = rules.length ? matchingManual(rules, await targetFor(ctx, agent, modelSelection, signal, rules)) : new Set()
    signal.throwIfAborted()
    forStep.set(agent.session, manual)
    const messages = projectCatalog(agent.session, decision.messages, manual)
    return messages === decision.messages ? decision : { ...decision, messages }
  }, { prepend: true })

  ctx.tools.guard(exec => exec.agent && skillToolDenial(exec, forStep.get(exec.agent.session)))
}

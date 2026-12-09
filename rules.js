import { isAbsolute, normalize, parse } from 'node:path'

const skillName = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const dimensions = ['provider', 'model', 'preset', 'workspace']
export const MAX_BODY = 192 * 1024
export const emptyState = { revision: 0, rules: [] }

export class PolicyError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

function object(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function string(value, max, label) {
  if (typeof value !== 'string' || value.trim().length > max || /[\u0000-\u001f\u007f]/u.test(value)) {
    throw new PolicyError(400, `Invalid ${label}`)
  }
  return value.trim()
}

export function parseRules(value) {
  if (!Array.isArray(value) || value.length > 150) throw new PolicyError(400, 'At most 150 rules are allowed')
  const ids = new Set()
  return value.map((row, index) => {
    const tag = `rule ${index + 1}`
    if (!object(row) || !object(row.match) || typeof row.enabled !== 'boolean' || !['native', 'manual'].includes(row.mode)) {
      throw new PolicyError(400, `Invalid ${tag}`)
    }
    const id = string(row.id, 80, `${tag} ID`)
    const label = string(row.label, 100, `${tag} label`)
    if (!/^[a-zA-Z0-9_-]+$/u.test(id) || ids.has(id)) throw new PolicyError(400, `Missing, invalid, or duplicate ${tag} ID`)
    ids.add(id)
    const match = {}
    for (const key of Object.keys(row.match)) {
      if (!dimensions.includes(key)) throw new PolicyError(400, `Unknown condition in ${tag}`)
      const condition = string(row.match[key], key === 'workspace' ? 1024 : 240, `${tag} ${key}`)
      if (condition) match[key] = key === 'workspace' && isAbsolute(condition) ? canonicalSpelling(condition) : condition
    }
    if (!Array.isArray(row.skills) || row.skills.length === 0 || row.skills.length > 1500) {
      throw new PolicyError(400, `Select between 1 and 1500 skills in ${tag}`)
    }
    const skills = [...new Set(row.skills.map(name => {
      if (typeof name !== 'string' || name.length > 180 || !skillName.test(name)) {
        throw new PolicyError(400, `Invalid skill name in ${tag}`)
      }
      return name
    }))].sort()
    return { id, label, enabled: row.enabled, mode: row.mode, match, skills }
  })
}

export function parseState(value) {
  if (!object(value) || !Number.isSafeInteger(value.revision) || value.revision < 0) {
    throw new PolicyError(400, 'Invalid rules revision')
  }
  return { revision: value.revision, rules: parseRules(value.rules) }
}

export function canonicalSpelling(path) {
  if (!path || !isAbsolute(path)) return undefined
  const normalized = normalize(path)
  return normalized === parse(normalized).root ? normalized : normalized.replace(/[\\/]+$/u, '')
}

export function matchingManual(rules, target) {
  const selected = new Set()
  for (const rule of rules) {
    if (!rule.enabled || !Object.entries(rule.match).every(([key, value]) => {
      if (key !== 'workspace') return target[key] === value
      return isAbsolute(value) ? (target.paths ?? []).includes(value) : target.workspaceId === value
    })) continue
    for (const skill of rule.skills) {
      if (rule.mode === 'manual') selected.add(skill)
      else selected.delete(skill)
    }
  }
  return selected
}

// Serialize whole-list edits and reject stale browser tabs instead of losing changes.
export function revisionStore(read, persist) {
  let tail = Promise.resolve()
  return {
    read,
    save(revision, values) {
      const rules = parseRules(values)
      const work = tail.then(async () => {
        const state = read()
        if (state.revision !== revision) throw new PolicyError(409, 'Rules changed in another tab. Reload before saving again.')
        const updated = { revision: state.revision + 1, rules }
        await persist(updated)
        return updated
      })
      tail = work.catch(() => {})
      return work
    },
  }
}

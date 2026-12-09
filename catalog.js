import { randomUUID } from 'node:crypto'

function catalog(message) {
  const source = message?.source
  return source?.kind === 'skill-catalog' && Array.isArray(source.entries)
    && source.entries.every(entry => typeof entry?.name === 'string' && typeof entry.description === 'string')
    ? source : undefined
}

function xml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

function redacted(source, manual) {
  const entries = source.entries.filter(entry => !manual.has(entry.name))
  return entries.length === source.entries.length ? source : { ...source, entries }
}

function same(left, right) {
  return left && right && !!left.incomplete === !!right.incomplete && left.entries.length === right.entries.length
    && left.entries.every((entry, i) => entry.name === right.entries[i].name && entry.description === right.entries[i].description)
}

function message(source, update = source.update === true) {
  const { entries } = source
  const intro = update
    ? 'This catalog replaces every earlier available-skills list in this session.'
    : 'The following skills are available for model invocation in this session:'
  const text = [
    '<system-reminder>', intro, '', '<available_skills>',
    ...entries.map(entry => `- \`${xml(entry.name)}\`: ${xml(entry.description)}`),
    '</available_skills>', '',
    ...(source.incomplete ? ['Skill discovery is incomplete; only confirmed skills are listed. Discovery will be retried.'] : []),
    entries.length
      ? 'If the task names or clearly matches a listed skill, call the skill tool before acting. These are summaries, not instructions.'
      : 'No skills are currently listed for model invocation. Do not use names from earlier catalogs.',
    'Follow any <skill_content> supplied by an explicit user invocation without calling the skill tool again for it.',
    '</system-reminder>',
  ].join('\n')
  return {
    id: randomUUID(), role: 'user', source: { ...source, ...(update ? { update: true } : {}) },
    content: [{ type: 'text', text }],
  }
}

/** Rewrite only native catalog messages, never user input, tool results, or /skill injections. */
export function projectCatalog(session, messages, manual) {
  if (!manual.size) return messages
  const replacements = []
  let latest
  // Surface order, not log sequence order: a replacement's new log sequence sits in the old position.
  for (const seq of session.surface.nodes) {
    const event = session.eventAt(seq)
    if (event?.type !== 'user/message') continue
    const source = catalog(event.data)
    if (!source) continue
    latest = redacted(source, manual)
    if (source !== latest) {
      replacements.push(['user/message', message(latest), {
        surfaceOp: { op: 'replace', startSeq: seq, endSeq: seq }, sourceEventSeqs: [seq],
      }])
    }
  }
  // A durable replacement prevents earlier catalogs from being resent when the model changes mid-session.
  // The original records stay in the append-only event log, and native catalogs are rebuilt when the policy stops matching.
  if (replacements.length) session.append(replacements)

  return messages.flatMap(current => {
    const source = catalog(current)
    if (!source) return [current]
    const filtered = redacted(source, manual)
    if (same(latest, filtered) || (!latest && filtered !== source && !filtered.entries.length && !filtered.incomplete)) return []
    latest = filtered
    return [filtered === source ? current : message(filtered)]
  })
}

export function skillToolDenial(exec, manual) {
  const args = exec.arguments
  let skill
  if (exec.name === 'skill') skill = args?.name
  else if (exec.name === 'meta_invoke' && args?.kind === 'skill') skill = args.id
  if (typeof skill === 'string' && manual?.has(skill)) {
    return `Skill "${skill}" is manual-only for this request. Only the user's explicit /${skill} invocation can load it.`
  }
}

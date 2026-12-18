#!/usr/bin/env node
// UserPromptSubmit hook: classifies the prompt with keyword rules (EN + PT-BR, no model call, no network)
// and adds a one-line "[model-router]" note when the task clearly belongs to Haiku or Opus.
// Prints nothing for ordinary work (Sonnet), so it costs no tokens there. Never blocks the prompt.
import { readFileSync } from 'node:fs'

const OPUS = [
  /\b(security|vulnerab\w*|pentest|threat model|rls audit|audit(?:ar|oria)?|auditoria|seguran[cç]a|vulnerabilidade)\b/i,
  /\b(architect\w*|arquitetur\w*|system design|trade-?offs?|design decision|decis[aã]o de arquitetura)\b/i,
  /\b(root cause|race condition|deadlock|heisenbug|memory leak|vazamento de mem[oó]ria)\b/i,
]
const HAIKU = [
  /\b(find|search|grep|locate|list|where is|which files?|how many|count)\b.{0,40}\b(files?|usages?|references?|occurrences?|functions?|components?|folders?)\b/i,
  /\b(procure|busque|ache|liste|onde fica|quais arquivos|quantos)\b.{0,40}\b(arquivos?|usos?|refer[eê]ncias?|fun[cç][oõ]es|componentes?|pastas?)\b/i,
  /\b(summari[sz]e|resuma|resumir)\b.{0,30}\b(file|log|diff|arquivo)\b/i,
]

function classify(prompt) {
  if (OPUS.some((r) => r.test(prompt))) return ['audit/security/architecture', 'Opus', 'opus']
  if (HAIKU.some((r) => r.test(prompt))) return ['search/lookup', 'Haiku', 'haiku']
  return null
}

try {
  const input = JSON.parse(readFileSync(0, 'utf8') || '{}')
  const prompt = String(input.prompt ?? '').slice(0, 4000)
  const hit = prompt ? classify(prompt) : null
  if (hit) {
    const [kind, name, id] = hit
    const note = `[model-router] This looks like ${kind} work: ${name} fits (subagent model: ${id}). Follow the token-budget skill: ask before starting only if the current model is a clear mismatch.`
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: note } }))
  }
} catch {
  // Never fail the user's prompt because of the router.
}
process.exit(0)

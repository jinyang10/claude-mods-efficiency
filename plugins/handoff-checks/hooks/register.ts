import type { EngineInterface, Register } from 'claude-code'

// The handoff mod (token-saving-mods) asks the model for a handoff with $.model.fork and a prompt
// that starts with this line. We add the checks real handoff audits found missing:
// 2026-11-22 (traps, stale files, gaps, backups, untested tools) and 2026-11-23 (results measured
// before later changes, re-checks owed, new process rules not wired into next steps, open warnings,
// items carried over from an earlier handoff, throwaway files), plus a final self-audit.
// 2026-11-24 audit (0.3.0): open lists from the earlier handoff were silently dropped even with the carry-over line, so
// carry-over is now its own section, list by list; plus shared-code changes that reach other projects, what was produced
// vs actually inspected, behaviour a fix removed, new data keys and conventions, version-control state, memory and skill
// files written, and the decisions the chat parked for the user.
export const HANDOFF_PROMPT = 'Write a handoff prompt for a fresh Claude Code session'
export const MARK = 'Extra checks (from the handoff-checks mod)'

export const EXTRA = `

${MARK}. The user should never have to audit this handoff. Before writing, go back over the chat's tool results and the user's own messages, not just what you remember.

Sections to add:
- "## Traps and stale state", right after "Where things stand": settings, keys or leftover files that would silently bring back old behaviour (a build step that reuses old generated assets when a key is present, a flag left on), with the exact ids or keys affected and how to clear them.
- "## Results and what they predate": every score, test, check or review result quoted in the handoff, with what it was measured on, and every change made after it that it does not cover ("blind read 86/89, measured before the s28 and s73 fixes: those two are unchecked"). A result that predates later changes is a claim about an older version: say so.
- "## Open questions": every question the user asked that is not fully answered, and every question you asked the user that has no answer yet, each in one line with your default if they don't answer. Also the decisions you parked for the user ("raise with the owner if X", "ask before building Y").
- "## Carried over from the previous handoff", only if an earlier handoff was pasted into this chat (it may be far back, at the very start): re-read it in full, list by list. For every list or open item in it (open questions, reviewer findings, "open" lists of ids, later work, throwaway files, files the user was asked to provide), write the item with its status now: done (how), still open (carried, with its ids unchanged), or dropped (why). An item may not simply disappear; a list of ids from the earlier handoff that is still open is copied, not summarised.
- "## Changes that reach beyond this task": edits to shared code, config, pipelines, renderers, checkers or defaults that other projects, videos, users or later runs also use. For each: what will now behave differently there (a new check that will flag older work, a render-order change, a default that moved), and whether anything outside this task was re-checked (usually not: say so).
- "## What was produced vs what was inspected": for every output this chat made (renders, stills, contact sheets, test runs, audio), say which parts were actually looked at, listened to or checked after the latest change, and which were produced but never inspected ("8 sheets rendered; sheets 2, 4, 5 viewed; 1, 3, 6, 7, 8 not viewed since the last fix"; "slice audio not listened to").

Next steps:
- For each next step, name the checks it must pass before it counts as done, using the project's own procedures (skills, checklists, QC docs). If this chat added or changed a rule, check or step in those procedures, put it in the next step it applies to, not only in a list of edited files.
- Name the re-checks the pending work will make stale (changing X invalidates the stills, tests, reviews or renders of X): they belong in the next steps, in order, before anything is delivered.

Also cover:
- Every warning or flag a tool printed on its latest run (build warnings, lint, check scripts): each one as fixed, accepted on purpose (and why), or open.
- If an earlier handoff was pasted into this chat, re-read it: every item in it that is still unresolved (a file the user was asked to provide, a question, a "later" item) is carried into this one, or marked done or dropped with the reason (in the "Carried over" section above).
- Behaviour a fix removed or replaced: when you moved, deleted or rebuilt something to fix a problem, name what the old version did that the new one no longer does (a word-timed pop lost when an object moved into a hand, an option dropped, a step skipped), so it is not mistaken for a bug or silently lost.
- New data keys, flags and conventions this chat introduced (fields in data files, option names, markers such as "free" or "on"), each with its meaning and where it is read, so the next session writes them correctly.
- Version control: whether the work is in a repository and committed. If there is no version control or nothing is committed, say so plainly and that edits cannot be reverted except from the backups listed.
- Memory and skill files this chat wrote or changed (memory entries, skill references, logs of mistakes), by path, so the next session knows they already carry the new rules.
- Throwaway outputs left on disk (test renders, drafts, temp copies) by path, so the next session neither ships nor trusts them.
- Name files whose notes or instructions are older than the current method, and say the next session must not treat them as the spec.
- Name deliberate gaps (ids removed, merged or cut) so the next session does not recreate them.
- Say where backups are, and which only live in temp or scratchpad folders and will not survive a new session.
- When you point at an example or "model" to copy, say which parts of it are outdated (built before later decisions).
- List features, settings or options built in this chat by their exact names, in case the docs do not list them all.
- Mark every tool, command or workflow that was written but never actually run as "untested".
- Give numbers and ids ("9 shots: s01, s07, ..."), not "some" or "the rest".
- Any claim you did not see confirmed in a tool result: write "unverified".

Last, before replying, audit the draft: walk through the user's messages from the start of the chat and check that every request is listed as done, open or dropped, and every question (theirs and yours) appears; check that every quoted result says what it predates; check that every next step names its checks. If an earlier handoff was pasted, go through it heading by heading and check that each of its open items appears in "Carried over" (count them: the number of open items there must match). Check that every output you claim looks right was actually inspected after the latest change. Fix the draft, then reply with it.
You may use up to 2,800 words if these sections need it.`

/** Adds the checklist to a handoff request once; anything else passes through unchanged. */
export function withChecks(prompt: string): string {
  if (!prompt.startsWith(HANDOFF_PROMPT) || prompt.includes(MARK)) return prompt
  return prompt + EXTRA
}

// One line per handoff request seen, so it's easy to confirm the hook fired:
// <claude config dir>/handoffs/handoff-checks.log. Never breaks the call (tests have no fs).
async function log($: EngineInterface, line: string) {
  try {
    const set = ((await $.env.get('CLAUDE_CONFIG_DIR').catch(() => undefined)) ?? '').trim()
    const home = ((await $.env.get('USERPROFILE').catch(() => undefined)) ?? (await $.env.get('HOME').catch(() => undefined)) ?? '').trim()
    const dir = (set || `${home}/.claude`).replace(/\\/g, '/')
    if (!dir || dir === '/.claude') return
    const path = `${dir}/handoffs/handoff-checks.log`
    const old = (await $.fs.exists(path)) ? String(await $.fs.read(path)) : ''
    const at = new Date(await $.clock.now()).toISOString()
    const lines = old ? old.trimEnd().split('\n').slice(-200) : []
    lines.push(`${at} ${line}`)
    await $.fs.write(path, `${lines.join('\n')}\n`)
  } catch {
    // Logging is only a receipt.
  }
}

export const register: Register = on => {
  on('model.fork', async ($, e, next) => {
    const prompt = typeof e.prompt === 'string' ? e.prompt : ''
    const out = withChecks(prompt)
    if (out === prompt) return next(e)
    await log($, `added checks to a handoff request from ${next.origin.plugin} (${next.origin.tier}); prompt ${prompt.length} -> ${out.length} chars`)
    return next({ ...e, prompt: out })
  }).catch(($, e, next) => next(e))
}

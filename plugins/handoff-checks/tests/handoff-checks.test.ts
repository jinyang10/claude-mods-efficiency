import { expect, test } from 'claude-code/testing'
import { EXTRA, MARK, withChecks } from '../hooks/register'

const HANDOFF = 'Write a handoff prompt for a fresh Claude Code session that continues this work. Do not call any tool.'

test('a handoff request gets the checklist added', async () => {
  const out = withChecks(HANDOFF)
  expect(out).toBe(HANDOFF + EXTRA)
  expect(out.includes('## Traps and stale state')).toBe(true)
  expect(out.includes('"untested"')).toBe(true)
  expect(out.includes('"unverified"')).toBe(true)
})

test('the checklist covers the gaps the 2026-11-23 audit found', async () => {
  const out = withChecks(HANDOFF)
  expect(out.includes('## Results and what they predate')).toBe(true) // a score measured before later fixes
  expect(out.includes('## Open questions')).toBe(true) // questions to the user still unanswered
  expect(out.includes('name the checks it must pass')).toBe(true) // new QC steps wired into next steps
  expect(out.includes('re-checks the pending work will make stale')).toBe(true) // re-render after camera changes
  expect(out.includes('Every warning or flag a tool printed')).toBe(true) // pacing warnings
  expect(out.includes('earlier handoff was pasted')).toBe(true) // set 6 images still missing
  expect(out.includes('Throwaway outputs')).toBe(true) // a test render left in out/
  expect(out.includes('audit the draft')).toBe(true) // the final self-audit
})

test('the checklist covers the gaps the 2026-11-24 audit found', async () => {
  const out = withChecks(HANDOFF)
  expect(out.includes('## Carried over from the previous handoff')).toBe(true) // reviewer lists dropped silently
  expect(out.includes('copied, not summarised')).toBe(true)
  expect(out.includes('## Changes that reach beyond this task')).toBe(true) // renderer depth order, new checker for all videos
  expect(out.includes('## What was produced vs what was inspected')).toBe(true) // sheets rendered but not viewed, audio unheard
  expect(out.includes('Behaviour a fix removed')).toBe(true) // word-timed pop lost when a prop moved into a hand
  expect(out.includes('New data keys, flags and conventions')).toBe(true) // "free", "on" markers
  expect(out.includes('Version control')).toBe(true) // no git, no way back
  expect(out.includes('Memory and skill files')).toBe(true)
  expect(out.includes('decisions you parked')).toBe(true)
  expect(out.includes('the number of open items there must match')).toBe(true) // the self-audit counts carried items
})

test('any other prompt passes through unchanged', async () => {
  expect(withChecks('Summarise this chat in one line.')).toBe('Summarise this chat in one line.')
  expect(withChecks('')).toBe('')
})

test('the checklist is never added twice', async () => {
  const once = withChecks(HANDOFF)
  expect(withChecks(once)).toBe(once)
  expect(once.split(MARK).length).toBe(2)
})

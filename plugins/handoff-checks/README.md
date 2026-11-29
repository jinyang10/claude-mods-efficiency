# handoff-checks

A companion to the **handoff** mod (token-saving-mods). When the handoff mod asks the model to write a handoff, this mod adds a checklist to that request, so the handoff also covers what an audit found missing:

- a "Traps and stale state" section (settings or leftover files that silently bring back old behaviour, with exact ids)
- files whose notes are older than the current method
- deliberate id gaps, backup locations (and which live only in temp folders)
- outdated parts of any example the next session should copy
- features built in the chat, by exact name; tools written but never run, marked "untested"
- numbers and ids instead of "some", and "unverified" for anything not confirmed by a tool result

Added in 0.2.0 (from a 2026-11-23 audit that found six gaps in a real handoff):
- a "Results and what they predate" section: every score or check result with the changes made after it that it doesn't cover
- an "Open questions" section: the user's unanswered questions and the questions put to the user, each with a default
- each next step names the checks it must pass, including rules or checks the chat added to the project's own procedures
- the re-checks that pending work will make stale, placed in the next steps
- every warning a tool printed on its latest run, marked fixed, accepted or open
- unresolved items carried over from an earlier handoff pasted into the chat
- throwaway outputs left on disk, by path
- a final self-audit of the draft against the user's messages before it is returned

Added in 0.3.0 (from a 2026-11-24 audit: two open reviewer lists from the earlier handoff vanished even though 0.2.0 asked for carry-over):
- a "Carried over from the previous handoff" section, list by list: every open item done, still open (ids copied, not summarised) or dropped with the reason; the self-audit counts them
- a "Changes that reach beyond this task" section: shared code, checkers, renderers or defaults edited, and what now behaves differently for other projects
- a "What was produced vs what was inspected" section: which renders, sheets or audio were actually looked at or heard after the latest change
- behaviour a fix removed or replaced (a timing lost, an option dropped)
- new data keys, flags and conventions with their meaning
- version-control state (no repository or nothing committed = no way back except backups)
- memory and skill files written, and decisions parked for the user

Install: it is listed in the token-saving-mods marketplace (`/plugin install handoff-checks@token-saving-mods`), and the Mods pane can switch it off.

It changes nothing else: other model calls pass through untouched, and the checklist is never added twice. Each time it fires it writes one line to `~/.claude/handoffs/handoff-checks.log`.

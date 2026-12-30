# Reviewing changes in this repository

This codebase is a graph of components (`components/<scope>/<name>`). Review a change as a change to that graph first, and as lines of code last. The `comap` CLI derives the graph, the public APIs and the impact from the source. If the command is missing: `npm install -g @shohamgilad/comap`.

## Steps

1. `comap diff` for the whole picture: components, new edges, breaking APIs, docs, impact, signals. Add `--base <rev>` when the target is not `main`.
2. **Shape.** For every new component ask: is it one job, does the name say it, does something like it exist (`comap list`, `comap api <id>`), does anything use it?
3. **Edges.** For every new edge ask whether this road should exist. Read `docs/architecture.md` for which scope may use which. Also look for roads that are missing: compare a new component with its neighbours in the same scope (`comap graph <id>`). A service that changes state without `access/permissions` is a finding.
4. **Shop window.** `comap diff --api` and `comap diff --docs`. Are names clear, is anything exposed that should be private, do docs and types still tell the truth? A type that stays the same while its docs change meaning (units, ranges, defaults) is a silent breaking change.
5. **Blast radius.** `comap impact`. For every consumer that was not changed here, open the code that uses the changed API and check that it still holds. Do this for safe looking consumers too when the meaning of a value changed.
6. **Beyond imports.** Events, HTTP routes and stored data connect components without an import. For each changed topic, payload or route, search for the string and check every listener.
7. Only now read the code of what stood out: `comap diff <id> --files`. Check that changed tests are still as strict as before.

Signals are facts, not verdicts. Check each one before you report it.

## Report

Start with the verdict: merge, fix first, or reject. Then the findings, most severe first, at most ten. For each: the component, what is wrong, the consequence for a user or a team, the evidence (edge, API or `file:line`), and a suggested fix. Then the teams that should look at it, and what you could not verify and a person should decide.

Leave out style, formatting and anything the type checker or the tests already cover.

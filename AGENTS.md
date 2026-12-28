<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Imports

Import `defineConfig` from `vite-plus` in `vite.config.ts`. Import test APIs from `vite-plus/test`, for example `import { describe, expect, it } from 'vite-plus/test'`, not from `vitest`. A single `vite-plus` install provides them.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->

## Repository-specific working guide

### Commands and toolchain

- Prefix every shell command with `rtk`. On native Windows, do not use `rtk ls`; use `rtk rg --files`, `rtk find`, or `rtk proxy powershell -NoProfile -Command "..."` for a raw PowerShell command.
- Check `package.json` before choosing a command. Use `rtk vpr <script>` for project scripts; `rtk vp <command>` invokes a Vite+ built-in. Use `rtk vp install` to install dependencies and `rtk vp dev` to start the app.
- The project pins Node.js `26.13.0` in `.node-version` and pnpm `12.16.1` in `packageManager`.
- `rtk vpr check` runs `biome ci`; `rtk vpr lint` runs Biome lint including `nursery/noFloatingPromises` and `nursery/noMisusedPromises` (kept out of `biome.json` so VS Code indexing stays fast); `rtk vpr format` applies Biome formatting and safe fixes; `rtk vpr format:check` checks without writing. Warning severities follow `biome.json`. `rtk vpr tsc` invokes the TypeScript build check; `rtk vpr check-all` runs Biome, TypeScript and `rtk vpr lint:tailwind`. `rtk vpr test` and `rtk vpr test:watch` invoke Vitest for `tests/unit/` and `tests/integration/`; Playwright recursively discovers `tests/e2e/`. `rtk vpr test:e2e` builds before starting the browser suite.
- Use `rtk vpr build` for the full project build: the `build` script runs the TypeScript build before Vite+. Calling `rtk vp build` alone skips the script's TypeScript build step.

### Project map and conventions

- This is a static React + TypeScript single-page site. There is no backend, API, or required environment variable.
- `src/main.tsx` mounts `App.tsx`; `src/app/` composes the single public site, layout and route compatibility. The removed `/designs/ink-study` path renders the noindex not-found page.
- `src/sections/` contains public page sections; `src/features/portfolio/` owns the gallery, artwork viewer, its data, and interaction state. Shared artist/contact content lives in `src/content/site.ts`, motion in `src/motion/`, and site-wide classes in `src/styles/site.ts`.
- `src/components/ui/` contains shared shadcn/Radix controls and the Embla carousel. `src/assets/images/` contains the WebP artwork.
- `src/global.css` owns Tailwind v4, the global fixed dark theme, local fonts and semantic tokens. Use `DESIGN.md` and `docs/component-system.md` as the visual/component standard. DaisyUI has been removed; use shared primitives instead of introducing another control implementation.
- Section components under `src/sections/` and portfolio components under `src/features/portfolio/` use Tailwind v4 utilities, with shared primitives in `src/styles/site.ts` and `src/features/portfolio/styles.ts`; keep Motion values and SVG geometry dynamic. Tailwind lint explicitly scans every source TS/TSX file; do not replace that glob with autodiscovery, which may only inspect the CSS entry. Run `rtk vpr lint:tailwind:fix` for canonical classes and finish with `rtk vpr lint:tailwind` to verify zero diagnostics. Keep flat class maps detectable by the editor class extraction settings.
- Page copy is in English. Keep it in English unless a language change is explicitly requested.
- Biome owns linting, formatting and import organization according to `biome.json`. Use `rtk vpr format` for safe fixes and `rtk vpr format:check` to verify without writing. VS Code uses the Biome extension for save actions. Keep file exclusions aligned with generated and vendored paths; TypeScript type checking remains a separate task.
- The project uses CodeGraph for source exploration and dependency relationships; follow the workflow below.
- Treat bundled/generated skill material under `.agents/skills/` as read-only reference. Do not generate, copy, or modify those skills as part of project work.

### CodeGraph

- The local index lives in `.codegraph/` and is ignored by Git. Shared exclusions are in `codegraph.json`; application source under `src/components/ui/`, `src/lib/`, and `src/assets/images/` remains indexed.
- When the index exists, call the CodeGraph MCP `codegraph_explore` before searching or reading code to understand symbols, call paths, or a planned edit. Pass the absolute project root as `projectPath` and name the relevant files or symbols. Treat returned source as already read.
- CLI fallback: `rtk codegraph explore "App PortfolioCarousel useCarousel"`. The active MCP watches source and exclusion changes; `rtk codegraph sync` provides manual synchronization and `rtk codegraph status` reports pending changes. A full `rtk codegraph index` rebuild requires releasing any active MCP writer first; never delete a live writer's lock.
- If `.codegraph/` is missing, use normal repository tools until the local index is initialized. The README documents setup for a fresh clone.

### Change and review boundaries

- Inspect `rtk git status --short` before editing. Preserve existing dirty changes, keep the patch scoped to the requested work, and do not run whole-repository format or fix commands unless their effects are intended.
- Report only validation commands actually run and their actual results. Distinguish static source inspection from build, test, and browser verification. An empty test suite is not a passing test suite.
- For tooling-only tasks, keep unrelated UX changes separately scoped.

### Commits, pull requests, and migrations

- Follow the repository's Conventional Commit pattern: `type(scope): concise imperative summary`. Recent examples include `feat(ui): ...`, `docs(ui): ...`, and `test(portfolio): ...`. Use an accurate type and scope; do not invent a release type or issue reference.
- Do not commit, push, or open a pull request unless the user asks. When requested, stage only files owned by the task, inspect the staged diff, and never use `git add -A` in a working tree containing unrelated changes.
- Keep pull requests focused. Use an imperative title under 72 characters and describe the purpose, implementation, actual validation results, and any migration or rollout notes. Confirm the head branch contains only the requested work before publishing it.
- For a migration, Planner must identify the source and target, affected code/configuration/data, compatibility constraints, staged steps, validation, and rollback or recovery path. Implementer follows the accepted plan incrementally and preserves compatibility unless the request explicitly changes it. Tester verifies both the migrated behavior and relevant compatibility or repeatability cases. Reviewer checks for data loss, incomplete conversion, compatibility regressions, and whether the stated rollback or recovery path is credible.

### Delegation

- Delegate when two or more independent workstreams materially benefit from parallel execution. Keep requirements, decisions, coordination, and the final result with the primary agent.
- Use the smallest useful team and prefer `repo_explorer`, `reviewer`, `test_runner`, and `docs_researcher` when they fit. Give each agent a bounded task; partition file ownership for edits and require preservation of others' changes.
- Subagents must not spawn more agents unless their parent explicitly requests it.
- Default spawned agents to available `gpt-6-luna` with `max` reasoning. For complex or high-impact analysis, debugging, architecture, or reviews, use `gpt-6.1-sol` with `medium` or higher reasoning. Preserve explicit specialist settings and report material exceptions or model fallbacks. Do not spawn merely to reroute a trivial task.

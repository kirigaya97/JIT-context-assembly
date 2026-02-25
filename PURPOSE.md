# PURPOSE — JIT Context Assembly Starter Kit

> This document is intended for AI agents picking up this project for further development.

## What This Is

A **self-contained, portable kit** that bootstraps any software project with AI-agent-friendly code navigation. It solves the "context window" problem: instead of agents reading your entire codebase (expensive, noisy), they read auto-generated navigation files that describe each directory.

## Current State

**Production-tested** in a Next.js logistics application (~30 directories, ~120 files). The system:

- ✅ **Language-agnostic** — built-in import extractors for JS/TS, Python, Go, Rust, Java, Kotlin, Ruby, C#, Swift, C/C++, PHP
- ✅ Generates `_CONTEXT.md` per directory with purpose, file descriptions, and relationships
- ✅ Generates `AI_ROUTER.md` as the root-level project map
- ✅ Runs automatically on git commit via Husky pre-commit hook
- ✅ Uses Gemini CLI for intelligent descriptions (falls back to deterministic if unavailable)
- ✅ Preserves manual sections (`<!-- MANUAL:START/END -->`)
- ✅ Tracks and reports Gemini CLI usage metrics per run
- ✅ Cross-platform (Windows, macOS, Linux) via Node.js `spawnSync`
- ✅ Supports bilingual prompts (Spanish/English via config)
- ✅ Pluggable import extractors (override or add languages via config)
- ✅ **Two-phase test generation** — Pro model architects test plans, Flash model writes code
- ✅ Includes `.agents/` scaffolding (workflows, skill templates)

## File Inventory

```
jit-context-assembly/
├── PURPOSE.md                          ← You are reading this
├── README.md                           ← Human quickstart guide
├── scripts/
│   ├── map-context.mjs                 ← Context mapper engine (~750 lines)
│   ├── map-context.config.sample.mjs   ← Mapper sample config
│   ├── test-gen.mjs                    ← Test generator engine (~420 lines)
│   └── test-gen.config.sample.mjs      ← Test generator sample config
├── templates/
│   ├── AI_ROUTER.md                    ← Output template with placeholders
│   └── _CONTEXT.md                     ← Example generated context file
├── hooks/
│   └── pre-commit                      ← Husky hook (2 lines)
├── .agents/
│   ├── workflows/
│   │   └── context-first.md            ← Agent navigation workflow
│   └── skills/
│       └── _SKILL_TEMPLATE/SKILL.md    ← Empty skill scaffold
└── docs/
    └── architecture.md                 ← How the system works
```

## Remaining TODOs

### High Priority
1. **Init script** (`init.mjs`) — automate the setup process:
   - Detect package manager (npm/yarn/pnpm)
   - Copy scripts/ to target project
   - Create config from sample with interactive prompts
   - Install and configure Husky
   - Add npm scripts to package.json
   - Run initial `map:full`

2. **`.gitignore` additions** — auto-add `.context-prompt-temp.txt` and other temp files

### Medium Priority
3. **Config validation** — warn if TODO placeholders are still present in config
4. **Watch mode** — `npm run map:watch` for development without commits
5. **Diff-aware regeneration** — only regenerate if file content actually changed (not just timestamps)

### Low Priority / Future
6. **npm package** — publish as `npx jit-context init` for wider distribution
7. **Multi-LLM support** — allow using Claude CLI, OpenAI CLI, or local models instead of Gemini
8. **Workspace support** — handle monorepos with multiple packages

## How to Test

To verify the kit works:

1. Create a new project with some source files
2. Copy `scripts/` into it
3. Rename `map-context.config.sample.mjs` → `map-context.config.mjs`
4. Fill in the TODOs
5. Run: `node scripts/map-context.mjs --full --dry-run`
6. Should output a list of directories and deterministic context (if Gemini CLI is not available)

For test generation:

1. Rename `test-gen.config.sample.mjs` → `test-gen.config.mjs`
2. Run: `node scripts/test-gen.mjs --dry-run --full` (lists files without calling Gemini)
3. Run: `node scripts/test-gen.mjs --plan-only <file>` (Phase 1 only, requires Gemini CLI)
4. Run: `node scripts/test-gen.mjs <file>` (full two-phase generation)

## Architecture Overview

See `docs/architecture.md` for the full explanation. In short:

```
Commit → Pre-commit hook → Phase 1 (Node.js structural scan) → Phase 2 (Gemini CLI intelligence) → _CONTEXT.md + AI_ROUTER.md
```

The separation between mapping (automated) and building (agent-driven) is the core insight. The mapper runs at commit time and produces small, rich navigation files. The builder agent reads only what it needs at task time.

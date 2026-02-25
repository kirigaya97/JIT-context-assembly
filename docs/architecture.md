# JIT Context Assembly — Architecture

> Version: 2.0 · Portable Edition

---

## The Problem

When an AI agent works on a codebase, it faces a dilemma:
- **Index everything** → Token bloat, high cost, quality degradation
- **Index too little** → The agent can't find what it needs

## The Solution: Just-In-Time Context Assembly

Separate **mapping** the codebase from **building**. An automated mapper generates rich context in each directory. The builder agent reads only what it needs, when it needs it.

---

## Architecture: Hybrid Mapper

```mermaid
flowchart TD
    A["git commit"] --> B["pre-commit hook"]
    B --> C["Phase 1: Node.js Script\n(~200ms)"]
    C --> D["Detect modified dirs\n(git diff --name-only)"]
    D --> E["Generate structural skeleton\nfiles, sizes, deps"]
    E --> F["Phase 2: Gemini CLI\n(~5-15s per dir)"]
    F --> G["Read files + skeleton"]
    G --> H["Generate _CONTEXT.md\nwith real understanding"]
    H --> I["Update AI_ROUTER.md"]
    I --> J["git add generated files"]
    J --> K["Commit includes\nupdated context files"]

    style C fill:#e8f5e9,stroke:#4caf50
    style F fill:#e3f2fd,stroke:#2196f3
```

### Two Phases

| Phase | Engine | Time | What it does |
|---|---|---|---|
| **1. Structure** | Node.js script | ~200ms | Detects changes (git diff), lists files, sizes, imports |
| **2. Intelligence** | Gemini CLI | ~5-15s/dir | Reads code, understands purpose, writes rich descriptions |

> **Note**: Gemini CLI has separate quota from IDE usage. The cost is only latency (~5-15s per commit, only for modified directories).

---

## Naming Convention

| File | Location | Purpose |
|---|---|---|
| `AI_ROUTER.md` | Project root | Master entry point for AI agents |
| `_CONTEXT.md` | In each directory with code | Describes contents, purpose, and relationships |

> `_CONTEXT.md` (not `README.md`) avoids conflicts with the project's README. The `_` prefix positions it at the top of listings.

---

## Phase 1: Node.js Script

Lightweight script that orchestrates the process. It doesn't need to understand code — it just detects changes and prepares data for Gemini CLI.

### Responsibilities
1. Run `git diff --cached --name-only` to detect changed files
2. Group changes by directory
3. For each modified directory, generate a **structural skeleton**:
   - File list with extension and size
   - Detected imports via language-specific extractors (JS/TS, Python, Go, Rust, Java, Ruby, C#, Swift, C/C++, PHP — extensible via config)
   - Existing `_CONTEXT.md` (to preserve `MANUAL` sections)
4. Pass skeleton + file contents to Gemini CLI
5. Receive output and write `_CONTEXT.md`
6. Regenerate `AI_ROUTER.md` (collecting first line of each `_CONTEXT.md`)

---

## Phase 2: Gemini CLI — Intelligent Generation

### How It's Invoked

The script uses Node.js `spawnSync` to pipe prompts to Gemini CLI:

```javascript
const result = spawnSync('gemini', [], {
    input: prompt,        // The full prompt with file contents
    encoding: 'utf-8',
    timeout: 60000,
    stdio: ['pipe', 'pipe', 'ignore'],
});
```

This approach is **cross-platform** (Windows, macOS, Linux).

### Bilingual Support

The prompt template supports English (`en`) and Spanish (`es`), controlled by:

```javascript
// in map-context.config.mjs
gemini: {
    language: 'en',  // or 'es'
}
```

---

## Deterministic Fallback

If Gemini CLI is not available (e.g., CI/CD, another machine), the script falls back to deterministic mode: generates `_CONTEXT.md` with basic structure (file listings without rich descriptions). This ensures the hook never blocks commits.

---

## Manual Sections

Content between special markers is **never overwritten**:

```markdown
<!-- MANUAL:START -->
Important note about this module that the mapper should not touch.
<!-- MANUAL:END -->
```

The script extracts these sections before regenerating and reinserts them after.

---

## Usage Report

Every run prints a metrics table:

```
📊 Gemini CLI Usage Report
──────────────────────────────────────────────────────────────────────────────────────────
Directory                                     Mode           Prompt   Response     Time
──────────────────────────────────────────────────────────────────────────────────────────
  src/components/layout                       🤖 gemini       12.3k       2.2k    32.1s
  src/app/login                               📐 determ.          —       0.2k        —
──────────────────────────────────────────────────────────────────────────────────────────
  Gemini calls: 10 | Deterministic: 1
  Total prompt: 85.2k chars (~21300 tokens est.)
  Total time: 298.5s
```

---

## Execution Modes

| Command | Behavior |
|---|---|
| `npm run map` | Incremental: only processes directories with staged changes |
| `npm run map:full` | Full: regenerates all `_CONTEXT.md` and `AI_ROUTER.md` |
| `npm run map:dry` | Dry run: shows what would be generated without writing |
| `git commit` | Runs `map` automatically via pre-commit hook |

---

## Agent Navigation Pattern

```
Step 1: Read AI_ROUTER.md (~0.5 KB)
  → Identifies relevant directories

Step 2: Read _CONTEXT.md of those dirs (~0.5-1 KB each)
  → Understands purpose, files, relationships
  → Decides which specific files to read

Step 3: Read ONLY needed source files
  → Executes the task

Total context: ~3-5 KB instead of ~200 KB
```

---

## .agents/ Structure

The kit includes scaffolding for AI agent workflows and skills:

```
.agents/
├── workflows/
│   └── context-first.md     ← JIT navigation workflow
└── skills/
    └── _SKILL_TEMPLATE/
        └── SKILL.md          ← Scaffold for new skills
```

Workflows define reusable step-by-step procedures. Skills define domain-specific knowledge the agent can leverage.

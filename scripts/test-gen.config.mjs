/** @context Configuration for the JIT Test Generator script */

export default {
    // File extensions to generate tests for.
    // Files with these extensions will be picked up; test/spec files are auto-skipped.
    testableExtensions: ['.js', '.jsx', '.ts', '.tsx', '.mjs'],

    // Test file placement:
    //   'sibling'    → foo.test.js next to foo.js
    //   'directory'  → __tests__/foo.test.js
    placement: 'sibling',

    // Test file suffix (appended before the extension)
    testSuffix: '.test',

    // Test framework: 'vitest', 'jest', or 'node:test'
    // This affects imports, mocking syntax, and assertion style in generated code.
    framework: 'vitest',

    // Strategy: 'two-phase' (default) or 'single-pass'
    //   'two-phase'   → architect plans the test, writer codes it (better reasoning, token efficient)
    //   'single-pass' → one model does both planning and coding (faster, uses single model logic)
    strategy: 'single-pass',

    // Gemini CLI model routing:
    // Set to null to use Gemini CLI's default model for that phase.
    models: {
        architect: 'gemini-3.1-pro-preview', // Strong reasoning for test design (two-phase)
        writer: 'gemini-2.5-flash',          // Fast execution for code generation (two-phase)
        single: 'gemini-3.1-pro-preview',    // Model used when strategy is 'single-pass'
    },

    // Prompt language: 'en' for English, 'es' for Spanish
    language: 'en',

    // Maximum source file size (bytes) to process.
    // Files larger than this are skipped to avoid excessive token usage.
    maxFileSizeBytes: 50000,

    // Maximum directory depth to scan (for --full mode)
    maxDepth: 5,

    // Directories to ignore during scanning.
    // If null, uses a sensible default list.
    ignore: null,
    // Example: ignore: ['node_modules', '.next', '.git', 'dist', 'coverage', 'scripts'],
}

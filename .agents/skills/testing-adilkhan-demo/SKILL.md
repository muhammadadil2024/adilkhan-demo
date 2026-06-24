---
name: testing-adilkhan-demo
description: Test the adilkhan-demo Node.js project. Use when verifying unit tests, coverage, or lint for this utility library.
---

# Testing adilkhan-demo

## Overview
This is a Node.js utility library with no UI or server — all testing is done via CLI commands.

## Prerequisites
- Node.js installed
- Run `npm install` to install dependencies (Jest, ESLint)

## Test Commands

| Command | Purpose |
|---------|---------|
| `npm test` | Run all unit tests |
| `npm run test:coverage` | Run tests with coverage report |
| `npm run lint` | Run ESLint on src/ and tests/ |

## What to Verify
1. **All tests pass**: Expect 205 tests across 8 suites
2. **Coverage is high**: Expect ~99-100% across all modules
3. **Lint is clean**: Expect zero errors/warnings
4. **Modules load correctly**: `node -e "require('./src')"` should not throw

## Running Individual Test Files
```bash
npx jest --verbose --testPathPattern <module-name>
```

## Project Structure
- `src/utils/` — math, string, array utility modules
- `src/validators/` — input validation, schema validation
- `src/services/` — Calculator, TaskManager, EventEmitter classes
- `tests/` — mirrors src/ structure with `.test.js` files

## Known Minor Gaps
- `eventEmitter.js` has ~92% branch coverage (max-listener warning paths)
- `taskManager.js` has ~98% branch coverage (sort tie-breaking edge case)
- These do not affect correctness and are acceptable.

## Devin Secrets Needed
None — this project does not require any credentials or API keys for testing.

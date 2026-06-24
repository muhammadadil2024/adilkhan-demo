# adilkhan-demo

A sample Node.js project demonstrating test coverage analysis and comprehensive unit testing.

## Project Structure

```
src/
├── utils/
│   ├── math.js       - Mathematical utility functions
│   ├── string.js     - String manipulation utilities
│   └── array.js      - Array manipulation utilities
├── validators/
│   ├── input.js      - Input validation (email, URL, phone, etc.)
│   └── schema.js     - Schema-based data validation
├── services/
│   ├── calculator.js - Stateful calculator service
│   ├── taskManager.js - Task management service
│   └── eventEmitter.js - Custom event emitter
└── index.js          - Main entry point
```

## Getting Started

```bash
npm install
```

## Scripts

- `npm test` - Run tests
- `npm run test:coverage` - Run tests with coverage report
- `npm run lint` - Run ESLint

## Test Coverage

All modules have comprehensive unit tests with near 100% code coverage across statements, branches, functions, and lines.

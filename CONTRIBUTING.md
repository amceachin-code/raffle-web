# Contributing to Raffle Web App

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/raffle-web.git`
3. Install dependencies: `npm install`
4. Create a branch: `git checkout -b feature/your-feature-name`

## Development Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run tests
npm run test

# Run tests with coverage
npm run test:coverage
```

## Code Style

- Use TypeScript for all new code
- Follow existing code patterns and naming conventions
- Use meaningful variable and function names
- Add JSDoc comments for public functions
- Keep components small and focused

## Testing

- Write tests for all new functionality
- Maintain or improve code coverage
- Tests should be in the `tests/` directory mirroring the `src/` structure
- Use descriptive test names: `should [action] when [condition]`

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Check coverage
npm run test:coverage
```

## Pull Request Process

1. Update tests for your changes
2. Ensure all tests pass: `npm run test`
3. Ensure the build succeeds: `npm run build`
4. Update documentation if needed
5. Create a pull request with a clear description

### PR Title Format

Use conventional commit format:
- `feat: add new feature`
- `fix: resolve bug`
- `docs: update documentation`
- `test: add tests`
- `refactor: improve code structure`

## Architecture Guidelines

### Core Logic (`src/core/`)

- Keep business logic pure and portable
- No React or browser dependencies
- Must work in Node.js for testing
- Maintain PRNG compatibility with macOS app

### Components (`src/components/`)

- Use functional components with hooks
- Keep components focused on single responsibility
- Put shared UI in `components/ui/`
- Put feature-specific components in appropriate folders

### State (`src/store/`)

- Use Zustand for global state
- Keep state flat when possible
- Handle BigInt serialization for persistence

## Important Notes

### PRNG Compatibility

The SplitMix64 PRNG in `src/core/random.ts` must produce identical results to the macOS Swift version. Any changes must maintain this compatibility. Run the random.test.ts tests to verify.

### California Compliance

Changes to compliance features must maintain CA Penal Code 320.5 requirements. The 6-sheet Excel export format is required for legal compliance.

## Questions?

Open an issue for questions or discussion about larger changes before starting work.

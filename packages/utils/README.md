# @achieveai/utils

Shared utility functions for the AchieveAI monorepo.

## Features

- **Validation**: Email, URL, and common value validation
- **Formatting**: String truncation, capitalization, currency, dates, slugs
- **Async**: Result types, retry logic, debouncing, sleep
- **Styling**: Class name merging (cn) for Tailwind CSS

## Usage

```typescript
import {
  isValidEmail,
  truncate,
  formatCurrency,
  tryCatch,
  cn,
} from '@achieveai/utils';

// Validation
if (isValidEmail('user@example.com')) {
  // Valid email
}

// Formatting
const short = truncate('Long text here', 10); // 'Long te...'
const price = formatCurrency(99.99); // '$99.99'

// Async utilities
const result = await tryCatch(fetchData());
if (result.success) {
  console.log(result.data);
}

// Class name merging
const className = cn('px-4 py-2', isActive && 'bg-blue-500', 'text-white');
```

## Testing

```bash
pnpm test          # Run tests once
pnpm test:watch    # Run tests in watch mode
```

## Adding New Utilities

1. Create a new file in `src/` (e.g., `src/math.ts`)
2. Export functions with TSDoc comments
3. Add tests in `tests/` (e.g., `tests/math.test.ts`)
4. Export from `src/index.ts`

All utility functions should:
- Have comprehensive TSDoc documentation
- Include usage examples in comments
- Have unit tests with >80% coverage
- Follow DRY principles

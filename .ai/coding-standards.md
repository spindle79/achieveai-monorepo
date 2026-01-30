# Coding Standards

## DRY Principles

### Component Composition
- **Use composition over inheritance**
- Create primitive components in `@achieveai/ui`
- Build complex components from primitives
- Single source of truth for styling

Example:
```tsx
// Good: Composition
<Button variant="primary" size="lg">
  <Icon name="check" />
  Submit
</Button>

// Bad: Creating variant-specific components
<PrimaryLargeButtonWithIcon icon="check">Submit</PrimaryLargeButtonWithIcon>
```

### Configuration Sharing
- All config in `packages/config/`
- Packages extend base configs
- No duplicate configuration
- Use workspace dependencies

### Type Sharing
- All shared types in `@achieveai/types`
- Import from single source
- Let tRPC generate API types automatically
- Never duplicate type definitions

### Utility Functions
- All shared logic in `@achieveai/utils`
- Thoroughly tested (>80% coverage)
- Well-documented with TSDoc
- Single responsibility principle

## TypeScript Standards

### Type Safety
- Always use strict mode
- Avoid `any` - use `unknown` if needed
- Use type inference when obvious
- Explicit types for public APIs
- Use const assertions for immutable data

### Naming Conventions
- **Interfaces**: PascalCase, descriptive (e.g., `UserProfile`)
- **Types**: PascalCase for aliases (e.g., `Result<T>`)
- **Functions**: camelCase, verb-based (e.g., `fetchUser`)
- **Components**: PascalCase (e.g., `UserCard`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `MAX_RETRY_COUNT`)
- **Files**: kebab-case (e.g., `user-profile.tsx`)

### Import Organization
```typescript
// 1. External imports
import { useState } from 'react';
import { z } from 'zod';

// 2. Internal package imports
import { Button } from '@achieveai/ui';
import { trpc } from '@achieveai/api';

// 3. Relative imports
import { UserCard } from '../components/UserCard';
import type { User } from '../types';
```

## React Standards

### Component Structure
```tsx
/**
 * Component description
 */
export interface ComponentProps {
  // Props with JSDoc
}

export function Component({ prop1, prop2 }: ComponentProps) {
  // 1. Hooks
  const [state, setState] = useState();
  const query = trpc.endpoint.useQuery();

  // 2. Effects
  useEffect(() => {}, []);

  // 3. Handlers
  const handleClick = () => {};

  // 4. Early returns
  if (loading) return <Spinner />;

  // 5. Render
  return <div>...</div>;
}
```

### Server vs Client Components
- Use Server Components by default (Next.js 16)
- Add `'use client'` only when needed:
  - Using hooks (useState, useEffect, etc.)
  - Event handlers (onClick, onChange, etc.)
  - Browser APIs
- Keep client components small

### State Management
- **Server state**: TanStack Query via tRPC hooks
- **Client state**: Zustand for global, useState for local
- **URL state**: searchParams for shareable state
- Never duplicate server data in client state

## API Design

### tRPC Procedures
```typescript
// Input validation with Zod
const input = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(100),
});

export const userRouter = router({
  get: publicProcedure
    .input(input)
    .query(async ({ input, ctx }) => {
      // Implementation
    }),
});
```

### Error Handling
- Use tRPC errors with proper codes
- Include helpful error messages
- Return Result types for complex operations
- Log errors for debugging

## Testing Requirements

### Unit Tests
- Test all utility functions
- Test complex business logic
- Mock external dependencies
- Use descriptive test names

### Component Tests
- Test user interactions
- Test different states (loading, error, success)
- Test accessibility
- Avoid implementation details

### E2E Tests
- Test critical user flows
- Test across different browsers
- Keep tests independent
- Use data-testid sparingly

## Documentation

### TSDoc Requirements
- All exported functions need JSDoc
- Include @param, @returns, @throws
- Provide usage examples
- Keep descriptions concise

Example:
```typescript
/**
 * Fetches user by ID
 * @param id - User ID
 * @returns User object
 * @throws {TRPCError} When user not found
 *
 * @example
 * ```ts
 * const user = await getUser('123');
 * ```
 */
export async function getUser(id: string) {
  // Implementation
}
```

### README Requirements
- Every package needs a README
- Include usage examples
- Document all public APIs
- Explain architecture decisions

## Performance

### Bundle Size
- Import only what you need
- Use dynamic imports for large components
- Lazy load routes
- Monitor bundle size in CI

### React Performance
- Use React.memo for expensive components
- Avoid inline object/array creation in props
- Use useCallback for passed callbacks
- Profile with React DevTools

## Accessibility

### ARIA
- Use semantic HTML first
- Add ARIA labels when needed
- Test with screen readers
- Ensure keyboard navigation

### Color & Contrast
- Use CSS variables for colors
- Ensure sufficient contrast
- Don't rely on color alone
- Support dark mode

## Security

### Input Validation
- Validate all inputs with Zod
- Sanitize user content
- Use parameterized queries
- Escape HTML output

### Authentication
- Never store tokens in localStorage
- Use HttpOnly cookies
- Implement CSRF protection
- Rotate tokens regularly

## Git Commit Messages

Follow conventional commits:
```
<type>(<scope>): <subject>

<body>

<footer>
```

Types: feat, fix, docs, style, refactor, perf, test, build, ci, chore

Example:
```
feat(api): add user authentication endpoint

Implements JWT-based authentication with refresh tokens.
Includes rate limiting and security headers.

Closes #123
```

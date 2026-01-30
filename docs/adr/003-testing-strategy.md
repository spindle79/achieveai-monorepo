# ADR-003: Testing Strategy

## Status

Accepted

## Context

We need a comprehensive testing strategy that:
- Catches bugs early in development
- Maintains high code quality
- Supports rapid iteration
- Works well with our tech stack (Next.js, React, tRPC)
- Provides fast feedback during development
- Integrates with CI/CD

## Decision

We will implement a multi-layered testing approach:

### Test Layers

1. **Unit Tests (70%)** - Vitest 3.x
   - Test business logic and utilities
   - Fast execution (<1ms per test)
   - No external dependencies
   - Minimum 80% coverage

2. **Component Tests (20%)** - React Testing Library 16.1
   - Test React components in isolation
   - User-centric testing approach
   - Test behavior, not implementation
   - Mock external APIs

3. **Integration Tests (5%)** - Vitest + tRPC caller
   - Test API endpoints
   - Test data flow between layers
   - Use test database

4. **E2E Tests (5%)** - Playwright
   - Test critical user flows
   - Multi-browser testing
   - Test in production-like environment

### Tools

- **Vitest 3.x**: Fast, Vite-native testing framework
- **React Testing Library 16.1**: Component testing
- **Playwright**: E2E testing across browsers
- **@testing-library/jest-dom**: DOM matchers
- **happy-dom**: Fast DOM implementation

### Coverage Goals

- Overall: 80% minimum
- Utilities: 100%
- Components: 90%
- API: 85%
- Critical paths: 100% (E2E)

## Consequences

### Positive

- **Early bug detection**: Catch issues before production
- **Confidence in refactoring**: Tests ensure behavior preserved
- **Fast feedback**: Unit tests run in milliseconds
- **Better code design**: Testable code is usually better code
- **Living documentation**: Tests document intended behavior
- **Regression prevention**: Tests catch breaking changes
- **Parallel execution**: Vitest runs tests concurrently

### Negative

- **Initial overhead**: Writing tests takes time
- **Maintenance burden**: Tests need updating with code changes
- **Test fragility**: Poorly written tests can break often
- **CI time**: Running all tests adds to build time

### Neutral

- **Test coverage**: Not a perfect metric but useful guideline
- **Mocking**: Balance between real and mocked dependencies
- **Test speed**: Trade-off between speed and realism

## Alternatives Considered

### 1. Jest instead of Vitest
- **Pros**: More mature, larger ecosystem, better known
- **Cons**: Slower, requires more config, not Vite-native
- **Why rejected**: Vitest is faster and works better with our Vite/Next.js setup

### 2. Cypress instead of Playwright
- **Pros**: Excellent developer experience, time-travel debugging
- **Cons**: Slower, only Chromium for real testing, more resource-intensive
- **Why rejected**: Playwright is faster and supports more browsers natively

### 3. Enzyme instead of RTL
- **Pros**: More powerful, can test implementation details
- **Cons**: Encourages testing implementation, not maintained for React 19
- **Why rejected**: RTL encourages better testing practices and is actively maintained

### 4. No E2E tests
- **Pros**: Faster CI, less maintenance
- **Cons**: Miss integration bugs, less confidence in deploys
- **Why rejected**: E2E tests provide critical safety net for user flows

## Testing Patterns

### Unit Tests
```typescript
describe('formatCurrency', () => {
  it('should format USD correctly', () => {
    expect(formatCurrency(1234.56)).toBe('$1,234.56');
  });
});
```

### Component Tests
```typescript
it('should handle form submission', async () => {
  const user = userEvent.setup();
  render(<LoginForm onSubmit={handleSubmit} />);

  await user.type(screen.getByLabelText(/email/i), 'test@example.com');
  await user.click(screen.getByRole('button', { name: /submit/i }));

  expect(handleSubmit).toHaveBeenCalled();
});
```

### API Tests
```typescript
it('should create user', async () => {
  const caller = appRouter.createCaller(createContext());
  const user = await caller.user.create({
    email: 'test@example.com',
    name: 'Test User',
  });

  expect(user.id).toBeDefined();
});
```

### E2E Tests
```typescript
test('should complete signup flow', async ({ page }) => {
  await page.goto('/signup');
  await page.fill('[name="email"]', 'test@example.com');
  await page.click('button[type="submit"]');
  await expect(page).toHaveURL('/dashboard');
});
```

## References

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Playwright Documentation](https://playwright.dev/)
- [Testing Trophy](https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications)

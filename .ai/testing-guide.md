# Testing Guide

## Testing Strategy

### Testing Pyramid
1. **Unit Tests (70%)** - Fast, isolated, test business logic
2. **Component Tests (20%)** - Test React components with RTL
3. **Integration Tests (5%)** - Test API integration
4. **E2E Tests (5%)** - Test critical user flows

### Coverage Goals
- Minimum: 80% code coverage
- Utilities: 100% coverage
- Components: 90% coverage
- E2E: Cover critical paths

## Unit Testing with Vitest

### Test Structure
```typescript
import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { myFunction } from '../my-module';

describe('myFunction', () => {
  describe('when input is valid', () => {
    it('should return expected output', () => {
      const result = myFunction('input');
      expect(result).toBe('expected');
    });
  });

  describe('when input is invalid', () => {
    it('should throw an error', () => {
      expect(() => myFunction('')).toThrow('Invalid input');
    });
  });
});
```

### Best Practices
- One assertion per test when possible
- Use descriptive test names
- Test edge cases
- Mock external dependencies
- Keep tests independent

### Mocking
```typescript
import { vi } from 'vitest';

// Mock functions
const mockFn = vi.fn();
mockFn.mockReturnValue('value');
expect(mockFn).toHaveBeenCalledWith('arg');

// Mock modules
vi.mock('../api', () => ({
  fetchUser: vi.fn(() => Promise.resolve({ id: '1' })),
}));
```

## Component Testing with React Testing Library

### Test Pattern
```tsx
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { MyComponent } from './MyComponent';

describe('MyComponent', () => {
  it('should render correctly', () => {
    render(<MyComponent title="Test" />);
    expect(screen.getByText('Test')).toBeInTheDocument();
  });

  it('should handle user interaction', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<MyComponent onClick={handleClick} />);

    await user.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalled();
  });
});
```

### Query Priority
1. `getByRole` - Accessibility-focused
2. `getByLabelText` - Form elements
3. `getByPlaceholderText` - Form inputs
4. `getByText` - Non-interactive elements
5. `getByTestId` - Last resort

### Testing Async Components
```tsx
it('should load and display data', async () => {
  render(<AsyncComponent />);

  expect(screen.getByText('Loading...')).toBeInTheDocument();

  const data = await screen.findByText('Data loaded');
  expect(data).toBeInTheDocument();
});
```

### Testing with tRPC
```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { trpc } from '@/lib/trpc';
import { httpBatchLink } from '@trpc/client';

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

function Wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = createTestQueryClient();
  const trpcClient = trpc.createClient({
    links: [httpBatchLink({ url: 'http://localhost:3000/api/trpc' })],
  });

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </trpc.Provider>
  );
}

it('should fetch data via tRPC', async () => {
  render(<MyComponent />, { wrapper: Wrapper });

  expect(await screen.findByText('Data')).toBeInTheDocument();
});
```

## API Testing

### Testing tRPC Procedures
```typescript
import { describe, expect, it } from 'vitest';
import { appRouter } from '../src';
import { createContext } from '../src/trpc';

describe('User Router', () => {
  const caller = appRouter.createCaller(createContext());

  describe('get', () => {
    it('should return user by id', async () => {
      const user = await caller.user.get({ id: '123' });

      expect(user).toMatchObject({
        id: '123',
        name: expect.any(String),
        email: expect.any(String),
      });
    });

    it('should throw error for invalid id', async () => {
      await expect(caller.user.get({ id: 'invalid' })).rejects.toThrow();
    });
  });
});
```

### Testing with Database
```typescript
import { beforeEach, afterEach } from 'vitest';

describe('Database operations', () => {
  beforeEach(async () => {
    // Setup test database
    await setupTestDatabase();
  });

  afterEach(async () => {
    // Cleanup test database
    await cleanupTestDatabase();
  });

  it('should create user', async () => {
    // Test implementation
  });
});
```

## E2E Testing with Playwright

### Test Structure
```typescript
import { test, expect } from '@playwright/test';

test.describe('User Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should complete signup flow', async ({ page }) => {
    // Navigate to signup
    await page.click('text=Sign Up');

    // Fill form
    await page.fill('[name="email"]', 'test@example.com');
    await page.fill('[name="password"]', 'Password123!');

    // Submit
    await page.click('button[type="submit"]');

    // Verify success
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('text=Welcome')).toBeVisible();
  });
});
```

### Best Practices
- Use data-testid for stable selectors
- Wait for network requests
- Take screenshots on failure
- Run in multiple browsers
- Keep tests independent

### Page Object Pattern
```typescript
class LoginPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/login');
  }

  async login(email: string, password: string) {
    await this.page.fill('[name="email"]', email);
    await this.page.fill('[name="password"]', password);
    await this.page.click('button[type="submit"]');
  }

  async expectError(message: string) {
    await expect(this.page.locator('.error')).toContainText(message);
  }
}

test('should show error for invalid credentials', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('wrong@example.com', 'wrong');
  await loginPage.expectError('Invalid credentials');
});
```

## Running Tests

```bash
# Unit tests
pnpm test                # Run all tests once
pnpm test:watch          # Watch mode
pnpm test -- --coverage  # With coverage

# E2E tests
pnpm test:e2e            # Run E2E tests
pnpm test:e2e:ui         # Interactive mode

# Specific package
cd packages/utils
pnpm test
```

## CI/CD Testing

### GitHub Actions
- Run tests on every PR
- Run E2E tests on main branch
- Upload coverage reports
- Cache dependencies
- Fail fast on errors

### Coverage Reports
- Track coverage trends
- Set minimum thresholds
- Review uncovered code
- Update tests for new features

## Debugging Tests

### Vitest
```bash
# Debug in VS Code
pnpm test --inspect-brk

# Run specific test
pnpm test -t "test name"

# Update snapshots
pnpm test -u
```

### Playwright
```bash
# Debug mode
pnpm test:e2e --debug

# UI mode
pnpm test:e2e --ui

# Show trace
pnpm test:e2e --trace on
```

## Common Patterns

### Testing Forms
```tsx
it('should validate form', async () => {
  const user = userEvent.setup();
  render(<MyForm onSubmit={handleSubmit} />);

  const submitButton = screen.getByRole('button', { name: /submit/i });

  // Submit empty form
  await user.click(submitButton);
  expect(await screen.findByText(/required/i)).toBeInTheDocument();

  // Fill valid data
  await user.type(screen.getByLabelText(/email/i), 'test@example.com');
  await user.click(submitButton);

  expect(handleSubmit).toHaveBeenCalled();
});
```

### Testing Modals
```tsx
it('should open and close modal', async () => {
  const user = userEvent.setup();
  render(<ModalExample />);

  // Open modal
  await user.click(screen.getByRole('button', { name: /open/i }));
  expect(screen.getByRole('dialog')).toBeInTheDocument();

  // Close modal
  await user.click(screen.getByRole('button', { name: /close/i }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
```

### Testing Loading States
```tsx
it('should show loading state', async () => {
  const { rerender } = render(<AsyncComponent loading={true} />);

  expect(screen.getByText(/loading/i)).toBeInTheDocument();

  rerender(<AsyncComponent loading={false} data="Result" />);

  expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
  expect(screen.getByText('Result')).toBeInTheDocument();
});
```

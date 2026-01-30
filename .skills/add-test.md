# Skill: add-test

Adds comprehensive tests to existing code.

## Usage

```bash
/add-test <file-path> [test-type]
```

## Examples

```bash
/add-test packages/utils/src/formatting.ts
/add-test packages/ui/src/components/Badge.tsx --component
/add-test apps/web/src/app/dashboard/page.tsx --e2e
/add-test packages/api/src/routers/user.ts --integration
```

## What This Skill Does

1. **Analyzes existing code** to understand functionality
2. **Determines test type** needed (unit, component, integration, E2E)
3. **Creates comprehensive tests** with good coverage
4. **Follows testing best practices** from `.ai/testing-guide.md`
5. **Verifies tests pass** and meet coverage goals

## Instructions for AI

When this skill is invoked:

### Step 1: Load Testing Guide
Read `.ai/testing-guide.md` for patterns and best practices.

### Step 2: Analyze Target File

Read the file to understand:
- What does it do?
- What are the inputs/outputs?
- What edge cases exist?
- What dependencies does it have?

### Step 3: Determine Test Type

**Unit Tests** (for utilities, helpers, pure functions):
- File location: Same directory or `tests/` folder
- Use Vitest
- Mock external dependencies
- Test all edge cases

**Component Tests** (for React components):
- File location: `tests/` folder in same package
- Use React Testing Library
- Test user interactions
- Test different states
- Mock API calls

**Integration Tests** (for API endpoints):
- File location: `packages/api/tests/`
- Use Vitest with tRPC caller
- Test full request/response cycle
- Test error cases

**E2E Tests** (for pages/user flows):
- File location: `apps/web/tests/e2e/`
- Use Playwright
- Test critical user journeys
- Test across browsers

### Step 4: Create Test File

#### Unit Test Template
```typescript
import { describe, expect, it } from 'vitest';
import { [functionName] } from '../[file]';

describe('[functionName]', () => {
  describe('when [condition]', () => {
    it('should [expected behavior]', () => {
      const result = [functionName]([input]);
      expect(result).toBe([expected]);
    });
  });

  describe('edge cases', () => {
    it('should handle empty input', () => {
      expect(() => [functionName]('')).toThrow();
    });

    it('should handle null/undefined', () => {
      expect([functionName](null)).toBe(null);
    });
  });
});
```

#### Component Test Template
```typescript
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { [ComponentName] } from '../[file]';

describe('[ComponentName]', () => {
  it('should render correctly', () => {
    render(<[ComponentName] />);
    expect(screen.getByRole('[role]')).toBeInTheDocument();
  });

  it('should handle user interaction', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(<[ComponentName] onClick={handleClick} />);
    await user.click(screen.getByRole('button'));

    expect(handleClick).toHaveBeenCalled();
  });

  it('should display loading state', () => {
    render(<[ComponentName] isLoading />);
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('should display error state', () => {
    render(<[ComponentName] error="Error message" />);
    expect(screen.getByText(/error message/i)).toBeInTheDocument();
  });
});
```

#### API Integration Test Template
```typescript
import { describe, expect, it } from 'vitest';
import { appRouter } from '../src';
import { createContext } from '../src/trpc';

describe('[Router] API', () => {
  const caller = appRouter.createCaller(createContext());

  describe('[operation]', () => {
    it('should [expected behavior]', async () => {
      const result = await caller.[router].[operation]([input]);
      expect(result).toMatchObject({
        [field]: expect.any([Type]),
      });
    });

    it('should validate input', async () => {
      await expect(
        caller.[router].[operation]({ invalid: 'data' })
      ).rejects.toThrow();
    });

    it('should handle not found', async () => {
      await expect(
        caller.[router].[operation]({ id: 'nonexistent' })
      ).rejects.toThrow('Not found');
    });
  });
});
```

#### E2E Test Template
```typescript
import { test, expect } from '@playwright/test';

test.describe('[Page/Feature] Flow', () => {
  test('should complete [user journey]', async ({ page }) => {
    // Navigate
    await page.goto('/[route]');

    // Interact
    await page.fill('[name="field"]', 'value');
    await page.click('button[type="submit"]');

    // Verify
    await expect(page).toHaveURL('/[expected]');
    await expect(page.getByText('[success message]')).toBeVisible();
  });

  test('should handle errors', async ({ page }) => {
    await page.goto('/[route]');

    // Trigger error
    await page.click('button[type="submit"]'); // Empty form

    // Verify error message
    await expect(page.getByText(/required/i)).toBeVisible();
  });
});
```

### Step 5: Write Comprehensive Tests

For each test, ensure:
- ✅ Test name clearly describes what it tests
- ✅ Arrange, Act, Assert pattern
- ✅ One assertion per test (when reasonable)
- ✅ Test edge cases
- ✅ Mock external dependencies
- ✅ Clean up after tests (if needed)

### Step 6: Run Tests

```bash
# Run the new test
pnpm test [test-file-pattern]

# Check coverage
pnpm test -- --coverage

# Ensure meets 80% threshold
```

### Step 7: Provide Summary

Report to user:
```
✅ Tests created for: [file-path]
📁 Test file: [test-path]
🧪 Test type: [Unit/Component/Integration/E2E]

Tests added:
- [Test 1 description]
- [Test 2 description]
- [Test 3 description]
...

Coverage: [X]% (Goal: 80%+)

Run tests:
pnpm test [pattern]

Next steps:
- Review test output
- Add more edge cases if needed
- Check coverage report
```

## Test Coverage Goals

- **Utilities**: 100% coverage
- **Components**: 90% coverage
- **API Routes**: 85% coverage
- **Critical Paths**: 100% E2E coverage

## Testing Checklist

### Unit Tests
- ✅ Happy path
- ✅ Edge cases (empty, null, undefined)
- ✅ Error cases
- ✅ Boundary values
- ✅ Type validation

### Component Tests
- ✅ Renders correctly
- ✅ Handles props
- ✅ User interactions
- ✅ Loading state
- ✅ Error state
- ✅ Accessibility

### Integration Tests
- ✅ Full request/response cycle
- ✅ Input validation
- ✅ Error handling
- ✅ Authentication/authorization
- ✅ Database interactions

### E2E Tests
- ✅ Critical user flows
- ✅ Navigation
- ✅ Form submission
- ✅ Error handling
- ✅ Cross-browser compatibility

## Related Workflows

- `.ai/testing-guide.md` - Comprehensive testing patterns
- `.ai/coding-standards.md` - Code quality standards

## Related Skills

- `/refactor` - Refactor code to be more testable
- `/add-component` - Component includes tests by default
- `/add-api` - API includes tests by default

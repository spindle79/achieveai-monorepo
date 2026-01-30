# Skill: refactor

Refactors existing code following DRY principles and best practices.

## Usage

```bash
/refactor <file-path> [focus]
```

## Examples

```bash
/refactor packages/utils/src/formatting.ts
/refactor apps/web/src/components/UserProfile.tsx --dry
/refactor packages/api/src/routers/user.ts --performance
```

## What This Skill Does

1. **Analyzes existing code** for improvements
2. **Identifies code smells** and anti-patterns
3. **Applies DRY principles** from `.ai/coding-standards.md`
4. **Refactors safely** with tests to ensure behavior preserved
5. **Documents changes** and rationale

## Instructions for AI

When this skill is invoked:

### Step 1: Load Standards
Read `.ai/coding-standards.md` for DRY principles and patterns.

### Step 2: Analyze Current Code

Read the file and identify:

**Code Smells:**
- ❌ Duplicated logic
- ❌ Long functions (>50 lines)
- ❌ Deep nesting (>3 levels)
- ❌ Magic numbers/strings
- ❌ Unclear variable names
- ❌ Missing error handling
- ❌ No type safety
- ❌ Unused code

**Anti-patterns:**
- ❌ Props drilling (passing props through many components)
- ❌ God components (too much responsibility)
- ❌ Inline object creation in render
- ❌ Mutating state directly
- ❌ No key in lists
- ❌ useEffect without dependencies
- ❌ Callback hell

**Performance Issues:**
- ❌ Unnecessary re-renders
- ❌ Missing memoization
- ❌ Large bundle imports
- ❌ Unoptimized images
- ❌ Blocking operations

### Step 3: Create Refactoring Plan

Present plan to user:
```
Refactoring Plan for: [file-path]

Issues Found:
1. [Issue 1] - [Description]
   Impact: [High/Medium/Low]
   Fix: [How to fix]

2. [Issue 2] - [Description]
   Impact: [High/Medium/Low]
   Fix: [How to fix]

...

Proposed Changes:
- [Change 1]
- [Change 2]
- [Change 3]

Estimated Impact:
- Code reduction: [X]%
- Performance improvement: [Description]
- Maintainability: [Better/Same]
- Test coverage: [Will add/maintain]

Proceed with refactoring? (yes/no)
```

### Step 4: Refactor Safely

#### 4.1 Ensure Tests Exist

If no tests exist:
```bash
/add-test [file-path]
```

Run tests to establish baseline:
```bash
pnpm test [test-pattern]
```

All tests must pass before refactoring.

#### 4.2 Apply Refactorings

Apply changes incrementally, one at a time:

**Extract Function:**
```typescript
// Before
function processUser(user) {
  // 50 lines of code
  const validated = user.email && user.email.includes('@');
  if (!validated) throw new Error('Invalid');
  // more code...
}

// After
function validateEmail(email: string): boolean {
  return email && email.includes('@');
}

function processUser(user: User) {
  if (!validateEmail(user.email)) {
    throw new Error('Invalid email');
  }
  // cleaner code...
}
```

**Extract Component:**
```typescript
// Before
function UserDashboard() {
  return (
    <div>
      <div className="card">
        <img src={user.avatar} />
        <h2>{user.name}</h2>
        <p>{user.email}</p>
      </div>
      {/* More duplicate card code */}
    </div>
  );
}

// After
function UserCard({ user }: { user: User }) {
  return (
    <div className="card">
      <img src={user.avatar} />
      <h2>{user.name}</h2>
      <p>{user.email}</p>
    </div>
  );
}

function UserDashboard() {
  return (
    <div>
      <UserCard user={user} />
      {/* Reuse UserCard */}
    </div>
  );
}
```

**Use Shared Utilities:**
```typescript
// Before
function formatPrice(amount: number): string {
  return '$' + amount.toFixed(2);
}

// After
import { formatCurrency } from '@achieveai/utils';

// Use formatCurrency instead
```

**Simplify Conditionals:**
```typescript
// Before
if (user.role === 'admin' || user.role === 'moderator' || user.role === 'owner') {
  // privileged access
}

// After
const PRIVILEGED_ROLES = ['admin', 'moderator', 'owner'];
if (PRIVILEGED_ROLES.includes(user.role)) {
  // privileged access
}
```

**Use TypeScript:**
```typescript
// Before
function updateUser(id, data) {
  // no type safety
}

// After
interface UpdateUserInput {
  name?: string;
  email?: string;
}

function updateUser(id: string, data: UpdateUserInput): Promise<User> {
  // type-safe
}
```

#### 4.3 Run Tests After Each Change

```bash
# After each refactoring
pnpm test [test-pattern]

# Ensure all still pass
```

If tests fail, revert the change.

### Step 5: Optimize Performance (if applicable)

**React Performance:**
```typescript
// Before
function ExpensiveList({ items, onSelect }) {
  return items.map(item => (
    <Item key={item.id} item={item} onClick={() => onSelect(item.id)} />
  ));
}

// After
const ExpensiveList = memo(function ExpensiveList({ items, onSelect }) {
  const handleSelect = useCallback((id: string) => {
    onSelect(id);
  }, [onSelect]);

  return items.map(item => (
    <Item key={item.id} item={item} onClick={handleSelect} />
  ));
});
```

**Import Optimization:**
```typescript
// Before
import _ from 'lodash'; // Imports entire library

// After
import { debounce } from 'lodash/debounce'; // Tree-shakeable
```

### Step 6: Update Tests (if needed)

If refactoring changed the API:
- Update test names
- Update test expectations
- Add new tests for new functions
- Maintain coverage level

### Step 7: Run Full Verification

```bash
# 1. Type check
pnpm type-check

# 2. Run all tests
pnpm test

# 3. Run linter
pnpm lint

# 4. Check bundle size (if web code)
pnpm build
```

### Step 8: Document Changes

Create a summary:
```
Refactoring Summary: [file-path]

Changes Made:
1. Extracted [function/component] to improve reusability
2. Removed [X] lines of duplicated code
3. Added type safety to [X] functions
4. Optimized [X] for better performance

Metrics:
- Lines of code: [before] → [after] (-[X]%)
- Complexity: [before] → [after]
- Test coverage: [before]% → [after]%

Tests Status: ✅ All passing ([X] tests)

Benefits:
- Better maintainability
- Improved performance
- Easier to test
- Follows DRY principles
```

## Common Refactoring Patterns

### 1. Extract to Shared Package

If code is reused across packages:
```typescript
// Move from apps/web/src/lib/utils.ts
// To packages/utils/src/[feature].ts
```

### 2. Simplify Complex Conditionals

```typescript
// Before
if (user && user.isActive && user.subscription && user.subscription.status === 'active') {
  // ...
}

// After
const hasActiveSubscription = (user: User) =>
  user?.isActive && user?.subscription?.status === 'active';

if (hasActiveSubscription(user)) {
  // ...
}
```

### 3. Use Composition

```typescript
// Before
<Button className="px-4 py-2 bg-blue-500 text-white rounded">
  Submit
</Button>

// After
<Button variant="primary" size="md">
  Submit
</Button>
```

### 4. Convert to TypeScript

```javascript
// user.js
export function getUser(id) {
  return fetch(`/api/users/${id}`).then(r => r.json());
}

// user.ts
export async function getUser(id: string): Promise<User> {
  const response = await fetch(`/api/users/${id}`);
  return response.json();
}
```

## Refactoring Checklist

- ✅ Tests exist and pass before refactoring
- ✅ Changes are incremental
- ✅ Tests pass after each change
- ✅ Code is more DRY
- ✅ Type safety improved
- ✅ Performance not degraded
- ✅ No new linting errors
- ✅ Documentation updated

## Related Workflows

- `.ai/coding-standards.md` - DRY principles
- `.ai/testing-guide.md` - Test patterns

## Related Skills

- `/add-test` - Add tests before refactoring
- `/add-component` - Extract to new component

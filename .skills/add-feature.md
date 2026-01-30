# Skill: add-feature

Orchestrates creating a complete feature with API, UI, and page.

## Usage

```bash
/add-feature <feature-name>
```

## Examples

```bash
/add-feature todo-list
/add-feature user-profile
/add-feature product-catalog
```

## What This Skill Does

This is a **meta-skill** that orchestrates multiple skills to create a complete, end-to-end feature:

1. **Creates API endpoints** (via `/add-api`)
2. **Creates UI components** (via `/add-component`)
3. **Creates page** (via `/add-page`)
4. **Adds comprehensive tests** (via `/add-test`)
5. **Verifies everything works** together

## Instructions for AI

When this skill is invoked:

### Step 1: Gather Requirements

Ask the user comprehensive questions:
```
Let's build the [feature-name] feature together!

1. What data does this feature work with?
   Example: todos with title, description, completed status

2. What operations are needed?
   □ View/List items
   □ View single item details
   □ Create new items
   □ Update existing items
   □ Delete items
   □ Other: _______

3. What UI components are needed?
   Examples: TodoCard, TodoForm, TodoList

4. What pages are needed?
   Examples: /todos (list), /todos/[id] (details)

5. Any special requirements?
   - Authentication required?
   - Real-time updates?
   - File uploads?
   - Special validations?
```

### Step 2: Create Implementation Plan

Based on responses, create a plan:
```
Feature: [Feature Name]

API Endpoints:
- [router].[operation] - [description]
- ...

Components:
- [Component1] - [purpose]
- [Component2] - [purpose]
- ...

Pages:
- /[route] - [purpose]
- ...

Tests:
- API integration tests
- Component tests
- E2E tests for main flow
```

**Present plan to user for confirmation before proceeding.**

### Step 3: Execute in Order

#### 3.1 Create API (invoke `/add-api`)
```bash
/add-api [feature-name]
```
Follow the add-api skill to create:
- Router with all required operations
- Zod schemas for validation
- Integration tests

Wait for completion before proceeding.

#### 3.2 Create UI Components (invoke `/add-component`)
For each component needed:
```bash
/add-component [ComponentName]
```
Create components in priority order:
1. Data display components (Cards, Lists)
2. Form components
3. Layout components

Wait for all components before proceeding.

#### 3.3 Create Pages (invoke `/add-page`)
For each page needed:
```bash
/add-page [route]
```
Create pages that use the API and components.

Wait for all pages before proceeding.

#### 3.4 Add E2E Tests (invoke `/add-test`)
```bash
/add-test apps/web/src/app/[feature]/page.tsx --e2e
```
Create comprehensive E2E test for main user flow.

### Step 4: Integration

Create an integration example showing everything together:

```typescript
// apps/web/src/app/[feature]/page.tsx
'use client';

import {
  [Component1],
  [Component2],
  Button,
  Card
} from '@achieveai/ui';
import { trpc } from '@/lib/trpc';
import { useState } from 'react';

export default function [Feature]Page() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Query data
  const { data: items, isLoading } = trpc.[feature].list.useQuery({
    page: 1,
    limit: 10,
  });

  // Mutations
  const create = trpc.[feature].create.useMutation({
    onSuccess: () => {
      // Refetch list
      utils.[feature].list.invalidate();
    },
  });

  const update = trpc.[feature].update.useMutation({
    onSuccess: () => {
      utils.[feature].list.invalidate();
    },
  });

  const deleteMutation = trpc.[feature].delete.useMutation({
    onSuccess: () => {
      utils.[feature].list.invalidate();
    },
  });

  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-4xl font-bold mb-8">[Feature Name]</h1>

      {/* Create Form */}
      <[Component2]
        onSubmit={(data) => create.mutate(data)}
      />

      {/* List */}
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <div className="grid gap-4">
          {items?.items.map((item) => (
            <[Component1]
              key={item.id}
              item={item}
              onEdit={(id) => setSelectedId(id)}
              onDelete={(id) => deleteMutation.mutate({ id })}
            />
          ))}
        </div>
      )}
    </div>
  );
}
```

### Step 5: Verify End-to-End

```bash
# 1. Type check
pnpm type-check

# 2. Run all tests
pnpm test

# 3. Run E2E tests
pnpm test:e2e

# 4. Start dev server
pnpm dev

# 5. Manual verification
# Navigate to /[feature]
# Test create, update, delete
# Verify all functionality works
```

### Step 6: Provide Comprehensive Summary

Report to user:
```
🎉 Feature Complete: [Feature Name]

📦 API Endpoints Created:
  - trpc.[feature].list (GET all)
  - trpc.[feature].get (GET by ID)
  - trpc.[feature].create (POST)
  - trpc.[feature].update (PUT)
  - trpc.[feature].delete (DELETE)

🎨 UI Components Created:
  - [Component1] - [purpose]
  - [Component2] - [purpose]

📄 Pages Created:
  - /[route] - [purpose]

🧪 Tests Created:
  - ✅ API integration tests
  - ✅ Component tests
  - ✅ E2E tests

🚀 Try it out:
  1. pnpm dev
  2. Navigate to http://localhost:3000/[route]
  3. Test the complete flow

📊 Test Results:
  - Total tests: [X]
  - All passing: ✅
  - Coverage: [X]%

Next steps:
  - Review the implementation
  - Customize styling
  - Add more features
  - Deploy to production
```

## Example Full Feature Flow

### Creating a Todo List Feature

```
User: /add-feature todo-list

AI gathers requirements...
AI creates plan...

Step 1: Creating API...
✅ Created packages/api/src/routers/todo.ts
✅ Added tests
✅ Exported from app router

Step 2: Creating Components...
✅ Created TodoCard component
✅ Created TodoForm component
✅ Created TodoList component
✅ All tested

Step 3: Creating Pages...
✅ Created /todos page (list view)
✅ Created /todos/[id] page (detail view)

Step 4: Creating E2E Tests...
✅ Created E2E test for todo flow

Step 5: Verifying...
✅ All type checks passed
✅ All tests passed (32 tests)
✅ E2E tests passed
✅ Manual verification successful

Feature complete! 🎉
```

## When to Use This Skill

Use `/add-feature` when:
- ✅ You need a complete CRUD feature
- ✅ You want API + UI + Page together
- ✅ You want everything tested
- ✅ You want it done right the first time

Use individual skills when:
- Just need an API: `/add-api`
- Just need a component: `/add-component`
- Just need a page: `/add-page`

## Related Skills

- `/add-api` - Create API only
- `/add-component` - Create component only
- `/add-page` - Create page only
- `/add-test` - Add more tests
- `/refactor` - Improve existing feature

## Tips for Success

1. **Be specific** with data fields and operations
2. **Review the plan** before AI executes
3. **Test thoroughly** - run E2E tests multiple times
4. **Customize** - the generated code is a starting point
5. **Iterate** - add more features incrementally

# Skill: add-component

Creates a new React component following AchieveAI standards.

## Usage

```bash
/add-component <ComponentName> [options]
```

## Examples

```bash
/add-component Badge
/add-component UserCard --location web
/add-component Tooltip --location ui --variant
```

## What This Skill Does

1. **Asks clarifying questions** to understand requirements
2. **Follows the workflow** in `.ai/workflows/adding-new-component.md`
3. **Creates all necessary files** (component, tests, exports)
4. **Verifies the implementation** (runs tests, checks types)
5. **Provides usage examples** and next steps

## Instructions for AI

When this skill is invoked:

### Step 1: Load the Workflow
Read and follow `.ai/workflows/adding-new-component.md` precisely.

### Step 2: Gather Requirements

Ask the user:
```
1. Where should this component live?
   - @achieveai/ui (shared across apps)
   - apps/web (web-app specific)

2. What does this component do?
   (Brief description)

3. What props/features are needed?
   - Variants (if applicable)
   - Sizes (if applicable)
   - Special behaviors

4. Does it need to be interactive?
   (Will it use hooks, event handlers?)
```

### Step 3: Execute the Workflow

Follow `.ai/workflows/adding-new-component.md` step-by-step:
- ✅ Determine location (ui vs web)
- ✅ Create component file with TypeScript
- ✅ Implement following patterns from `.ai/coding-standards.md`
- ✅ Add comprehensive tests
- ✅ Export from package index
- ✅ Update package README

### Step 4: Verify Implementation

```bash
# Type check
pnpm type-check

# Run tests
pnpm test

# Verify no linting errors
pnpm lint
```

### Step 5: Provide Summary

Report to user:
```
✅ Component created: [ComponentName]
📁 Location: [path]
🧪 Tests: [path]
📝 Exported from: [package]

Usage example:
[Show code example]

Next steps:
- Use in your pages/components
- Add more variants if needed
- Update Storybook (if applicable)
```

## Related Workflows

- `.ai/workflows/adding-new-component.md` - Main workflow
- `.ai/coding-standards.md` - Coding patterns
- `.ai/testing-guide.md` - Testing requirements

## Related Skills

- `/add-test` - Add tests to existing component
- `/refactor-component` - Refactor existing component

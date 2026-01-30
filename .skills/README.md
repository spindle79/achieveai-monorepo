# AchieveAI Skills Registry

AI-powered development skills that leverage workflow guides for consistent, high-quality code generation.

## What Are Skills?

**Skills** are command-based interfaces that AI agents use to perform complex development tasks. Each skill:
- Has a clear, simple invocation (e.g., `/add-component`)
- References detailed workflow guides in `.ai/workflows/`
- Follows coding standards from `.ai/coding-standards.md`
- Ensures comprehensive testing per `.ai/testing-guide.md`
- Produces consistent, production-ready code

## Available Skills

### 🏗️ Core Development

#### `/add-component`
Creates a new React component with tests and documentation.

```bash
/add-component Badge
/add-component UserCard --location web
/add-component Tooltip --variant
```

**What it does:**
- Asks clarifying questions
- Creates component with TypeScript + Tailwind
- Writes comprehensive tests
- Exports and documents
- Follows DRY principles

[📖 Full Documentation](.skills/add-component.md)

---

#### `/add-api`
Creates a tRPC API endpoint with validation and tests.

```bash
/add-api user
/add-api todo
/add-api product
```

**What it does:**
- Creates router with Zod validation
- Implements CRUD operations
- Adds integration tests
- Updates app router
- Shows frontend usage examples

[📖 Full Documentation](.skills/add-api.md)

---

#### `/add-page`
Creates a Next.js page with proper structure.

```bash
/add-page about
/add-page dashboard --interactive
/add-page users/[id] --dynamic
```

**What it does:**
- Creates page with App Router conventions
- Adds metadata for SEO
- Implements data fetching
- Adds loading/error states
- Creates E2E tests

[📖 Full Documentation](.skills/add-page.md)

---

### 🧪 Testing & Quality

#### `/add-test`
Adds comprehensive tests to existing code.

```bash
/add-test packages/utils/src/formatting.ts
/add-test apps/web/src/components/Badge.tsx --component
/add-test packages/api/src/routers/user.ts --integration
```

**What it does:**
- Analyzes code to understand functionality
- Determines appropriate test type
- Writes comprehensive tests
- Ensures 80%+ coverage
- Verifies tests pass

[📖 Full Documentation](.skills/add-test.md)

---

#### `/cleanup`
Performs systematic code cleanup for codebase health.

```bash
/cleanup
/cleanup files
/cleanup code --auto
/cleanup deps
```

**What it does:**
- Scans for stray files and duplicates
- Identifies TODO comments and incomplete work
- Finds outdated documentation
- Detects unused dependencies
- Reports findings with priority
- Executes approved changes safely

[📖 Full Documentation](.skills/cleanup.md)

---

#### `/refactor`
Refactors code following DRY principles.

```bash
/refactor packages/utils/src/formatting.ts
/refactor apps/web/src/components/UserProfile.tsx --dry
/refactor packages/api/src/routers/user.ts --performance
```

**What it does:**
- Identifies code smells
- Creates refactoring plan
- Applies changes incrementally
- Maintains test coverage
- Documents improvements

[📖 Full Documentation](.skills/refactor.md)

---

### 🚀 Orchestration

#### `/add-feature`
Creates a complete feature with API, UI, and page.

```bash
/add-feature todo-list
/add-feature user-profile
/add-feature product-catalog
```

**What it does:**
- Gathers comprehensive requirements
- Creates implementation plan
- Orchestrates multiple skills:
  - `/add-api` for backend
  - `/add-component` for UI
  - `/add-page` for pages
  - `/add-test` for E2E tests
- Verifies end-to-end integration
- Provides complete summary

[📖 Full Documentation](.skills/add-feature.md)

---

## How Skills Work

### The Power Combo: Skills + Workflows

```
┌─────────────┐
│   SKILLS    │  ← Simple commands (User interface)
│             │
│ /add-api   │
│ /add-page  │
└──────┬──────┘
       │
       │ References
       ▼
┌─────────────┐
│  WORKFLOWS  │  ← Detailed guides (AI instructions)
│             │
│ creating-   │
│ api-        │
│ endpoint.md │
└──────┬──────┘
       │
       │ Follows
       ▼
┌─────────────┐
│   RESULT    │  ← Production-ready code
│             │
│ Type-safe   │
│ Tested      │
│ Documented  │
└─────────────┘
```

### Example Flow

```
User: /add-component Badge

AI:
1. Loads .ai/workflows/adding-new-component.md
2. Asks: "Is Badge a shared component for @achieveai/ui?"
3. User: "Yes, with variant support"
4. AI follows workflow step-by-step:
   ✅ Creates packages/ui/src/components/Badge.tsx
   ✅ Implements with TypeScript + Tailwind
   ✅ Adds variants (default, primary, success, warning, error)
   ✅ Writes tests in packages/ui/tests/Badge.test.tsx
   ✅ Exports from packages/ui/src/index.tsx
   ✅ Updates packages/ui/README.md
5. Verifies: Runs tests, type-checks
6. Reports: Summary with usage example

Result: Production-ready Badge component in ~30 seconds
```

## Skill Categories

### Individual Skills
Use when you need a specific piece:
- `/add-component` - Just a component
- `/add-api` - Just an API endpoint
- `/add-page` - Just a page
- `/add-test` - Just tests
- `/cleanup` - Just codebase cleanup
- `/refactor` - Just improvements

### Orchestration Skills
Use when you need complete features:
- `/add-feature` - Full stack feature (API + UI + Page)

## Best Practices

### 1. Be Specific
```bash
# Good
/add-component UserProfileCard --location ui --variants

# Less specific
/add-component Card
```

### 2. Review Plans
Always review the AI's plan before it executes:
```
AI: "I'll create these files: [list]
     Proceed? (yes/no)"

User: "yes" or "adjust the plan..."
```

### 3. Test Thoroughly
After skill execution:
```bash
pnpm type-check  # Verify types
pnpm test        # Run tests
pnpm lint        # Check code quality
pnpm dev         # Test manually
```

### 4. Iterate
Skills create starting points. Customize after:
```bash
# Start with skill
/add-component Badge

# Then customize
- Add more variants
- Enhance styling
- Add animations
- Extend functionality
```

## Workflow Guides

Skills reference these detailed guides:

- [Adding New Component](./.ai/workflows/adding-new-component.md)
- [Creating API Endpoint](./.ai/workflows/creating-api-endpoint.md)
- [Adding New Page](./.ai/workflows/adding-new-page.md)

## Coding Standards

All skills follow:

- [Coding Standards](./.ai/coding-standards.md) - DRY principles, TypeScript patterns, React best practices
- [Testing Guide](./.ai/testing-guide.md) - Comprehensive testing strategies
- [Project Context](./.ai/project-context.md) - Architecture and tech stack

## Creating Custom Skills

Want to add your own skill?

1. **Create skill file**: `.skills/your-skill.md`
2. **Define the skill**:
   ```markdown
   # Skill: your-skill

   Description of what it does.

   ## Usage
   /your-skill <args>

   ## Instructions for AI
   Step-by-step guide...
   ```

3. **Create workflow** (if needed): `.ai/workflows/your-workflow.md`
4. **Update this registry**: Add to README

## Tips for Success

### For Users
- Use skills for repetitive tasks
- Review generated code
- Customize to your needs
- Add tests if not included
- Follow coding standards

### For AI Agents
- Always load referenced workflows
- Ask clarifying questions
- Follow steps precisely
- Verify with tests
- Provide detailed summaries
- Ensure type safety
- Maintain DRY principles

## Metrics

Skills help you achieve:
- ⚡ **10x faster** feature development
- 🎯 **100% consistency** across codebase
- ✅ **80%+ test coverage** by default
- 📚 **Full documentation** automatically
- 🔒 **Type safety** guaranteed
- 🧹 **DRY principles** enforced

## Support

### Questions?
- Review the workflow guides in `.ai/workflows/`
- Check coding standards in `.ai/coding-standards.md`
- Read testing guide in `.ai/testing-guide.md`
- Check project context in `.ai/project-context.md`

### Issues?
- Verify skill syntax
- Check that workflows exist
- Ensure tests pass
- Review generated code
- Iterate and refine

## Quick Reference

```bash
# Create component
/add-component <name>

# Create API endpoint
/add-api <feature>

# Create page
/add-page <route>

# Add tests
/add-test <file-path>

# Clean up codebase
/cleanup [scope]

# Refactor code
/refactor <file-path>

# Create full feature
/add-feature <feature-name>
```

---

Built with ❤️ to accelerate development while maintaining quality.

For more information, see the [Project README](../README.md).

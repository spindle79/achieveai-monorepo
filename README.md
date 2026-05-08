# AchieveAI

A production-ready TypeScript monorepo foundation built with the latest technologies (January 2026).

> **At a glance** — A Turborepo-powered Next.js 16 + tRPC 11 + React 19 starter with end-to-end type safety, an opinionated testing setup, and an **AI-first developer workflow** baked in (`.skills/` commands, `.ai/` context, and a library of integration templates for the services you'll actually want next: Auth.js, Supabase, Stripe, Sentry, Inngest, BullMQ, and more).
>
> **What this repo demonstrates**
>
> - **Modern monorepo architecture** — Turborepo + pnpm workspaces, shared `@achieveai/*` packages for UI, API, types, utils, and config
> - **End-to-end type safety** — tRPC 11 with Zod validation across server and client, no codegen step
> - **AI-assisted development as a first-class concern** — slash-command skills (`/add-component`, `/add-api`, `/add-feature`) backed by detailed workflow guides, so AI agents and humans follow the same patterns
> - **Integration templates that survive contact with reality** — versioned, tested integration recipes for 20+ third-party services, structured so the patterns hold up as those services evolve
> - **Quality-first DX** — Husky + commitlint + lint-staged, Vitest + Playwright + RTL, Tailwind 4 with shared configs
>
> **Quickstart**
>
> ```bash
> pnpm install
> pnpm dev          # Turbopack dev server
> pnpm test         # Vitest across the monorepo
> pnpm build        # Turborepo cache-aware build
> ```
>
> Full setup, package overview, ADRs, and the AI workflow are documented below.

---

## Tech Stack

### Core Technologies (Latest Versions)
- **Next.js 16.1** - React framework with App Router and Turbopack
- **React 19.2.4** - UI library with Server Components
- **TypeScript 5.7** - Type-safe JavaScript
- **Tailwind CSS 4.1** - Utility-first CSS framework
- **tRPC 11.8.1** - End-to-end type-safe APIs
- **Turborepo 2.x** - High-performance monorepo build system
- **pnpm 9.x** - Fast, disk space efficient package manager

### State & Data
- **TanStack Query v5** - Powerful data synchronization
- **Zustand 5.x** - Simple state management

### Testing
- **Vitest 3.x** - Fast unit testing
- **React Testing Library 16.1** - Component testing
- **Playwright** - E2E testing across browsers

### Code Quality
- **ESLint 9.x** - Linting
- **Prettier 3.x** - Code formatting
- **Husky** - Git hooks
- **Commitlint** - Commit message validation

## Project Structure

```
achieveAi/
├── apps/
│   └── web/              # Next.js application
│       ├── src/
│       │   ├── app/      # Next.js app directory
│       │   ├── components/
│       │   ├── lib/      # Utilities and config
│       │   ├── store/    # Zustand stores
│       │   └── styles/   # Global styles
│       └── tests/        # Test files
├── packages/
│   ├── api/              # tRPC API server
│   ├── ui/               # React component library
│   ├── utils/            # Shared utilities
│   ├── types/            # Shared TypeScript types
│   └── config/           # Shared configurations
│       ├── eslint/       # ESLint configs
│       ├── typescript/   # TypeScript configs
│       ├── tailwind/     # Tailwind configs
│       └── vitest/       # Vitest configs
├── docs/
│   ├── adr/              # Architecture Decision Records
│   └── api/              # API documentation
└── .ai/                  # AI agent instructions
    ├── project-context.md
    ├── coding-standards.md
    ├── testing-guide.md
    └── workflows/
```

## Quick Start

### Prerequisites
- Node.js 20+
- pnpm 9+

### Installation

```bash
# Install dependencies
pnpm install

# Set up git hooks
pnpm prepare
```

### Development

```bash
# Start development server with Turbopack
pnpm dev

# Run tests
pnpm test

# Run linting
pnpm lint

# Type checking
pnpm type-check

# Format code
pnpm format
```

### Building

```bash
# Build all packages
pnpm build

# Build specific package
pnpm --filter @achieveai/ui build
```

### Testing

```bash
# Run all tests
pnpm test

# Run unit tests only
pnpm test:unit

# Run E2E tests
pnpm test:e2e

# Run tests in watch mode
pnpm test:watch
```

## Package Overview

### `@achieveai/api`
tRPC 11.8.1 API server with end-to-end type safety. Includes health check endpoints and example routers.

**Key features:**
- Native React Server Components support
- SuperJSON for enhanced serialization
- Zod validation
- Comprehensive test coverage

### `@achieveai/ui`
React 19 component library with Tailwind CSS 4.1. Includes foundational components with full TypeScript support.

**Components:**
- Button (with variants and sizes)
- Input (with label and error support)
- Card (with header, content, footer)
- Modal (with keyboard support)

### `@achieveai/utils`
Shared utility functions with 100% test coverage.

**Utilities:**
- Validation (email, URL, isEmpty)
- Formatting (truncate, capitalize, currency, dates, slugs)
- Async (tryCatch, sleep, retry, debounce)
- Styling (cn for className merging)

### `@achieveai/types`
Shared TypeScript types for consistency across packages.

**Types:**
- ApiResponse, ApiError
- PaginationParams, PaginatedResponse
- BaseEntity, User
- Result type for operations

### `@achieveai/config-*`
Shared configuration packages for tooling consistency.

## Development Workflow

### Adding New Features

Refer to the AI agent guides in `.ai/workflows/`:
- [Adding New Component](.ai/workflows/adding-new-component.md)
- [Creating API Endpoint](.ai/workflows/creating-api-endpoint.md)

### Commit Messages

We use conventional commits:

```
feat: add user authentication
fix: resolve login bug
docs: update API documentation
style: format code with prettier
refactor: simplify validation logic
test: add user service tests
chore: update dependencies
```

### Git Hooks

- **Pre-commit**: Runs lint-staged (format + lint changed files)
- **Commit-msg**: Validates commit message format

## Architecture Decisions

See [Architecture Decision Records](docs/adr/) for detailed reasoning behind key decisions:
- [ADR-001: Monorepo with Turborepo](docs/adr/001-monorepo-with-turborepo.md)
- [ADR-002: tRPC for API Layer](docs/adr/002-trpc-for-api-layer.md)
- [ADR-003: Testing Strategy](docs/adr/003-testing-strategy.md)
- [ADR-004: State Management](docs/adr/004-state-management-approach.md)

## AI-Assisted Development

This project includes a powerful **Skills + Workflows** system for AI-assisted development:

### Skills System 🚀
AI-powered commands for rapid development:
- `/add-component` - Create React components with tests
- `/add-api` - Create tRPC endpoints with validation
- `/add-page` - Create Next.js pages with routing
- `/add-test` - Add comprehensive tests
- `/refactor` - Improve existing code
- `/add-feature` - Create complete features (orchestrates multiple skills)

📖 **[View all skills](.skills/README.md)**

### Workflow Guides 📚
Detailed step-by-step instructions:
- **Project Context**: Architecture overview and tech stack
- **Coding Standards**: DRY principles, TypeScript patterns, React best practices
- **Testing Guide**: Comprehensive testing strategies and patterns
- **Workflows**: Adding components, creating API endpoints, adding pages

The skills reference these workflows to ensure consistent, high-quality code generation.

## Key Features

### DRY Principles
- Shared configurations across packages
- Single source of truth for types
- Reusable UI components
- Common utilities and helpers

### Type Safety
- End-to-end type safety with tRPC
- Strict TypeScript configuration
- Shared type definitions
- Runtime validation with Zod

### Testing
- 80%+ code coverage requirement
- Unit, component, integration, and E2E tests
- Fast feedback with Vitest
- Comprehensive test utilities

### Developer Experience
- Turbopack for fast development
- Hot module replacement
- Type-safe API calls
- IntelliSense support
- Git hooks for code quality

### Performance
- Turborepo caching (30s → 0.2s cached builds)
- React Server Components
- Optimistic updates
- Code splitting
- Bundle optimization

## CI/CD

GitHub Actions workflow runs on every PR:
- ✅ Linting
- ✅ Type checking
- ✅ Unit tests
- ✅ Build verification

## Browser Support

- Chrome 111+
- Firefox 128+
- Safari 16.4+
- Edge (Chromium-based)

## Contributing

1. Create a feature branch
2. Make your changes
3. Write/update tests
4. Ensure all checks pass
5. Create a pull request

## License

[MIT](LICENSE) © Adam Harris

## Resources

- [Turborepo Documentation](https://turbo.build/)
- [Next.js Documentation](https://nextjs.org/docs)
- [tRPC Documentation](https://trpc.io/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [React Documentation](https://react.dev/)

---

Built with [Next.js 16.1](https://nextjs.org/blog/next-16-1), [React 19.2.4](https://react.dev/blog/2025/10/01/react-19-2), [Tailwind CSS 4.1](https://tailwindcss.com/blog/tailwindcss-v4-1), and [tRPC 11.8.1](https://trpc.io/blog/announcing-trpc-v11)

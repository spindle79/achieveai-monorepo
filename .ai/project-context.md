# Project Context

## Overview

AchieveAI is a production-ready TypeScript monorepo foundation built with the latest technologies as of January 2026. It provides a scalable, maintainable architecture for building modern web applications.

## Monorepo Structure

```
achieveAi/
├── apps/
│   └── web/              # Next.js 16.1 application
├── packages/
│   ├── api/              # tRPC 11.8.1 API server
│   ├── ui/               # React 19 component library
│   ├── utils/            # Shared utilities
│   ├── types/            # Shared TypeScript types
│   └── config/           # Shared configurations
├── docs/
│   ├── adr/              # Architecture Decision Records
│   └── api/              # API documentation
└── .ai/                  # AI agent instructions
```

## Tech Stack (January 2026)

### Frontend
- **Next.js 16.1** - App Router with Turbopack
- **React 19.2.4** - With Server Components
- **Tailwind CSS 4.1** - Utility-first CSS
- **TypeScript 5.7** - Type safety

### API & State
- **tRPC 11.8.1** - End-to-end type-safe APIs with RSC support
- **TanStack Query v5** - Server state management
- **Zustand 5.x** - Client state management

### Testing
- **Vitest 3.x** - Fast unit testing
- **React Testing Library 16.1** - Component testing
- **Playwright** - E2E testing

### Tooling
- **Turborepo 2.x** - Monorepo build system
- **pnpm 9.x** - Package manager
- **ESLint 9.x** - Linting
- **Prettier 3.x** - Code formatting
- **Husky** - Git hooks
- **Commitlint** - Commit message validation

## Package Naming Convention

All internal packages use the `@achieveai/*` namespace:
- `@achieveai/api` - tRPC server
- `@achieveai/ui` - React components
- `@achieveai/utils` - Utilities
- `@achieveai/types` - TypeScript types
- `@achieveai/config-*` - Configuration packages

## Key Architectural Decisions

1. **Monorepo with Turborepo** - For code sharing and efficient builds
2. **tRPC for API** - End-to-end type safety without code generation
3. **React Server Components** - For improved performance
4. **Tailwind CSS** - For rapid UI development
5. **Package isolation** - Each package is self-contained with own dependencies

## Development Workflow

1. Run `pnpm install` to install dependencies
2. Run `pnpm dev` to start development server
3. Run `pnpm test` to run tests
4. Run `pnpm lint` to lint code
5. Commit with conventional commit messages
6. Push to trigger CI/CD

## Important Files

- `turbo.json` - Turborepo pipeline configuration
- `pnpm-workspace.yaml` - Workspace definitions
- `.commitlintrc.js` - Commit message rules
- `.github/workflows/ci.yml` - CI/CD pipeline

## Adding New Features

### Monorepo Workflows

Refer to the workflow guides in `.ai/workflows/` for specific instructions on:
- Adding new API endpoints
- Creating new components
- Adding new pages
- Writing tests

### Feature Integration Templates

The `.ai/templates/` directory contains tested patterns for adding common features like:
- Authentication providers (Google, GitHub, etc.)
- Database integrations (Supabase, Prisma, etc.)
- Queue systems (BullMQ, pg-boss, etc.)
- Third-party services

**Important:** Templates are point-in-time snapshots. Always verify package versions and check official documentation before implementing.

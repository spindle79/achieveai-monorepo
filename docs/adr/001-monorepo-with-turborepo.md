# ADR-001: Monorepo with Turborepo

## Status

Accepted

## Context

We need a scalable code organization strategy that:
- Enables code sharing across multiple applications
- Provides fast, efficient builds
- Simplifies dependency management
- Allows independent package versioning
- Supports multiple apps with shared libraries

## Decision

We will use a monorepo architecture powered by:
- **Turborepo 2.x** for build orchestration and caching
- **pnpm 9.x** for package management with workspaces
- **Namespace**: All packages use `@achieveai/*` prefix

### Structure
```
achieveAi/
├── apps/           # Applications
│   └── web/        # Next.js web app
└── packages/       # Shared packages
    ├── api/        # tRPC server
    ├── ui/         # React components
    ├── utils/      # Utilities
    ├── types/      # TypeScript types
    └── config/     # Shared configs
```

## Consequences

### Positive

- **Code reuse**: Share packages across multiple apps
- **Type safety**: Shared types ensure consistency
- **Fast builds**: Turborepo caching speeds up CI/CD (30s → 0.2s for cached builds)
- **Atomic changes**: Single PR can update multiple packages
- **Simplified deps**: pnpm workspaces dedupe dependencies
- **Better DX**: Changes propagate immediately across packages

### Negative

- **Learning curve**: Developers need to understand monorepo concepts
- **Build complexity**: More complex than single package
- **Tooling setup**: Initial setup is more involved
- **IDE performance**: Can be slower with many packages open

### Neutral

- **Package isolation**: Each package is independent but connected
- **Versioning**: Can version packages independently or together

## Alternatives Considered

### 1. Multiple Repositories (Polyrepo)
- **Pros**: Simple, independent deployments, clear ownership
- **Cons**: Code duplication, version drift, complex cross-repo changes
- **Why rejected**: Makes sharing code and types difficult, slows development

### 2. Monorepo with Lerna
- **Pros**: Mature ecosystem, good tooling
- **Cons**: Slower than Turborepo, less active development
- **Why rejected**: Turborepo offers better performance and caching

### 3. Monorepo with Nx
- **Pros**: Feature-rich, great tooling, powerful generators
- **Cons**: Steeper learning curve, more opinionated, heavier weight
- **Why rejected**: Turborepo is simpler and faster for our needs

## References

- [Turborepo Documentation](https://turbo.build/)
- [pnpm Workspaces](https://pnpm.io/workspaces)
- [Monorepo Best Practices](https://turborepo.dev/docs/crafting-your-repository)

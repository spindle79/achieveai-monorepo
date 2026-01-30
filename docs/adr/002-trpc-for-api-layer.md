# ADR-002: tRPC for API Layer

## Status

Accepted

## Context

We need an API solution that:
- Provides end-to-end type safety between frontend and backend
- Works seamlessly with Next.js 16 and React Server Components
- Eliminates the need for code generation
- Supports real-time features in the future
- Has minimal boilerplate
- Integrates well with React Query

## Decision

We will use **tRPC 11.8.1** with:
- **Native React Server Components support** for Next.js 16
- **SuperJSON** transformer for enhanced type serialization
- **Zod** for runtime input validation
- **TanStack Query v5** for client-side data fetching
- **httpBatchLink** for request batching

### API Structure
```typescript
packages/api/
├── src/
│   ├── trpc.ts         # tRPC initialization
│   ├── routers/        # Feature routers
│   ├── procedures/     # Reusable procedures
│   └── index.ts        # App router export
```

## Consequences

### Positive

- **Full type safety**: Types flow automatically from server to client
- **No code generation**: Types are inferred, not generated
- **Better DX**: Autocomplete and type errors in IDE
- **Reduced bugs**: Type mismatches caught at compile time
- **Less boilerplate**: No need for API schemas or clients
- **RSC support**: Works natively with React Server Components
- **Query integration**: Seamless React Query integration
- **Zod validation**: Runtime validation with TypeScript types

### Negative

- **TypeScript only**: Doesn't work with JavaScript
- **Monorepo friendly**: Works best in monorepos
- **Learning curve**: Different from REST/GraphQL
- **Ecosystem smaller**: Fewer third-party tools than REST

### Neutral

- **RPC approach**: Uses RPC pattern instead of REST
- **Tight coupling**: Frontend and backend must share types

## Alternatives Considered

### 1. REST API with OpenAPI
- **Pros**: Industry standard, many tools, language-agnostic
- **Cons**: No native type safety, requires code generation, more boilerplate
- **Why rejected**: Lacks the type safety and DX benefits of tRPC

### 2. GraphQL with Apollo
- **Pros**: Flexible queries, strong ecosystem, good tooling
- **Cons**: Complex setup, requires code generation, resolver boilerplate, over-fetching prevention
- **Why rejected**: Too complex for our needs, tRPC simpler with equal type safety

### 3. Next.js API Routes only
- **Pros**: Simple, built-in to Next.js, no extra dependencies
- **Cons**: No type safety, manual serialization, no query client
- **Why rejected**: Lacks type safety and modern data fetching patterns

### 4. Server Actions only
- **Pros**: Native Next.js feature, simple
- **Cons**: Limited to mutations, no query patterns, no middleware
- **Why rejected**: Not suitable for complex API needs, limited features

## References

- [tRPC v11 Documentation](https://trpc.io/docs/v11)
- [tRPC with RSC Guide](https://trpc.io/docs/server/server-side-calls)
- [tRPC v11 Announcement](https://trpc.io/blog/announcing-trpc-v11)
- [Comparison with GraphQL](https://trpc.io/docs/further/comparison)

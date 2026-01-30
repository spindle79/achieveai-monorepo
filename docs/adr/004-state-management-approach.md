# ADR-004: State Management Approach

## Status

Accepted

## Context

Modern React applications need to manage different types of state:
- Server data (API responses, cached queries)
- Client UI state (modals, forms, theme)
- URL state (filters, pagination, search)
- Global application state (user, preferences)

We need solutions that:
- Work well with Next.js 16 and React Server Components
- Provide good developer experience
- Are performant and easy to debug
- Have minimal boilerplate
- Support TypeScript

## Decision

We will use a **layered state management approach** with specific tools for each state type:

### 1. Server State: TanStack Query v5 (via tRPC)
- Manage all server data
- Automatic caching, refetching, and synchronization
- Optimistic updates
- Background refetching
- Accessed via tRPC hooks

### 2. Global Client State: Zustand 5.x
- Simple, lightweight state management
- No boilerplate (no providers needed)
- React hooks API
- DevTools support
- TypeScript-first

### 3. URL State: Next.js searchParams
- Shareable state via URL
- Browser back/forward support
- SSR-friendly
- Good for filters, pagination, search

### 4. Local Component State: useState/useReducer
- For simple, isolated component state
- No need for global state
- Standard React hooks

### State Location Guidelines

**Use Server State (TanStack Query) when:**
- Data comes from an API
- Data needs caching
- Data should sync across components
- Need loading/error states

**Use Global Client State (Zustand) when:**
- UI state shared across routes
- User preferences
- App configuration
- No server equivalent

**Use URL State when:**
- State should be shareable
- Affects data fetching
- User might bookmark
- Filters, sorting, pagination

**Use Local State when:**
- State only needed in one component
- State doesn't need persistence
- Simple boolean flags
- Form inputs (with form libs)

## Consequences

### Positive

- **Clear separation**: Each state type has a clear home
- **Less complexity**: Use simpler solution when appropriate
- **Better performance**: No unnecessary re-renders
- **Good DX**: Intuitive APIs with TypeScript support
- **Minimal bundle**: Zustand is tiny (~1KB), Query is tree-shakeable
- **Time-travel debugging**: DevTools for both Zustand and React Query
- **Easy testing**: Simple to mock in tests

### Negative

- **Multiple concepts**: Developers need to learn multiple patterns
- **Decision overhead**: Need to choose right tool for state
- **Potential duplication**: Same data might exist in multiple places

### Neutral

- **React Query via tRPC**: Coupling with tRPC (but intentional)
- **No Redux**: Missing Redux ecosystem and middleware

## Alternatives Considered

### 1. Redux Toolkit
- **Pros**: Mature, large ecosystem, time-travel debugging, middleware
- **Cons**: More boilerplate, steeper learning curve, larger bundle
- **Why rejected**: Zustand + React Query is simpler and sufficient

### 2. Jotai
- **Pros**: Atomic state, minimal boilerplate, React-like
- **Cons**: Different mental model, less familiar to developers
- **Why rejected**: Zustand more straightforward for our use case

### 3. Recoil
- **Pros**: Atomic state, powerful selectors, from Facebook
- **Cons**: Still experimental, less adoption, API changes
- **Why rejected**: Not stable enough, Zustand more proven

### 4. Context API only
- **Pros**: Built-in, no dependencies, familiar
- **Cons**: Performance issues, provider hell, verbose
- **Why rejected**: Poor performance for global state, Zustand better

### 5. SWR instead of React Query
- **Pros**: Simpler, smaller, from Vercel
- **Cons**: Less features, tRPC better integration with React Query
- **Why rejected**: React Query more powerful and better tRPC integration

## Implementation Examples

### Server State (TanStack Query via tRPC)
```typescript
'use client';
import { trpc } from '@/lib/trpc';

export function UserProfile({ userId }: { userId: string }) {
  const { data, isLoading } = trpc.user.get.useQuery({ id: userId });

  if (isLoading) return <div>Loading...</div>;
  return <div>{data.name}</div>;
}
```

### Global Client State (Zustand)
```typescript
import { create } from 'zustand';

interface AppState {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  theme: 'light',
  toggleTheme: () => set((state) => ({
    theme: state.theme === 'light' ? 'dark' : 'light'
  })),
}));

// Usage
function ThemeToggle() {
  const { theme, toggleTheme } = useAppStore();
  return <button onClick={toggleTheme}>{theme}</button>;
}
```

### URL State
```typescript
'use client';
import { useSearchParams, useRouter } from 'next/navigation';

export function FilterBar() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const filter = searchParams.get('filter') || 'all';

  const setFilter = (newFilter: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('filter', newFilter);
    router.push(`?${params.toString()}`);
  };

  return <select value={filter} onChange={(e) => setFilter(e.target.value)} />;
}
```

### Local State
```typescript
import { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}
```

## Migration Path

If we need Redux in the future:
1. Introduce gradually alongside Zustand
2. Move complex state orchestration to Redux
3. Keep simple state in Zustand
4. Maintain React Query for server state

## References

- [TanStack Query Documentation](https://tanstack.com/query/latest)
- [Zustand Documentation](https://zustand-demo.pmnd.rs/)
- [tRPC with React Query](https://trpc.io/docs/client/react)
- [Next.js Data Fetching](https://nextjs.org/docs/app/building-your-application/data-fetching)

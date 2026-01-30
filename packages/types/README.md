# @achieveai/types

Shared TypeScript types for the AchieveAI monorepo.

## Usage

```typescript
import type { User, ApiResponse, PaginatedResponse } from '@achieveai/types';

// Use in your code
const user: User = {
  id: '1',
  email: 'user@example.com',
  name: 'John Doe',
  createdAt: new Date(),
  updatedAt: new Date(),
};
```

## Included Types

- `ApiResponse<T>` - Standard API response wrapper
- `ApiError` - Error response structure
- `PaginationParams` - Query parameters for pagination
- `PaginatedResponse<T>` - Paginated response wrapper
- `BaseEntity` - Common entity base with timestamps
- `User` - User entity type
- `Result<T, E>` - Generic result type for operations

## Adding New Types

1. Add your type definition to `src/index.ts`
2. Export it from the main entry point
3. Add JSDoc documentation for IntelliSense support

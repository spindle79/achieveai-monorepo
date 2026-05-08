# [Feature Name]

**Last Updated**: January 2026
**Status**: 📝 Conceptual
**Complexity**: Low | Medium | High

## Package Versions

- `@package/name`: v1.2.3 (tested)
- `another-package`: v4.5.6 (tested)

## Overview

Brief description of what this feature does and when you'd want to add it to your project.

**Use this when:**
- Scenario 1
- Scenario 2

**Skip this if:**
- Alternative scenario

## Prerequisites

- [ ] Required environment setup
- [ ] Dependencies already in place
- [ ] Configuration needed

## Architecture Decisions

### Where This Lives

**Packages affected:**
- `packages/api/` - tRPC procedures for feature
- `packages/types/` - Shared types
- `apps/web/` - Frontend integration

**Key decision:** Explain why this architecture makes sense for the monorepo.

## Integration Steps

### 1. Install Dependencies

```bash
pnpm add <package-name> --filter <workspace>
pnpm add -D <dev-package> --filter <workspace>
```

### 2. Configure [Component]

High-level guidance with links to official docs.

**Configuration goes in:** `path/to/config`

**Example structure:**
```typescript
// Example showing the pattern, not exhaustive config
export const config = {
  // Key configuration patterns
};
```

**See:** [Official Configuration Docs](https://example.com/docs/config)

### 3. Add API Layer (if applicable)

**Location:** `packages/api/src/routers/feature-router.ts`

```typescript
// High-level pattern example
export const featureRouter = router({
  action: publicProcedure
    .input(/* validation */)
    .mutation(async ({ input }) => {
      // Integration with the feature
    }),
});
```

### 4. Integrate with Frontend (if applicable)

**Location:** `apps/web/src/lib/feature.ts` or `apps/web/src/components/`

**Pattern:**
- Client-side: Use tRPC hooks to call API
- Server-side: Import directly if needed

### 5. Add Environment Variables

**Add to:** `.env.local` and `apps/web/.env.example`

```bash
FEATURE_API_KEY=your_key_here
FEATURE_URL=https://api.example.com
```

**See:** [Environment Configuration Docs](https://example.com/docs/env)

## Security Considerations

- [ ] Input validation with Zod
- [ ] API key management (use env vars, never commit)
- [ ] Rate limiting on API endpoints
- [ ] CORS configuration if needed

**See:** [Security Best Practices](link to official security guide)

## Testing Strategy

### Unit Tests

**Location:** `packages/api/tests/feature.test.ts`

```typescript
// Test the integration points
describe('Feature Integration', () => {
  it('should handle expected use case', () => {
    // Test pattern
  });
});
```

### Integration Tests

**Test:**
- API endpoint works with feature
- Frontend correctly calls backend
- Error states handled properly

### Manual Testing

- [ ] Test happy path
- [ ] Test error scenarios
- [ ] Verify environment variables work
- [ ] Check production build

## Common Issues & Solutions

### Issue 1: [Common Problem]

**Symptom:** What you'll see

**Solution:** How to fix

### Issue 2: [Another Problem]

**Symptom:** What you'll see

**Solution:** How to fix

## Monitoring & Observability

- What to log
- What metrics to track
- How to debug issues

## Performance Considerations

- Caching strategy
- Rate limits
- Cost implications (if applicable)

## Rollback Strategy

If you need to remove this feature:

1. Remove environment variables
2. Remove API routes
3. Remove frontend integration
4. Uninstall packages
5. Remove configuration files

## References

- [Official Documentation](https://example.com/docs)
- [API Reference](https://example.com/api)
- [Migration Guide](if applicable)
- [Related ADR](if applicable)

## Maintenance Notes

**Watch for:**
- Breaking changes in major version updates
- Deprecated API endpoints
- Security advisories

**Update this template when:**
- Package versions change significantly
- Architecture patterns evolve
- Breaking changes are discovered

# Adding a New Component

## Decision: Where to Add the Component?

### Add to `@achieveai/ui` if:
- Component is reusable across multiple apps
- Component is a primitive/foundational element
- Component has no app-specific logic
- Examples: Button, Input, Card, Modal, Badge, Alert

### Add to `apps/web/src/components` if:
- Component is specific to the web app
- Component uses app-specific state or routing
- Component wraps UI components with business logic
- Examples: UserProfile, Dashboard, NavBar with app routing

## Steps for Adding to `@achieveai/ui`

### 1. Create Component File
```bash
cd packages/ui/src/components
touch MyComponent.tsx
```

### 2. Implement Component
```tsx
/**
 * MyComponent description
 */

import { cn } from '@achieveai/utils';
import type { HTMLAttributes, ReactNode } from 'react';

export interface MyComponentProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: 'default' | 'primary' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
}

export function MyComponent({
  children,
  variant = 'default',
  size = 'md',
  className,
  ...props
}: MyComponentProps) {
  return (
    <div
      className={cn(
        'base-styles',
        {
          'default-variant': variant === 'default',
          'primary-variant': variant === 'primary',
        },
        {
          'small-size': size === 'sm',
          'medium-size': size === 'md',
          'large-size': size === 'lg',
        },
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
```

### 3. Export from Index
```tsx
// packages/ui/src/index.tsx
export * from './components/MyComponent';
```

### 4. Write Tests
```bash
cd packages/ui/tests
touch MyComponent.test.tsx
```

```tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MyComponent } from '../src/components/MyComponent';

describe('MyComponent', () => {
  it('should render children', () => {
    render(<MyComponent>Test content</MyComponent>);
    expect(screen.getByText('Test content')).toBeInTheDocument();
  });

  it('should apply variant styles', () => {
    render(<MyComponent variant="primary">Primary</MyComponent>);
    expect(screen.getByText('Primary')).toHaveClass('primary-variant');
  });

  it('should merge custom className', () => {
    render(<MyComponent className="custom">Custom</MyComponent>);
    expect(screen.getByText('Custom')).toHaveClass('custom');
  });
});
```

### 5. Update README
Add usage example to `packages/ui/README.md`:
```markdown
### MyComponent

Description of the component.

\`\`\`tsx
import { MyComponent } from '@achieveai/ui';

<MyComponent variant="primary" size="lg">
  Content
</MyComponent>
\`\`\`
```

### 6. Test the Component
```bash
cd packages/ui
pnpm test
```

## Steps for Adding to `apps/web`

### 1. Create Component File
```bash
cd apps/web/src/components
touch MyFeature.tsx
```

### 2. Implement Component
```tsx
'use client'; // Add if using hooks or interactivity

import { Button, Card } from '@achieveai/ui';
import { trpc } from '@/lib/trpc';

export function MyFeature() {
  const { data } = trpc.myEndpoint.useQuery();

  return (
    <Card>
      <h2>My Feature</h2>
      {data && <p>{data.value}</p>}
      <Button>Action</Button>
    </Card>
  );
}
```

### 3. Use in Page
```tsx
// apps/web/src/app/my-page/page.tsx
import { MyFeature } from '@/components/MyFeature';

export default function MyPage() {
  return (
    <div>
      <h1>Page Title</h1>
      <MyFeature />
    </div>
  );
}
```

### 4. Write Tests
```bash
cd apps/web/tests/unit
touch MyFeature.test.tsx
```

## Best Practices

### Component Design
- Keep components small and focused
- Use composition over configuration
- Provide sensible defaults
- Support className for customization
- Use TypeScript for props

### Styling
- Use Tailwind CSS classes
- Use the `cn` utility for conditional classes
- Use CSS variables for theming
- Avoid inline styles

### Accessibility
- Use semantic HTML
- Add ARIA labels when needed
- Support keyboard navigation
- Test with screen readers

### Performance
- Use React.memo for expensive components
- Avoid inline object creation
- Lazy load large components
- Profile with React DevTools

### Documentation
- Add TSDoc comments
- Include usage examples
- Document all props
- Explain complex behavior

## Common Patterns

### Forwarding Refs
```tsx
export const MyInput = forwardRef<HTMLInputElement, MyInputProps>(
  ({ className, ...props }, ref) => {
    return <input ref={ref} className={cn('styles', className)} {...props} />;
  }
);

MyInput.displayName = 'MyInput';
```

### Compound Components
```tsx
export const MyCard = ({ children }: { children: ReactNode }) => (
  <div className="card">{children}</div>
);

MyCard.Header = ({ children }: { children: ReactNode }) => (
  <div className="card-header">{children}</div>
);

MyCard.Body = ({ children }: { children: ReactNode }) => (
  <div className="card-body">{children}</div>
);

// Usage
<MyCard>
  <MyCard.Header>Title</MyCard.Header>
  <MyCard.Body>Content</MyCard.Body>
</MyCard>
```

### Controlled Components
```tsx
export function MyControlled({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
```

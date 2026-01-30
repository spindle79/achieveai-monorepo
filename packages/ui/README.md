# @achieveai/ui

Shared React UI component library for the AchieveAI monorepo, built with React 19 and Tailwind CSS 4.1.

## Components

- **Button** - Button with variants (primary, secondary, destructive, ghost, outline) and sizes
- **Input** - Text input with label and error support
- **Card** - Card container with Header, Title, Description, Content, and Footer sections
- **Modal** - Modal dialog with backdrop and keyboard support

## Usage

```tsx
import { Button, Input, Card, CardHeader, CardContent, Modal } from '@achieveai/ui';

function MyComponent() {
  return (
    <Card>
      <CardHeader>
        <h2>Login</h2>
      </CardHeader>
      <CardContent>
        <Input label="Email" type="email" placeholder="Enter your email" />
        <Button variant="primary" size="md">
          Submit
        </Button>
      </CardContent>
    </Card>
  );
}
```

## Styling

All components use Tailwind CSS 4.1 and support custom CSS variables for theming. Import the styles in your app:

```tsx
import '@achieveai/ui/styles';
```

## Theme Variables

Components use CSS variables for theming. Define these in your app:

```css
:root {
  --background: 0 0% 100%;
  --foreground: 0 0% 3.9%;
  --primary: 0 0% 9%;
  --primary-foreground: 0 0% 98%;
  --secondary: 0 0% 96.1%;
  --secondary-foreground: 0 0% 9%;
  --muted: 0 0% 96.1%;
  --muted-foreground: 0 0% 45.1%;
  --accent: 0 0% 96.1%;
  --accent-foreground: 0 0% 9%;
  --destructive: 0 84.2% 60.2%;
  --destructive-foreground: 0 0% 98%;
  --border: 0 0% 89.8%;
  --input: 0 0% 89.8%;
  --ring: 0 0% 3.9%;
  --radius: 0.5rem;
}
```

## Testing

```bash
pnpm test          # Run tests once
pnpm test:watch    # Run tests in watch mode
```

## Adding New Components

1. Create component in `src/components/`:

```tsx
// src/components/Badge.tsx
import { cn } from '@achieveai/utils';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning';
}

export function Badge({ children, variant = 'default' }: BadgeProps) {
  return <span className={cn('badge', `badge-${variant}`)}>{children}</span>;
}
```

2. Export from `src/index.tsx`:

```tsx
export * from './components/Badge';
```

3. Add tests in `tests/Badge.test.tsx`

4. Document usage in this README

All components should:
- Use TypeScript with proper types
- Include TSDoc documentation
- Support className prop for customization
- Have comprehensive test coverage
- Use Tailwind CSS for styling
- Follow accessibility best practices

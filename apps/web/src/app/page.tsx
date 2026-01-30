/**
 * Home page
 */

'use client';

import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@achieveai/ui';
import { trpc } from '@/lib/trpc';
import { useAppStore } from '@/store/app-store';

export default function Home() {
  // Example: Using tRPC with React Query
  const { data: health, isLoading } = trpc.health.check.useQuery();

  // Example: Using Zustand store
  const { isDarkMode, toggleDarkMode } = useAppStore();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 w-full max-w-5xl">
        <h1 className="mb-8 text-4xl font-bold">Welcome to AchieveAI</h1>

        <div className="grid gap-6 md:grid-cols-2">
          {/* API Status Card */}
          <Card>
            <CardHeader>
              <CardTitle>API Status</CardTitle>
              <CardDescription>tRPC 11 with React Server Components</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <p className="text-muted-foreground">Loading...</p>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm">
                    <span className="font-semibold">Status:</span>{' '}
                    <span className="text-green-600">{health?.status}</span>
                  </p>
                  <p className="text-sm">
                    <span className="font-semibold">Uptime:</span> {health?.uptime.toFixed(2)}s
                  </p>
                  <p className="text-sm text-muted-foreground">{health?.timestamp}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Theme Card */}
          <Card>
            <CardHeader>
              <CardTitle>Theme</CardTitle>
              <CardDescription>Zustand state management</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-sm">
                  Current mode: <span className="font-semibold">{isDarkMode ? 'Dark' : 'Light'}</span>
                </p>
                <Button onClick={toggleDarkMode} variant="outline">
                  Toggle Theme
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Tech Stack Card */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Tech Stack</CardTitle>
              <CardDescription>Latest versions as of January 2026</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                <div>
                  <h3 className="font-semibold">Next.js</h3>
                  <p className="text-sm text-muted-foreground">16.1 with Turbopack</p>
                </div>
                <div>
                  <h3 className="font-semibold">React</h3>
                  <p className="text-sm text-muted-foreground">19.2.4</p>
                </div>
                <div>
                  <h3 className="font-semibold">Tailwind CSS</h3>
                  <p className="text-sm text-muted-foreground">4.1</p>
                </div>
                <div>
                  <h3 className="font-semibold">tRPC</h3>
                  <p className="text-sm text-muted-foreground">11.8.1</p>
                </div>
                <div>
                  <h3 className="font-semibold">TypeScript</h3>
                  <p className="text-sm text-muted-foreground">5.7</p>
                </div>
                <div>
                  <h3 className="font-semibold">TanStack Query</h3>
                  <p className="text-sm text-muted-foreground">5.x</p>
                </div>
                <div>
                  <h3 className="font-semibold">Zustand</h3>
                  <p className="text-sm text-muted-foreground">5.x</p>
                </div>
                <div>
                  <h3 className="font-semibold">Vitest</h3>
                  <p className="text-sm text-muted-foreground">3.x</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}

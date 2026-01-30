/**
 * Global app store using Zustand
 * Use this for client-side state that doesn't come from the server
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

/**
 * App store state interface
 */
interface AppState {
  /**
   * Whether the app is in dark mode
   */
  isDarkMode: boolean;
  /**
   * Toggle dark mode
   */
  toggleDarkMode: () => void;

  /**
   * Whether the sidebar is open (for mobile)
   */
  isSidebarOpen: boolean;
  /**
   * Toggle sidebar
   */
  toggleSidebar: () => void;

  /**
   * Current user (example - replace with your auth logic)
   */
  currentUser: { id: string; name: string } | null;
  /**
   * Set current user
   */
  setCurrentUser: (user: { id: string; name: string } | null) => void;
}

/**
 * Global app store
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { isDarkMode, toggleDarkMode } = useAppStore();
 *
 *   return (
 *     <button onClick={toggleDarkMode}>
 *       {isDarkMode ? 'Light' : 'Dark'} Mode
 *     </button>
 *   );
 * }
 * ```
 */
export const useAppStore = create<AppState>()(
  devtools(
    (set) => ({
      isDarkMode: false,
      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),

      isSidebarOpen: false,
      toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

      currentUser: null,
      setCurrentUser: (user) => set({ currentUser: user }),
    }),
    { name: 'AppStore' }
  )
);

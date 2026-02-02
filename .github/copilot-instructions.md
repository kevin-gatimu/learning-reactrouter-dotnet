# Copilot Instructions for TheRok Frontend

## Project Overview

This is a **React 19** SPA with client-side routing, using Vite as the build tool. The project lives in the `ui/` directory and uses pnpm as the package manager.

## Architecture

### Key Technologies

- **React 19** with TypeScript
- **React Router DOM v7** - Client-side routing
- **TanStack Query v5** - Server state management and caching
- **Zustand** - Client state management
- **SCSS** - Using `sass-embedded` for styling
- **Vitest** - Testing framework with React Testing Library
- **Vite 7** - Build tool with HMR
- **pnpm** - Package manager (use `pnpm` commands, not `npm`)

### Directory Structure

```
ui/
├── src/
│   ├── main.tsx        # App entry with providers
│   ├── App.tsx         # Root component with routes
│   ├── pages/          # Page components
│   ├── components/     # Shared UI components
│   ├── hooks/          # Custom React hooks
│   ├── stores/         # Zustand stores
│   ├── lib/            # Utilities, API clients
│   ├── styles/         # Global SCSS
│   └── test/           # Test setup and utilities
```

### Path Alias

Use `@/` alias for imports from `src/` directory:

```typescript
import { Button } from "@/components/Button";
```

## React Router DOM v7 Patterns

### Route Configuration

Routes are defined in `App.tsx` using JSX:

```tsx
import { Routes, Route } from 'react-router-dom';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
    </Routes>
  );
}
```

### Navigation

Use `Link` for declarative navigation, `useNavigate` for programmatic:

```tsx
import { Link, useNavigate } from 'react-router-dom';

// Declarative
<Link to="/about">About</Link>

// Programmatic
const navigate = useNavigate();
navigate('/about');
```

## SCSS Best Practices

### File Organization

```
src/styles/
├── global.scss        # Global styles, CSS variables, resets
├── _variables.scss    # SCSS variables
└── _mixins.scss       # Reusable mixins
```

## Testing with Vitest

### Test File Convention

Place tests next to source files with `.test.tsx` suffix:

```
components/
├── Button.tsx
└── Button.test.tsx
```

## Developer Commands

Run from `ui/` directory:

| Command                | Description                                      |
| ---------------------- | ------------------------------------------------ |
| `pnpm dev`           | Start dev server (http://localhost:5173)         |
| `pnpm build`         | Production build to `dist/`                    |
| `pnpm test`          | Run tests in watch mode                          |
| `pnpm test:run`      | Run tests once                                   |
| `pnpm test:coverage` | Run tests with coverage                          |
| `pnpm lint`          | Run ESLint                                       |
| `pnpm lint:fix`      | Fix ESLint errors                                |
| `pnpm format`        | Format code with Prettier                        |
| `pnpm quality:check` | Full quality check (types + lint + test + build) |

---

## State Management Guidelines

Quick reference for using Zustand (client state) and TanStack React Query (server state) in TheRok.

### When to Use What

| Type                   | Use                  | Examples                                   |
| ---------------------- | -------------------- | ------------------------------------------ |
| API/Database data      | TanStack React Query | Accounts, cases, alarms, users, reports    |
| Auth & global UI       | Zustand              | User login, theme, sidebar state           |
| Shareable/bookmarkable | URL params           | Site ID in route, search filters           |
| Temporary UI           | Local `useState`     | Modal open/closed, form inputs             |

### 1. TanStack React Query for API Data

**When:** Fetching any data from backend APIs  
**Examples:** Accounts, assets, contacts, cases, alarms, call lists, panel users, reports, dashboard stats, messages  
**Why:** Automatic caching, loading states, error handling, background refetching

```typescript
const { data, isLoading, error } = useQuery({
  queryKey: ['accounts', userId],
  queryFn: () => api.get(`/integrationv2/accounts/${userId}`),
  staleTime: 5 * 60 * 1000, // 5 min cache
});
```

### 2. Zustand for Global Client State

**When:** State needs to be shared across many components  
**Examples:** Auth (user, JWT token, permissions), UI Preferences (theme, sidebar collapsed, table settings), Drafts (unsaved form data)  
**Why:** Simple global state, optional persistence to localStorage

```typescript
// stores/auth.ts
export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  token: null,
  login: async (creds) => { /* ... */ },
  logout: () => { /* ... */ },
}));

// In any component
const { user, login } = useAuthStore();
```

**With Persistence:**

```typescript
export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      theme: 'light',
      sidebarCollapsed: false,
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'ui-storage' } // localStorage (default) or sessionStorage
  )
);
```

### 3. URL Params for Shareable/Bookmarkable State

**When:** User should be able to copy the URL and send it to someone else, who sees the same thing  
**Examples:** Site ID (`/sites/123/details`), Search filters (`/cases?status=open&priority=high`)  
**Why:** Copy/paste URL to share, bookmark works correctly, browser back/forward works, refresh keeps state

> **Note:** Not all state needs to be in URL. Active tab or filters can live in Zustand if you don't need to share them.

```tsx
// In route
<Route path="/sites/:siteId/:tab?" element={<SiteDetails />} />

// In component
const { siteId, tab = 'details' } = useParams();
const [searchParams] = useSearchParams();
const status = searchParams.get('status');
```

### 4. Local useState for Temporary UI

**When:** State only matters within a single component  
**Examples:** Modal open/closed, dropdown expanded, form input values (not drafts), hover states  
**Why:** Simple, no overhead, automatic cleanup

```typescript
function SiteModal() {
  const [isOpen, setIsOpen] = useState(false);
  // Only exists while component is mounted
}
```

---

## State Structure Patterns

### Zustand: Feature-Based Stores

Keep stores focused on a single concern. Don't mix auth with UI preferences.

```typescript
// ✅ Good - Separate stores
// stores/auth.ts
export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  token: null,
  login: async (creds) => { /* ... */ },
  logout: () => { /* ... */ },
  hasAuthority: (auth) => get().user?.authorities?.includes(auth) ?? false,
}));

// stores/ui.ts
export const useUIStore = create<UIState>()((set) => ({
  theme: 'light',
  sidebarCollapsed: false,
  setTheme: (theme) => set({ theme }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
}));

// ❌ Bad - Mixed concerns
export const useAppStore = create(() => ({
  user: null,
  theme: 'light',
  // Don't mix auth and UI in one store
}));
```

### TanStack Query: Organized Query Keys

Use arrays, from general to specific. Makes cache invalidation predictable.

```typescript
// lib/queryKeys.ts
export const queryKeys = {
  accounts: ['accounts'],
  accountsByUser: (userId: string) => ['accounts', userId],
  account: (id: string) => ['accounts', 'detail', id],
  cases: ['cases'],
  case: (id: string) => ['cases', 'detail', id],
};

// Usage
const { data } = useQuery({
  queryKey: queryKeys.account('123'),
  queryFn: () => api.get('/accounts/123'),
});

// Invalidate all accounts
queryClient.invalidateQueries({ queryKey: queryKeys.accounts });
```

---

## Async State Handling

### TanStack Query: Loading & Error States

Always handle loading and error states. Don't show undefined data.

```typescript
function AccountsList() {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['accounts', userId],
    queryFn: () => api.get(`/accounts/${userId}`),
  });

  if (isLoading) return <Spinner />;
  if (isError) {
    return <ErrorAlert message={error.message} onRetry={refetch} />;
  }
  return <AccountsTable accounts={data} />;
}
```

---

## Error Handling Strategy

### Global Error Handler (TanStack Query)

Handle common errors globally, like 401 unauthorized:

```typescript
// lib/query/queryClient.ts
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
    mutations: {
      onError: (error) => {
        // Auto-logout on 401
        if (error.status === 401) {
          useAuthStore.getState().logout();
          window.location.href = '/login';
        }
      },
    },
  },
});
```

### Component-Level Error Handling

Show user-friendly errors with retry option:

```typescript
function CaseDetails({ caseId }) {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['cases', caseId],
    queryFn: () => api.get(`/cases/${caseId}`),
  });

  if (isLoading) return <Skeleton />;
  if (isError) {
    return (
      <ErrorState
        message={error.message}
        action={{ label: 'Retry', onClick: refetch }}
      />
    );
  }
  return <CaseView case={data} />;
}
```

### API Client with Error Handling

Create a centralized API client that:
- Adds JWT token to all requests automatically
- Handles 401 errors (auto-logout)
- Converts HTTP errors to consistent error objects
- Used by all TanStack Query calls

```typescript
// lib/api/client.ts - Single place for all API calls
export const api = {
  get: (endpoint) => fetchWithAuth(endpoint, { method: 'GET' }),
  post: (endpoint, data) => fetchWithAuth(endpoint, { method: 'POST', body: JSON.stringify(data) }),
  patch: (endpoint, data) => fetchWithAuth(endpoint, { method: 'PATCH', body: JSON.stringify(data) }),
};

// Usage in TanStack Query
const { data } = useQuery({
  queryKey: ['accounts', userId],
  queryFn: () => api.get(`/integrationv2/accounts/${userId}`), // ✅ Automatic auth + error handling
});
```

---

## Code Quality

### Pre-commit Hooks (Husky + lint-staged)

**Husky** is a Git hooks manager that runs scripts automatically on Git events. On each commit:
- **ESLint fix + Prettier** for `.ts`, `.tsx` files
- **Prettier** for `.css`, `.json` files

This prevents badly formatted code from being committed.

---

## Quick Checklist

### When adding new state:
- [ ] Is this API data? → Use TanStack Query
- [ ] Does it need to be global? → Use Zustand
- [ ] Should it be in the URL? → Use React Router params
- [ ] Is it temporary UI? → Use local `useState`

### When implementing:
- [ ] TanStack Query handles loading/error states
- [ ] Mutations use optimistic updates where appropriate
- [ ] Zustand stores are feature-based (auth, ui, etc.)
- [ ] Query keys use factory functions (organized, reusable)
- [ ] Error messages are user-friendly
- [ ] 401 errors auto-logout globally
- [ ] UI preferences persist to localStorage

---

## Design System Guidelines

Design system documentation for TheRok React application. Defines design tokens, patterns, and conventions for consistent UI development.

### Design Tokens

#### Colors

**Primary Palette:**
```css
--color-primary: #ed1c24;        /* Red - primary actions, links */
--color-primary-hover: #901333;  /* Dark red - hover state */
```

**Semantic Colors:**
```css
--color-success: #5cb85c;  /* Green - success states */
--color-danger: #d9534f;   /* Red - errors, destructive actions */
--color-warning: #f0ad4e;  /* Yellow/Orange - warnings */
--color-info: #5bc0de;     /* Light blue - informational */
```

**Neutrals (Grays):**
```css
--color-gray-50: #f9fafb;
--color-gray-100: #f3f4f6;
--color-gray-200: #e5e7eb;
--color-gray-300: #d1d5db;
--color-gray-400: #9ca3af;
--color-gray-500: #6b7280;
--color-gray-600: #4b5563;
--color-gray-700: #374151;
--color-gray-800: #1f2937;
--color-gray-900: #111827;
```

**Sidebar (Legacy Portal):**
```css
--color-sidebar-bg: #2e3e4e;
--color-sidebar-text: #b4bcc8;
```

**Usage Examples:**
- Primary buttons: `--color-primary`
- Success messages: `--color-success`
- Error states: `--color-danger`
- Disabled text: `--color-gray-400`

#### Typography

**Font Family:**
```css
--font-family: 'Open Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif;
```

**Font Sizes:**
```css
--font-size-xs: 0.75rem;   /* 12px */
--font-size-sm: 0.875rem;  /* 14px */
--font-size-md: 1rem;      /* 16px - base */
--font-size-lg: 1.125rem;  /* 18px */
--font-size-xl: 1.25rem;   /* 20px */
--font-size-2xl: 1.5rem;   /* 24px */
```

**Font Weights:**
```css
--font-weight-normal: 400;
--font-weight-medium: 500;
--font-weight-semibold: 600;
--font-weight-bold: 700;
```

**Line Heights:**
```css
--line-height-tight: 1.25;
--line-height-normal: 1.5;
--line-height-relaxed: 1.75;
```

**Usage Examples:**
- Body text: `font-size: var(--font-size-md); line-height: var(--line-height-normal);`
- Headings: `font-size: var(--font-size-xl); font-weight: var(--font-weight-semibold);`
- Small labels: `font-size: var(--font-size-sm); color: var(--color-gray-600);`

#### Spacing

**Scale:**
```css
--spacing-xs: 0.25rem;   /* 4px */
--spacing-sm: 0.5rem;    /* 8px */
--spacing-md: 1rem;      /* 16px */
--spacing-lg: 1.5rem;    /* 24px */
--spacing-xl: 2rem;      /* 32px */
--spacing-2xl: 3rem;     /* 48px */
```

**Usage Examples:**
- Button padding: `padding: var(--spacing-sm) var(--spacing-md);`
- Card padding: `padding: var(--spacing-lg);`
- Section spacing: `margin-bottom: var(--spacing-2xl);`
- Gap between elements: `gap: var(--spacing-sm);`

#### Border & Radius

**Border:**
```css
--border-width: 1px;
--border-color: #ddd;
--border: var(--border-width) solid var(--border-color);
```

**Border Radius:**
```css
--border-radius-sm: 2px;
--border-radius: 4px;      /* default */
--border-radius-lg: 8px;
--border-radius-full: 9999px;  /* pills/circles */
```

**Usage Examples:**
- Buttons: `border-radius: var(--border-radius);`
- Cards: `border: var(--border); border-radius: var(--border-radius-lg);`
- Badges: `border-radius: var(--border-radius-full);`

#### Shadows

```css
--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
--shadow-md: 0 4px 6px rgba(0, 0, 0, 0.1);
--shadow-lg: 0 10px 15px rgba(0, 0, 0, 0.1);
--shadow-xl: 0 20px 25px rgba(0, 0, 0, 0.15);
```

**Usage Examples:**
- Cards: `box-shadow: var(--shadow-sm);`
- Modals: `box-shadow: var(--shadow-xl);`
- Dropdowns: `box-shadow: var(--shadow-md);`

#### Transitions

```css
--transition-fast: 0.15s ease;
--transition-base: 0.2s ease;
--transition-slow: 0.3s ease;
```

**Usage Examples:**
- Button hover: `transition: background-color var(--transition-base);`
- Modal entrance: `transition: opacity var(--transition-slow);`

#### Z-Index Scale

```css
--z-base: 0;
--z-dropdown: 1000;
--z-sticky: 1020;
--z-fixed: 1030;
--z-modal-backdrop: 1040;
--z-modal: 1050;
--z-popover: 1060;
--z-tooltip: 1070;
--z-toast: 1080;
```

> **Note:** Ensures consistent layering across components. Never use arbitrary z-index values (e.g., `z-index: 999`).

---

### Responsive Breakpoints

**Breakpoint Values:**
```css
/* Mobile first approach */
--breakpoint-sm: 640px;   /* Small tablets */
--breakpoint-md: 768px;   /* Tablets */
--breakpoint-lg: 1024px;  /* Desktops */
--breakpoint-xl: 1280px;  /* Large desktops */
```

**Media Query Usage:**
```scss
/* Mobile (default) */
.component {
  padding: var(--spacing-sm);
  font-size: var(--font-size-sm);
}

/* Tablet and up */
@media (min-width: 768px) {
  .component {
    padding: var(--spacing-md);
    font-size: var(--font-size-md);
  }
}

/* Desktop and up */
@media (min-width: 1024px) {
  .component {
    padding: var(--spacing-lg);
    font-size: var(--font-size-lg);
  }
}
```

**Common Patterns:**
- **Mobile:** Single column, smaller spacing, larger tap targets
- **Tablet:** 2-column layouts, medium spacing
- **Desktop:** Multi-column layouts, full feature set

---

### Theming Approach

#### CSS Variables (Chosen Approach)

**Why CSS Variables:**
- Native browser support
- Works with CSS Modules
- No runtime overhead
- Easy to override for theming

**Implementation:**
```css
/* styles/design-tokens.css */
:root {
  --color-primary: #ed1c24;
  --spacing-md: 1rem;
  /* ... all tokens */
}
```

**Component Usage:**
```scss
/* Button.module.scss */
.button {
  background-color: var(--color-primary);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--border-radius);
}
```

**Theme Override Example (Future):**
```css
/* If we add themes later */
[data-theme="dark"] {
  --color-primary: #5ba3d0;
  --color-gray-900: #f9fafb;  /* Inverted */
}
```

#### Dark Mode

**Status:** Not implemented (out of scope for initial build)

**Future Implementation (when needed):**
1. Add `data-theme` attribute to `<html>` or `<body>`
2. Override CSS variables for dark theme
3. Store preference in localStorage
4. Toggle via settings page

---

### File Structure

**Global Styles:**
```
src/styles/
├── design-tokens.css    # All CSS variables
├── reset.css            # CSS reset/normalize
└── globals.css          # Global styles (body, html)
```

**Component Styles:**
```
src/components/ui/Button/
├── Button.tsx
└── Button.module.scss    # Component-specific styles
```

**Convention:**
- One `.module.scss` file per component
- Import at top of component file
- Use CSS variables from `design-tokens.css`

---

### Styling Conventions

#### How to Style Components

**1. Use SCSS Modules for all component styles:**
```tsx
import styles from './Button.module.scss';

export function Button({ children }) {
  return <button className={styles.button}>{children}</button>;
}
```

**2. Use design tokens (CSS variables):**
```scss
/* Button.module.scss */
.button {
  background-color: var(--color-primary);  /* ✅ Use token */
  /* background-color: #ed1c24; */          /* ❌ Don't hardcode */
}
```

**3. Compose with clsx for conditional classes:**
```tsx
import clsx from 'clsx';
import styles from './Button.module.scss';

export function Button({ variant, disabled }) {
  return (
    <button
      className={clsx(
        styles.button,
        styles[variant],
        disabled && styles.disabled
      )}
    >
      Click
    </button>
  );
}
```

**4. Keep CSS scoped to component:**
```scss
/* ✅ Good - scoped */
.button { }
.button:hover { }
.buttonPrimary { }

/* ❌ Bad - global selector */
button { }
.primary { }
```

#### Naming Conventions

**CSS Classes:**
- Use camelCase: `.buttonPrimary`, `.cardHeader`
- Descriptive names: `.isLoading`, `.hasError`
- Component name prefix: `.button`, `.buttonContent`

**CSS Variables:**
- Use kebab-case: `--color-primary`, `--spacing-md`
- Descriptive: `--color-danger` not `--red`
- Grouped: `--color-*`, `--spacing-*`, `--font-*`

---

### Style Guide

#### Do's

**Colors:**
- Use semantic color variables: `var(--color-success)`
- Use neutral grays for text: `var(--color-gray-600)`
- Maintain color contrast for readability

**Spacing:**
- Use spacing scale: `var(--spacing-md)`
- Consistent padding/margin across similar components
- Use `gap` for flexbox/grid spacing

**Typography:**
- Use font size scale: `var(--font-size-md)`
- Match line-height to font size
- Use semantic font weights

**Components:**
- One component per file
- Component styles in `.module.scss` file
- Reuse existing components before building new ones

**Responsive:**
- Mobile-first approach
- Test on mobile, tablet, desktop
- Use standard breakpoints

#### Don'ts

**Colors:**
- ❌ Don't hardcode hex values: `#ed1c24`
- ❌ Don't use pure black: `#000000` (use `--color-gray-900`)
- ❌ Don't use too many color variants

**Spacing:**
- ❌ Don't use arbitrary values: `padding: 13px`
- ❌ Don't use negative margins excessively
- ❌ Don't nest spacing (e.g., margin inside padding)

**Typography:**
- ❌ Don't use pixel values: `font-size: 14px`
- ❌ Don't use too many font sizes (stick to scale)
- ❌ Don't use multiple font families

**Components:**
- ❌ Don't use inline styles
- ❌ Don't write global CSS in component files
- ❌ Don't duplicate components (check existing first)

**Responsive:**
- ❌ Don't use arbitrary breakpoints
- ❌ Don't forget to test mobile
- ❌ Don't use fixed widths (use `max-width`)

---

### Component Examples

#### Button Component

```scss
/* Button.module.scss */
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  border: none;
  border-radius: var(--border-radius);
  font-family: var(--font-family);
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition: background-color var(--transition-base);
}

.primary {
  background-color: var(--color-primary);
  color: white;
}

.primary:hover {
  background-color: var(--color-primary-hover);
}

.danger {
  background-color: var(--color-danger);
  color: white;
}

.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
```

#### Card Component

```scss
/* Card.module.scss */
.card {
  background-color: white;
  border: var(--border);
  border-radius: var(--border-radius-lg);
  box-shadow: var(--shadow-sm);
  padding: var(--spacing-lg);
}

.cardHeader {
  margin-bottom: var(--spacing-md);
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--color-gray-900);
}

.cardBody {
  color: var(--color-gray-700);
  line-height: var(--line-height-normal);
}
```

#### Responsive Layout

```scss
/* Layout.module.scss */
.grid {
  display: grid;
  gap: var(--spacing-md);
  grid-template-columns: 1fr;  /* Mobile: 1 column */
}

@media (min-width: 768px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);  /* Tablet: 2 columns */
  }
}

@media (min-width: 1024px) {
  .grid {
    grid-template-columns: repeat(3, 1fr);  /* Desktop: 3 columns */
  }
}
```

---

### Component Checklist

When building a new component, ensure:

- [ ] Uses SCSS Modules (`.module.scss` file)
- [ ] Uses design tokens (CSS variables)
- [ ] Responsive (mobile, tablet, desktop)
- [ ] Has variants if needed (primary, secondary, etc.)
- [ ] Has states if needed (hover, focus, disabled)
- [ ] TypeScript props interface defined
- [ ] Clean, commented SCSS
- [ ] No hardcoded colors/spacing
- [ ] Follows naming conventions

---

## TypeScript Guidelines

TypeScript configuration and typing conventions for TheRokFrontEnd project.

### Quick Reference

**Key Principles:**
- Strict mode enabled - maximum type safety
- Explicit typing for all props, hooks, and public APIs
- Use `interface` for objects, `type` for unions/primitives
- Co-locate types with components, centralize shared types
- Type all async operations and error states

---

### Type Organization

**File Structure:**
```
src/
├── types/
│   ├── api/              # API DTOs (match .NET backend)
│   └── external/         # Third-party library types
├── features/
│   └── auth/
│       ├── types.ts      # Feature-specific types
│       └── Login.tsx
└── components/
    └── Button/
        ├── Button.tsx    # Types co-located
        └── Button.types.ts  # If reused elsewhere
```

**Organization Rules:**
- **Global types:** `src/types/` for shared types
- **Feature types:** Co-locate in feature folders (`src/features/auth/types.ts`)
- **Component types:** Same file or `ComponentName.types.ts` if reused
- **API types:** Centralize DTOs in `src/types/api/`
- Always export types that are shared across files

---

### Component Typing

#### Props

Always explicitly type props. Name as `ComponentNameProps`.

```typescript
// ✅ Good
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}

export function Button({ label, onClick, variant = 'primary' }: ButtonProps) {
  return <button onClick={onClick}>{label}</button>;
}

// ❌ Bad - No type
export function Button({ label, onClick }) {
  return <button onClick={onClick}>{label}</button>;
}
```

#### Functional Components

Always use plain function signatures. React 19 has improved children typing.

```typescript
// ✅ Good - explicit children in props
interface LayoutProps {
  children: React.ReactNode;
  title: string;
}

function Layout({ children, title }: LayoutProps) {
  return (
    <div>
      <h1>{title}</h1>
      {children}
    </div>
  );
}

// ✅ Good - no children
interface CardProps {
  title: string;
}

function Card({ title }: CardProps) {
  return <div>{title}</div>;
}

// ❌ Bad - using React.FC (outdated pattern)
const Layout: React.FC<LayoutProps> = ({ children }) => { ... };
```

#### Event Handlers

Use React's built-in event types.

```typescript
interface ButtonProps {
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onFocus?: (e: React.FocusEvent<HTMLButtonElement>) => void;
}

// Common event types:
// React.MouseEvent<T>
// React.ChangeEvent<T>
// React.FormEvent<T>
// React.KeyboardEvent<T>
```

#### Refs

Type refs explicitly with `forwardRef`.

```typescript
const Input = React.forwardRef<HTMLInputElement, InputProps>((props, ref) => (
  <input ref={ref} {...props} />
));

// In parent:
const inputRef = useRef<HTMLInputElement>(null);
```

#### Generic Components

Use generics for reusable components.

```typescript
interface ListProps<T> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
}

function List<T>({ items, renderItem }: ListProps<T>) {
  return <>{items.map(renderItem)}</>;
}

// Usage
<List<User> items={users} renderItem={(user) => <UserCard user={user} />} />
```

---

### Hook Typing

#### Custom Hooks

Always type parameters and return values. Use generics for flexibility.

```typescript
// ✅ Good
interface UseUserResult {
  user: User | null;
  loading: boolean;
  error: Error | null;
}

function useUser(id: string): UseUserResult {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  // ... implementation
  return { user, loading, error };
}

// Generic hook
function useFetch<T>(url: string): { data: T | null; loading: boolean } {
  const [data, setData] = useState<T | null>(null);
  // ...
  return { data, loading };
}
```

#### TanStack Query

Always specify data and error generics. Use DTOs from backend.

```typescript
// ✅ Good
import { UserDto } from '@/types/api';

const { data, isLoading, error } = useQuery<UserDto, Error>({
  queryKey: ['user', userId],
  queryFn: () => api.get(`/users/${userId}`),
});

// ❌ Bad - no generics
const { data } = useQuery({
  queryKey: ['user', userId],
  queryFn: () => api.get(`/users/${userId}`),
});
```

#### Zustand Stores

Define state and actions with interfaces.

```typescript
interface AuthState {
  user: User | null;
  token: string | null;
  login: (credentials: LoginDto) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  token: null,
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    set({ user: response.user, token: response.token });
  },
  logout: () => set({ user: null, token: null }),
}));
```

---

### Interface vs Type

#### Use `interface` for:
- Object shapes (especially components, classes, API responses)
- Types that will be extended
- When declaration merging is useful

```typescript
// Good uses of interface
interface User {
  id: string;
  name: string;
}

interface Admin extends User {
  permissions: string[];
}

interface ButtonProps {
  label: string;
  onClick: () => void;
}
```

#### Use `type` for:
- Unions, intersections, mapped types
- Primitives, tuples, function signatures
- Complex type operations

```typescript
// Good uses of type
type Status = 'active' | 'inactive' | 'pending';
type Point = [number, number];
type UserOrAdmin = User | Admin;
type FetchUser = (id: string) => Promise<User>;
type Nullable<T> = T | null;
```

**Summary:**
- `interface` for objects and contracts
- `type` for everything else
- When in doubt for object shapes, prefer `interface`

---

### Generic Patterns

#### Constrained Generics

Use `extends` to restrict generic types.

```typescript
// ✅ Good
function merge<T extends object, U extends object>(a: T, b: U): T & U {
  return { ...a, ...b };
}

function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
```

#### Default Generic Parameters

Provide defaults when sensible.

```typescript
type ApiResponse<T = unknown> = {
  data: T;
  error?: string;
};

// Usage
const userResponse: ApiResponse<User> = await api.get('/user');
const unknownResponse: ApiResponse = await api.get('/unknown');
```

#### Generics with Utility Types

Combine with built-in utilities.

```typescript
function update<T>(obj: T, values: Partial<T>): T {
  return { ...obj, ...values };
}

type UserKeys = Pick<User, 'name' | 'email'>;
type OptionalUser = Partial<User>;
type ReadonlyUser = Readonly<User>;
```

---

### Common Patterns

#### API Response Types

Centralize DTOs that match backend contracts.

```typescript
// src/types/api/user.ts
export interface UserDto {
  id: string;
  username: string;
  email: string;
  authorities: string[];
}

export interface LoginDto {
  username: string;
  password: string;
}

export interface AuthResponseDto {
  user: UserDto;
  token: string;
}
```

#### Error Handling

Type errors consistently.

```typescript
// ✅ Good
interface ApiError {
  message: string;
  code: string;
  status: number;
}

const { data, error } = useQuery<User, ApiError>({
  queryKey: ['user'],
  queryFn: fetchUser,
});

if (error) {
  console.error(error.message); // Typed
}

// ❌ Bad - error is unknown
const { error } = useQuery({
  queryKey: ['user'],
  queryFn: fetchUser,
});
```

#### Discriminated Unions

Use for complex state management.

```typescript
type RequestState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: Error };

function Component() {
  const [state, setState] = useState<RequestState<User>>({ status: 'idle' });

  // TypeScript narrows the type
  if (state.status === 'success') {
    console.log(state.data.name); // data is available
  }
}
```

---

### Form Handling

#### Form State Typing

Type form data explicitly with interfaces.

```typescript
interface LoginFormData {
  username: string;
  password: string;
  rememberMe: boolean;
}

function LoginForm() {
  const [formData, setFormData] = useState<LoginFormData>({
    username: '',
    password: '',
    rememberMe: false,
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // formData is fully typed
  };
}
```

#### Validation Errors

Use record types or discriminated unions for validation errors.

```typescript
// Option 1: Record type for field-level errors
type ValidationErrors<T> = Partial<Record<keyof T, string>>;

interface LoginFormState {
  data: LoginFormData;
  errors: ValidationErrors<LoginFormData>;
}

// Usage
const [state, setState] = useState<LoginFormState>({
  data: { username: '', password: '', rememberMe: false },
  errors: {},
});

// Option 2: Discriminated union for form state
type FormState<T> =
  | { status: 'idle'; data: T }
  | { status: 'validating'; data: T }
  | { status: 'invalid'; data: T; errors: ValidationErrors<T> }
  | { status: 'valid'; data: T };
```

#### Controlled Components

Type change handlers explicitly.

```typescript
interface FormProps {
  onSubmit: (data: LoginFormData) => void;
}

function LoginForm({ onSubmit }: FormProps) {
  const [formData, setFormData] = useState<LoginFormData>({
    username: '',
    password: '',
    rememberMe: false,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  return (
    <input
      type="text"
      name="username"
      value={formData.username}
      onChange={handleChange}
    />
  );
}
```

---

### Environment Variables

#### Vite Environment Typing

Create type declarations for environment variables.

```typescript
// src/vite-env.d.ts
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_APP_NAME: string;
  readonly VITE_ENABLE_ANALYTICS: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

#### Using Environment Variables

Access with full type safety.

```typescript
// ✅ Good - typed
const apiUrl = import.meta.env.VITE_API_BASE_URL;

// ❌ Bad - no autocomplete or type checking
const apiUrl = import.meta.env.VITE_SOME_TYPO;
```

#### Environment Variable Validation

Validate at runtime with typed helper.

```typescript
function getEnvVar(key: keyof ImportMetaEnv): string {
  const value = import.meta.env[key];
  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }
  return value;
}

// Usage
const apiUrl = getEnvVar('VITE_API_BASE_URL');
```

---

### Data Transformation

#### DTO to Domain Model

Create explicit mapper functions with types.

```typescript
// Backend DTO
interface UserDto {
  id: string;
  username: string;
  email: string;
  created_at: string; // ISO date string
  is_active: boolean;
}

// Frontend domain model
interface User {
  id: string;
  username: string;
  email: string;
  createdAt: Date;
  isActive: boolean;
}

// Type-safe mapper
function mapUserDtoToUser(dto: UserDto): User {
  return {
    id: dto.id,
    username: dto.username,
    email: dto.email,
    createdAt: new Date(dto.created_at),
    isActive: dto.is_active,
  };
}

// Usage with TanStack Query
const { data: user } = useQuery<UserDto, Error>({
  queryKey: ['user', userId],
  queryFn: () => api.get(`/users/${userId}`),
  select: mapUserDtoToUser, // Transform DTO to domain model
});
```

#### Reverse Mapping

Map domain models back to DTOs for mutations.

```typescript
interface CreateUserDto {
  username: string;
  email: string;
  password: string;
}

interface CreateUserInput {
  username: string;
  email: string;
  password: string;
  confirmPassword: string; // Frontend-only field
}

function mapCreateUserInputToDto(input: CreateUserInput): CreateUserDto {
  return {
    username: input.username,
    email: input.email,
    password: input.password,
    // confirmPassword omitted - not sent to backend
  };
}
```

#### Generic Mapper Helpers

Create reusable helpers for common transformations.

```typescript
// Helper for date fields
function parseDate(dateString: string | null | undefined): Date | null {
  return dateString ? new Date(dateString) : null;
}

// Helper for nullable fields
function mapNullable<T, U>(
  value: T | null | undefined,
  mapper: (val: T) => U
): U | null {
  return value ? mapper(value) : null;
}

// Usage
const createdAt = parseDate(dto.created_at);
const manager = mapNullable(dto.manager, mapUserDtoToUser);
```

---

### Async Patterns

#### Promise Return Types

Always explicitly type async function returns.

```typescript
// ✅ Good - explicit return type
async function fetchUser(id: string): Promise<User> {
  const response = await api.get<UserDto>(`/users/${id}`);
  return mapUserDtoToUser(response);
}

// ❌ Bad - implicit return type
async function fetchUser(id: string) {
  const response = await api.get(`/users/${id}`);
  return response;
}
```

#### Error Handling in Async Functions

Type errors explicitly with type guards.

```typescript
interface ApiError {
  message: string;
  code: string;
  status: number;
}

async function fetchUserWithErrorHandling(
  id: string
): Promise<User | null> {
  try {
    const response = await api.get<UserDto>(`/users/${id}`);
    return mapUserDtoToUser(response);
  } catch (error) {
    if (isApiError(error)) {
      console.error(`API Error: ${error.message}`);
    }
    return null;
  }
}

// Type guard for error checking
function isApiError(error: unknown): error is ApiError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    'code' in error &&
    'status' in error
  );
}
```

#### Async State Management

Use discriminated unions for loading states.

```typescript
type AsyncData<T, E = Error> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: E };

function useAsyncUser(id: string) {
  const [state, setState] = useState<AsyncData<User>>({ status: 'idle' });

  useEffect(() => {
    setState({ status: 'loading' });
    fetchUser(id)
      .then((data) => setState({ status: 'success', data }))
      .catch((error) => setState({ status: 'error', error }));
  }, [id]);

  return state;
}
```

---

### React 19 Patterns

#### ref Callback Pattern

Type ref callbacks explicitly.

```typescript
function AutoFocusInput() {
  const refCallback = (element: HTMLInputElement | null) => {
    if (element) {
      element.focus();
    }
  };

  return <input ref={refCallback} />;
}

// With cleanup
function VideoPlayer() {
  const refCallback = (video: HTMLVideoElement | null) => {
    if (video) {
      video.play();
      return () => {
        video.pause();
      };
    }
  };

  return <video ref={refCallback} />;
}
```

#### Actions and useActionState

Type form actions with proper error handling.

```typescript
interface FormState {
  message: string;
  errors?: Record<string, string>;
}

async function submitForm(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const username = formData.get('username') as string;
  const password = formData.get('password') as string;

  if (!username || !password) {
    return {
      message: 'Error',
      errors: { username: 'Username required', password: 'Password required' },
    };
  }

  try {
    await api.post('/auth/login', { username, password });
    return { message: 'Success' };
  } catch (error) {
    return { message: 'Login failed' };
  }
}

// Usage in component
function LoginForm() {
  const [state, action] = useActionState(submitForm, { message: '' });

  return (
    <form action={action}>
      <input name="username" />
      <input name="password" type="password" />
      <button type="submit">Login</button>
      {state.message && <p>{state.message}</p>}
    </form>
  );
}
```

---

### Anti-Patterns

#### Don't use `any`

```typescript
// ❌ Bad
function process(data: any) { ... }

// ✅ Good
function process<T>(data: T) { ... }
function process(data: unknown) { ... }  // If truly unknown
```

#### Don't skip return types on public functions

```typescript
// ❌ Bad - implicit return type
export function getUser(id: string) {
  return api.get(`/users/${id}`);
}

// ✅ Good - explicit return type
export function getUser(id: string): Promise<User> {
  return api.get(`/users/${id}`);
}
```

#### Don't mix concerns in interfaces

```typescript
// ❌ Bad - Mixing auth and UI concerns
interface AppState {
  user: User | null;
  theme: 'light' | 'dark';
}

// ✅ Good - separate stores
interface AuthState {
  user: User | null;
}

interface UIState {
  theme: 'light' | 'dark';
}
```

---

### TypeScript Config

Strict mode is enabled in `tsconfig.app.json` with the following key options:

- `strict: true` - All strict type-checking options enabled
- `noUnusedLocals: true` - Report unused variables
- `noUnusedParameters: true` - Report unused function parameters
- `noFallthroughCasesInSwitch: true` - Prevent switch fallthrough
- `skipLibCheck: true` - Skip type checking of declaration files (performance)

See `tsconfig.app.json` for full configuration.

---

### Third-Party Libraries

- Prefer official `@types/*` packages
- If types are missing, create minimal types in `src/types/external/`
- Never use `any` - use `unknown` and type guards instead

```typescript
// src/types/external/some-library.d.ts
declare module 'some-library' {
  export function doSomething(value: string): void;
}
```

---

### TypeScript Checklist

When writing TypeScript:

- [ ] Props explicitly typed with `ComponentNameProps`
- [ ] Children explicitly typed in props (not using `React.FC`)
- [ ] Hooks have explicit return types
- [ ] API calls use DTOs from `src/types/api/`
- [ ] Form data and validation errors are typed
- [ ] Environment variables typed in `vite-env.d.ts`
- [ ] DTO mappers created for backend data transformations
- [ ] Async functions have explicit `Promise` return types
- [ ] Generic types are constrained when needed
- [ ] No `any` (use `unknown` or generics)
- [ ] Errors are properly typed with type guards
- [ ] Shared types are exported
- [ ] Complex state uses discriminated unions

---

## API Integration Guidelines

Patterns for integrating with the .NET backend APIs using native Fetch, TanStack Query, and TypeScript.

### Quick Reference

**Key Principles:**
- Use native Fetch API with centralized client
- TanStack Query for all data fetching
- Type all requests and responses with DTOs
- Handle errors globally and at component level
- Transform DTOs to domain models using mappers
- JWT tokens in HttpOnly cookies set by backend

---

### HTTP Client Setup

#### Configuration

```typescript
// src/lib/api/client.ts
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

interface FetchOptions extends RequestInit {
  timeout?: number;
}
```

#### Error Class

```typescript
// src/lib/api/client.ts
class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public data?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
```

#### Core Fetch Wrapper

```typescript
// src/lib/api/client.ts
async function fetchWithAuth<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { timeout = 30000, ...fetchOptions } = options;

  // Prepare headers
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...fetchOptions.headers,
  };

  // Create abort controller for timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...fetchOptions,
      headers,
      signal: controller.signal,
      credentials: 'include', // Include cookies in requests
    });

    clearTimeout(timeoutId);

    // Handle non-2xx responses
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        response.status,
        errorData.code || 'UNKNOWN_ERROR',
        errorData.message || response.statusText,
        errorData
      );
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return undefined as T;
    }

    return await response.json();
  } catch (error) {
    clearTimeout(timeoutId);

    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError(408, 'TIMEOUT', 'Request timeout');
    }

    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(0, 'NETWORK_ERROR', 'Network request failed');
  }
}
```

#### HTTP Method Helpers

```typescript
// src/lib/api/client.ts
export const api = {
  get: <T>(endpoint: string, options?: FetchOptions) =>
    fetchWithAuth<T>(endpoint, { ...options, method: 'GET' }),

  post: <T>(endpoint: string, data?: unknown, options?: FetchOptions) =>
    fetchWithAuth<T>(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }),

  put: <T>(endpoint: string, data?: unknown, options?: FetchOptions) =>
    fetchWithAuth<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }),

  patch: <T>(endpoint: string, data?: unknown, options?: FetchOptions) =>
    fetchWithAuth<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    }),

  delete: <T>(endpoint: string, options?: FetchOptions) =>
    fetchWithAuth<T>(endpoint, { ...options, method: 'DELETE' }),
};

export { ApiError };
export type { FetchOptions };
```

---

### Error Handling

#### Global Error Handler

```typescript
// src/lib/query/queryClient.ts
import { QueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth';
import { ApiError } from '@/lib/api/client';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        // Don't retry on 4xx errors (client errors)
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
          return false;
        }
        // Retry up to 2 times for network/server errors
        return failureCount < 2;
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (was cacheTime)
    },
    mutations: {
      onError: (error) => {
        // Auto-logout on 401 Unauthorized
        if (error instanceof ApiError && error.status === 401) {
          useAuthStore.getState().logout();
          window.location.href = '/login';
        }
      },
    },
  },
});
```

#### Component Error Handling

```typescript
// src/features/accounts/AccountsList.tsx
import { useQuery } from '@tanstack/react-query';
import { api, ApiError } from '@/lib/api/client';

interface AccountsListProps {
  userId: string;
}

function AccountsList({ userId }: AccountsListProps) {
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['accounts', userId],
    queryFn: () => api.get(`/integrationv2/accounts/${userId}`),
  });

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (isError) {
    const errorMessage =
      error instanceof ApiError
        ? error.message
        : 'Failed to load accounts. Please try again.';

    return (
      <ErrorAlert
        message={errorMessage}
        onRetry={refetch}
        showRetry={error instanceof ApiError && error.status >= 500}
      />
    );
  }

  return <AccountsTable accounts={data} />;
}
```

#### Error Type Guards

```typescript
// src/lib/api/guards.ts
import { ApiError } from './client';

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

export function isNetworkError(error: unknown): boolean {
  return isApiError(error) && error.status === 0;
}

export function isUnauthorized(error: unknown): boolean {
  return isApiError(error) && error.status === 401;
}

export function isNotFound(error: unknown): boolean {
  return isApiError(error) && error.status === 404;
}
```

---

### API Response Typing

#### DTO Organization

Centralize all DTOs in `src/types/api/`.

```typescript
// src/types/api/account.ts
export interface AccountDto {
  id: string;
  name: string;
  account_number: string;
  created_at: string;
  is_active: boolean;
}
```

```typescript
// src/types/api/user.ts
export interface UserDto {
  id: string;
  username: string;
  email: string;
  authorities: string[];
}

export interface LoginRequestDto {
  username: string;
  password: string;
}

export interface LoginResponseDto {
  user: UserDto;
}
```

#### DTO Mappers

Transform DTOs to domain models using mappers.

```typescript
// src/lib/api/mappers/account.ts
import type { AccountDto } from '@/types/api/account';

// Domain Model
export interface Account {
  id: string;
  name: string;
  accountNumber: string;
  createdAt: Date;
  isActive: boolean;
}

// Mapper Function
export function mapAccountDtoToAccount(dto: AccountDto): Account {
  return {
    id: dto.id,
    name: dto.name,
    accountNumber: dto.account_number,
    createdAt: new Date(dto.created_at),
    isActive: dto.is_active,
  };
}
```

**Usage with TanStack Query:**

```typescript
// In any component that needs accounts
const { data: accounts } = useQuery({
  queryKey: ['accounts', userId],
  queryFn: () => api.get<AccountDto[]>(`/accounts/${userId}`),
  select: (data) => data.map(mapAccountDtoToAccount),
});
```

---

### Authentication Token Handling

#### HttpOnly Cookie Authentication

JWT tokens are stored in HttpOnly cookies set by the backend. This provides protection against XSS attacks since JavaScript cannot access the token.

**Backend Requirements:**
- Set HttpOnly cookie on successful login
- Include Secure flag (HTTPS only)
- Include SameSite=Strict or SameSite=Lax
- Clear cookie on logout

**Frontend Implementation:**

```typescript
// src/stores/auth.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserDto, LoginRequestDto, LoginResponseDto } from '@/types/api/user';
import { api } from '@/lib/api/client';

interface AuthState {
  user: UserDto | null;
  login: (credentials: LoginRequestDto) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,

      login: async (credentials) => {
        // Backend sets HttpOnly cookie in response
        const response = await api.post<LoginResponseDto>('/auth/login', credentials);
        set({ user: response.user });
      },

      logout: async () => {
        // Backend clears HttpOnly cookie
        await api.post('/auth/logout');
        set({ user: null });
      },

      isAuthenticated: () => {
        const { user } = get();
        return user !== null;
      },
    }),
    {
      name: 'auth-storage', // localStorage key (stores user info only)
    }
  )
);
```

**How it works:**
1. User submits login credentials
2. Backend validates and sets HttpOnly cookie with JWT
3. Frontend stores user info in Zustand (not the token)
4. Browser automatically includes cookie in all requests via `credentials: 'include'`
5. Backend validates cookie on each request
6. On logout, backend clears the cookie

#### CSRF Protection

When using cookies for authentication, implement CSRF protection:

```typescript
// src/lib/api/client.ts
async function fetchWithAuth<T>(
  endpoint: string,
  options: FetchOptions = {}
): Promise<T> {
  const { timeout = 30000, ...fetchOptions } = options;

  // Get CSRF token from meta tag or cookie
  const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...fetchOptions.headers,
  };

  // Include CSRF token for state-changing requests
  if (csrfToken && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(fetchOptions.method || 'GET')) {
    headers['X-CSRF-Token'] = csrfToken;
  }

  // ... rest of fetch logic with credentials: 'include'
}
```

**Backend must:**
- Generate CSRF token on page load or first API call
- Validate CSRF token on state-changing requests
- Reject requests with missing or invalid CSRF tokens

---

### Loading States

#### TanStack Query States

Use built-in loading states from TanStack Query.

```typescript
// src/features/accounts/AccountDetails.tsx
interface AccountDetailsProps {
  accountId: string;
}

function AccountDetails({ accountId }: AccountDetailsProps) {
  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: ['account', accountId],
    queryFn: () => api.get<AccountDto>(`/accounts/${accountId}`),
  });

  // Initial load
  if (isLoading) {
    return <Skeleton />;
  }

  return (
    <div>
      {isFetching && <RefreshIndicator />}
      <AccountView account={data} />
    </div>
  );
}
```

#### Mutation Loading States

Handle loading states for mutations.

```typescript
// src/features/accounts/UpdateAccountForm.tsx
interface UpdateAccountFormProps {
  account: Account;
}

function UpdateAccountForm({ account }: UpdateAccountFormProps) {
  const mutation = useMutation({
    mutationFn: (data: UpdateAccountDto) =>
      api.patch(`/accounts/${account.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['account', account.id] });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: UpdateAccountDto = {
      name: formData.get('name') as string,
      // ... other fields from form
    };
    mutation.mutate(data);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input name="name" defaultValue={account.name} />
      <button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? 'Saving...' : 'Save'}
      </button>
      {mutation.isError && <ErrorMessage error={mutation.error} />}
    </form>
  );
}
```

---

### API Service Organization

#### Feature-Based Services

Organize API calls by feature in `src/services/`.

```typescript
// src/services/accounts.ts
import { api } from '@/lib/api/client';
import type { AccountDto, CreateAccountDto, UpdateAccountDto } from '@/types/api/account';

export const accountsService = {
  getAll: (userId: string) =>
    api.get<AccountDto[]>(`/integrationv2/accounts/${userId}`),

  getById: (accountId: string) =>
    api.get<AccountDto>(`/accounts/${accountId}`),

  create: (data: CreateAccountDto) =>
    api.post<AccountDto>('/accounts', data),

  update: (accountId: string, data: UpdateAccountDto) =>
    api.patch<AccountDto>(`/accounts/${accountId}`, data),

  delete: (accountId: string) =>
    api.delete(`/accounts/${accountId}`),
};
```

#### Query Keys Factory

Centralize query keys for consistency.

```typescript
// src/lib/query/keys.ts
export const queryKeys = {
  // Accounts
  accounts: ['accounts'] as const,
  accountsByUser: (userId: string) => ['accounts', userId] as const,
  account: (id: string) => ['accounts', 'detail', id] as const,

  // Cases
  cases: ['cases'] as const,
  case: (id: string) => ['cases', 'detail', id] as const,
  casesByAccount: (accountId: string) => ['cases', 'account', accountId] as const,

  // Alarms
  alarms: ['alarms'] as const,
  alarm: (id: string) => ['alarms', 'detail', id] as const,
};
```

#### Usage in Components

Use services and query keys together.

```typescript
// src/features/accounts/AccountsList.tsx
import { useQuery } from '@tanstack/react-query';
import { accountsService } from '@/services/accounts';
import { queryKeys } from '@/lib/query/keys';
import { mapAccountDtoToAccount } from '@/lib/api/mappers/account';

interface AccountsListProps {
  userId: string;
}

function AccountsList({ userId }: AccountsListProps) {
  const { data: accounts, isLoading } = useQuery({
    queryKey: queryKeys.accountsByUser(userId),
    queryFn: () => accountsService.getAll(userId),
    select: (data) => data.map(mapAccountDtoToAccount),
  });

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return <AccountsTable accounts={accounts} />;
}
```

---

### Retry and Timeout Strategies

#### Retry Configuration

```typescript
// Don't retry on queries
const { data } = useQuery({
  queryKey: ['account', id],
  queryFn: () => accountsService.getById(id),
  retry: false,
});

// Retry mutations for network errors only
const mutation = useMutation({
  mutationFn: accountsService.create,
  retry: (failureCount, error) => {
    return isNetworkError(error) && failureCount < 2;
  },
});
```

#### Timeout Configuration

```typescript
// Default timeout (30s)
const { data } = useQuery({
  queryKey: ['accounts', userId],
  queryFn: () => accountsService.getAll(userId),
});

// Custom timeout for slow operations
const { data: report } = useQuery({
  queryKey: ['report', reportId],
  queryFn: () => api.get(`/reports/${reportId}`, { timeout: 60000 }),
});
```

---

### API Integration Checklist

When adding new API integration:

- [ ] Create DTO types in `src/types/api/`
- [ ] Create service functions in `src/services/`
- [ ] Add query keys to `src/lib/query/keys.ts`
- [ ] Create DTO mappers in `src/lib/api/mappers/`
- [ ] Use TanStack Query for data fetching
- [ ] Handle loading states with `isLoading` and `isFetching`
- [ ] Handle errors with component-level UI
- [ ] Type all request/response with DTOs
- [ ] Transform DTOs to domain models using `select`
- [ ] Configure appropriate retry/timeout strategy
- [ ] Test 401 auto-logout behavior
- [ ] Test error scenarios (network, 4xx, 5xx)
- [ ] Verify `credentials: 'include'` in fetch options
- [ ] Test cookie-based authentication flow
- [ ] Verify CSRF protection for state-changing requests

---

## Performance Optimization Guidelines

Performance optimization strategies and patterns for TheRok React application. Establish best practices for code splitting, memoization, lazy loading, and bundle size management.

### Quick Reference

**Key Principles:**
- Code split by route and heavy features
- Lazy load components outside critical path
- Memoize expensive computations and callbacks selectively
- Optimize images with lazy loading
- Choose lightweight dependencies and tree-shake imports
- Monitor bundle size and performance metrics
- Profile before optimizing

---

### Code Splitting Strategy

#### Route-Based Code Splitting

Split code by route to reduce initial bundle size. Load route components only when needed.

```tsx
// src/App.tsx
import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Core routes loaded immediately
import { Login } from '@/features/auth/Login';
import { Layout } from '@/components/layout/Layout';

// Feature routes loaded on demand
const Dashboard = lazy(() => import('@/features/dashboard/Dashboard'));
const SitesList = lazy(() => import('@/features/sites/SitesList'));

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<Layout />}>
          <Route
            path="/"
            element={
              <Suspense fallback={<LoadingSpinner />}>
                <Dashboard />
              </Suspense>
            }
          />
          <Route
            path="/sites"
            element={
              <Suspense fallback={<LoadingSpinner />}>
                <SitesList />
              </Suspense>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

**When to use:**
- All major feature pages (Dashboard, Sites, Cases, Reports)
- Admin/internal pages

**When NOT to split:**
- Login/auth pages (needed immediately)
- Shared layout components

#### Component-Based Code Splitting

Split heavy components loaded conditionally (modals, charts).

```tsx
// src/features/sites/SiteDetailsPage.tsx
import { lazy, Suspense, useState } from 'react';

const EditSiteModal = lazy(() => import('./EditSiteModal'));

export function SiteDetailsPage() {
  const [showEditModal, setShowEditModal] = useState(false);

  return (
    <div>
      <button onClick={() => setShowEditModal(true)}>Edit Site</button>
      {showEditModal && (
        <Suspense fallback={<div>Loading...</div>}>
          <EditSiteModal onClose={() => setShowEditModal(false)} />
        </Suspense>
      )}
    </div>
  );
}
```

**When to use component-based splitting:**
- Heavy charts or data visualizations
- Modals with complex forms or logic
- Third-party component wrappers (Google Maps, rich text editors)

---

### React.memo Usage

Prevent unnecessary re-renders of list items and expensive components.

```typescript
// ✅ Good - Memoize expensive list items
export const AccountCard = React.memo(function AccountCard({ account, onSelect }) {
  return (
    <div onClick={() => onSelect(account.id)}>
      <h3>{account.name}</h3>
      <p>{account.accountNumber}</p>
    </div>
  );
});

// Usage in parent - combine with useCallback
function AccountsList({ accounts }) {
  const handleSelect = useCallback((id: string) => {
    console.log('Selected:', id);
  }, []);

  return (
    <div>
      {accounts.map((account) => (
        <AccountCard
          key={account.id}
          account={account}
          onSelect={handleSelect}  // Stable reference prevents re-render
        />
      ))}
    </div>
  );
}

// ❌ Bad - Too simple to benefit from memoization
const Label = React.memo(({ text }) => <span>{text}</span>);
```

**When to use:**
- List items rendered 10+ times
- Components with expensive render logic

**When NOT to use:**
- Simple components (text, buttons, icons)
- Props change on every render anyway

---

### useMemo and useCallback

#### useMemo - Cache Expensive Calculations

```typescript
// ✅ Good - Expensive filtering/sorting
function SitesList({ sites, filters }) {
  const filteredSites = useMemo(() => {
    return sites
      .filter((site) => {
        if (filters.status && site.status !== filters.status) return false;
        if (filters.search && !site.name.toLowerCase().includes(filters.search)) return false;
        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [sites, filters]);

  return <SitesTable sites={filteredSites} />;
}

// ❌ Bad - Don't memoize simple operations
const fullName = useMemo(() => `${firstName} ${lastName}`, [firstName, lastName]);
const fullName = `${firstName} ${lastName}`; // Just do this
```

#### useCallback - Stable Function References

```typescript
// ✅ Good - Callback passed to memoized child
function CasesList({ cases }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelect = useCallback((id: string) => {
    setSelectedId(id);
  }, []);

  return (
    <div>
      {cases.map((caseItem) => (
        <CaseCard
          key={caseItem.id}
          case={caseItem}
          onSelect={handleSelect}  // Stable reference
        />
      ))}
    </div>
  );
}
```

**Guidelines:**
- `useMemo`: Use for filtering/sorting large arrays (50+ items) or complex calculations
- `useCallback`: Use when passing callbacks to `React.memo` components
- Don't use for simple operations (string concatenation, basic math)
- Profile before optimizing

---

### Lazy Loading Images

Use native `loading="lazy"` for images below the fold.

```tsx
<img
  src={site.imageUrl}
  alt={site.name}
  loading="lazy"
  width={300}
  height={200}
/>
```

**Image Optimization Key Practices:**
- Use native `loading="lazy"` for images below the fold
- Always specify `width` and `height` attributes to prevent layout shift
- Compress images before uploading (80-85% quality for JPEG)
- Use appropriate formats (WebP for photos, SVG for icons/logos)

---

### Dependency Optimization

Choose lightweight alternatives and import only what you need.

#### Tree-Shakable Imports

```typescript
// ❌ Bad - Imports entire library (70KB)
import _ from 'lodash';
const result = _.debounce(fn, 300);

// ✅ Good - Import specific function (2KB)
import debounce from 'lodash/debounce';
const result = debounce(fn, 300);
```

#### Lightweight Alternatives

```typescript
// ❌ Bad - moment.js (290KB minified)
import moment from 'moment';
const formatted = moment().format('YYYY-MM-DD');

// ✅ Good - date-fns (13KB for specific functions)
import { format } from 'date-fns';
const formatted = format(new Date(), 'yyyy-MM-dd');
```

**Check Before Adding:**

Before installing a new package:
- Look for lightweight alternatives
- Consider if you can implement it yourself (simple utils)

**Common swaps:**
- `moment.js` → `date-fns` (22x smaller)
- `lodash` (full) → `lodash-es` (tree-shakable) or individual imports
- `axios` → native `fetch` (already using in project)

---

### Common Performance Anti-Patterns

#### 1. Creating Objects/Arrays in Render

```typescript
// ❌ Bad - New object on every render breaks memoization
<UserCard config={{ theme: 'light', size: 'large' }} />

// ✅ Good - Stable reference
const USER_CARD_CONFIG = { theme: 'light', size: 'large' };
<UserCard config={USER_CARD_CONFIG} />
```

#### 2. Wrong Keys in Lists

```typescript
// ❌ Bad - Index as key causes bugs
{items.map((item, index) => <Item key={index} item={item} />)}

// ✅ Good - Stable unique ID
{items.map((item) => <Item key={item.id} item={item} />)}
```

#### 3. Premature Memoization

```typescript
// ❌ Bad - Memoizing simple operations
const greeting = useMemo(() => `Hello, ${name}`, [name]);

// ✅ Good - Just compute it
const greeting = `Hello, ${name}`;
```

---

### Performance Best Practices

#### 1. Profile Before Optimizing

Use React DevTools Profiler (browser extension) to identify actual bottlenecks before optimizing. Don't guess - measure.

#### 2. Use Production Builds for Testing

Development builds are 2-3x slower. Always test performance with production builds.

```bash
pnpm build
pnpm preview
```

#### 3. Monitor Bundle Size

Check bundle size after adding dependencies.

```bash
pnpm build
# Review dist/ folder sizes
# Main bundle should be < 200KB gzipped
# Each route chunk should be < 100KB gzipped
```

#### 4. Leverage TanStack Query Caching

Already configured in `src/lib/query/queryClient.ts`:

```typescript
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,  // 5 min - data considered fresh
      gcTime: 10 * 60 * 1000,    // 10 min - cache kept in memory
    },
  },
});
```

**Best practices:**
- Adjust `staleTime` per query based on data volatility
- Use longer `staleTime` for rarely-changing data (user roles, site info)
- Use shorter `staleTime` for frequently-changing data (alarm status, live activity)

```typescript
// Example: Adjust per query
const { data: userRoles } = useQuery({
  queryKey: ['user-roles', userId],
  queryFn: () => api.get(`/users/${userId}/roles`),
  staleTime: 30 * 60 * 1000,  // 30 min - roles rarely change
});

const { data: alarmStatus } = useQuery({
  queryKey: ['alarm-status', siteId],
  queryFn: () => api.get(`/alarms/${siteId}/status`),
  staleTime: 30 * 1000,  // 30 sec - status changes frequently
});
```

#### 5. Debounce Search Inputs

Use a debounce hook to avoid excessive API calls while typing.

```typescript
const debouncedSearch = useDebounce(search, 300);

const { data } = useQuery({
  queryKey: ['search', debouncedSearch],
  queryFn: () => api.get(`/search?q=${debouncedSearch}`),
  enabled: debouncedSearch.length > 2,
});
```

#### 6. Use CSS for Animations

Prefer CSS transitions (GPU accelerated) over JavaScript animations.

---

### Performance Optimization Checklist

When implementing a new feature:

**Code Splitting:**
- [ ] Major routes use `lazy()` and `Suspense`
- [ ] Heavy modals use component-based splitting
- [ ] Suspense fallbacks provide good UX

**Memoization:**
- [ ] List items with 10+ entries use `React.memo`
- [ ] Expensive computations use `useMemo`
- [ ] Callbacks to memoized children use `useCallback`
- [ ] Simple components avoid unnecessary memoization

**Images:**
- [ ] Images specify `width` and `height`
- [ ] Below-fold images use `loading="lazy"`
- [ ] Images compressed before uploading

**Data Loading:**
- [ ] TanStack Query configured with appropriate `staleTime`
- [ ] Large lists use pagination
- [ ] Search inputs debounced

**Dependencies:**
- [ ] Tree-shakable imports (`lodash/debounce` not full `lodash`)
- [ ] Lightweight alternatives chosen (`date-fns` over `moment`)
- [ ] Bundle size checked after adding dependencies

**General:**
- [ ] No inline object/array literals in JSX
- [ ] Keys use stable unique IDs
- [ ] Profiled in React DevTools before optimizing
- [ ] Tested with production build

---

## Project Structure Guidelines

Project folder structure and file organization conventions for TheRokFrontEnd.

### Quick Reference

**Architecture:** Feature-based structure (group by domain, not by type)

**Key Rules:**
- Shared components in `/components`, feature components in `/features/{feature}/components`
- Co-locate related files (component + styles + tests together)
- PascalCase for components, kebab-case for folders
- Path aliases (`@/components`) not relative imports
- SCSS Modules for all styles with design tokens

---

### Folder Structure

```
src/
├── assets/                  # Static assets (images, fonts, etc.)
│   └── images/              # Image files organized by category
│       ├── map-icons/       # Map marker icons
│       └── logos/           # Brand logos
│
├── components/              # Shared/reusable components
│   ├── ui/                  # Button, Input, Card, Modal
│   ├── forms/               # FormField, ValidationMessage
│   └── layout/              # Header, Sidebar, Footer, Layout
│
├── features/                # Feature modules (domain-driven)
│   ├── auth/                # Login, Register, SSO
│   ├── dashboard/
│   ├── sites/               # Sites (Accounts)
│   ├── alarms/
│   ├── cases/
│   ├── users/
│   ├── call-lists/
│   ├── reports/
│   └── messages/
│
├── hooks/                   # Global hooks (useDebounce, useMediaQuery)
├── lib/                     # Library setup (API client, React Query, Router)
├── services/                # API calls (accounts.ts, users.ts, cases.ts)
├── stores/                  # Zustand global state (auth.ts, ui.ts)
├── styles/                  # design-tokens.css, reset.css, globals.css
├── types/                   # Global types (api/, models/, external/)
├── utils/                   # Pure functions (date.ts, validation.ts)
├── test/                    # Test setup and mocks
├── App.tsx
└── main.tsx
```

---

### Feature Module Structure

Each feature follows this pattern:

```
features/{feature}/
├── components/              # Feature-specific components
│   └── SiteCard/
│       ├── SiteCard.tsx
│       ├── SiteCard.module.scss
│       └── SiteCard.test.tsx
├── pages/                   # Route components (default export)
│   ├── SitesListPage.tsx
│   └── SiteDetailsPage.tsx
├── hooks/                   # Feature hooks
│   └── useSites.ts
├── types.ts                 # Feature types
└── index.ts                 # Public API
```

---

### Static Assets

Store images/fonts in `src/assets/images/` organized by category. Import as modules:

```typescript
import redMarker from '@/assets/images/map-icons/red.png';

<img src={redMarker} alt="Marker" />
```

**Rules:** Use `src/assets/` (not `public/`), import as modules, organize by category.

---

### Naming Conventions

| Type | Convention | Example |
| --- | --- | --- |
| Components | PascalCase | `Button.tsx`, `LoginForm.tsx` |
| Folders | kebab-case | `call-lists/`, `panel-users/` |
| Hooks | use + camelCase | `useAuth.ts`, `useSites.ts` |
| Styles | `{Name}.module.scss` | `Button.module.scss` |
| Tests | `{Name}.test.tsx` | `Button.test.tsx` |

---

### Code Colocation

#### Component Files

```
Button/
├── Button.tsx              # Component + props interface
├── Button.module.scss      # Styles (SCSS Modules + design tokens)
├── Button.test.tsx         # Tests
└── index.ts                # Re-export (optional)
```

**Rules:**
- Related files stay together
- Tests next to what they test
- Styles use CSS Modules (`.module.scss`)
- Types in same file unless reused

---

### Shared vs Feature Components

**Shared (`/components`):**
- Used by 2+ features
- No business logic
- Examples: Button, Input, Card

**Feature (`/features/{feature}/components`):**
- Specific to one feature
- Has domain logic
- Examples: LoginForm, SiteCard

**Decision:** Start in `/features`. Move to `/components` when second feature needs it.

---

### Import Patterns

#### Path Aliases

```typescript
// ✅ Good - Path alias (@/ configured in tsconfig)
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/stores/auth';

// ❌ Bad - Relative paths
import { Button } from '../../../components/ui/Button';
```

#### Export Patterns

```typescript
// Components - Named export
export function Button({ label }: ButtonProps) { ... }

// Pages - Default export
export default function SitesListPage() { ... }

// Services
export const sitesService = {
  getAll: (userId: string) => api.get(`/integrationv2/accounts/${userId}`),
  // ...
};
```

---

### Folder-Specific Guidelines

#### /services - API Layer

One file per domain. Uses centralized API client.

```typescript
// services/sites.ts
import { api } from '@/lib/api/client';
import type { SiteDto } from '@/types/api/site';

export const sitesService = {
  getAll: (userId: string) => api.get<SiteDto[]>(`/integrationv2/accounts/${userId}`),
  getById: (id: string) => api.get<SiteDto>(`/integrationv2/accounts/${id}`),
  // ...
};
```

#### /stores - Global State

Zustand for auth and UI preferences. Use TanStack Query for server data.

```typescript
// stores/auth.ts
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (user) => set({ user }),
      logout: () => set({ user: null }),
    }),
    { name: 'auth-storage' }
  )
);
```

#### /types - TypeScript Types

Global types organized by purpose.

```
types/
├── api/           # Backend DTOs (camelCase from .NET)
├── models/        # Frontend models (Date transformations)
└── external/      # Third-party types
```

#### /lib - Library Setup

Configuration for API client, React Query, Router.

```
lib/
├── api/           # Fetch client, error handlers, mappers
├── query/         # TanStack Query client, query keys
└── router/        # React Router routes
```

---

### Feature Example

#### Complete Sites Feature

```
features/sites/
├── components/
│   └── SiteCard/
│       ├── SiteCard.tsx
│       ├── SiteCard.module.scss
│       └── SiteCard.test.tsx
├── pages/
│   └── SitesListPage.tsx
├── hooks/
│   └── useSites.ts
├── types.ts
└── index.ts
```

**hooks/useSites.ts:**

```typescript
import { useQuery } from '@tanstack/react-query';
import { sitesService } from '@/services/sites';
import { queryKeys } from '@/lib/query/keys';

export function useSites(userId: string) {
  return useQuery({
    queryKey: queryKeys.sitesByUser(userId),
    queryFn: () => sitesService.getAll(userId),
  });
}
```

**components/SiteCard/SiteCard.tsx:**

```typescript
import type { SiteDto } from '@/types/api/site';
import styles from './SiteCard.module.scss';

interface SiteCardProps {
  site: SiteDto;
  onSelect: (id: string) => void;
}

export function SiteCard({ site, onSelect }: SiteCardProps) {
  return (
    <div className={styles.card} onClick={() => onSelect(site.id)}>
      <h3>{site.name}</h3>
      <p>{site.accountNumber}</p>
    </div>
  );
}
```

**pages/SitesListPage.tsx:**

```typescript
import { useSites } from '../hooks/useSites';
import { SiteCard } from '../components/SiteCard/SiteCard';
import { useAuthStore } from '@/stores/auth';

export default function SitesListPage() {
  const user = useAuthStore((state) => state.user);
  const { data: sites, isLoading } = useSites(user?.id || '');

  if (isLoading) return <div>Loading...</div>;

  return (
    <div>
      <h1>Sites</h1>
      {sites?.map((site) => (
        <SiteCard key={site.id} site={site} onSelect={(id) => console.log(id)} />
      ))}
    </div>
  );
}
```

---

### Build Phases

#### Phase 1: Foundation (Stories 01-05)

- `/lib` - API client, React Query, Router
- `/stores/auth.ts`
- `/types/api` - DTOs
- `/styles` - Design tokens

#### Phase 2: Shared Components (Stories 06-07)

- `/components/ui` - Button, Input, Card, Modal
- `/components/layout` - Header, Sidebar, Layout
- `/components/forms` - FormField, ValidationMessage

#### Phase 3: Features (Stories 08+)

- `/features/auth` - Login, SSO
- `/features/dashboard`
- `/features/sites`, `/features/cases`, etc.

---

### Project Structure Checklist

**Structure:**
- [ ] Shared components in `/components`, feature components in `/features/{feature}/components`
- [ ] Related files co-located (component + styles + tests)
- [ ] One component per file

**Naming:**
- [ ] Components: PascalCase (`Button.tsx`)
- [ ] Folders: kebab-case (`call-lists/`)
- [ ] Hooks: `use` prefix (`useAuth.ts`)

**Imports:**
- [ ] Path aliases used (`@/components`)
- [ ] No circular dependencies

**Types:**
- [ ] API DTOs in `/types/api`
- [ ] Component props explicitly typed

**Styles:**
- [ ] SCSS Modules (`.module.scss`)
- [ ] Design tokens (`var(--color-primary)`)

---

## Routing Strategy and Structure

Comprehensive routing patterns and strategies for TheRok React application using React Router v6.

### Routing Library Selection

**Selected Library:** React Router v6

**Rationale:**
- **Industry Standard:** React Router is the most widely adopted routing solution in the React ecosystem
- **Type Safety:** Full TypeScript support with comprehensive type definitions
- **Feature Complete:** Provides all necessary features for complex enterprise applications
- **Vite Compatible:** Optimized for modern build tools including Vite
- **Data Loading:** Built-in data loading APIs that integrate well with TanStack Query

---

### Route Structure and Organization

#### Directory Structure

**Key Principles:**
- **Feature-based organization:** Group files by business domain (sites, users, reports) rather than technical role
- **Centralized configuration:** Keep all route paths in one place to prevent broken links
- **Clear separation:** Distinguish between public (login, register) and protected routes (dashboard, settings)
- **Scalability:** Structure should accommodate growth without requiring major refactoring

```
src/
├── routes/
│   ├── index.tsx                 # Root router configuration
│   ├── router.types.ts           # Route type definitions
│   ├── routes.config.ts          # Route constants and configurations
│   └── guards/                   # Route guards and protection logic
│       ├── AuthGuard.tsx
│       ├── RoleGuard.tsx
│       └── PermissionGuard.tsx
├── pages/
│   ├── public/                   # Public pages (no auth required)
│   │   ├── Login/
│   │   ├── Register/
│   │   ├── ForgotPassword/
│   │   └── NotFound/
│   ├── dashboard/                # Dashboard module
│   │   ├── Dashboard.tsx
│   │   └── components/
│   └── settings/                 # Settings module
│       ├── Profile/
│       ├── Security/
│       └── components/
└── layouts/
    ├── RootLayout.tsx            # Root layout wrapper
    ├── AuthLayout.tsx            # Layout for authenticated pages
    ├── PublicLayout.tsx          # Layout for public pages
    └── components/
```

---

### Route Constants

**Benefits:**
- **Single source of truth:** Change a path in one place, updates everywhere
- **Type safety:** TypeScript prevents typos and provides autocomplete
- **Refactoring confidence:** Rename routes without fear of breaking links
- **Documentation:** Developers can see all available routes at a glance

#### Route Configuration Pattern

```typescript
// routes.config.ts
export const ROUTES = {
  // Public routes
  PUBLIC: {
    LOGIN: '/login',
    REGISTER: '/register',
    FORGOT_PASSWORD: '/forgot-password',
    RESET_PASSWORD: '/reset-password/:token',
  },
  
  // Protected routes
  DASHBOARD: '/',
  
  // Sites
  SITES: {
    ROOT: '/sites',
    LIST: '/sites',
    DETAILS: '/sites/:siteId',
    EDIT: '/sites/:siteId/edit',
    ALARMS: '/sites/:siteId/alarms',
    CALL_LISTS: '/sites/:siteId/call-lists',
  },
  
  // Users
  USERS: {
    ROOT: '/users',
    LIST: '/users',
    DETAILS: '/users/:userId',
    ADD: '/users/add',
    EDIT: '/users/:userId/edit',
  },
  
  // Settings
  SETTINGS: {
    ROOT: '/settings',
    PROFILE: '/settings/profile',
    SECURITY: '/settings/security',
    NOTIFICATIONS: '/settings/notifications',
  },
  
  // Error pages
  NOT_FOUND: '/404',
  UNAUTHORIZED: '/401',
  FORBIDDEN: '/403',
  SERVER_ERROR: '/500',
} as const;
```

---

### Router Configuration

**This pattern achieves:**
- **Nested layouts:** Shared headers/sidebars without code duplication
- **Lazy loading:** Each route loads its component only when needed
- **Error boundaries:** Graceful error handling at the route level
- **Authentication gates:** Protect routes before they render

```tsx
// routes/index.tsx
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { ROUTES } from './routes.config';
import { AuthGuard } from './guards/AuthGuard';
import { RootLayout } from '@/layouts/RootLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { PublicLayout } from '@/layouts/PublicLayout';
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary';
import { RouteLoader } from '@/components/RouteLoader';

// Lazy loaded pages
const Dashboard = lazy(() => import('@/pages/dashboard/Dashboard'));
const Login = lazy(() => import('@/pages/public/Login/Login'));
const NotFound = lazy(() => import('@/pages/public/NotFound/NotFound'));
// ... other lazy imports

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      // Public routes
      {
        element: <PublicLayout />,
        children: [
          {
            path: ROUTES.PUBLIC.LOGIN,
            element: (
              <Suspense fallback={<RouteLoader />}>
                <Login />
              </Suspense>
            ),
          },
          // ... other public routes
        ],
      },
      
      // Protected routes
      {
        element: <AuthGuard />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              {
                path: ROUTES.DASHBOARD,
                element: (
                  <Suspense fallback={<RouteLoader />}>
                    <Dashboard />
                  </Suspense>
                ),
              },
              // ... other protected routes
            ],
          },
        ],
      },
      
      // 404 catch-all
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
]);

export const AppRouter = () => <RouterProvider router={router} />;
```

---

### Protected Routes and Authentication Flow

**Core Principles:**
- **Defense in depth:** Never rely solely on frontend protection - backend must also validate
- **Fail secure:** When in doubt, block access rather than allowing it
- **Layered security:** Authentication → Role checking → Permission checking
- **Graceful degradation:** Hide features users can't access rather than showing disabled buttons

#### AuthGuard

```tsx
// guards/AuthGuard.tsx
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth';
import { ROUTES } from '../routes.config';
import { RouteLoader } from '@/components/RouteLoader';

export const AuthGuard = () => {
  const { isAuthenticated, isLoading, user } = useAuthStore();
  const location = useLocation();

  // Show loader while checking authentication
  if (isLoading) {
    return <RouteLoader />;
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    return (
      <Navigate 
        to={ROUTES.PUBLIC.LOGIN} 
        state={{ from: location.pathname }} 
        replace 
      />
    );
  }

  // Render protected routes
  return <Outlet />;
};
```

#### Role-Based Access Control (RoleGuard)

A logged-in user might be an internal admin, manager, or regular user - each with different permissions. Role guards ensure users only access features appropriate for their role.

```tsx
// guards/RoleGuard.tsx
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth';
import { ROUTES } from '../routes.config';
import { UserRole } from '@/types/auth.types';

interface RoleGuardProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export const RoleGuard = ({ allowedRoles, children }: RoleGuardProps) => {
  const { user } = useAuthStore();

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={ROUTES.FORBIDDEN} replace />;
  }

  return <>{children}</>;
};
```

**Usage in route config:**

```tsx
{
  path: '/admin',
  element: (
    <RoleGuard allowedRoles={['ADMIN', 'SUPER_ADMIN']}>
      <AdminPanel />
    </RoleGuard>
  ),
}
```

#### Permission-Based Access Control

**Difference from roles:**
- **Roles:** "Are you an admin?" (broad categories)
- **Permissions:** "Can you delete users?" (specific actions)
- **More flexible:** Users can have multiple permissions
- **Easier to modify:** Add/remove permissions without changing roles

#### Authentication Flow Diagram

```
┌─────────────┐
│   User      │
│   Access    │
└──────┬──────┘
       │
       ▼
┌─────────────────┐      ┌──────────────┐
│  Auth Guard     │─────▶│  Loading?    │──Yes──▶ Show Loader
│  (Route Check)  │      └──────┬───────┘
└─────────────────┘             │
                                No
                                │
                                ▼
                    ┌───────────────────┐
                    │  Authenticated?   │
                    └────────┬──────────┘
                             │
                 ┌───────────┴───────────┐
                 │                       │
                Yes                     No
                 │                       │
                 ▼                       ▼
         ┌──────────────┐      ┌─────────────────┐
         │ Check Roles/ │      │  Redirect to    │
         │ Permissions  │      │  Login Page     │
         └──────┬───────┘      │  (Save Return   │
                │              │   Location)     │
                │              └─────────────────┘
         ┌──────┴──────┐
         │             │
      Allowed     Not Allowed
         │             │
         ▼             ▼
    ┌────────┐   ┌──────────┐
    │ Render │   │ Redirect │
    │  Page  │   │ to 403   │
    └────────┘   └──────────┘
```

---

### Code Splitting Strategy

#### Route-Based Code Splitting Pattern

**Best practice approach:** Split at the route level because routes represent natural boundaries in your application. Users navigating from Dashboard to Sites can wait a moment for the Sites chunk to load.

**Implementation Strategy:**
- **Page-Level Splitting:** Each page component is lazy loaded
- **Feature Module Splitting:** Related pages are bundled together
- **Shared Component Handling:** Common components remain in the main bundle

---

### Lazy Loading Patterns

#### Understanding Lazy Loading

Lazy loading is React's built-in way to implement code splitting. Instead of importing components normally (which bundles them immediately), `React.lazy()` creates a "promise" to load the component later. The component only downloads when React actually needs to render it.

**The contract:**
- `lazy()`: "I'll load this component when needed"
- `Suspense`: "While loading, show this fallback UI"
- Together they create a smooth loading experience

#### Standard Lazy Loading Pattern

```typescript
import { lazy, Suspense } from 'react';
import { RouteLoader } from '@/components/RouteLoader';

// Lazy load the component
const Dashboard = lazy(() => import('@/pages/dashboard/Dashboard'));

// Wrap in Suspense with fallback
const route = {
  path: '/dashboard',
  element: (
    <Suspense fallback={<RouteLoader />}>
      <Dashboard />
    </Suspense>
  ),
};
```

> **Important:** Always wrap lazy components in a Suspense.

#### Preloading Pattern (Hover Intent)

**The problem:** Users hover over a "Dashboard" link, wait a second, then click. During that 1-second hover, we could have started downloading the Dashboard code!

**The solution:** Preload on hover. When users hover over a link, start downloading the component in the background. By the time they click (usually 300ms-1s later), the component is already loaded. Navigation feels instant!

```typescript
import { ComponentType } from 'react';

type LazyComponent = () => Promise<{ default: ComponentType<any> }>;

// Cache to avoid downloading the same component multiple times
const preloadCache = new Map<string, LazyComponent>();

export const preloadRoute = (importFn: LazyComponent, routeName: string) => {
  // Check if we've already started loading this route
  if (!preloadCache.has(routeName)) {
    preloadCache.set(routeName, importFn);
    importFn(); // ← This starts the download immediately
  }
};
```

**Usage in navigation:**

```tsx
<Link 
  to="/dashboard"
  onMouseEnter={() => preloadRoute(
    () => import('@/pages/dashboard/Dashboard'),
    'dashboard'
  )}
>
  Dashboard
</Link>
```

**Best practices:**
- Only preload on hover for desktop (not on touch devices - no hover)
- Cache checks prevent downloading the same route twice
- Great for main navigation items users frequently access

#### Retry Pattern for Failed Loads

**The problem:** Network glitches happen. A user's wifi hiccups during chunk download, and suddenly your Dashboard page won't load. Without retry logic, they see an error and have to refresh the entire page.

**The solution:** Automatically retry failed downloads a few times before giving up.

```typescript
import { ComponentType, lazy } from 'react';

export function lazyWithRetry<T extends ComponentType<any>>(
  componentImport: () => Promise<{ default: T }>,
  retries = 3,      // Try 3 times total
  interval = 1000   // Wait 1 second between retries
): React.LazyExoticComponent<T> {
  return lazy(async () => {
    // Try up to 'retries' times
    for (let i = 0; i < retries; i++) {
      try {
        return await componentImport(); // Try to download
      } catch (error) {
        // If this was the last attempt, give up and throw the error
        if (i === retries - 1) {
          throw error;
        }
        // Otherwise, wait a bit and try again
        await new Promise(resolve => setTimeout(resolve, interval));
      }
    }
    throw new Error('Failed to load component after retries');
  });
}

// Usage:
const Dashboard = lazyWithRetry(() => import('@/pages/dashboard/Dashboard'));
```

**What happens during a network glitch:**
```
Attempt 1: Download fails ❌
           ↓ Wait 1 second
Attempt 2: Download fails ❌
           ↓ Wait 1 second
Attempt 3: Download succeeds ✅ (network recovered)
           → Component loads normally
```

---

### Error and 404 Handling

#### Why Error Handling Matters

**User experience goals:**
- Clear explanation of what went wrong
- Actionable next steps (go back, try again, contact support)
- Preserve app stability (one broken route shouldn't crash everything)
- Helpful information for developers to fix issues

#### 404 Not Found Page

```tsx
// pages/public/NotFound/NotFound.tsx
import { Link } from 'react-router-dom';
import { ROUTES } from '@/routes/routes.config';

const NotFound = () => {
  return (
    <div>
      <h1>404 - Page Not Found</h1>
      <p>The page you're looking for doesn't exist.</p>
      
      <div>
        <Link to={ROUTES.DASHBOARD}>Go to Dashboard</Link>
        <Link to={ROUTES.SITES.LIST}>View Sites</Link>
        <Link to={ROUTES.USERS.LIST}>Manage Users</Link>
      </div>
      
      <button onClick={() => window.history.back()}>
        Go Back
      </button>
    </div>
  );
};

export default NotFound;
```

#### Error Pages Organization

```
pages/
└── errors/
    ├── NotFound.tsx         # 404 error
    ├── Unauthorized.tsx     # 401 error
    ├── Forbidden.tsx        # 403 error
    ├── ServerError.tsx      # 500 error
    └── GenericError.tsx     # Catch-all error
```

#### Global Error Handler Hook

```typescript
// hooks/useErrorHandler.ts
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/routes/routes.config';

export const useErrorHandler = () => {
  const navigate = useNavigate();

  const handleError = (error: any) => {
    // Log error to monitoring service
    console.error('Application Error:', error);

    // Route based on error type
    if (error.status === 404) {
      navigate(ROUTES.NOT_FOUND);
    } else if (error.status === 401) {
      navigate(ROUTES.UNAUTHORIZED);
    } else if (error.status === 403) {
      navigate(ROUTES.FORBIDDEN);
    } else if (error.status >= 500) {
      navigate(ROUTES.SERVER_ERROR);
    }
  };

  return { handleError };
};
```

---

### Navigation Patterns

#### NavLink for Active State Styling

**Why NavLink over regular Link?** NavLink automatically tracks which route is active and applies styling. This visual feedback helps users understand where they are in your app.

**When to use:**
- Main navigation menus
- Tab navigation within pages
- Sidebar navigation
- Breadcrumb trails

```tsx
import { NavLink } from 'react-router-dom';

<NavLink 
  to="/dashboard"
  className={({ isActive }) => isActive ? 'active' : ''}
>
  Dashboard
</NavLink>
```

#### Programmatic Navigation

**Beyond clicking links:** Sometimes you need to navigate in response to logic - after form submission, on authentication, or when data loads.

**Common scenarios:**
- Redirect after successful form submission
- Navigate to login when session expires
- Go back after canceling an action
- Multi-step forms moving between steps

```typescript
import { useNavigate } from 'react-router-dom';

const MyComponent = () => {
  const navigate = useNavigate();

  const handleSubmit = () => {
    // Navigate to a new route
    navigate('/dashboard');

    // Navigate with state
    navigate('/user/123', { state: { from: 'search' } });

    // Go back
    navigate(-1);
  };
};
```

#### Deep Link Generation

**Type-safe link building:** Instead of manually constructing URLs with string concatenation (error-prone and hard to refactor), create helper functions that build URLs correctly.

**Benefits:**
- Autocomplete for parameters
- Compile-time error checking
- Single place to update URL formats
- Documentation through code

```typescript
const deepLinks = {
  siteDetails: (siteId: string, tab?: string) => {
    const base = `/sites/${siteId}`;
    return tab ? `${base}?tab=${tab}` : base;
  },
  userProfile: (userId: string) => `/users/${userId}`,
  siteAlarms: (siteId: string) => `/sites/${siteId}/alarms`,
};

// Usage
navigate(deepLinks.siteDetails('123', 'alarms'));
// Result: /sites/123?tab=alarms
```

---

### URL Parameters

#### Route Params (Dynamic Segments)

```typescript
// Define route with :param
SITE_DETAILS: '/sites/:siteId'

// Navigate with params
navigate(`/sites/${siteId}`)

// Read params in component
import { useParams } from 'react-router-dom';
const { siteId } = useParams<{ siteId: string }>();
```

#### Query Params

```typescript
import { useSearchParams } from 'react-router-dom';

const [searchParams, setSearchParams] = useSearchParams();

// Read query params
const status = searchParams.get('status');
const page = searchParams.get('page');

// Set query params
setSearchParams({ status: 'active', page: '2' });

// Preserve existing params while adding new ones
setSearchParams(prev => {
  prev.set('status', 'active');
  return prev;
});
```

---

### Loading States and Transitions

#### Keeping Users Informed

When components lazy load or data fetches, there's a delay. Without feedback, users see a blank screen and wonder if something broke. Loading states bridge this gap.

**Psychology of loading:**
- Users tolerate waits better when they see progress
- Skeleton screens feel faster than spinners
- Instant feedback (even "loading...") prevents confusion
- Smooth transitions feel more polished than abrupt changes

#### Loading Indicators

```tsx
<Suspense fallback={<LoadingSpinner />}>
  <Dashboard />
</Suspense>
```

#### Skeleton Screens

**Better than spinners:** Skeleton screens show the shape of incoming content, making the wait feel shorter. Users see the page structure immediately and understand what's loading.

**When to use:**
- List pages with predictable layouts
- Dashboard cards
- User profiles
- Data tables

#### Route Transitions (Optional)

**Polish and feedback:** Subtle animations between routes make navigation feel smooth and intentional.

**Best practices:**
- Keep transitions under 300ms
- Use simple fades or slides
- Ensure accessibility (respect `prefers-reduced-motion`)
- Don't delay critical content

---

### Routing Best Practices

#### DO's ✅

| Practice | Description |
| --- | --- |
| Use route constants | Never hardcode paths |
| Implement loading states | Always show feedback during navigation |
| Handle errors gracefully | Use error boundaries |
| Lazy load routes | Split code at route boundaries |
| Protect sensitive routes | Use authentication guards |
| Make routes shareable | Support deep linking with query params |
| Test navigation | Ensure routes work correctly |

#### DON'Ts ❌

| Anti-Pattern | Better Approach |
| --- | --- |
| Hardcode URLs | Use ROUTES constants |
| Skip loading states | Always provide user feedback |
| Bundle everything | Use lazy loading |
| Expose sensitive routes | Always protect them |
| Ignore errors | Handle 404s and failures |
| Forget mobile | Test on smaller screens |

---

### Routing Checklist

When adding new routes:

**Configuration:**
- [ ] Route constant added to `routes.config.ts`
- [ ] Route added to router configuration
- [ ] Lazy loading with Suspense fallback
- [ ] Error boundary configured

**Protection:**
- [ ] AuthGuard wraps protected routes
- [ ] RoleGuard/PermissionGuard for restricted features
- [ ] Backend also validates access

**Navigation:**
- [ ] NavLink used for navigation menus
- [ ] Deep link helpers created for dynamic routes
- [ ] Query params handled correctly

**Error Handling:**
- [ ] 404 page configured for catch-all
- [ ] Error pages for 401, 403, 500
- [ ] useErrorHandler hook integration

**UX:**
- [ ] Loading states provided
- [ ] Skeleton screens for data-heavy pages
- [ ] Mobile navigation tested
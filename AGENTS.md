# Coding Preferences

## TypeScript

- Use `type` instead of `interface` for all type definitions
- Always use `const` arrow functions instead of function declarations
- Always use braces for `if` statements, never single-line braceless ifs

```typescript
// ❌ Bad
interface User {
  name: string;
}
function greet(user: User) {}
if (!user) return;

// ✅ Good
type User = {
  name: string;
};
const greet = (user: User) => {};
if (!user) {
  return;
}
```

## Code Style

- Use objects for function parameters (improves readability and future extensibility)
- Respect the ESLint configuration

```typescript
// ❌ Bad
const calculate = (index: number, isActive: boolean) => {};

// ✅ Good
const calculate = ({
  index,
  isActive,
}: {
  index: number;
  isActive: boolean;
}) => {};
```

## UI & Styling

- Use CSS modules for styling
- **NEVER use inline `style` attribute** - always create a CSS module class
- If a component doesn't have a CSS module file, create one
- Use the `cn` util function when combining multiple classes
- Always use CSS variables from `@/app/globals.css` for colors and spacing
- The one exception to "no inline styles": values that change every animation frame (bubble positions and sizes) are set on the element from JS
- **Style mobile first**: the base styles are for phones, and desktop changes go in `@media (min-width: 768px)`. Never use `max-width` media queries. The breakpoint is always `768px`; it can't be a CSS variable because `var()` doesn't work inside `@media`

```css
/* ❌ Bad - desktop first */
.actions {
  justify-content: flex-end;
}

@media (max-width: 767px) {
  .actions {
    justify-content: stretch;
  }
}

/* ✅ Good - mobile first */
.actions {
  justify-content: stretch;
}

@media (min-width: 768px) {
  .actions {
    justify-content: flex-end;
  }
}
```

```tsx
// ❌ Bad - inline styles
<div style={{ color: 'red', padding: '8px' }} />
<p style={{ color: 'var(--color-error-text)' }}>{error}</p>

// ✅ Good - CSS module class
<div className={classes.container} />
<p className={classes.error}>{error}</p>
```

```tsx
// ❌ Bad - string concatenation
<div className={`${classes.input} ${className}`} />

// ✅ Good - cn function
<div className={cn(classes.input, className)} />
```

- **NEVER set `font-size`, `letter-spacing`, or other typography properties directly in CSS modules**. Use reusable text utility classes from `globals.css` (e.g. `.text-label`, `.text-emphasis`) and apply them alongside module classes via `cn()`

```tsx
// ❌ Bad - typography in a CSS module
// .sectionHeader { font-size: 0.8rem; letter-spacing: 0.05em; text-transform: uppercase; }
<p className={classes.sectionHeader} />

// ✅ Good - global text utility composed with module class
<p className={cn('text-label', classes.sectionHeader)} />
```

- **No screen reader support**: the app doesn't support screen readers, so don't add markup that only they use: `aria-*` attributes, `role`, or visually hidden text

## Copy

- **CRITICAL: NEVER hardcode ANY text in components**
- This includes: button labels, error messages, loading states, placeholders, aria-labels, etc.
- ALL user-facing text MUST come from `messages/en.json`
- Use `useTranslations()` hook in client components
- Use `getTranslations()` in server components
- Add new translation keys to `messages/en.json` before writing the component code
- **NEVER use em dashes (—)**, in messages, code comments or docs. Use a period, comma, colon or parentheses instead

```json
// ❌ Bad
"noMatches": "No matches yet — add one to get started"

// ✅ Good
"noMatches": "No matches yet. Add one to get started."
```

```tsx
// ❌ Bad - ANY hardcoded text is forbidden
<Button>Click me</Button>
<span>Loading...</span>
<div>Error: {error}</div>
{pending ? 'Saving...' : 'Save'}

// ✅ Good - ALL text from translations
const t = useTranslations('myComponent');
<Button>{t('clickMe')}</Button>
<span>{t('loading')}</span>
<div>{t('error')}: {error}</div>
{pending ? t('saving') : t('save')}
```

## Server Actions

- All server action return types must use `ActionResult` or `ActionResultWithData<T>` from `src/lib/types.ts`. Never define new local result types in action files
- Errors are `ErrorKey`s (keys under `errors` in `messages/en.json`), so the client can show them translated. Zod messages are those keys too
- `ActionResult` is for actions that return success/failure only
- `ActionResultWithData<T>` is for actions that return data on success (e.g. `ActionResultWithData<{ id: string; name: string }>`)
- Both use a discriminated union with `error?: never` on the success branch, so `state?.error` works ergonomically in forms without additional narrowing

```typescript
// ❌ Bad - local result type
export type MyActionResult = { success: boolean; error?: string };

// ✅ Good - shared types from types.ts
import { type ActionResult, type ActionResultWithData } from '@/lib/types';
const myAction = async (): Promise<ActionResult> => { ... };
const myActionWithData = async (): Promise<ActionResultWithData<{ id: string }>> => { ... };
```

## Code Quality

- After generating or modifying code, always run both `pnpm lint` and `pnpm typecheck` to catch errors
- `pnpm lint` catches style and ESLint rule violations
- `pnpm typecheck` runs `tsc --noEmit` to catch cross-file type errors that ESLint misses

## Data Access

- **NEVER query Prisma directly in page components**. Always use the Data Access Layer (`src/lib/dal.ts`)
- DAL functions await `connection()` so pages render per request instead of being prerendered at build time, when there's no database

## File Organization

- Keep shared types and zod schemas in `src/lib/types.ts`
- Keep server actions in `src/app/actions/`
- Use the `'use client'` directive for client components

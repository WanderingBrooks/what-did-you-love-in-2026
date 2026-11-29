# Product

A site for friends and family: people share what they loved in 2026 (new in
2026 or discovered in 2026), then see what everyone else picked. Most people
answering are in the US, Sweden and Finland, but nothing is tied to those.

## Decisions

These were settled while designing it. Keep the app this simple: don't
bring any of the dropped features back without asking.

- **No accounts.** No sign-in, no email, no admin page. Open/close answers
  and remove spam directly in the database (see README).
- **Editing:** only from the browser you shared from. Sharing returns a
  random edit key that the browser keeps in localStorage; the database
  stores only its SHA-256 hash. With the key, `/share` opens your answers
  for editing and your bubble's panel shows an edit button. Lose the key
  (another device, cleared site data) and the answer can't be edited.
  Edits stop when answers close.
- **Screens:** a welcome note, the share form and the Everyone page. A
  Spotify Wrapped-style recap and a world map were tried and dropped.
- **Form:** a name (required), an emoji for your bubble, then seven
  optional categories in a fixed order (`src/lib/categories.ts`), each a
  title plus an optional "why". At least one pick is required.
- **Emoji:** any emoji, but each can only be used once (first come, first
  served, enforced by a unique column). The picker is our own, built on
  `emojibase-data`, because it has to hide emoji that are already taken.
  There is no preset set of emoji to choose from.
- **Country** comes from Cloudflare's `CF-IPCountry` header. The flags row
  on the Everyone page is built from whatever countries actually answered.
- **Everyone page:** two views, Bubbles and List. Anyone with the link can
  browse, whether or not they've answered. Bubbles size themselves to fit
  how many people answered. The List shows every pick on its own row, with
  no grouping or "x3" counts, since exact repeats are rare.
- **Year:** lives only in `YEAR` in `src/lib/config.ts`, so next year is a
  one-line change.

## Look and feel

- Light mode only, on a soft off-white background
- One recurring accent color (yellow) for primary buttons, filled form
  cards and the active tab. Avoid adding a second loud color.
- Calm screens, with the fun coming from the content: people's emoji
  bubbles and the 🦫 mascot, a yellow bubble that drifts around the welcome
  page behind the text without spinning
- Flat and clean: round bubbles, no shadows on bubbles, straight cards.
  Hand-drawn, skewed or wobbly styling was tried on buttons, cards and
  bubbles and rejected everywhere.
- The welcome page is a plain note: a normal-size question, two short
  lines, one button and a link. No hero, no big headline, no app name on
  the page.

## Hosting

Runs on the homelab box like cawgates, with the stacks in the
[homelab](https://github.com/WanderingBrooks/homelab) repo.

- **Production** (`stacks/what-did-you-love-in-2026`) is live at
  `https://2026.ajasonb.xyz`: its own Postgres and cloudflared tunnel. A
  systemd timer redeploys within 5 minutes of `trunk` moving, so pushing to
  `trunk` ships. A nightly backup goes to Google Drive and there's a Gatus
  check.
- **Dev** (`stacks/what-did-you-love-in-2026-dev`, port 3002) runs
  `next dev` with this checkout bind-mounted by its path
  (`~/what-did-you-love-in-2026`), so moving or renaming the folder means
  updating that path in the homelab compose file.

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

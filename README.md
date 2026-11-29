# What did you love in 2026?

A little site for friends and family: share the movie, album, song, podcast
episode, book, TV show and wildcard you loved this year (new in 2026 or new
to you), then see what everyone else picked, as floating emoji bubbles or a
list.

No accounts. You give a name and pick an emoji (first come, first served).
The browser you shared from keeps a secret in localStorage that lets it edit
your answers later; other devices can't. Country comes from Cloudflare's
`CF-IPCountry` header.

Next.js, Prisma and Postgres. It runs on the homelab box; the stack lives in
the [homelab](https://github.com/WanderingBrooks/homelab) repo.

## Developing

The dev stack runs `next dev` against its own Postgres, with this checkout
bind-mounted so edits apply live. From the homelab checkout:

```
docker compose -f stacks/what-did-you-love-in-2026-dev/compose.yml --profile dev up -d
```

It's on http://127.0.0.1:3002 (and the tailnet, via `tailscale/serve.sh`).

```
# apply migrations, or create one after editing prisma/schema.prisma
docker compose -f stacks/what-did-you-love-in-2026-dev/compose.yml exec app-dev pnpm exec prisma migrate dev

# replace all responses with 19 sample people
docker compose -f stacks/what-did-you-love-in-2026-dev/compose.yml exec app-dev pnpm exec prisma db seed
```

Before committing, run `pnpm lint` and `pnpm typecheck` (on the host, after
`pnpm install`; set `SKIP_ENV_VALIDATION=1` if you have no `.env`).

## Running it

There's no admin page. Everything is done in the database.

```sql
-- Close answers now (people can still browse)
INSERT INTO "Setting" (id, "closesAt") VALUES (1, now())
  ON CONFLICT (id) DO UPDATE SET "closesAt" = now();

-- Close them automatically at a set time
UPDATE "Setting" SET "closesAt" = '2027-01-07 23:59:00+01' WHERE id = 1;

-- Reopen
UPDATE "Setting" SET "closesAt" = NULL WHERE id = 1;

-- Remove spam, or someone's earlier answer when they redo it
DELETE FROM "Response" WHERE name = '...';
```

## Next year

Change `YEAR` in `src/lib/config.ts`.

# Draftshare

Lightweight collaborative document editor.

## Run

Needs Node 24+. `npm install`, `npm start`, open http://localhost:3000. Test: `npm test`.

## Review sharing

No passwords. Seeded users: User 1, User 2, User 3. Create as User 1, share with User 2, switch to User 2.

## Deploy

Use the Dockerfile on any container host. Set `DB_PATH` to a file on a persistent volume (e.g. `/data/data.db`), or data is lost on redeploy/restart.

## Scope

Import: .txt and .md only, up to 200 KB; only supported formatting is kept (no links, images, tables).
The editor and Markdown parser load from jsDelivr.

## Incomplete

Mocked auth (not secure), no unshare, delete, roles or live co-editing.
With 2-4 more hours: real login, unshare and view-only role, autosave, .docx import, browser tests.

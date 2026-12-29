# Architecture
Express API, SQLite (node:sqlite), one static page using Quill.

- Priority: a complete create, edit, save, share, reopen loop.
- Content is stored as Quill Delta JSON, which preserves formatting without storing raw HTML.
- Access is checked on the server for every document request. Editors can edit; only owners share.
- A version number rejects stale saves (409) instead of silently overwriting.
- Cut: real auth and real-time sync, to protect the core flow within the timebox.

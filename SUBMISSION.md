# Submission: Draftshare

Candidate: Mugdha Bhoot (bhootmugdha@gmail.com)

## Links

- Live product: [add URL]
- Walkthrough video: [add URL] (also in `video-url.txt`)

## Included

| Item                       | File                                                                                    |
| -------------------------- | --------------------------------------------------------------------------------------- |
| Server, API and database   | `server.js`                                                                             |
| Browser interface          | `public/index.html`                                                                     |
| Automated test             | `test/sharing.test.js`                                                                  |
| Setup and run instructions | `README.md`                                                                             |
| Architecture note          | `ARCHITECTURE.md`                                                                       |
| AI workflow note           | `AI_WORKFLOW.md`                                                                        |
| Deployment                 | `Dockerfile`, `.dockerignore`                                                           |
| Dependencies               | `package.json`, `package-lock.json`                                                     |
| Video link                 | `https://drive.google.com/file/d/1pzs6fnJH-giPoE-H1lx-MRbobXLaq9gh/view?usp=drive_link` |

## Test accounts

No passwords. Pick `User 1`, `User 2` or `User 3` from "Signed in as".

To review sharing: create a document as User 1, share it with User 2, then switch to User 2. It appears under "Shared with me". User 3 cannot see it.

## Run locally

With Node 24 or later: `npm install`, then `npm start`, and open http://localhost:3000. Run the test with `npm test`.

## Implemented

- Create, rename, edit, save and reopen documents
- Bold, italic, underline, headings, numbered and bulleted lists
- Import `.txt` and `.md` files (up to 200 KB) as new documents
- Owner-only sharing, with separate owned and shared lists
- SQLite persistence, with formatting stored as Quill Delta JSON
- Input validation, error messages and rejection of stale saves

## Incomplete or left out

- Sign-in is mocked and not secure
- No unsharing, deleting, view-only role or live co-editing
- No `.docx` import; imports drop links, images and tables
- Saving is manual (Save button or Ctrl/Cmd+S)

## Next 2-4 hours

1. Real sign-in
2. Unshare and view-only access
3. Autosave
4. `.docx` import
5. Browser tests

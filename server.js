import express from 'express';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

export function createApp(dbPath = process.env.DB_PATH || 'data.db') {
  const db = new DatabaseSync(dbPath);
  db.exec(`CREATE TABLE IF NOT EXISTS docs(id INTEGER PRIMARY KEY, owner TEXT NOT NULL,
    title TEXT NOT NULL, content TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1);
    CREATE TABLE IF NOT EXISTS shares(doc_id INTEGER, user TEXT, PRIMARY KEY(doc_id,user));`);
  const USERS = ['User 1', 'User 2', 'User 3'];
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use(express.static(fileURLToPath(new URL('./public', import.meta.url))));

  const fail = (res, code, error) => res.status(code).json({ error });
  const goodTitle = t => typeof t === 'string' && t.trim() && t.length <= 120;
  const goodContent = c => Array.isArray(c?.ops) && c.ops.every(o => typeof o?.insert === 'string');

  app.get('/api/users', (req, res) => res.json(USERS));
  // Mocked auth: the client names a seeded user. Not secure, by design.
  app.use('/api', (req, res, next) => {
    req.user = req.get('x-user');
    USERS.includes(req.user) ? next() : fail(res, 401, 'Choose a user.');
  });
  const load = (req, res, next) => {
    const d = db.prepare(`SELECT * FROM docs WHERE id=? AND (owner=? OR EXISTS
      (SELECT 1 FROM shares WHERE doc_id=docs.id AND user=?))`).get(req.params.id, req.user, req.user);
    if (!d) return fail(res, 404, 'Document not found or not shared with you.');
    req.doc = d; next();
  };
  const view = d => ({
    ...d, content: JSON.parse(d.content),
    sharedWith: db.prepare('SELECT user FROM shares WHERE doc_id=?').all(d.id).map(r => r.user)
  });

  app.get('/api/docs', (req, res) => res.json(db.prepare(`SELECT id,title,owner FROM docs WHERE owner=?
    OR id IN (SELECT doc_id FROM shares WHERE user=?) ORDER BY id DESC`).all(req.user, req.user)));
  app.post('/api/docs', (req, res) => {
    const { title = 'Untitled', content = { ops: [{ insert: '\n' }] } } = req.body;
    if (!goodTitle(title) || !goodContent(content)) return fail(res, 400, 'Title (1-120 characters) or content is invalid.');
    const r = db.prepare('INSERT INTO docs(owner,title,content) VALUES(?,?,?)')
      .run(req.user, title.trim(), JSON.stringify(content));
    res.status(201).json({ id: Number(r.lastInsertRowid) });
  });
  app.get('/api/docs/:id', load, (req, res) => res.json(view(req.doc)));
  app.put('/api/docs/:id', load, (req, res) => {
    const { title, content, version } = req.body;
    if (!goodTitle(title) || !goodContent(content)) return fail(res, 400, 'Title (1-120 characters) or content is invalid.');
    if (version !== req.doc.version) return fail(res, 409, 'Someone else saved first. Copy your changes, then reopen.');
    db.prepare('UPDATE docs SET title=?, content=?, version=version+1 WHERE id=?')
      .run(title.trim(), JSON.stringify(content), req.doc.id);
    res.json({ version: version + 1 });
  });
  app.post('/api/docs/:id/share', load, (req, res) => {
    const { user } = req.body;
    if (req.doc.owner !== req.user) return fail(res, 403, 'Only the owner can share.');
    if (!USERS.includes(user) || user === req.user) return fail(res, 400, 'Pick another user.');
    db.prepare('INSERT OR IGNORE INTO shares VALUES(?,?)').run(req.doc.id, user);
    res.json(view(req.doc));
  });
  app.use((err, req, res, next) => fail(res, err.status || 500, err.status === 413 ? 'Document is too large.' : 'Request failed.'));
  return app;
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  createApp().listen(process.env.PORT || 3000, () => console.log('Listening'));

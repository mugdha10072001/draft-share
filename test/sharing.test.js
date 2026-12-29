import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server.js';

test('sharing controls access, formatting persists, stale saves are rejected', async t => {
  const server = createApp(':memory:').listen(0);
  t.after(() => server.close());
  const call = (user, path, method = 'GET', body) => fetch(`http://localhost:${server.address().port}/api${path}`,
    { method, headers: { 'x-user': user, 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
  const content = { ops: [{ insert: 'Hi', attributes: { bold: true } }, { insert: '\n' }] };
  const { id } = await (await call('User 1', '/docs', 'POST', { title: 'Plan', content })).json();
  assert.equal((await call('User 2', `/docs/${id}`)).status, 404);
  assert.equal((await call('User 1', `/docs/${id}/share`, 'POST', { user: 'User 2' })).status, 200);
  assert.deepEqual((await (await call('User 2', `/docs/${id}`)).json()).content, content);
  assert.equal((await call('User 2', `/docs/${id}/share`, 'POST', { user: 'User 3' })).status, 403);
  const save = { title: 'Plan 2', content, version: 1 };
  assert.equal((await call('User 2', `/docs/${id}`, 'PUT', save)).status, 200);
  assert.equal((await call('User 1', `/docs/${id}`, 'PUT', save)).status, 409);
});

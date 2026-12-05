const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');

// La matrice CI impose dist pour tester l'artefact, sans retour au code source.
const applicationDirectory = process.env.APP_DIR || 'src';
const { createServer } = require(path.resolve(__dirname, '..', applicationDirectory, 'app.js'));

async function startServer(t) {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  return `http://127.0.0.1:${server.address().port}`;
}

test('GET /health confirme que le serveur fonctionne', async (t) => {
  const baseUrl = await startServer(t);
  const response = await fetch(`${baseUrl}/health`);

  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /application\/json/);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('GET /api/add additionne deux nombres', async (t) => {
  const baseUrl = await startServer(t);
  const response = await fetch(`${baseUrl}/api/add?a=2&b=3`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { result: 5 });
});

test('GET /api/add accepte les nombres negatifs et decimaux', async (t) => {
  const baseUrl = await startServer(t);
  const response = await fetch(`${baseUrl}/api/add?a=-1.25&b=2.5`);

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { result: 1.25 });
});

test('GET /api/add refuse les entrees invalides et les depassements', async (t) => {
  const baseUrl = await startServer(t);
  for (const query of ['a=2', 'a=&b=3', 'a=abc&b=3', 'a=Infinity&b=3', 'a=1e308&b=1e308']) {
    const response = await fetch(`${baseUrl}/api/add?${query}`);
    assert.equal(response.status, 400, query);
    assert.deepEqual(await response.json(), {
      error: 'Provide two finite numbers: a and b',
    });
  }
});

test('Une route inconnue renvoie 404', async (t) => {
  const baseUrl = await startServer(t);
  const response = await fetch(`${baseUrl}/unknown`);

  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { error: 'Route not found' });
});

test('Une methode non autorisee renvoie 405', async (t) => {
  const baseUrl = await startServer(t);
  const response = await fetch(`${baseUrl}/api/add?a=2&b=3`, { method: 'POST' });

  assert.equal(response.status, 405);
  assert.equal(response.headers.get('allow'), 'GET');
  assert.deepEqual(await response.json(), { error: 'Method not allowed' });
});

const http = require('node:http');

function createServer() {
  return http.createServer((request, response) => {
    function sendJson(statusCode, body) {
      response.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8',
      });
      response.end(JSON.stringify(body));
    }

    if (request.method !== 'GET') {
      response.setHeader('Allow', 'GET');
      return sendJson(405, { error: 'Method not allowed' });
    }

    const url = new URL(request.url, 'http://localhost');

    if (url.pathname === '/health') {
      return sendJson(200, { status: 'ok' });
    }

    if (url.pathname === '/api/add') {
      const values = ['a', 'b'].map((key) => url.searchParams.get(key));
      if (values.some((value) => value === null || value.trim() === '')) {
        return sendJson(400, { error: 'Provide two finite numbers: a and b' });
      }

      const [a, b] = values.map(Number);
      if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(a + b)) {
        return sendJson(400, { error: 'Provide two finite numbers: a and b' });
      }

      return sendJson(200, { result: a + b });
    }

    return sendJson(404, { error: 'Route not found' });
  });
}

module.exports = { createServer };

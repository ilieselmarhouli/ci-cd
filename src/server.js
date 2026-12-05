const { createServer } = require('./app');

const port = Number(process.env.PORT ?? 3000);
const server = createServer();

server.listen(port, '127.0.0.1', () => {
  console.log(`API disponible sur http://127.0.0.1:${server.address().port}`);
});

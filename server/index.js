// Load a local .env file if present. Does NOT override already-set env vars; never writes to it.
try { process.loadEnvFile(); } catch { /* no .env file — fine */ }

const { createApp } = await import('./app.js');
const { config } = await import('./config.js');

const app = createApp();
const server = app.listen(config.port, config.host, () => {
  console.log(`Pinora listening on http://${config.host}:${config.port}`);
  console.log(`AI provider: ${config.aiProvider}`);
});
server.on('error', (e) => { console.error('server error', e.message); process.exit(1); });

function shutdown() { server.close(() => process.exit(0)); setTimeout(() => process.exit(0), 2000).unref(); }
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

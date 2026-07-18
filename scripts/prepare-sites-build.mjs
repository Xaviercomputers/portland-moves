import { cp, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const dist = new URL('../dist/', import.meta.url);
const client = new URL('../dist/client/', import.meta.url);
await mkdir(client, { recursive: true });
for (const entry of ['index.html', 'metadata.json', 'favicon.ico', 'assets', '_expo']) {
  const source = new URL(entry, dist);
  await cp(source, new URL(entry, client), { recursive: true });
  await rm(source, { recursive: true, force: true });
}
for (const route of ['privacy', 'privacy-policy', 'support']) {
  const routeDirectory = new URL(`${route}/`, client);
  await mkdir(routeDirectory, { recursive: true });
  await cp(new URL('index.html', client), new URL('index.html', routeDirectory));
}
await mkdir(new URL('../dist/server/', import.meta.url), { recursive: true });
await mkdir(new URL('../dist/.openai/', import.meta.url), { recursive: true });
await cp(new URL('../.openai/hosting.json', import.meta.url), new URL('../dist/.openai/hosting.json', import.meta.url));
const projectDirectory = fileURLToPath(new URL('../', import.meta.url));
await build({
  absWorkingDir: projectDirectory,
  entryPoints: ['./worker/sites-static.js'],
  outfile: fileURLToPath(new URL('../dist/server/index.js', import.meta.url)),
  nodePaths: [fileURLToPath(new URL('../node_modules/', import.meta.url))],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  minify: true,
});

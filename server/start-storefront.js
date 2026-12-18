// Point the unchanged upstream server entry point at option B's built UI.
import { fileURLToPath } from 'node:url';
process.env.CLIENT_DIST ||= fileURLToPath(new URL('../dist/', import.meta.url));
await import('./src/index.js');

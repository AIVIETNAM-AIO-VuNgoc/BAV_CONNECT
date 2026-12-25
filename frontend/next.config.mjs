import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

export default {
  agentRules: false,
  turbopack: { root },
  outputFileTracingRoot: root,
  images: { unoptimized: true },
};

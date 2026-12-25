import { fileURLToPath } from 'node:url';
import js from '@eslint/js';
import next from '@next/eslint-plugin-next';
import prettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import hooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores([
    '**/dist/**',
    '**/.next/**',
    '**/out/**',
    '**/coverage/**',
    '**/playwright-report/**',
    '**/test-results/**',
    '**/next-env.d.ts',
    '_frontend_import/**',
    'tmp/**',
  ]),
  {
    files: [
      'backend/**/*.{js,cjs,mjs}',
      'backend/.sequelizerc',
      'scripts/**/*.mjs',
      'frontend/**/*.mjs',
    ],
    extends: [js.configs.recommended],
    languageOptions: { globals: globals.node },
    rules: { 'no-unused-vars': ['error', { argsIgnorePattern: '^_' }] },
  },
  {
    files: ['frontend/**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      next.configs['core-web-vitals'],
      hooks.configs.flat.recommended,
    ],
    settings: { next: { rootDir: fileURLToPath(new URL('./frontend/', import.meta.url)) } },
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  {
    files: ['frontend/src/hooks/use-demo-app.tsx', 'frontend/src/components/three-scene.tsx'],
    rules: {
      // Keep the prototype's hydration of browser-only state and WebGL capability check.
      'react-hooks/set-state-in-effect': 'off',
    },
  },
  prettier,
);

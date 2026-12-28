import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['dist/', 'prototype/', '.wrangler/', 'apps/web/src/art/*.js', 'test-results/', 'playwright-report/'] },
  ...tseslint.configs.recommended,
  { rules: { eqeqeq: ['error', 'always', { null: 'ignore' }], 'no-console': 'off' } },
);

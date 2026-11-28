import { defineConfig } from 'vitest/config';

/**
 * Vitest configuration for Angular 21+.
 *
 * This file is loaded by the Angular CLI unit-test builder (ng test) when
 * `runnerConfig: true` is set in angular.json. The Angular builder injects its
 * own Vite plugin for compiling Angular templates, so NO Angular-specific Vite
 * plugin is needed here.
 *
 * Do NOT add `@analogjs/vite-plugin-angular` — it is incompatible with Angular
 * 21.1 and would conflict with the builder's own plugin.
 *
 * Do NOT set `test.include` — the builder manages test discovery and will warn
 * and remove any `include` patterns supplied here.
 */
export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['src/test-setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov', 'text-summary'],
      exclude: [
        'node_modules/**',
        'src/test-setup.ts',
        '**/*.spec.ts',
        '**/index.ts',
        '**/public-api.ts',
        '**/*.module.ts',
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 75,
        statements: 80,
      },
    },
  },
});


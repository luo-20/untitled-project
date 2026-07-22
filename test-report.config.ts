import { defineConfig } from 'vitest';

export default defineConfig({
  test: {
    // Test reporter configuration
    reporters: ['default', 'html'],
    // Generate HTML report
    outputFile: 'test-report.html',
    // Include coverage report
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**'],
      exclude: ['src/**/__tests__/*', 'src/**/types/*', 'src/**/assets/*'],
    },
    // Other test configuration options
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
  },
});
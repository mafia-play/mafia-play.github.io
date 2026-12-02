import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const temporaryDirectory = fileURLToPath(new URL('./.local-work/tmp/', import.meta.url));
mkdirSync(temporaryDirectory, { recursive: true });
for (const variable of ['TMPDIR', 'TEMP', 'TMP']) process.env[variable] = temporaryDirectory;

export default defineConfig({
  test: { environment: 'node', include: ['tests/**/*.test.{ts,mjs}'], testTimeout: 15000 },
});

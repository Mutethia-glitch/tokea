import { defineConfig } from "vitest/config";
import { assertIsolatedTestDatabase } from "./src/test-db-safety.js";
// Every DB integration test must be gated before importing any suite.
assertIsolatedTestDatabase();

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
    fileParallelism: false,
  },
});

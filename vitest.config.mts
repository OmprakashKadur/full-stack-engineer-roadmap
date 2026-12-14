import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Tests for the machine-coding solutions in content/solutions and the animations in src/lib/animations. Component tests opt into jsdom with
// a `// @vitest-environment jsdom` comment at the top of the file.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: {
    include: ["content/solutions/**/*.test.{ts,tsx}", "src/**/*.test.ts"],
    environment: "node",
    // Node 25 ships its own localStorage, which hides the one jsdom provides.
    execArgv: ["--no-experimental-webstorage"],
  },
});

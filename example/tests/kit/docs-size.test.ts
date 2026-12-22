import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vite-plus/test";

// Agents pay for every doc they read. These limits keep the always-loaded docs small.
// When a test fails, move detail into a doc the routing table points to. Don't raise the limit.
const LIMITS: Array<{ file: string; maxBytes: number }> = [
  { file: "AGENTS.md", maxBytes: 5 * 1024 },
  { file: "src/server/AGENTS.md", maxBytes: 4 * 1024 },
  { file: "src/app/AGENTS.md", maxBytes: 2 * 1024 },
  { file: "docs/current-state.md", maxBytes: 12 * 1024 },
];

describe("doc size limits", () => {
  for (const { file, maxBytes } of LIMITS) {
    it(`${file} stays under ${maxBytes} bytes`, () => {
      if (!existsSync(file)) {
        return;
      }
      const size = Buffer.byteLength(readFileSync(file, "utf8"));
      expect(size, `${file} is ${size} bytes`).toBeLessThanOrEqual(maxBytes);
    });
  }
});

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vite-plus/test";

// Backup for the Oxlint import rule, plus the layer rules Oxlint can't express.
// routes -> service -> repository -> db, one way only.

function listFiles(dir: string): Array<string> {
  if (!existsSync(dir)) {
    return [];
  }
  const files: Array<string> = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      files.push(...listFiles(path));
    } else if (/\.(ts|vue)$/.test(name)) {
      files.push(path);
    }
  }
  return files;
}

function importsOf(file: string): Array<string> {
  const source = readFileSync(file, "utf8");
  const found: Array<string> = [];
  for (const match of source.matchAll(/(?:import|export)[^"']*?from\s*["']([^"']+)["']/g)) {
    if (match[1]) {
      found.push(match[1]);
    }
  }
  return found;
}

const entryFiles = [...listFiles("routes"), ...listFiles("pages"), ...listFiles("middleware")];
const serverFiles = listFiles("src/server");
const appFiles = listFiles("src/app");

describe("layer rules", () => {
  it("only repositories and src/server/db import void/db", () => {
    const offenders = [...entryFiles, ...serverFiles, ...appFiles].filter(
      (file) =>
        !file.endsWith(".repository.ts") &&
        !file.startsWith(join("src", "server", "db")) &&
        importsOf(file).includes("void/db"),
    );
    expect(offenders).toEqual([]);
  });

  it("routes, pages and middleware never import a repository", () => {
    const offenders = entryFiles.filter((file) =>
      importsOf(file).some((path) => path.includes(".repository")),
    );
    expect(offenders).toEqual([]);
  });

  it("code outside a feature imports it only through its index.ts", () => {
    const offenders: Array<string> = [];
    for (const file of [...entryFiles, ...serverFiles, ...appFiles]) {
      for (const path of importsOf(file)) {
        const match = /features\/([^/]+)\/(.+)$/.exec(path);
        if (!match || match[2] === "index") {
          continue;
        }
        const ownFeature = file.includes(join("features", match[1] ?? ""));
        if (!ownFeature) {
          offenders.push(`${file} -> ${path}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it("frontend code never imports server code", () => {
    const offenders = appFiles.filter((file) =>
      importsOf(file).some(
        (path) => path.includes("server/") || path.startsWith("#server") || path === "void/db",
      ),
    );
    expect(offenders).toEqual([]);
  });
});

#!/usr/bin/env node
// Adds the starter kit to a Void app. Run it in the app folder after `void init`.
//
//   node <kit>/scripts/apply.mjs <fullstack|backend|frontend> [--no-void] [--dry-run] [--skip-void-init] [--strict]
//   node <kit>/scripts/apply.mjs --check
//
// It never overwrites a file that exists. Run it again safely: it only adds what is missing.
// --check compares the kit-owned files in this app with the kit and exits 1 when they differ.
// --strict exits 1 when the script had to leave one of its own steps to you. CI uses it.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { findPackageJSON } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { extraPackages, files } from "./manifest.mjs";

const KIT_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const TEMPLATE = join(KIT_ROOT, "template");
const KIT_VERSION = readFileSync(join(KIT_ROOT, "VERSION"), "utf8").trim();
const TYPES = ["fullstack", "backend", "frontend"];
const KIT_MARKER = "<!-- starter-kit v";
const IMPORT_ALIASES = {
  "#server/features/*": "./src/server/features/*/index.ts",
  "#server/*": "./src/server/*.ts",
  "#shared/*": "./src/shared/*.ts",
  "#app/*": "./src/app/*.ts",
};

function parseArgs(argv) {
  const flags = new Set(argv.filter((arg) => arg.startsWith("--")));
  const positional = argv.filter((arg) => !arg.startsWith("--"));
  return {
    type: positional[0],
    check: flags.has("--check"),
    noVoid: flags.has("--no-void"),
    dryRun: flags.has("--dry-run"),
    skipVoidInit: flags.has("--skip-void-init"),
    strict: flags.has("--strict"),
    target: process.cwd(),
  };
}

const log = {
  added: (path) => console.log(`  added    ${path}`),
  kept: (path) => console.log(`  kept     ${path} (exists, not changed)`),
  patched: (path, what) => console.log(`  patched  ${path}: ${what}`),
  todo: (text) => todos.push(text),
};
const todos = [];
const written = [];

// Keeps the lines between <!-- only:a,b --> and <!-- /only --> when the app type is listed.
function filterOnlyBlocks(input) {
  const { text, type } = input;
  const out = [];
  let keep = true;
  for (const line of text.split("\n")) {
    const start = /^\s*<!-- only:([a-z,]+) -->\s*$/.exec(line);
    if (start) {
      keep = start[1].split(",").includes(type);
      continue;
    }
    if (/^\s*<!-- \/only -->\s*$/.test(line)) {
      keep = true;
      continue;
    }
    if (keep) {
      out.push(line);
    }
  }
  return out.join("\n");
}

function render(input) {
  const { text, values, type } = input;
  let result = filterOnlyBlocks({ text, type });
  for (const [key, value] of Object.entries(values)) {
    result = result.replaceAll(`{{${key}}}`, value);
  }
  return result;
}

// Git on Windows may check files out with CRLF. The script compares and writes LF only.
function readText(path) {
  return readFileSync(path, "utf8").replaceAll("\r\n", "\n");
}

function readJson(path) {
  return JSON.parse(readText(path));
}

// Runs a command of a package installed in the app. It starts the package's own JS file with
// this Node, because on Windows npx is npx.cmd and Node can't start a .cmd file without a shell.
function runPackageBin(input) {
  const { target, packageName, bin, args } = input;
  const manifestPath = findPackageJSON(packageName, pathToFileURL(join(target, "package.json")));
  const script = join(dirname(manifestPath), readJson(manifestPath).bin[bin]);
  execFileSync(process.execPath, [script, ...args], { cwd: target, stdio: "pipe" });
}

function reasonOf(error) {
  const output = `${error.stderr ?? ""}`.trim() || `${error.stdout ?? ""}`.trim() || error.message;
  return output.split("\n").slice(-5).join("\n     ");
}

function writeFile(input) {
  const { path, content, dryRun } = input;
  if (dryRun) {
    return;
  }
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
  written.push(path);
}

function exactVoidVersion(input) {
  const { target, pkg } = input;
  const installed = join(target, "node_modules", "void", "package.json");
  if (existsSync(installed)) {
    return readJson(installed).version;
  }
  const range = pkg.devDependencies?.void ?? pkg.dependencies?.void ?? "";
  return range.replace(/^[\^~]/, "");
}

function detectType(input) {
  const { target } = input;
  const agents = join(target, "AGENTS.md");
  if (!existsSync(agents)) {
    return undefined;
  }
  const match = /<!-- starter-kit v[\d.]+ \((fullstack|backend|frontend)\)/.exec(
    readText(agents),
  );
  return match?.[1];
}

function filesFor(input) {
  const { type, isVoid } = input;
  return files.filter((file) => file.types.includes(type) && (isVoid || !file.voidOnly));
}

function runCheck(input) {
  const { target } = input;
  const type = detectType({ target });
  if (!type) {
    console.error("No starter-kit block found in AGENTS.md. Run apply first.");
    process.exit(1);
  }
  const isVoid = existsSync(join(target, "void.config.ts"));
  const different = [];
  for (const file of filesFor({ type, isVoid }).filter((f) => f.owner === "kit")) {
    const kitText = readText(join(TEMPLATE, file.path));
    const path = join(target, file.path);
    if (!existsSync(path) || readText(path) !== kitText) {
      different.push(file.path);
    }
  }
  if (different.length > 0) {
    console.error(`These kit files differ from kit v${KIT_VERSION}:`);
    for (const path of different) {
      console.error(`  ${path}`);
    }
    process.exit(1);
  }
  console.log(`All kit-owned files match kit v${KIT_VERSION} (${type}).`);
}

function copyFiles(input) {
  const { target, type, isVoid, values, dryRun } = input;
  for (const file of filesFor({ type, isVoid })) {
    const destination = join(target, file.path);
    if (existsSync(destination)) {
      log.kept(file.path);
      continue;
    }
    const source = readText(join(TEMPLATE, file.path));
    const content = file.path.endsWith(".md") ? render({ text: source, values, type }) : source;
    writeFile({ path: destination, content, dryRun });
    log.added(file.path);
  }
}

function mergeAgents(input) {
  const { target, type, values, dryRun } = input;
  const path = join(target, "AGENTS.md");
  const existing = existsSync(path) ? readText(path) : "";
  if (existing.includes(KIT_MARKER)) {
    log.kept("AGENTS.md (kit block already there)");
    return;
  }
  const block = render({ text: readText(join(TEMPLATE, "AGENTS.kit.md")), values, type });
  const content = existing.length > 0 ? `${existing.trimEnd()}\n\n${block}` : block;
  writeFile({ path, content, dryRun });
  log.patched("AGENTS.md", "added the kit block after Void's section");
}

// Nuxt UI writes these on every build. Keep them out of git so they never cause noise.
function ignoreGeneratedFiles(input) {
  const { target, dryRun } = input;
  const path = join(target, ".gitignore");
  const existing = existsSync(path) ? readText(path) : "";
  const missing = ["auto-imports.d.ts", "components.d.ts"].filter(
    (name) => !existing.split("\n").includes(name),
  );
  if (missing.length === 0) {
    return;
  }
  const content = `${existing.trimEnd()}\n${missing.join("\n")}\n`;
  writeFile({ path, content, dryRun });
  log.patched(".gitignore", "ignore Nuxt UI's generated files");
}

function ensureClaudeMd(input) {
  const { target, dryRun } = input;
  const path = join(target, "CLAUDE.md");
  if (existsSync(path)) {
    log.kept("CLAUDE.md");
    return;
  }
  writeFile({ path, content: "@AGENTS.md\n", dryRun });
  log.added("CLAUDE.md");
}

function patchText(input) {
  const { target, file, marker, apply, what, manual, dryRun } = input;
  const path = join(target, file);
  if (!existsSync(path)) {
    log.todo(`${file} is missing. ${manual}`);
    return;
  }
  const text = readText(path);
  if (text.includes(marker)) {
    return;
  }
  const next = apply(text);
  if (next === text) {
    log.todo(`Could not patch ${file} (${what}). ${manual}`);
    return;
  }
  writeFile({ path, content: next, dryRun });
  log.patched(file, what);
}

function patchVoidConfig(input) {
  const { target, dryRun } = input;
  patchText({
    target,
    dryRun,
    file: "void.config.ts",
    marker: "csp:",
    what: "csp: true",
    manual: "Add `csp: true` to defineConfig.",
    apply: (text) => text.replace("defineConfig({\n", "defineConfig({\n  csp: true,\n"),
  });
  patchText({
    target,
    dryRun,
    file: "void.config.ts",
    marker: "alwaysUseHttps",
    what: "routing.alwaysUseHttps",
    manual: "Add `alwaysUseHttps: true` under routing.",
    apply: (text) => text.replace("routing: {\n", "routing: {\n    alwaysUseHttps: true,\n"),
  });
}

const LINT_RULE = `    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "void/db",
              message:
                "Only repositories and src/server/db/ import void/db. See docs/architecture.md.",
            },
          ],
        },
      ],
    },
`;

const LINT_OVERRIDE = `      {
        files: ["src/server/**/*.repository.ts", "src/server/db/**", "db/**", "tests/**"],
        rules: { "no-restricted-imports": "off" },
      },
`;

function patchViteConfig(input) {
  const { target, type, dryRun } = input;
  const file = "vite.config.ts";
  patchText({
    target,
    dryRun,
    file,
    marker: "no-restricted-imports",
    what: "Oxlint rule: only repositories import void/db",
    manual: "Add the no-restricted-imports rule from the kit's example/vite.config.ts.",
    apply: (text) =>
      text.replace(/\n( {4})overrides: \[\n/, `\n${LINT_RULE}$1overrides: [\n${LINT_OVERRIDE}`),
  });
  patchText({
    target,
    dryRun,
    file,
    marker: "components.d.ts",
    what: "lint and format skip Nuxt UI's generated files",
    manual: 'Add "auto-imports.d.ts" and "components.d.ts" to lint.ignorePatterns and fmt.ignorePatterns.',
    apply: (text) => {
      const withFormat = text.replace(
        'ignorePatterns: ["db/migrations/meta/**"]',
        'ignorePatterns: ["db/migrations/meta/**", "auto-imports.d.ts", "components.d.ts"]',
      );
      const withLint = withFormat.replace(
        '      "**/.cloudflare/**",\n',
        '      "**/.cloudflare/**",\n      "auto-imports.d.ts",\n      "components.d.ts",\n',
      );
      // Both or nothing, so a half patch is never left behind.
      return withFormat === text || withLint === withFormat ? text : withLint;
    },
  });
  if (type === "backend") {
    return;
  }
  patchText({
    target,
    dryRun,
    file,
    marker: "@nuxt/ui/vite",
    what: "Nuxt UI plugin and Void app setup",
    manual:
      'Import ui from "@nuxt/ui/vite", use voidVue({ appSetup: "./src/app/vue-app.ts" }) and add ui({ router: false }) to plugins.',
    apply: (text) =>
      text
        .replace(
          'import { voidVue } from "@void/vue/plugin";\n',
          'import { voidVue } from "@void/vue/plugin";\nimport ui from "@nuxt/ui/vite";\n',
        )
        .replace(
          "voidVue()",
          'voidVue({ appSetup: "./src/app/vue-app.ts" }), ui({ router: false })',
        ),
  });
}

function patchPackageJson(input) {
  const { target, voidVersion, dryRun } = input;
  const path = join(target, "package.json");
  const pkg = readJson(path);
  let changed = false;
  for (const group of ["dependencies", "devDependencies"]) {
    for (const name of Object.keys(pkg[group] ?? {})) {
      if ((name === "void" || name.startsWith("@void/")) && pkg[group][name] !== voidVersion) {
        pkg[group][name] = voidVersion;
        changed = true;
      }
    }
  }
  // Subpath aliases, as Void recommends. A feature's door is its index.ts, so
  // "#server/features/notes" works and "#server/features/notes/notes.service" does not resolve.
  pkg.imports ??= {};
  for (const [alias, path] of Object.entries(IMPORT_ALIASES)) {
    if (!pkg.imports[alias]) {
      pkg.imports[alias] = path;
      changed = true;
    }
  }
  pkg.scripts ??= {};
  if (!pkg.scripts.test) {
    pkg.scripts.test = "vp build && vp test";
    changed = true;
  }
  if (changed) {
    writeFile({ path, content: `${JSON.stringify(pkg, null, 2)}\n`, dryRun });
    log.patched("package.json", `void and @void/* pinned to ${voidVersion}, # import aliases, test script`);
  }
}

function addBatchGuardMigration(input) {
  const { target, dryRun } = input;
  const dir = join(target, "db", "migrations");
  const hasGuard =
    existsSync(dir) && readdirSync(dir).some((name) => name.endsWith("_batch_guard.sql"));
  if (hasGuard) {
    log.kept("db/migrations/*_batch_guard.sql");
    return;
  }
  const manual =
    "Run `npx void gen migration batch_guard` and paste the kit's template/snippets/batch-guard.sql into it.";
  if (dryRun) {
    log.todo(`(dry run) ${manual}`);
    return;
  }
  try {
    runPackageBin({
      target,
      packageName: "void",
      bin: "void",
      args: ["gen", "migration", "batch_guard"],
    });
  } catch (error) {
    log.todo(`${manual}\n     It failed here: ${reasonOf(error)}`);
    return;
  }
  const created = readdirSync(dir).find((name) => name.endsWith("_batch_guard.sql"));
  if (!created) {
    log.todo(manual);
    return;
  }
  writeFileSync(join(dir, created), readText(join(TEMPLATE, "snippets", "batch-guard.sql")));
  log.added(`db/migrations/${created}`);
}

function rerunVoidInit(input) {
  const { target, dryRun, skipVoidInit } = input;
  const manual = "Run `npx void init` again so Void links its agent skills for Claude Code, then `npx vp check --fix`.";
  if (dryRun || skipVoidInit) {
    log.todo(manual);
    return;
  }
  try {
    // prepare first: it writes .void/ for the new auth.ts, and init then copies Void's
    // tsconfig paths (with @auth-schema) into tsconfig.json.
    runPackageBin({ target, packageName: "void", bin: "void", args: ["prepare"] });
    runPackageBin({ target, packageName: "void", bin: "void", args: ["init"] });
    console.log("  ran      void prepare and void init (links Void's skills now that CLAUDE.md exists)");
  } catch (error) {
    log.todo(`${manual}\n     It failed here: ${reasonOf(error)}`);
  }
}

// Format what the script wrote, so the app passes `vp fmt` from the first commit.
// Call it before patchViteConfig: vp loads vite.config.ts, and that patch adds an import of
// @nuxt/ui, which isn't installed yet. The text that patch adds is already formatted.
function formatWritten(input) {
  const { target, dryRun } = input;
  const files = written.filter((path) => /\.(ts|vue|md|json)$/.test(path));
  if (dryRun || files.length === 0) {
    return;
  }
  try {
    runPackageBin({ target, packageName: "vite-plus", bin: "vp", args: ["fmt", ...files] });
    console.log(`  ran      vp fmt on ${files.length} files`);
  } catch (error) {
    log.todo(`Run \`npx vp fmt\` to format the files the kit added.\n     It failed here: ${reasonOf(error)}`);
  }
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const { target } = args;
  if (args.check) {
    runCheck({ target });
    return;
  }
  if (!TYPES.includes(args.type)) {
    console.error("Usage: node <kit>/scripts/apply.mjs <fullstack|backend|frontend> [--no-void] [--dry-run]");
    process.exit(1);
  }
  const { type, dryRun } = args;
  const pkgPath = join(target, "package.json");
  if (!existsSync(pkgPath)) {
    console.error("No package.json here. Run this in the app folder, after `void init`.");
    process.exit(1);
  }
  const pkg = readJson(pkgPath);
  const isVoid = !args.noVoid && existsSync(join(target, "void.config.ts"));
  if (!isVoid && type !== "frontend") {
    console.error("No void.config.ts here. A fullstack or backend app starts with `void init`.");
    process.exit(1);
  }
  const voidVersion = isVoid ? exactVoidVersion({ target, pkg }) : "none";
  const values = {
    KIT_VERSION,
    APP_TYPE: type,
    APP_NAME: pkg.name ?? "TODO",
    VOID_VERSION: voidVersion,
    DATE: new Date().toISOString().slice(0, 10),
  };

  console.log(`starter-kit v${KIT_VERSION}: ${type}${isVoid ? `, Void ${voidVersion}` : ", no Void"}${dryRun ? " (dry run)" : ""}`);
  ensureClaudeMd({ target, dryRun });
  mergeAgents({ target, type, values, dryRun });
  copyFiles({ target, type, isVoid, values, dryRun });

  if (isVoid) {
    patchPackageJson({ target, voidVersion, dryRun });
    patchVoidConfig({ target, dryRun });
    if (type !== "backend") {
      ignoreGeneratedFiles({ target, dryRun });
    }
    if (type !== "frontend") {
      addBatchGuardMigration({ target, dryRun });
    }
  }

  formatWritten({ target, dryRun });

  if (isVoid) {
    patchViteConfig({ target, type, dryRun });
    rerunVoidInit({ target, dryRun, skipVoidInit: args.skipVoidInit });
  }

  const steps = [];
  if (isVoid && extraPackages[type].length > 0) {
    steps.push(`npm install --save-exact ${extraPackages[type].join(" ")}`);
  }
  if (type === "backend") {
    steps.push("Delete pages/ and remove @void/vue from package.json and vite.config.ts (API-only app).");
  }
  if (isVoid && type !== "frontend") {
    steps.push("npx void db generate   (writes the auth tables migration)");
  }
  steps.push(...todos);
  steps.push("Fill the TODOs in AGENTS.md and docs/current-state.md.");
  if (isVoid) {
    // One command per step: Windows PowerShell 5 doesn't know &&.
    steps.push("npx vp check --fix", "npx vp check", "npm test");
  }
  console.log("\nNext steps:");
  steps.forEach((step, index) => console.log(`  ${index + 1}. ${step}`));
  if (args.strict && todos.length > 0) {
    console.error(`\n--strict: ${todos.length} step(s) of the script are left to do by hand.`);
    process.exitCode = 1;
  }
}

main();

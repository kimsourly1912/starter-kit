import cloudflare from "@cloudflare/oxlint-config/vite-plus";
import { defineConfig } from "vite-plus";
import { voidPlugin } from "void";
import { voidVue } from "@void/vue/plugin";
import ui from "@nuxt/ui/vite";

export default defineConfig({
  lint: {
    options: { typeAware: true, typeCheck: true },
    extends: [cloudflare],
    env: cloudflare.env,
    ignorePatterns: [
      ...cloudflare.ignorePatterns,
      "**/dist/**",
      "**/.void/**",
      "**/.wrangler/**",
      "**/.cloudflare/**",
      "auto-imports.d.ts",
      "components.d.ts",
    ],
    rules: {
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
    overrides: [
      {
        files: ["src/server/**/*.repository.ts", "src/server/db/**", "db/**", "tests/**"],
        rules: { "no-restricted-imports": "off" },
      },
      {
        files: ["**/*.vue"],
        rules: {
          "no-undef": "off",
        },
      },
    ],
  },
  fmt: {
    ignorePatterns: ["db/migrations/meta/**", "auto-imports.d.ts", "components.d.ts"],
  },
  plugins: [voidPlugin(), voidVue({ appSetup: "./src/app/vue-app.ts" }), ui({ router: false })],
});

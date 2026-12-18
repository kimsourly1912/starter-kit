import ui from "@nuxt/ui/vue-plugin";
import type { App } from "vue";

// Void's Vue app setup (voidVue({ appSetup }) in vite.config.ts). Adds Nuxt UI to every page.
export default function setup(app: App) {
  app.use(ui);
}

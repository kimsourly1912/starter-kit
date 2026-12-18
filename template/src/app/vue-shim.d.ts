// Lets .ts files import .vue files (for example a feature's index.ts). tsc does not read .vue files,
// so props are not checked across this import; keep the props of exported components small.
declare module "*.vue" {
  import type { DefineComponent } from "vue";
  const component: DefineComponent<object, object, unknown>;
  export default component;
}

/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  readonly VITE_APP_NAME?: string;
  readonly VITE_DEFAULT_LANG?: string;
  readonly VITE_OPENWEBIF_DEFAULT_HOST?: string;
  readonly VITE_OPENWEBIF_TIMEOUT_MS?: string;
  readonly VITE_ENABLE_DEMO_DATA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

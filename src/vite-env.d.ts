/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_OPENCODE_GO_API_KEY: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

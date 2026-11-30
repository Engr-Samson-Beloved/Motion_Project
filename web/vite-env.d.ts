interface ImportMetaEnv {
  readonly DEV: boolean;
  readonly VITE_CREATIVE_V2?: string;
  readonly VITE_REMOTION_LICENSE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

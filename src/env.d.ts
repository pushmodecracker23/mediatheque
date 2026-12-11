interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_PAGE_SIZE: string;
  /** "true" : l'API est simulée dans le navigateur par MSW (npm run dev:mock). */
  readonly VITE_MOCK?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

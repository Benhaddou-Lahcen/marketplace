/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_STRIPE_PUBLIC_KEY: string
  readonly VITE_MINIO_URL: string
  readonly VITE_MINIO_BUCKET: string
  // ajoute ici d'autres variables VITE que tu utilises
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}


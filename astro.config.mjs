import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://naotoizu7010.github.io',
  // CSS を HTML に入れ、最初の1ファイルだけで画面（トップではローディング）を出せるようにする
  build: { inlineStylesheets: 'always' },
  // ローディングの絵（loader-flow.ts、約4KB）も HTML に入れる。既定の上限の 4KB ではぎりぎりなので広げる
  vite: { build: { assetsInlineLimit: 8192 } },
});

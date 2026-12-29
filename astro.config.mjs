import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://naotoizu7010.github.io',
  // Astro 7 の既定値 'jsx' は改行で区切ったリンクや文字の間の空白を消すため、以前の挙動に固定する
  compressHTML: true,
});

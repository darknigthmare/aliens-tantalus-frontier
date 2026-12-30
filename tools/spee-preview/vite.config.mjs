import {defineConfig} from 'vite';
import {historicalPreviewPlugin} from '../../scripts/common-game-dev.mjs';
import {fileURLToPath} from 'node:url';
export default defineConfig(({mode})=>({
  publicDir:false,
  plugins:[historicalPreviewPlugin(fileURLToPath(new URL('../../',import.meta.url)))],
  server:{fs:{allow:[fileURLToPath(new URL('../../',import.meta.url))]}},
  build:{rollupOptions:{input:mode==='game-release'
    ? {game:fileURLToPath(new URL('./game.html',import.meta.url))}
    : {orbit:fileURLToPath(new URL('./index.html',import.meta.url)),deck:fileURLToPath(new URL('./deck.html',import.meta.url)),launcher:fileURLToPath(new URL('./launcher.html',import.meta.url)),game:fileURLToPath(new URL('./game.html',import.meta.url))}}}
}));

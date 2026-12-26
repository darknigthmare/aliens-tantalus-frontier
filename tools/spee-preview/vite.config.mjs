import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';
export default defineConfig({server:{fs:{allow:[fileURLToPath(new URL('../../',import.meta.url))]}},build:{rollupOptions:{input:{orbit:fileURLToPath(new URL('./index.html',import.meta.url)),deck:fileURLToPath(new URL('./deck.html',import.meta.url)),launcher:fileURLToPath(new URL('./launcher.html',import.meta.url)),game:fileURLToPath(new URL('./game.html',import.meta.url))}}}});

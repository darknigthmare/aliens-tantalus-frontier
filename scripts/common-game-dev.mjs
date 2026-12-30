import { readFile } from 'node:fs/promises';
import { join, extname, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

export function commonGameDevelopment(root) {
  let server;
  return async (request, response) => {
    const url = new URL(request.url || '/', 'http://localhost');
    if (!/^\/uscm(?:\/|$)/.test(url.pathname)) return false;
    try {
      // Vite is only started when the 3D document is requested.
      server ||= import(pathToFileURL(join(root,'tools/spee-preview/node_modules/vite/dist/node/index.js')).href).then(({ createServer }) =>
        createServer({ root:join(root,'tools/spee-preview'), configFile:join(root,'tools/spee-preview/vite.config.mjs'), base:'/uscm/', server:{ middlewareMode:true }, appType:'mpa' }));
      if (url.pathname === '/uscm' || url.pathname === '/uscm/') request.url = '/uscm/game.html' + url.search;
      const vite = await server;
      vite.middlewares(request, response, () => { response.writeHead(404, {'content-type':'text/plain; charset=utf-8'}).end('Not found'); });
    } catch (error) {
      server = null;
      response.writeHead(503, {'content-type':'text/plain; charset=utf-8'}).end('USCM unavailable. Install tools/spee-preview dependencies and retry.');
      console.error(error.message);
    }
    return true;
  };
}

// Standalone preview uses the same menu and can read the historical runtime
// from the checkout. The production package copies its own admitted 2D files.
export function historicalPreviewPlugin(root) {
  const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.ico':'image/x-icon','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg'};
  return { name:'common-game-entry', configureServer(server) {
    if (server.config.base !== '/') return;
    server.middlewares.use(async (request,response,next) => {
      const url = new URL(request.url || '/', 'http://localhost');
      if (url.pathname === '/') { request.url = '/launcher.html' + url.search; next(); return; }
      if (/^\/uscm(?:\/|$)/.test(url.pathname)) {
        const entry = url.pathname.replace(/^\/uscm/, '');
        request.url = ((!entry || entry === '/') ? '/game.html' : entry) + url.search;
        next(); return;
      }
      let path;
      try { path = decodeURIComponent(url.pathname); } catch { next(); return; }
      if (/^\/tantalus(?:\/(?:index\.html)?)?$/.test(path)) path = '/index.html';
      else if (!/^\/(?:src\/|assets\/|dlc\/|[^/]+\.css$|manifest\.webmanifest$|sw\.js$)/.test(path)) { next(); return; }
      if (path.endsWith('/')) path += 'index.html';
      const file = resolve(root, '.'+path);
      if (!file.startsWith(resolve(root)+sep) || path.split('/').some(p=>p.startsWith('.')||/^(?:docs?|scripts|archives|references?)$/i.test(p)) || !types[extname(file)]) { next(); return; }
      try { const bytes=await readFile(file); response.writeHead(200,{'content-type':types[extname(file)],'cache-control':'no-store'}); response.end(bytes); }
      catch { next(); }
    });
  }};
}

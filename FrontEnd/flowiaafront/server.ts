import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine } from '@angular/ssr';
import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import bootstrap from './src/main.server';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const browserDistFolder = resolve(__dirname, '../browser');
const indexHtml = join(__dirname, 'index.server.html');

export function app(): express.Express {
  const server = express();
  const commonEngine = new CommonEngine();

  server.set('view engine', 'html');
  server.set('views', browserDistFolder);

  // Servir fichiers statiques
  server.get('*.*', express.static(browserDistFolder, { maxAge: '1y' }));

  // Toutes les autres routes
  server.get('*', (req, res, next) => {
    commonEngine.render({
      bootstrap, // ✅ ici on passe la fonction nommée
      documentFilePath: indexHtml,
      url: req.url,
      publicPath: browserDistFolder,
      providers: [{ provide: APP_BASE_HREF, useValue: req.baseUrl }]
    })
    .then(html => res.send(html))
    .catch(err => next(err));
  });

  return server;
}

// Démarrage serveur
function run(): void {
  const port = process.env['PORT'] || 4000;
  const server = app();
  server.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

run();

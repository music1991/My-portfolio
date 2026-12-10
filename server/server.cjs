const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { createContactHandler, createResendSender } = require('./lib/contact.cjs');
const { legacyRedirect } = require('./lib/redirects.cjs');

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: true }));
app.use(express.json());

// ===== API de contacto =====

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

const handleContact = createContactHandler({
  sendEmail: createResendSender(process.env.RESEND_API_KEY),
  from: process.env.EMAIL_FROM,
  to: process.env.TO_EMAIL,
});

app.all('/api/contact', async (req, res) => {
  const { status, body } = await handleContact({ method: req.method, body: req.body });
  res.status(status).json(body);
});

// Cualquier otra ruta /api que no exista: 404 en JSON, nunca el HTML del sitio.
app.use('/api', (req, res) => res.status(404).json({ ok: false, error: 'Not found' }));

// ===== Sitio estático (build de Vite en ../dist) =====
// Reemplaza lo que hacía el .htaccess: en modo Node.js del panel, Apache no interviene.

const DIST = path.join(__dirname, '..', 'dist');

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error(`ATENCIÓN: no existe ${path.join(DIST, 'index.html')}. Corré "npm run build" en la raíz del proyecto.`);
}

const setCacheHeaders = (res, filePath) => {
  if (filePath.endsWith('.html')) {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  } else if (/[\\/]assets[\\/]/.test(filePath)) {
    // Archivos de Vite con hash en el nombre
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  } else if (/\.(webp|png|jpe?g|svg|mp4|woff2?|ico)$/i.test(filePath)) {
    res.setHeader('Cache-Control', 'public, max-age=2592000');
  }
};

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// URLs que se mudaron (/blog -> /journal): 301 conservando ?nota=, para no romper links compartidos.
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const query = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
  const target = legacyRedirect(req.path, query);
  return target ? res.redirect(301, target) : next();
});

// Páginas pre-renderizadas para SEO: /about -> about.html, /en -> en.html, /en/about -> en/about.html
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const urlPath = req.path.replace(/\/+$/, '');
  if (!urlPath) return next(); // "/" lo sirve express.static con index.html
  const file = path.join(DIST, urlPath + '.html');
  if (!file.startsWith(DIST + path.sep) || !fs.existsSync(file)) return next();
  setCacheHeaders(res, file);
  return res.sendFile(file);
});

// Archivos reales (assets, imágenes, robots.txt, sitemap.xml, index.html en "/").
// redirect:false evita que /en redirija a /en/ por existir la carpeta dist/en.
app.use(express.static(DIST, { redirect: false, setHeaders: setCacheHeaders }));

// Fallback SPA: rutas sin extensión van a index.html; un archivo inexistente (.js, .png…) da 404.
app.use((req, res) => {
  if ((req.method === 'GET' || req.method === 'HEAD') && !path.extname(req.path)) {
    const index = path.join(DIST, 'index.html');
    setCacheHeaders(res, index);
    return res.sendFile(index);
  }
  return res.status(404).send('Not found');
});

// El panel asigna el puerto (3847) en PORT; nginx se conecta por 127.0.0.1.
const PORT = process.env.PORT || 3847;
const HOST = process.env.HOST || '127.0.0.1';
app.listen(PORT, HOST, () => console.log(`Sitio + API escuchando en http://${HOST}:${PORT}`));

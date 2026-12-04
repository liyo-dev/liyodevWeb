// Después de `ng build`: calcula el hash sha256 de cada <script> en línea de las páginas
// generadas (tema, event replay de la hidratación...) y lo escribe en la cabecera
// Content-Security-Policy de firebase.json. Así la CSP no permite 'unsafe-inline' y no hay
// que actualizar hashes a mano cuando cambia el HTML.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist/liyo-dev-web/browser';
const NO_EJECUTABLES = /type="application\/(ld\+)?json"/;

const htmls = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? htmls(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : [],
  );

const hashes = new Set();
for (const fichero of htmls(DIST)) {
  for (const [, attrs, cuerpo] of readFileSync(fichero, 'utf8').matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/\ssrc=/.test(attrs) || NO_EJECUTABLES.test(attrs) || !cuerpo.trim()) continue;
    hashes.add(`'sha256-${createHash('sha256').update(cuerpo).digest('base64')}'`);
  }
}

const config = JSON.parse(readFileSync('firebase.json', 'utf8'));
const csp = config.hosting.headers
  .flatMap((h) => h.headers)
  .find((h) => h.key === 'Content-Security-Policy');
// Se conservan los orígenes de script-src que no son hashes (p. ej. reCAPTCHA) y se cambian los hashes.
const fuentes = csp.value.match(/script-src ([^;]*)/)[1].split(/\s+/).filter((f) => !f.startsWith("'sha256-"));
csp.value = csp.value.replace(/script-src [^;]*/, ['script-src', ...fuentes, ...[...hashes].sort()].join(' '));
writeFileSync('firebase.json', JSON.stringify(config, null, 2) + '\n');
console.log(`CSP: ${hashes.size} hashes de scripts en línea en firebase.json`);

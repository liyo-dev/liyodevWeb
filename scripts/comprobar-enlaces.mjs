// Comprueba los enlaces internos de la web compilada: cada href/src que apunta a la propia web
// tiene que llevar a un archivo que existe y, si lleva #ancla, a un id que existe en esa página.
// Uso: node scripts/comprobar-enlaces.mjs <carpeta-compilada>
// Los enlaces externos los revisa lychee en el CI (una vez por semana), porque dependen de webs ajenas.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, posix } from 'node:path';

const raiz = process.argv[2];
if (!raiz || !existsSync(raiz)) {
  console.error('Uso: node scripts/comprobar-enlaces.mjs <carpeta-compilada>');
  process.exit(2);
}

/** Todos los .html de la carpeta, recursivamente. */
function paginas(dir) {
  return readdirSync(dir).flatMap(nombre => {
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) return paginas(ruta);
    return nombre.endsWith('.html') ? [ruta] : [];
  });
}

/** Busca el archivo que serviría Firebase Hosting para una ruta (con trailingSlash: false). */
function resolver(ruta) {
  const limpia = decodeURIComponent(ruta).replace(/^\/+/, '');
  for (const candidato of [limpia, `${limpia}.html`, join(limpia, 'index.html')]) {
    const completo = join(raiz, candidato);
    if (existsSync(completo) && statSync(completo).isFile()) return completo;
  }
  return null;
}

const ids = new Map();
function idsDe(archivo) {
  if (!ids.has(archivo)) {
    const html = readFileSync(archivo, 'utf8');
    ids.set(archivo, new Set([...html.matchAll(/\s(?:id|name)="([^"]+)"/g)].map(m => m[1])));
  }
  return ids.get(archivo);
}

const errores = [];
let revisados = 0;
for (const pagina of paginas(raiz)) {
  const html = readFileSync(pagina, 'utf8')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  const rutaPagina = '/' + relative(raiz, pagina).split('\\').join('/');
  // Los enlaces relativos se resuelven contra <base href> o, si no hay, contra la URL servida
  // (/privacy-policy/index.html se sirve como /privacy-policy: su carpeta es /).
  const base = html.match(/<base\s+href="([^"]*)"/i)?.[1]
    ?? posix.dirname(rutaPagina.replace(/\/index\.html$/, '').replace(/\.html$/, '') || '/');
  for (const [, atributo, valor] of html.matchAll(/\s(href|src)="([^"]*)"/g)) {
    if (!valor || /^(https?:|mailto:|tel:|data:|javascript:|blob:|\/\/)/i.test(valor)) continue;
    if (valor.includes('{{') || valor.includes('${')) continue;
    revisados++;
    const [rutaYConsulta, ancla] = valor.split('#');
    const ruta = rutaYConsulta.split('?')[0];
    let destino = pagina;
    if (ruta) {
      const absoluta = ruta.startsWith('/') ? ruta : posix.join(base.startsWith('/') ? base : '/', ruta);
      destino = resolver(absoluta);
      if (!destino) {
        errores.push(`${rutaPagina}: ${atributo}="${valor}" no existe`);
        continue;
      }
    }
    if (ancla && destino.endsWith('.html') && !idsDe(destino).has(decodeURIComponent(ancla)) && ancla !== 'top') {
      errores.push(`${rutaPagina}: ${atributo}="${valor}" apunta a un ancla que no existe`);
    }
  }
}

if (errores.length) {
  console.error(`✗ ${errores.length} enlaces internos rotos:\n  ` + errores.join('\n  '));
  process.exit(1);
}
console.log(`✓ ${revisados} enlaces internos revisados, ninguno roto.`);

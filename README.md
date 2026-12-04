# 🎮 Liyodev - Portfolio Web

<div align="center">

![Angular](https://img.shields.io/badge/Angular-19.1-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Hosting-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![License](https://img.shields.io/badge/License-Private-red?style=for-the-badge)

**Portfolio personal de Raúl Báez (Liyodev)**  
*Fullstack Developer & Game Creator*

[🌐 Ver Portfolio](https://liyodev.com/) • [📧 Contacto](https://liyodev.com/#/contacto)

</div>

---

## ✨ Características

- 🎨 **Diseño Moderno** con animaciones fluidas usando GSAP
- 📱 **Fully Responsive** - optimizado para móviles, tablets y desktop
- 🎮 **Portfolio de Juegos** - showcase de proyectos publicados en itch.io y Google Play
- 💼 **Proyectos Web** - aplicaciones fullstack con Angular y otras tecnologías
- 📬 **Formulario de Contacto** funcional con EmailJS
- 🔒 **Política de Privacidad** integrada y conforme con Google Play Store
- ⚡ **SEO Optimizado** con meta tags, Open Graph y Twitter Cards
- 🌙 **UI Dark Mode** con gradientes cyan y efectos glassmorphism

## 🛠️ Stack Tecnológico

### Frontend
- **Framework**: Angular 19.1
- **Lenguaje**: TypeScript 5.7
- **Animaciones**: GSAP 3.13
- **Estilos**: CSS3 moderno con variables y grid/flexbox
- **Routing**: Angular Router con lazy loading

### Servicios
- **Email**: EmailJS para formulario de contacto
- **SEO**: Meta tags dinámicos con Angular SEO Service
- **Hosting**: Firebase Hosting
- **Analytics**: Integración preparada para Google Analytics

### Herramientas de Desarrollo
- Angular CLI 19.1.8
- Vitest (unitarios), Playwright + axe (e2e y accesibilidad), Lighthouse CI, ESLint
- TypeScript Compiler

## 🚀 Instalación y Desarrollo

### Requisitos Previos
- Node.js 18.x o superior
- npm 9.x o superior
- Angular CLI 19.x

### Instalación

```bash
# Clonar el repositorio
git clone https://github.com/liyo-dev/liyoDevWeb.git

# Entrar al directorio
cd liyoDevWeb

# Instalar dependencias
npm install
```

### Servidor de Desarrollo

```bash
npm start
```

Navega a `http://localhost:4200/`. La aplicación se recargará automáticamente con cualquier cambio en los archivos fuente.

### Build de Producción

```bash
npm run build
```

Los archivos compilados se generarán en el directorio `dist/` optimizados para producción.

### Build con Watch Mode

```bash
npm run watch
```

## 📁 Estructura del Proyecto

```
liyoDevWeb/
├── src/
│   ├── app/
│   │   ├── about/          # Componente "Sobre mí"
│   │   ├── contact/        # Formulario de contacto
│   │   ├── footer/         # Footer de la aplicación
│   │   ├── games/          # Sección de videojuegos
│   │   ├── home/           # Página principal
│   │   ├── main/           # Layout principal
│   │   ├── menu/           # Menú de navegación
│   │   ├── portfolio/      # Portfolio de proyectos
│   │   ├── privacy-policy/ # Política de privacidad
│   │   └── services/       # Servicios compartidos (SEO)
│   ├── assets/
│   │   ├── icons/          # Iconos SVG
│   │   └── img/            # Imágenes del portfolio
│   └── index.html
├── public/                 # Archivos estáticos
│   ├── manifest.json       # PWA manifest
│   ├── robots.txt
│   └── sitemap.xml
└── firebase.json           # Configuración de Firebase
```

## 🎨 Características Destacadas

### Sistema de Navegación
- Menú lateral fijo en desktop
- Menú hamburguesa responsive en móvil
- Navegación suave entre secciones
- Scroll indicator personalizado

### Portfolio Interactivo
- Cards con efecto glassmorphism
- Swipe gestures en móvil
- Enlaces directos a itch.io y Google Play
- Showcase de capturas de juegos

### Formulario de Contacto
- Validación en tiempo real
- Integración con EmailJS
- Estados de envío (loading, success, error)
- Campos: nombre, email y mensaje

## 🧪 Calidad y pruebas

```bash
npm run lint          # ESLint + reglas de accesibilidad en las plantillas
npm test              # tests unitarios (Vitest)
npm run build         # compila y escribe los hashes de la CSP en firebase.json
npm run e2e           # pruebas e2e + accesibilidad (Playwright + axe) sobre la web compilada
node scripts/comprobar-enlaces.mjs dist/liyo-dev-web/browser   # enlaces internos rotos
npx @lhci/cli autorun # Lighthouse con los presupuestos de lighthouserc.json
```

- La primera vez, `npx playwright install chromium` descarga el navegador de las pruebas.
- `npm run e2e` arranca solo el emulador de Firebase Hosting (con `npx firebase-tools`), así que se prueban las mismas cabeceras, CSP, redirecciones y 404 que en producción. Hace falta `npm run build` antes.
- Las pruebas del formulario simulan EmailJS: no se envía ningún correo real.

| Carpeta | Qué prueba |
|---|---|
| `src/**/*.spec.ts` | Componentes y servicios: antispam del formulario, idiomas (y que ES y EN tengan los mismos textos) |
| `e2e/navegacion.spec.ts` | Portada sin errores de consola ni CSP, menú, enlace «Saltar al contenido», privacidad, redirecciones antiguas, 404, cabeceras, robots y sitemap |
| `e2e/idioma-y-tema.spec.ts` | Cambio ES/EN, idioma del navegador, tema claro/oscuro recordado |
| `e2e/contacto.spec.ts` | Validación, envío, error de EmailJS y protección contra bots |
| `e2e/accesibilidad.spec.ts` | WCAG 2.2 AA con axe en todas las páginas, en tema claro y oscuro |

## 🌐 Despliegue (GitHub Actions)

Todo está en `.github/workflows/ci.yml`:

1. **En cada pull request:** lint, tests unitarios, build, enlaces internos, e2e + accesibilidad, Lighthouse (rendimiento ≥ 90, accesibilidad ≥ 95, buenas prácticas ≥ 90, SEO ≥ 95, JS ≤ 250 kB) y una **vista previa** en Firebase con su enlace en el PR.
2. **Al fusionar en `main`:** se repite todo y **solo si todo pasa** se publica en producción el mismo build que se ha probado. Si algo falla, la web publicada no cambia.
3. **Cada lunes:** `enlaces-externos.yml` revisa los enlaces a otras webs (itch.io, Google Play…).
4. **Dependabot** abre PRs agrupados con las actualizaciones (semanal para npm, mensual para las acciones). Las versiones mayores de Angular se hacen a mano con `ng update`.

No se publica a mano con `firebase deploy`: el despliegue es siempre por `main`.

### Dominio

- **liyodev.com**, comprado el 4 de diciembre de 2026 en **Porkbun** (https://porkbun.com), en la cuenta de Raúl (usuario `liyodev`, registrada con su Gmail). Se renueva cada año, 11,81 $; caduca el 4 de diciembre de 2027.
- El DNS está en Porkbun (Domain Management → DNS del dominio): registro `A` a `199.36.158.100` y `TXT` `hosting-site=liyodev`, y `CNAME` de `www` a `liyodev.web.app`. Es lo que pide Firebase Hosting; `www` redirige al dominio sin `www`.
- En Firebase Hosting (proyecto `liyodev`) el dominio está añadido como dominio personalizado. `liyodev.web.app` sigue funcionando, pero la URL canónica es `https://liyodev.com`.
- `senderodelasestrellas.com` (web del juego) se compró el mismo día en la misma cuenta de Porkbun.

## 📝 Configuración de EmailJS

1. Crea una cuenta en [EmailJS](https://www.emailjs.com/)
2. Configura tu servicio de email
3. Crea una plantilla de email
4. Actualiza las credenciales en `src/app/contact/email.config.ts`

Ver [EMAILJS_SETUP.md](src/app/contact/EMAILJS_SETUP.md) para más detalles.

## 📄 Licencia

© 2025 Raúl Báez (Liyodev). Todos los derechos reservados.

---

<div align="center">

**[Portfolio](https://liyodev.com/)** • **[LinkedIn](https://www.linkedin.com/in/liyodev)** • **[GitHub](https://github.com/liyo-dev)** • **[itch.io](https://liyodev.itch.io/)**

Hecho con ❤️ y Angular

</div>

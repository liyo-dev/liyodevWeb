import { defineConfig, devices } from '@playwright/test';

/**
 * Pruebas de extremo a extremo sobre la web ya compilada (`npm run build`).
 * Se sirve con el emulador de Firebase Hosting, que aplica firebase.json tal cual:
 * cabeceras (CSP incluida), redirecciones, reescrituras y la página 404.
 * Así se prueba lo mismo que se publica.
 */
const PUERTO = 5000;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  reporter: process.env['CI'] ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PUERTO}`,
    trace: 'retain-on-failure',
    locale: 'es-ES',
  },
  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'] } },
    { name: 'movil', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    // Proyecto «demo-»: el emulador funciona sin iniciar sesión en Firebase.
    command: `npx --yes firebase-tools@15 emulators:start --only hosting --project demo-liyodev`,
    url: `http://127.0.0.1:${PUERTO}`,
    reuseExistingServer: !process.env['CI'],
    timeout: 120_000,
  },
});

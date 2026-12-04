import { test } from '@playwright/test';
import { comprobarAccesibilidad, fijarIdioma } from './utilidades';

const PAGINAS = ['/', '/privacy-policy', '/esta-pagina-no-existe'];

for (const tema of ['light', 'dark'] as const) {
  test.describe(`Accesibilidad (tema ${tema === 'light' ? 'claro' : 'oscuro'})`, () => {
    test.use({ colorScheme: tema });
    for (const ruta of PAGINAS) {
      test(`${ruta} cumple WCAG 2.2 AA`, async ({ page }) => {
        await fijarIdioma(page, 'es');
        await page.goto(ruta);
        await page.waitForLoadState('networkidle');
        await comprobarAccesibilidad(page);
      });
    }
  });
}

test('la portada en inglés cumple WCAG 2.2 AA', async ({ page }) => {
  await fijarIdioma(page, 'en');
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await comprobarAccesibilidad(page);
});

import { test, expect } from '@playwright/test';
import { erroresReales, fijarIdioma, vigilarErrores } from './utilidades';

test.describe('Navegación', () => {
  test('la portada carga sin errores de consola ni de CSP', async ({ page }) => {
    const errores = await vigilarErrores(page);
    await fijarIdioma(page, 'es');
    const respuesta = await page.goto('/');
    expect(respuesta?.status()).toBe(200);
    await expect(page).toHaveTitle(/liyodev/i);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Raúl');
    for (const id of ['juegos', 'sobre-mi', 'contacto']) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }
    await page.waitForLoadState('networkidle');
    expect(erroresReales(errores)).toEqual([]);
  });

  test('la portada llega prerenderizada (SEO)', async ({ request }) => {
    const html = await (await request.get('/')).text();
    expect(html).toContain('<h1');
    expect(html).toMatch(/<link rel="canonical"/);
    expect(html).toMatch(/<meta name="description"/);
  });

  test('el menú lleva a cada sección', async ({ page, isMobile }) => {
    await fijarIdioma(page, 'es');
    await page.goto('/');
    const menu = page.getByRole('navigation', { name: 'Principal' });
    await menu.getByRole('link', { name: 'Contacto' }).click();
    await expect(page).toHaveURL(/#contacto$/);
    await expect(page.locator('#contacto')).toBeInViewport();
    await menu.getByRole('link', { name: 'Juegos' }).click();
    await expect(page).toHaveURL(/#juegos$/);
    if (!isMobile) {
      await menu.getByRole('link', { name: 'Sobre mí' }).click();
      await expect(page).toHaveURL(/#sobre-mi$/);
    }
  });

  test('el enlace «Saltar al contenido» es lo primero al tabular', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Sin teclado en móvil');
    await fijarIdioma(page, 'es');
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused();
  });

  test('la política de privacidad se abre desde el pie', async ({ page }) => {
    await fijarIdioma(page, 'es');
    await page.goto('/');
    await page.locator('footer').getByRole('link', { name: /privacidad/i }).click();
    await expect(page).toHaveURL(/\/privacy-policy$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('las direcciones antiguas redirigen a su sección', async ({ request }) => {
    for (const [antigua, seccion] of [
      ['/about', 'sobre-mi'],
      ['/contact', 'contacto'],
      ['/portfolio', 'juegos'],
    ]) {
      const r = await request.get(antigua, { maxRedirects: 0 });
      expect(r.status(), antigua).toBe(301);
      expect(r.headers()['location'], antigua).toMatch(new RegExp(`/#${seccion}$`));
    }
  });

  test('una página que no existe devuelve 404 con enlace a la portada', async ({ page }) => {
    const respuesta = await page.goto('/esta-pagina-no-existe');
    expect(respuesta?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
    await page.getByRole('link', { name: /volver/i }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('se sirven las cabeceras de seguridad', async ({ request }) => {
    const cabeceras = (await request.get('/')).headers();
    expect(cabeceras['content-security-policy']).toContain("default-src 'self'");
    expect(cabeceras['x-content-type-options']).toBe('nosniff');
    expect(cabeceras['x-frame-options']).toBe('DENY');
  });

  test('robots.txt y sitemap.xml existen', async ({ request }) => {
    expect((await request.get('/robots.txt')).status()).toBe(200);
    const sitemap = await request.get('/sitemap.xml');
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain('<urlset');
  });
});

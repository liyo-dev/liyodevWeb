import { test, expect } from '@playwright/test';
import { fijarIdioma } from './utilidades';

test.describe('Idioma y tema', () => {
  test('cambia de español a inglés y lo recuerda al recargar', async ({ page }) => {
    await fijarIdioma(page, 'es');
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Hola, soy');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');

    await page.getByRole('button', { name: 'cambiar idioma a inglés' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText("Hi, I'm");
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    // addInitScript volvería a poner «es» al recargar: se comprueba en una pestaña nueva sin él.
    const otra = await page.context().newPage();
    await otra.goto('/');
    await expect(otra.getByRole('heading', { level: 1 })).toContainText("Hi, I'm");
  });

  test('un navegador en inglés ve la web en inglés', async ({ browser }) => {
    const contexto = await browser.newContext({ locale: 'en-GB' });
    const page = await contexto.newPage();
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText("Hi, I'm");
    await contexto.close();
  });

  test('el botón de tema alterna claro y oscuro y se recuerda', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    const tema = page.getByRole('button', { name: /tema|theme/i });
    await tema.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.getByRole('button', { name: /tema|theme/i }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });
});

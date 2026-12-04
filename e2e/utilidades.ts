import { Page, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Recoge los errores de consola y de página (incluidas las infracciones de la CSP)
 * y bloquea la analítica para no ensuciar las cifras reales.
 */
export async function vigilarErrores(page: Page): Promise<string[]> {
  const errores: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errores.push(msg.text());
  });
  page.on('pageerror', err => errores.push(err.message));
  await page.route(/cloudflareinsights\.com/, route => route.abort());
  return errores;
}

/** Filtra los avisos que provoca bloquear la analítica a propósito. */
export function erroresReales(errores: string[]): string[] {
  return errores.filter(e => !/cloudflareinsights|ERR_FAILED|net::ERR_/i.test(e));
}

/** Pasa axe con las reglas WCAG 2.2 A/AA y falla si encuentra algo. */
export async function comprobarAccesibilidad(page: Page): Promise<void> {
  const resultado = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const resumen = resultado.violations.map(
    v => `${v.id} (${v.impact}): ${v.help} → ${v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(', ')}`,
  );
  expect(resumen, 'Problemas de accesibilidad').toEqual([]);
}

/** Fija el idioma antes de cargar la página. */
export async function fijarIdioma(page: Page, idioma: 'es' | 'en'): Promise<void> {
  await page.addInitScript(lang => localStorage.setItem('liyodev-lang', lang), idioma);
}

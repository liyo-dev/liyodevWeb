import { test, expect, Page } from '@playwright/test';
import { fijarIdioma } from './utilidades';

/** Simula EmailJS: nunca se manda un correo real desde las pruebas. */
async function simularEmailJS(page: Page, estado = 200): Promise<string[]> {
  const cuerpos: string[] = [];
  await page.route('https://api.emailjs.com/**', async route => {
    cuerpos.push(route.request().postData() ?? '');
    await route.fulfill({ status: estado, body: estado === 200 ? 'OK' : 'Error' });
  });
  return cuerpos;
}

async function abrirContacto(page: Page): Promise<void> {
  await fijarIdioma(page, 'es');
  await page.clock.install();
  await page.goto('/#contacto');
}

async function rellenar(page: Page): Promise<void> {
  await page.getByLabel('Nombre').fill('Prueba automática');
  await page.getByLabel('Email').fill('prueba@example.com');
  await page.getByLabel('Mensaje').fill('Mensaje de prueba del CI, no responder.');
}

const enviar = (page: Page) => page.getByRole('button', { name: 'Enviar' }).click();

test.describe('Formulario de contacto', () => {
  test('avisa si faltan datos y no envía nada', async ({ page }) => {
    const envios = await simularEmailJS(page);
    await abrirContacto(page);
    await page.getByLabel('Email').fill('esto-no-es-un-email');
    await enviar(page);
    await expect(page.getByText(/Revisa los campos/)).toBeVisible();
    expect(envios).toHaveLength(0);
  });

  test('envía el mensaje a EmailJS y confirma', async ({ page }) => {
    const envios = await simularEmailJS(page);
    await abrirContacto(page);
    await rellenar(page);
    await page.clock.fastForward(5000); // una persona tarda más de 3 s
    await enviar(page);
    await expect(page.getByText('¡Enviado! Te responderé pronto.')).toBeVisible();
    expect(envios).toHaveLength(1);
    expect(envios[0]).toContain('prueba@example.com');
    await expect(page.getByLabel('Mensaje')).toHaveValue('');
  });

  test('si EmailJS falla, lo dice', async ({ page }) => {
    await simularEmailJS(page, 500);
    await abrirContacto(page);
    await rellenar(page);
    await page.clock.fastForward(5000);
    await enviar(page);
    await expect(page.getByText(/No se ha podido enviar|couldn't be sent/i)).toBeVisible();
  });

  test('un bot que lo rellena al instante no llega a enviar', async ({ page }) => {
    const envios = await simularEmailJS(page);
    await abrirContacto(page);
    await rellenar(page);
    await enviar(page);
    await expect(page.getByText('¡Enviado! Te responderé pronto.')).toBeVisible();
    expect(envios).toHaveLength(0);
  });
});

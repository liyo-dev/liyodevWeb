import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import emailjs from '@emailjs/browser';

import { ContactComponent } from './contact.component';

/** Rellena el formulario con datos válidos. */
function rellenar(c: ContactComponent): void {
  c.formulario = {
    name: 'Ana',
    email: 'ana@example.com',
    message: 'Hola, me gusta mucho tu web.',
    website: '',
  };
}

describe('ContactComponent', () => {
  let component: ContactComponent;
  let fixture: ComponentFixture<ContactComponent>;
  let enviarEmail: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    localStorage.clear();
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-04T10:00:00Z'));
    enviarEmail = vi.spyOn(emailjs, 'send').mockResolvedValue({ status: 200, text: 'OK' });

    await TestBed.configureTestingModule({
      providers: [provideRouter([])],
      imports: [ContactComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ContactComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  /** Simula que la persona ha tardado lo normal en rellenar el formulario. */
  const esperar = (ms = 5000) => vi.setSystemTime(Date.now() + ms);

  it('se crea', () => {
    expect(component).toBeTruthy();
  });

  it('rechaza un formulario incompleto sin llamar a EmailJS', async () => {
    component.formulario = { name: 'A', email: 'no-es-email', message: 'corto', website: '' };
    esperar();
    await component.enviar();
    expect(component.estado).toBe('invalido');
    expect(enviarEmail).not.toHaveBeenCalled();
  });

  it('envía un formulario válido y lo vacía', async () => {
    rellenar(component);
    esperar();
    await component.enviar();
    expect(enviarEmail).toHaveBeenCalledTimes(1);
    const parametros = enviarEmail.mock.calls[0][2] as Record<string, string>;
    expect(parametros['from_name']).toBe('Ana');
    expect(parametros['reply_to']).toBe('ana@example.com');
    expect(component.estado).toBe('enviado');
    expect(component.formulario.message).toBe('');
  });

  it('finge el envío si el campo trampa está relleno (bot)', async () => {
    rellenar(component);
    component.formulario.website = 'https://spam.example';
    esperar();
    await component.enviar();
    expect(component.estado).toBe('enviado');
    expect(enviarEmail).not.toHaveBeenCalled();
  });

  it('finge el envío si se rellena en menos de 3 segundos (bot)', async () => {
    rellenar(component);
    esperar(1000);
    await component.enviar();
    expect(component.estado).toBe('enviado');
    expect(enviarEmail).not.toHaveBeenCalled();
  });

  it('limita a 3 envíos por hora en el mismo navegador', async () => {
    for (let i = 0; i < 3; i++) {
      rellenar(component);
      esperar();
      await component.enviar();
    }
    expect(enviarEmail).toHaveBeenCalledTimes(3);

    rellenar(component);
    esperar();
    await component.enviar();
    expect(component.estado).toBe('limite');
    expect(enviarEmail).toHaveBeenCalledTimes(3);

    // Pasada una hora se puede volver a escribir.
    esperar(60 * 60 * 1000);
    await component.enviar();
    expect(component.estado).toBe('enviado');
  });

  it('muestra error si EmailJS falla', async () => {
    enviarEmail.mockRejectedValueOnce(new Error('sin red'));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    rellenar(component);
    esperar();
    await component.enviar();
    expect(component.estado).toBe('error');
  });
});

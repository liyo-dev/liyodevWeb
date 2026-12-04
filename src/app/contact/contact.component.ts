import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import emailjs from '@emailjs/browser';
import { emailConfig } from './email.config';
import { LanguageService } from '../services/language.service';
import { REDES } from '../data/proyectos';

type EstadoEnvio =
  | 'listo'
  | 'enviando'
  | 'enviado'
  | 'error'
  | 'invalido'
  | 'limite';

/** Menos de este tiempo entre abrir la página y enviar: lo ha rellenado un bot. */
const TIEMPO_MINIMO_MS = 3000;
/** Envíos permitidos por navegador en una hora. */
const MAX_ENVIOS_POR_HORA = 3;
const CLAVE_ENVIOS = 'liyodev-envios';

/**
 * Sección de contacto: redes y formulario que envía el mensaje por EmailJS.
 * Protección contra spam sin servicios de pago: campo trampa, tiempo mínimo de relleno y
 * un límite de envíos por navegador. EmailJS añade además su propio límite por IP.
 */
@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './contact.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './contact.component.css',
})
export class ContactComponent {
  i18n = inject(LanguageService);

  readonly redes = REDES;
  formulario = { name: '', email: '', message: '', website: '' };
  estado: EstadoEnvio = 'listo';
  private readonly abierto = Date.now();

  constructor() {
    emailjs.init(emailConfig.publicKey);
  }

  async enviar(): Promise<void> {
    if (this.estado === 'enviando') return;
    if (!this.esValido()) {
      this.estado = 'invalido';
      return;
    }
    // Campo trampa (invisible para personas) relleno o formulario enviado al instante: es un bot.
    // Se le dice que ha ido bien para que no lo reintente.
    if (
      this.formulario.website ||
      Date.now() - this.abierto < TIEMPO_MINIMO_MS
    ) {
      this.estado = 'enviado';
      return;
    }
    const recientes = this.enviosRecientes();
    if (recientes.length >= MAX_ENVIOS_POR_HORA) {
      this.estado = 'limite';
      return;
    }
    this.estado = 'enviando';
    try {
      await emailjs.send(emailConfig.serviceId, emailConfig.templateId, {
        from_name: this.formulario.name.trim(),
        from_email: this.formulario.email.trim(),
        message: this.formulario.message.trim(),
        to_email: 'luarbaz@gmail.com',
        reply_to: this.formulario.email.trim(),
      });
      this.guardarEnvios([...recientes, Date.now()]);
      this.estado = 'enviado';
      this.formulario = { name: '', email: '', message: '', website: '' };
    } catch (error) {
      console.error('Error al enviar el mensaje:', error);
      this.estado = 'error';
    }
  }

  private enviosRecientes(): number[] {
    try {
      const hace1h = Date.now() - 60 * 60 * 1000;
      const lista: unknown = JSON.parse(
        localStorage.getItem(CLAVE_ENVIOS) ?? '[]',
      );
      return Array.isArray(lista)
        ? lista.filter((t): t is number => typeof t === 'number' && t > hace1h)
        : [];
    } catch {
      return [];
    }
  }

  private guardarEnvios(lista: number[]): void {
    try {
      localStorage.setItem(CLAVE_ENVIOS, JSON.stringify(lista));
    } catch {
      /* sin almacenamiento */
    }
  }

  private esValido(): boolean {
    const f = this.formulario;
    return (
      f.name.trim().length >= 2 &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()) &&
      f.message.trim().length >= 10
    );
  }
}

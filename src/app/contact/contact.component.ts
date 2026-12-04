import { Component, ChangeDetectionStrategy, ElementRef, NgZone, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import emailjs from '@emailjs/browser';
import { emailConfig } from './email.config';
import { LanguageService } from '../services/language.service';
import { REDES } from '../data/proyectos';

type EstadoEnvio = 'listo' | 'enviando' | 'enviado' | 'error' | 'invalido' | 'captcha';

interface ReCaptcha {
  render(el: HTMLElement, opciones: { sitekey: string; theme?: 'light' | 'dark' }): number;
  getResponse(id: number): string;
  reset(id: number): void;
}

declare global {
  interface Window {
    grecaptcha?: ReCaptcha;
    alCargarRecaptcha?: () => void;
  }
}

/**
 * Sección de contacto: redes y formulario que envía el mensaje por EmailJS.
 * Si hay clave de reCAPTCHA, el script de Google solo se carga cuando alguien empieza a
 * rellenar el formulario, para no cargarlo (ni avisar a Google) en cada visita.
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
  @ViewChild('captcha') private captcha?: ElementRef<HTMLDivElement>;

  private readonly zone = inject(NgZone);
  readonly redes = REDES;
  readonly conCaptcha = !!emailConfig.recaptchaSiteKey;
  formulario = { name: '', email: '', message: '', website: '' };
  estado: EstadoEnvio = 'listo';
  private captchaId?: number;
  private captchaPedido = false;

  constructor(public i18n: LanguageService) {
    emailjs.init(emailConfig.publicKey);
  }

  /** Al tocar el formulario por primera vez: carga y pinta el captcha. */
  prepararCaptcha(): void {
    if (!this.conCaptcha || this.captchaPedido) return;
    this.captchaPedido = true;
    window.alCargarRecaptcha = () => this.zone.run(() => this.pintarCaptcha());
    const s = document.createElement('script');
    s.src = `https://www.google.com/recaptcha/api.js?onload=alCargarRecaptcha&render=explicit&hl=${this.i18n.lang()}`;
    s.async = true;
    document.head.appendChild(s);
  }

  private pintarCaptcha(): void {
    if (!window.grecaptcha || !this.captcha) return;
    const raiz = document.documentElement;
    const oscuro = raiz.dataset['theme']
      ? raiz.dataset['theme'] === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches;
    this.captchaId = window.grecaptcha.render(this.captcha.nativeElement, {
      sitekey: emailConfig.recaptchaSiteKey,
      theme: oscuro ? 'dark' : 'light',
    });
  }

  async enviar(): Promise<void> {
    if (this.estado === 'enviando') return;
    if (!this.esValido()) {
      this.estado = 'invalido';
      return;
    }
    // Campo trampa: invisible para personas; si viene relleno es un bot. Se le dice que ha ido bien.
    if (this.formulario.website) {
      this.estado = 'enviado';
      return;
    }
    let token = '';
    if (this.conCaptcha) {
      token = this.captchaId !== undefined ? (window.grecaptcha?.getResponse(this.captchaId) ?? '') : '';
      if (!token) {
        this.prepararCaptcha();
        this.estado = 'captcha';
        return;
      }
    }
    this.estado = 'enviando';
    try {
      await emailjs.send(emailConfig.serviceId, emailConfig.templateId, {
        from_name: this.formulario.name.trim(),
        from_email: this.formulario.email.trim(),
        message: this.formulario.message.trim(),
        to_email: 'luarbaz@gmail.com',
        reply_to: this.formulario.email.trim(),
        ...(token ? { 'g-recaptcha-response': token } : {}),
      });
      this.estado = 'enviado';
      this.formulario = { name: '', email: '', message: '', website: '' };
    } catch (error) {
      console.error('Error al enviar el mensaje:', error);
      this.estado = 'error';
    } finally {
      if (this.captchaId !== undefined) window.grecaptcha?.reset(this.captchaId);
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

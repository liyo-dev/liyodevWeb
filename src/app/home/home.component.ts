import {
  Component,
  effect,
  ChangeDetectionStrategy,
  inject,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { SeoService } from '../services/seo.service';
import { LanguageService } from '../services/language.service';
import { ContactComponent } from '../contact/contact.component';
import { LiyoHeroComponent } from './liyo-hero/liyo-hero.component';
import { HABILIDADES, JUEGOS, WEB_DEL_SENDERO } from '../data/proyectos';
import { MINIJUEGO } from '../minijuego/minijuego.config';

/** La web entera en una página: portada, Sendero, juegos, sobre mí y contacto. */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, LiyoHeroComponent, ContactComponent],
  templateUrl: './home.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './home.component.css',
})
export class HomeComponent {
  private seoService = inject(SeoService);
  i18n = inject(LanguageService);

  readonly juegos = JUEGOS;
  readonly habilidades = HABILIDADES;
  readonly webDelSendero = WEB_DEL_SENDERO;
  readonly concursoActivo = MINIJUEGO.activo;

  constructor() {
    effect(() => {
      this.i18n.lang();
      this.seoService.setPageSeo({
        title: this.i18n.t('seo.home.title'),
        description: this.i18n.t('seo.home.description'),
        image: 'https://liyodev.com/og-image.jpg',
      });
    });
  }
}

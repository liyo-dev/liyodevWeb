import { TestBed } from '@angular/core/testing';

import { LanguageService } from './language.service';
import { TRANSLATIONS } from '../i18n/translations';

/** Lista todas las claves finales (texto) de un diccionario anidado. */
function claves(nodo: unknown, prefijo = ''): string[] {
  if (typeof nodo === 'string') return [prefijo];
  if (nodo === null || typeof nodo !== 'object' || Array.isArray(nodo)) return [];
  return Object.entries(nodo).flatMap(([k, v]) => claves(v, prefijo ? `${prefijo}.${k}` : k));
}

describe('LanguageService', () => {
  const crear = () => {
    TestBed.resetTestingModule();
    return TestBed.inject(LanguageService);
  };

  beforeEach(() => localStorage.clear());

  it('usa el idioma guardado', () => {
    localStorage.setItem('liyodev-lang', 'en');
    expect(crear().lang()).toBe('en');
  });

  it('cambia de idioma, lo guarda y actualiza <html lang>', () => {
    localStorage.setItem('liyodev-lang', 'es');
    const i18n = crear();
    i18n.toggle();
    expect(i18n.lang()).toBe('en');
    expect(localStorage.getItem('liyodev-lang')).toBe('en');
    expect(document.documentElement.lang).toBe('en');
  });

  it('traduce claves con puntos y devuelve la clave si no existe', () => {
    localStorage.setItem('liyodev-lang', 'en');
    const i18n = crear();
    expect(i18n.t('common.switchToLabel')).toBe('ES');
    expect(i18n.t('no.existe')).toBe('no.existe');
  });

  it('el inglés tiene todos los textos del español (y al revés)', () => {
    const es = claves(TRANSLATIONS.es).sort();
    const en = claves(TRANSLATIONS.en).sort();
    expect(es.length).toBeGreaterThan(20);
    expect(es.filter(k => !en.includes(k))).toEqual([]);
    expect(en.filter(k => !es.includes(k))).toEqual([]);
  });
});

import { RenderMode, ServerRoute } from '@angular/ssr';

/** La portada y la política de privacidad se generan como HTML estático al compilar. */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'privacy-policy', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];

import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'student/offers/:id', renderMode: RenderMode.Server },
  { path: 'company/offers/:id/edit', renderMode: RenderMode.Server },
  { path: 'company/offers/:id/applications', renderMode: RenderMode.Server },
  { path: 'company/applications/:id', renderMode: RenderMode.Server },
  { path: '**', renderMode: RenderMode.Prerender }
];